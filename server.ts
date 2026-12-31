import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Signing key reads from environment with a deterministic HMAC derived from ADMIN_PASSWORD or random fallback.
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'avo_session';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

function normalizeEnvValue(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

// Authorized login emails; passwords MUST be supplied via server secrets ADMIN_PASSWORD, USER2_PASSWORD, and USER3_PASSWORD.
const DEFAULT_ADMIN_EMAIL = 'noobyt84381@gmail.com';
const DEFAULT_USER2_EMAIL = 'asididk76@gmail.com';
const DEFAULT_USER3_EMAIL = 'hannah2000hampton@gmail.com';
const ALLOWED_ADMIN_EMAIL = (normalizeEnvValue(process.env.ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL).toLowerCase();
const ALLOWED_USER2_EMAIL = (normalizeEnvValue(process.env.USER2_EMAIL) || DEFAULT_USER2_EMAIL).toLowerCase();
const ALLOWED_USER3_EMAIL = (normalizeEnvValue(process.env.USER3_EMAIL) || DEFAULT_USER3_EMAIL).toLowerCase();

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

function getCookieToken(req: Request): string {
  const cookieHeader = req.headers.cookie;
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

function isAllowedOrigin(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (typeof customHeader === 'string' && customHeader.length > 0) return true;
  const origin = req.headers.origin;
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

interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  accountType: 'standard' | 'raw' | 'pro';
  mode: 'live' | 'demo';
  country: string;
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  jti: string;
  iat: number;
  exp: number;
}

interface AuthedRequest extends Request {
  authJti?: string;
  authUserId?: string;
}

const ADMIN_ID = 'admin-primary';
const USER2_ID = 'member-secondary';
const USER3_ID = 'member-third';
const SERVER_BOOT_TIME = new Date().toISOString();
const revokedTokens = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AccountConfig {
  id: string;
  fullName: string;
  email: string;
  password: string;
  envKey: string;
}

function getAuthorizedAccounts(): AccountConfig[] {
  return [
    {
      id: ADMIN_ID,
      fullName: 'ABUBAKKAR',
      email: ALLOWED_ADMIN_EMAIL,
      password: normalizeEnvValue(process.env.ADMIN_PASSWORD),
      envKey: 'ADMIN_PASSWORD',
    },
    {
      id: USER2_ID,
      fullName: 'ASIDIDK',
      email: ALLOWED_USER2_EMAIL,
      password: normalizeEnvValue(process.env.USER2_PASSWORD),
      envKey: 'USER2_PASSWORD',
    },
    {
      id: USER3_ID,
      fullName: 'HANNAH HAMPTON',
      email: ALLOWED_USER3_EMAIL,
      password: normalizeEnvValue(process.env.USER3_PASSWORD),
      envKey: 'USER3_PASSWORD',
    },
  ];
}

function buildPublicUser(account: AccountConfig): PublicUser {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    accountType: 'raw',
    mode: 'live',
    country: 'Bangladesh',
    createdAt: SERVER_BOOT_TIME,
  };
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signToken(userId: string): string {
  const now = Date.now();
  const payload: TokenPayload = {
    sub: userId,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyToken(token: string): TokenPayload | null {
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
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as TokenPayload;
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string' ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > payload.exp) return null;
    if (revokedTokens.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const bufB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(bufA, bufB);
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
  if (entry.count >= 10) {
    return false;
  }
  entry.count += 1;
  return true;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const bearerToken = header && header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const token = bearerToken || getCookieToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  const validAccount = payload
    ? getAuthorizedAccounts().find((acc) => acc.id === payload.sub)
    : undefined;
  if (!payload || !validAccount) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  req.authJti = payload.jti;
  req.authUserId = validAccount.id;
  next();
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

app.get('/api/auth/status', (_req: Request, res: Response) => {
  res.json({
    configured: getAuthorizedAccounts().some((acc) => Boolean(acc.password)),
  });
});

// Public account creation is permanently blocked.
app.post('/api/auth/register', (_req: Request, res: Response) => {
  res.status(403).json({ error: 'your upline missing' });
});

// Login is strictly locked to authorized accounts whose passwords are supplied via server secrets.
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please enter both a valid email and password.' });
      return;
    }

    const rateKey = `${req.ip || 'unknown'}:${email}`;
    if (!checkRateLimit(rateKey)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute and try again.' });
      return;
    }

    const accounts = getAuthorizedAccounts();
    if (!accounts.some((acc) => Boolean(acc.password))) {
      res.status(503).json({
        error: 'Login is locked until ADMIN_PASSWORD is set in Settings → Secrets.',
      });
      return;
    }

    const matchedAccount = accounts.find((acc) => safeStringEqual(email, acc.email));
    if (!matchedAccount) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (!matchedAccount.password) {
      res.status(503).json({
        error: `This account is not configured yet. Please set ${matchedAccount.envKey} in Settings → Secrets.`,
      });
      return;
    }

    if (!safeStringEqual(password, matchedAccount.password)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    loginAttempts.delete(rateKey);
    const token = signToken(matchedAccount.id);
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${SESSION_TTL_SECONDS}`
    );
    res.json({
      token,
      user: buildPublicUser(matchedAccount),
    });
  } catch {
    res.status(500).json({ error: 'Unable to log in right now. Please try again.' });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const account = getAuthorizedAccounts().find((acc) => acc.id === req.authUserId);
  if (!account) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  res.json({ user: buildPublicUser(account) });
});

app.post('/api/auth/logout', (req: AuthedRequest, res: Response) => {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const header = req.headers.authorization;
  const bearerToken = header && header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const token = bearerToken || getCookieToken(req);
  const payload = token ? verifyToken(token) : null;
  if (payload?.jti) {
    revokedTokens.add(payload.jti);
  }
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`
  );
  res.json({ ok: true });
});

async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AVO Markets server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
