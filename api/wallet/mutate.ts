import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelReq extends IncomingMessage {
  body?: unknown;
}

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

const VALID_ACCOUNTS = new Set(['admin-primary', 'member-secondary', 'member-third']);
const DEFAULT_EMAILS: Record<string, string> = {
  'admin-primary': 'noobyt84381@gmail.com',
  'member-secondary': 'asididk76@gmail.com',
  'member-third': 'hannah2000hampton@gmail.com',
};
const COOKIE_NAME = 'avo_session';
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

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

function isAllowedOrigin(req: IncomingMessage): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (typeof customHeader === 'string' && customHeader.length > 0) return true;
  const originRaw = req.headers.origin;
  const origin = Array.isArray(originRaw) ? originRaw[0] : originRaw;
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const fwdHostRaw = req.headers['x-forwarded-host'];
    const hostRaw = fwdHostRaw || req.headers.host;
    const expectedHost = (Array.isArray(hostRaw) ? hostRaw[0] : hostRaw)?.split(',')[0].trim().toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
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

async function readJsonBody(req: VercelReq): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > 64_000) throw new Error('Payload too large');
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = normalizeEnvValue(process.env.SUPABASE_URL).replace(/\/+$/, '');
  const key = normalizeEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  return { url, key };
}

function safeMoney(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(1_000_000_000, Math.round(n * 100) / 100);
}

function safeStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.slice(0, maxLen) : '';
}

interface IncomingTx {
  id?: unknown;
  kind?: unknown;
  amount?: unknown;
  network?: unknown;
  address?: unknown;
  status?: unknown;
  direction?: unknown;
  cycleDate?: unknown;
  dayLabel?: unknown;
  ratePct?: unknown;
  baseBalance?: unknown;
  newBalance?: unknown;
  createdAt?: unknown;
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (!isAllowedOrigin(req)) {
    sendJson(res, 403, { error: 'Invalid request origin.' });
    return;
  }

  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  const bearer = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = bearer || getCookieToken(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload || !VALID_ACCOUNTS.has(payload.sub)) {
    sendJson(res, 401, { error: 'Authentication required.' });
    return;
  }

  const supa = getSupabaseConfig();
  if (!supa) {
    sendJson(res, 200, { configured: false, ok: false });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const state = (body.state ?? null) as Record<string, unknown> | null;
    if (!state || typeof state !== 'object') {
      sendJson(res, 400, { error: 'Missing wallet state payload.' });
      return;
    }

    const accountId = payload.sub;
    const expectedAccountId = safeStr(body.accountId, 64);
    if (expectedAccountId && expectedAccountId !== accountId) {
      sendJson(res, 409, { error: 'Account session changed. Please reload this tab.' });
      return;
    }
    const ownerEmail = (
      accountId === 'admin-primary'
        ? normalizeEnvValue(process.env.ADMIN_EMAIL) || DEFAULT_EMAILS[accountId]
        : accountId === 'member-secondary'
        ? normalizeEnvValue(process.env.USER2_EMAIL) || DEFAULT_EMAILS[accountId]
        : normalizeEnvValue(process.env.USER3_EMAIL) || DEFAULT_EMAILS[accountId]
    ).toLowerCase();

    const sub = (state.copySubscription ?? {}) as Record<string, unknown>;
    const appliedRaw = Array.isArray(state.appliedApprovals) ? state.appliedApprovals : [];
    const appliedApprovals = Array.from(
      new Set(appliedRaw.filter((x): x is string => typeof x === 'string' && x.length > 0))
    )
      .slice(0, 20)
      .map((s) => s.slice(0, 128));

    const walletRow = {
      account_id: accountId,
      owner_email: ownerEmail,
      wallet_balance: safeMoney(state.walletBalance),
      copy_balance: safeMoney(state.copyBalance),
      copy_active: Boolean(sub.active),
      copy_strategy_name: safeStr(sub.strategyName, 80) || 'Premium Strategy',
      copy_started_at: safeStr(sub.startedAt, 40),
      last_settled_cycle_key:
        typeof sub.lastSettledCycleKey === 'string' && sub.lastSettledCycleKey
          ? sub.lastSettledCycleKey.slice(0, 16)
          : null,
      total_profit_earned: safeMoney(sub.totalProfitEarned),
      applied_approvals: appliedApprovals,
      updated_at: new Date().toISOString(),
    };

    const baseHeaders: Record<string, string> = {
      apikey: supa.key,
      'Content-Type': 'application/json',
    };
    if (supa.key.startsWith('eyJ')) {
      baseHeaders.Authorization = `Bearer ${supa.key}`;
    }

    // Block opening new trades on Saturday/Sunday or outside Mon-Fri 4:00 PM - 10:00 PM (UTC+6).
    if (walletRow.copy_active) {
      const shifted = new Date(Date.now() + 6 * 60 * 60 * 1000);
      const dow = shifted.getUTCDay();
      const hour = shifted.getUTCHours();
      const isOpenWindow = dow >= 1 && dow <= 5 && hour >= 16 && hour < 22;
      if (!isOpenWindow) {
        const curRes = await fetch(
          `${supa.url}/rest/v1/wallets?account_id=eq.${encodeURIComponent(accountId)}&select=copy_active&limit=1`,
          { headers: baseHeaders }
        );
        if (curRes.ok) {
          const curRows = (await curRes.json()) as Array<{ copy_active?: boolean }>;
          const wasActive = Boolean(curRows[0]?.copy_active);
          if (!wasActive) {
            walletRow.copy_active = false;
            walletRow.copy_started_at = '';
          }
        } else {
          walletRow.copy_active = false;
          walletRow.copy_started_at = '';
        }
      }
    }

    const walletSave = await fetch(`${supa.url}/rest/v1/wallets?on_conflict=account_id`, {
      method: 'POST',
      headers: {
        ...baseHeaders,
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(walletRow),
    });

    if (!walletSave.ok) {
      sendJson(res, 502, { error: 'Failed to save wallet state.' });
      return;
    }

    const txsRaw = Array.isArray(body.transactions) ? (body.transactions as IncomingTx[]) : [];
    const validKinds = new Set(['deposit', 'withdrawal', 'transfer', 'profit']);
    const isAdmin = accountId === 'admin-primary';
    const txRows = txsRaw
      .slice(0, 40)
      .map((tx) => {
        const rawId = safeStr(tx.id, 100);
        const kind = safeStr(tx.kind, 16);
        const amount = safeMoney(tx.amount);
        if (!SAFE_ID_REGEX.test(rawId) || !validKinds.has(kind) || amount <= 0) return null;
        const id =
          kind === 'profit' && !isAdmin && !rawId.startsWith(`${accountId}-`)
            ? `${accountId}-${rawId}`
            : rawId;

        let status = 'Pending';
        if (kind === 'transfer') status = 'Completed';
        else if (kind === 'profit') status = 'Compounded';
        else if (
          kind === 'deposit' &&
          tx.status === 'Approved' &&
          (isAdmin ||
            id === 'DEP-APPROVED-USER2-DEP-100-2026-12-29' ||
            id === 'DEP-APPROVED-USER3-DEP-200-2026-12-31')
        ) {
          status = 'Approved';
        }

        const network = tx.network === 'BNB' ? 'BNB' : tx.network === 'USDT' ? 'USDT' : '';
        const direction =
          tx.direction === 'copy-to-wallet'
            ? 'copy-to-wallet'
            : tx.direction === 'wallet-to-copy'
            ? 'wallet-to-copy'
            : '';

        const createdAtRaw = safeStr(tx.createdAt, 40);
        const createdAtMs = Date.parse(createdAtRaw);
        const createdAt = Number.isFinite(createdAtMs)
          ? new Date(createdAtMs).toISOString()
          : new Date().toISOString();

        return {
          id,
          account_id: accountId,
          kind,
          amount,
          network,
          address: safeStr(tx.address, 64),
          status,
          direction,
          cycle_date: safeStr(tx.cycleDate, 16),
          day_label: safeStr(tx.dayLabel, 8),
          rate_pct: Math.min(100, Math.max(0, Number(tx.ratePct) || 0)),
          base_balance: safeMoney(tx.baseBalance),
          new_balance: safeMoney(tx.newBalance),
          created_at: createdAt,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (txRows.length > 0) {
      const txSave = await fetch(`${supa.url}/rest/v1/wallet_transactions?on_conflict=id`, {
        method: 'POST',
        headers: {
          ...baseHeaders,
          Prefer: 'resolution=ignore-duplicates,return=minimal',
        },
        body: JSON.stringify(txRows),
      });
      if (!txSave.ok) {
        sendJson(res, 502, { error: 'Failed to save transaction history.' });
        return;
      }
    }

    sendJson(res, 200, { configured: true, ok: true });
  } catch {
    sendJson(res, 502, { error: 'Database sync error.' });
  }
}
