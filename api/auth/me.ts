import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

const DEFAULT_ADMIN_EMAIL = 'noobyt84381@gmail.com';
const DEFAULT_USER2_EMAIL = 'asididk76@gmail.com';
const DEFAULT_USER3_EMAIL = 'hannah2000hampton@gmail.com';
const ADMIN_ID = 'admin-primary';
const USER2_ID = 'member-secondary';
const USER3_ID = 'member-third';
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
  const secret = getSessionSecret();
  const expectedSig = crypto
    .createHmac('sha256', secret)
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

export default function handler(req: IncomingMessage, res: VercelRes): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  const raw = req.headers.authorization;
  const header = Array.isArray(raw) ? raw[0] : raw;
  const bearerToken = header && header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const token = bearerToken || getCookieToken(req);
  const payload = token ? verifyToken(token) : null;
  const accounts: Record<string, { id: string; fullName: string; email: string }> = {
    [ADMIN_ID]: {
      id: ADMIN_ID,
      fullName: 'ABUBAKKAR',
      email: (normalizeEnvValue(process.env.ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL).toLowerCase(),
    },
    [USER2_ID]: {
      id: USER2_ID,
      fullName: 'ASIDIDK',
      email: (normalizeEnvValue(process.env.USER2_EMAIL) || DEFAULT_USER2_EMAIL).toLowerCase(),
    },
    [USER3_ID]: {
      id: USER3_ID,
      fullName: 'HANNAH HAMPTON',
      email: (normalizeEnvValue(process.env.USER3_EMAIL) || DEFAULT_USER3_EMAIL).toLowerCase(),
    },
  };

  const matched = payload ? accounts[payload.sub] : undefined;
  if (!matched) {
    sendJson(res, 401, { error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  sendJson(res, 200, {
    user: {
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
      accountType: 'raw',
      mode: 'live',
      country: 'Bangladesh',
      createdAt: new Date().toISOString(),
    },
  });
}
