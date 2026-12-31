import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelReq extends IncomingMessage {
  body?: unknown;
}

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
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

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

function setSessionCookie(res: VercelRes, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${SESSION_TTL_SECONDS}`
  );
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const bufB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(userId: string): string {
  const now = Date.now();
  const secret = getSessionSecret();
  const payload = {
    sub: userId,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function getClientIp(req: VercelReq): string {
  const fwd = req.headers['x-forwarded-for'];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  if (first) return first.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  if (loginAttempts.size > 500) {
    for (const [k, v] of loginAttempts) {
      if (now > v.resetAt) loginAttempts.delete(k);
    }
  }
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count += 1;
  return true;
}

async function readBody(req: VercelReq): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const p = JSON.parse(req.body);
      return p && typeof p === 'object' ? (p as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      const p = JSON.parse(req.body.toString('utf8'));
      return p && typeof p === 'object' ? (p as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const text = Buffer.concat(chunks).toString('utf8');
    if (text) {
      const p = JSON.parse(text);
      return p && typeof p === 'object' ? (p as Record<string, unknown>) : {};
    }
  } catch {
    return {};
  }
  return {};
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readBody(req);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      sendJson(res, 400, { error: 'Please enter both a valid email and password.' });
      return;
    }

    const rateKey = `${getClientIp(req)}:${email}`;
    if (!checkRateLimit(rateKey)) {
      sendJson(res, 429, { error: 'Too many login attempts. Please wait a minute and try again.' });
      return;
    }

    const accounts = [
      {
        id: ADMIN_ID,
        fullName: 'ABUBAKKAR',
        email: (normalizeEnvValue(process.env.ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL).toLowerCase(),
        password: normalizeEnvValue(process.env.ADMIN_PASSWORD),
        envKey: 'ADMIN_PASSWORD',
      },
      {
        id: USER2_ID,
        fullName: 'ASIDIDK',
        email: (normalizeEnvValue(process.env.USER2_EMAIL) || DEFAULT_USER2_EMAIL).toLowerCase(),
        password: normalizeEnvValue(process.env.USER2_PASSWORD),
        envKey: 'USER2_PASSWORD',
      },
      {
        id: USER3_ID,
        fullName: 'HANNAH HAMPTON',
        email: (normalizeEnvValue(process.env.USER3_EMAIL) || DEFAULT_USER3_EMAIL).toLowerCase(),
        password: normalizeEnvValue(process.env.USER3_PASSWORD),
        envKey: 'USER3_PASSWORD',
      },
    ];

    const anyConfigured = accounts.some((acc) => Boolean(acc.password));
    if (!anyConfigured) {
      sendJson(res, 503, {
        error: 'Login is locked until ADMIN_PASSWORD is set in Vercel Environment Variables.',
      });
      return;
    }

    const matchedAccount = accounts.find((acc) => safeStringEqual(email, acc.email));
    if (!matchedAccount) {
      sendJson(res, 401, { error: 'Invalid email or password.' });
      return;
    }

    if (!matchedAccount.password) {
      sendJson(res, 503, {
        error: `This account is not configured yet. Please set ${matchedAccount.envKey} in Vercel Environment Variables.`,
      });
      return;
    }

    if (!safeStringEqual(password, matchedAccount.password)) {
      sendJson(res, 401, { error: 'Invalid email or password.' });
      return;
    }

    loginAttempts.delete(rateKey);
    const token = signToken(matchedAccount.id);
    setSessionCookie(res, token);
    sendJson(res, 200, {
      token,
      user: {
        id: matchedAccount.id,
        fullName: matchedAccount.fullName,
        email: matchedAccount.email,
        accountType: 'raw',
        mode: 'live',
        country: 'Bangladesh',
        createdAt: new Date().toISOString(),
      },
    });
  } catch {
    sendJson(res, 500, { error: 'Unable to log in right now. Please try again.' });
  }
}
