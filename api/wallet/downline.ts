import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

const COOKIE_NAME = 'avo_session';
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function sendJson(res: VercelRes, code: number, payload: unknown): void {
  const statusFn = res.status;
  const jsonFn = res.json;
  if (typeof statusFn === 'function' && typeof jsonFn === 'function') {
    statusFn.call(res, code).json?.(payload);
    return;
  }
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function normalizeEnvValue(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

function getSessionSecret(): string {
  const explicit = normalizeEnvValue(process.env.SESSION_SECRET);
  if (explicit) return explicit;
  const seed =
    normalizeEnvValue(process.env.ADMIN_PASSWORD) ||
    normalizeEnvValue(process.env.USER2_PASSWORD) ||
    normalizeEnvValue(process.env.USER3_PASSWORD);
  if (seed) {
    return crypto
      .createHmac('sha256', seed)
      .update('avo-markets-session-key-v1')
      .digest('hex');
  }
  return FALLBACK_SECRET;
}

function getCookieToken(req: IncomingMessage): string {
  const rawCookie = req.headers.cookie;
  const cookieHeader = Array.isArray(rawCookie) ? rawCookie.join('; ') : rawCookie;
  if (!cookieHeader) return '';
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name === COOKIE_NAME) {
      const value = part.slice(idx + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return '';
}

function verifyToken(token: string): { sub: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, receivedSig] = parts;
  if (!encodedPayload || !receivedSig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  const a = Buffer.from(receivedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (typeof p.sub !== 'string' || typeof p.exp !== 'number' || Date.now() > p.exp) {
      return null;
    }
    return { sub: p.sub, exp: p.exp };
  } catch {
    return null;
  }
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = normalizeEnvValue(process.env.SUPABASE_URL).replace(/\/+$/, '');
  const key = normalizeEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  return { url, key };
}

function roundMoney(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100) / 100;
}

export default async function handler(req: IncomingMessage, res: VercelRes): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');

  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  const bearer = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = bearer || getCookieToken(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.sub !== 'admin-primary') {
    sendJson(res, 403, { error: 'Forbidden.' });
    return;
  }

  const supa = getSupabaseConfig();
  if (!supa) {
    sendJson(res, 200, { configured: false, downline: null });
    return;
  }

  try {
    const headers: Record<string, string> = {
      apikey: supa.key,
      Accept: 'application/json',
    };
    if (supa.key.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${supa.key}`;
    }
    const [walletRes, txRes] = await Promise.all([
      fetch(`${supa.url}/rest/v1/wallets?account_id=eq.member-secondary&limit=1`, { headers }),
      fetch(
        `${supa.url}/rest/v1/wallet_transactions?account_id=eq.member-secondary&kind=eq.deposit&status=eq.Approved&select=amount`,
        { headers }
      ),
    ]);

    if (!walletRes.ok || !txRes.ok) {
      sendJson(res, 502, { error: 'Could not load downline summary.' });
      return;
    }

    const walletRows = (await walletRes.json()) as Array<{
      wallet_balance: number | string;
      copy_balance: number | string;
    }>;
    const txRows = (await txRes.json()) as Array<{ amount: number | string }>;
    const row = walletRows[0];
    if (!row) {
      sendJson(res, 200, { configured: true, downline: null });
      return;
    }

    const depositTotal = roundMoney(
      txRows.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)
    );

    sendJson(res, 200, {
      configured: true,
      downline: {
        walletBalance: roundMoney(row.wallet_balance),
        copyBalance: roundMoney(row.copy_balance),
        depositTotal,
      },
    });
  } catch {
    sendJson(res, 502, { error: 'Database connection error.' });
  }
}
