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

// Signing key reads from environment with a secure in-memory random fallback.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function normalizeEnvValue(val: string | undefined): string {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

// Single authorized login email; password MUST be supplied via server secret ADMIN_PASSWORD.
const DEFAULT_ADMIN_EMAIL = 'noobyt84381@gmail.com';
const ALLOWED_ADMIN_EMAIL = (normalizeEnvValue(process.env.ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL).toLowerCase();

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
}

const ADMIN_ID = 'admin-primary';
const SERVER_BOOT_TIME = new Date().toISOString();
const revokedTokens = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getEnvAdminPassword(): string {
  return normalizeEnvValue(process.env.ADMIN_PASSWORD);
}

function buildPublicAdmin(): PublicUser {
  return {
    id: ADMIN_ID,
    fullName: 'ABUBAKKAR',
    email: ALLOWED_ADMIN_EMAIL,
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
    .createHmac('sha256', SESSION_SECRET)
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
    .createHmac('sha256', SESSION_SECRET)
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
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload || payload.sub !== ADMIN_ID) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  req.authJti = payload.jti;
  next();
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

app.get('/api/auth/status', (_req: Request, res: Response) => {
  res.json({
    configured: Boolean(getEnvAdminPassword()),
  });
});

// Public account creation is permanently blocked.
app.post('/api/auth/register', (_req: Request, res: Response) => {
  res.status(403).json({ error: 'your upline missing' });
});

// Login is strictly locked to ADMIN_EMAIL (default noobyt84381@gmail.com) and process.env.ADMIN_PASSWORD.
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

    const envPassword = getEnvAdminPassword();
    if (!envPassword) {
      res.status(503).json({
        error: 'Login is locked until ADMIN_PASSWORD is set in Settings → Secrets.',
      });
      return;
    }

    const emailOk = safeStringEqual(email, ALLOWED_ADMIN_EMAIL);
    const passwordOk = safeStringEqual(password, envPassword);

    if (!emailOk || !passwordOk) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    loginAttempts.delete(rateKey);
    const token = signToken(ADMIN_ID);
    res.json({
      token,
      user: buildPublicAdmin(),
    });
  } catch {
    res.status(500).json({ error: 'Unable to log in right now. Please try again.' });
  }
});

app.get('/api/auth/me', requireAuth, (_req: AuthedRequest, res: Response) => {
  res.json({ user: buildPublicAdmin() });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
  if (req.authJti) {
    revokedTokens.add(req.authJti);
  }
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
