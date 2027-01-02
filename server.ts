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

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = normalizeEnvValue(process.env.SUPABASE_URL).replace(/\/+$/, '');
  const key = normalizeEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  return { url, key };
}

function buildSupabaseHeaders(
  key: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = { apikey: key, ...extra };
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

function safeMoneyNum(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(1_000_000_000, Math.round(n * 100) / 100);
}

function safeStrVal(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.slice(0, maxLen) : '';
}

const SAFE_TX_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

app.get('/api/wallet/state', requireAuth, async (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const supa = getSupabaseConfig();
  if (!supa) {
    res.json({ configured: false, state: null });
    return;
  }
  const accountId = req.authUserId!;
  try {
    const headers = buildSupabaseHeaders(supa.key, { Accept: 'application/json' });
    const encodedId = encodeURIComponent(accountId);
    const [walletRes, txRes] = await Promise.all([
      fetch(`${supa.url}/rest/v1/wallets?account_id=eq.${encodedId}&limit=1`, { headers }),
      fetch(
        `${supa.url}/rest/v1/wallet_transactions?account_id=eq.${encodedId}&order=created_at.desc&limit=60`,
        { headers }
      ),
    ]);
    if (!walletRes.ok || !txRes.ok) {
      res.status(502).json({ error: 'Could not load wallet from database.' });
      return;
    }
    const walletRows = (await walletRes.json()) as Array<Record<string, unknown>>;
    const txRows = (await txRes.json()) as Array<Record<string, unknown>>;
    const row = walletRows[0];
    if (!row) {
      res.json({ configured: true, accountId, state: null });
      return;
    }
    const deposits: unknown[] = [];
    const withdrawals: unknown[] = [];
    const transfers: unknown[] = [];
    const history: unknown[] = [];
    for (const tx of txRows) {
      if (tx.kind === 'deposit') {
        deposits.push({
          id: String(tx.id),
          network: tx.network === 'BNB' ? 'BNB' : 'USDT',
          address: String(tx.address || ''),
          amount: safeMoneyNum(tx.amount),
          status: tx.status === 'Approved' ? 'Approved' : 'Pending',
          createdAt: String(tx.created_at),
        });
      } else if (tx.kind === 'withdrawal') {
        withdrawals.push({
          id: String(tx.id),
          network: tx.network === 'BNB' ? 'BNB' : 'USDT',
          address: String(tx.address || ''),
          amount: safeMoneyNum(tx.amount),
          status: 'Pending',
          createdAt: String(tx.created_at),
        });
      } else if (tx.kind === 'transfer') {
        transfers.push({
          id: String(tx.id),
          direction: tx.direction === 'copy-to-wallet' ? 'copy-to-wallet' : 'wallet-to-copy',
          amount: safeMoneyNum(tx.amount),
          createdAt: String(tx.created_at),
        });
      } else if (tx.kind === 'profit') {
        history.push({
          id: String(tx.id),
          cycleDate: String(tx.cycle_date || ''),
          dayLabel: String(tx.day_label || ''),
          ratePct: Number(tx.rate_pct) || 0,
          baseBalance: safeMoneyNum(tx.base_balance),
          profit: safeMoneyNum(tx.amount),
          newBalance: safeMoneyNum(tx.new_balance),
          createdAt: String(tx.created_at),
        });
      }
    }
    res.json({
      configured: true,
      accountId,
      state: {
        walletBalance: safeMoneyNum(row.wallet_balance),
        copyBalance: safeMoneyNum(row.copy_balance),
        deposits: deposits.slice(0, 20),
        withdrawals: withdrawals.slice(0, 20),
        transfers: transfers.slice(0, 20),
        appliedApprovals: Array.isArray(row.applied_approvals) ? row.applied_approvals.slice(0, 20) : [],
        copySubscription: {
          active: Boolean(row.copy_active),
          strategyName: String(row.copy_strategy_name || 'Premium Strategy'),
          startedAt: String(row.copy_started_at || ''),
          lastSettledCycleKey: typeof row.last_settled_cycle_key === 'string' && row.last_settled_cycle_key ? row.last_settled_cycle_key : null,
          totalProfitEarned: safeMoneyNum(row.total_profit_earned),
          history: history.slice(0, 60),
        },
      },
    });
  } catch {
    res.status(502).json({ error: 'Database connection error.' });
  }
});

app.post('/api/wallet/mutate', requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const supa = getSupabaseConfig();
  if (!supa) {
    res.json({ configured: false, ok: false });
    return;
  }
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const state = (body.state ?? null) as Record<string, unknown> | null;
    if (!state || typeof state !== 'object') {
      res.status(400).json({ error: 'Missing wallet state payload.' });
      return;
    }
    const accountId = req.authUserId!;
    const expectedAccountId = safeStrVal(body.accountId, 64);
    if (expectedAccountId && expectedAccountId !== accountId) {
      res.status(409).json({ error: 'Account session changed. Please reload this tab.' });
      return;
    }
    const account = getAuthorizedAccounts().find((a) => a.id === accountId);
    const sub = (state.copySubscription ?? {}) as Record<string, unknown>;
    const appliedRaw = Array.isArray(state.appliedApprovals) ? state.appliedApprovals : [];
    const appliedApprovals = Array.from(
      new Set(appliedRaw.filter((x): x is string => typeof x === 'string' && x.length > 0))
    )
      .slice(0, 20)
      .map((s) => s.slice(0, 128));

    const walletRow = {
      account_id: accountId,
      owner_email: account?.email || '',
      wallet_balance: safeMoneyNum(state.walletBalance),
      copy_balance: safeMoneyNum(state.copyBalance),
      copy_active: Boolean(sub.active),
      copy_strategy_name: safeStrVal(sub.strategyName, 80) || 'Premium Strategy',
      copy_started_at: safeStrVal(sub.startedAt, 40),
      last_settled_cycle_key:
        typeof sub.lastSettledCycleKey === 'string' && sub.lastSettledCycleKey
          ? sub.lastSettledCycleKey.slice(0, 16)
          : null,
      total_profit_earned: safeMoneyNum(sub.totalProfitEarned),
      applied_approvals: appliedApprovals,
      updated_at: new Date().toISOString(),
    };

    // Block opening new trades on Saturday/Sunday or outside Mon-Fri 4:00 PM - 10:00 PM (UTC+6).
    if (walletRow.copy_active) {
      const shifted = new Date(Date.now() + 6 * 60 * 60 * 1000);
      const dow = shifted.getUTCDay();
      const hour = shifted.getUTCHours();
      const isOpenWindow = dow >= 1 && dow <= 5 && hour >= 16 && hour < 22;
      if (!isOpenWindow) {
        const curRes = await fetch(
          `${supa.url}/rest/v1/wallets?account_id=eq.${encodeURIComponent(accountId)}&select=copy_active&limit=1`,
          { headers: buildSupabaseHeaders(supa.key, { Accept: 'application/json' }) }
        );
        if (curRes.ok) {
          const curRows = (await curRes.json()) as Array<{ copy_active?: boolean }>;
          if (!curRows[0]?.copy_active) {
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
      headers: buildSupabaseHeaders(supa.key, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify(walletRow),
    });
    if (!walletSave.ok) {
      res.status(502).json({ error: 'Failed to save wallet state.' });
      return;
    }

    const txsRaw = Array.isArray(body.transactions) ? (body.transactions as Array<Record<string, unknown>>) : [];
    const validKinds = new Set(['deposit', 'withdrawal', 'transfer', 'profit']);
    const isAdmin = accountId === ADMIN_ID;
    const txRows = txsRaw
      .slice(0, 40)
      .map((tx) => {
        const rawId = safeStrVal(tx.id, 100);
        const kind = safeStrVal(tx.kind, 16);
        const amount = safeMoneyNum(tx.amount);
        if (!SAFE_TX_ID_REGEX.test(rawId) || !validKinds.has(kind) || amount <= 0) return null;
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
        const createdAtRaw = safeStrVal(tx.createdAt, 40);
        const createdAtMs = Date.parse(createdAtRaw);
        return {
          id,
          account_id: accountId,
          kind,
          amount,
          network: tx.network === 'BNB' ? 'BNB' : tx.network === 'USDT' ? 'USDT' : '',
          address: safeStrVal(tx.address, 64),
          status,
          direction:
            tx.direction === 'copy-to-wallet'
              ? 'copy-to-wallet'
              : tx.direction === 'wallet-to-copy'
              ? 'wallet-to-copy'
              : '',
          cycle_date: safeStrVal(tx.cycleDate, 16),
          day_label: safeStrVal(tx.dayLabel, 8),
          rate_pct: Math.min(100, Math.max(0, Number(tx.ratePct) || 0)),
          base_balance: safeMoneyNum(tx.baseBalance),
          new_balance: safeMoneyNum(tx.newBalance),
          created_at: Number.isFinite(createdAtMs)
            ? new Date(createdAtMs).toISOString()
            : new Date().toISOString(),
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (txRows.length > 0) {
      const txSave = await fetch(`${supa.url}/rest/v1/wallet_transactions?on_conflict=id`, {
        method: 'POST',
        headers: buildSupabaseHeaders(supa.key, {
          'Content-Type': 'application/json',
          Prefer: 'resolution=ignore-duplicates,return=minimal',
        }),
        body: JSON.stringify(txRows),
      });
      if (!txSave.ok) {
        res.status(502).json({ error: 'Failed to save transaction history.' });
        return;
      }
    }

    res.json({ configured: true, ok: true });
  } catch {
    res.status(502).json({ error: 'Database sync error.' });
  }
});

app.get('/api/wallet/downline', requireAuth, async (req: AuthedRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.authUserId !== ADMIN_ID) {
    res.status(403).json({ error: 'Forbidden.' });
    return;
  }
  const supa = getSupabaseConfig();
  if (!supa) {
    res.json({ configured: false, downline: null });
    return;
  }
  try {
    const headers = buildSupabaseHeaders(supa.key, { Accept: 'application/json' });
    const [walletRes, txRes] = await Promise.all([
      fetch(`${supa.url}/rest/v1/wallets?account_id=eq.member-secondary&limit=1`, { headers }),
      fetch(
        `${supa.url}/rest/v1/wallet_transactions?account_id=eq.member-secondary&kind=eq.deposit&status=eq.Approved&select=amount`,
        { headers }
      ),
    ]);
    if (!walletRes.ok || !txRes.ok) {
      res.status(502).json({ error: 'Could not load downline summary.' });
      return;
    }
    const walletRows = (await walletRes.json()) as Array<{ wallet_balance: number | string; copy_balance: number | string }>;
    const txRows = (await txRes.json()) as Array<{ amount: number | string }>;
    const row = walletRows[0];
    if (!row) {
      res.json({ configured: true, downline: null });
      return;
    }
    const depositTotal = safeMoneyNum(
      txRows.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)
    );
    res.json({
      configured: true,
      downline: {
        walletBalance: safeMoneyNum(row.wallet_balance),
        copyBalance: safeMoneyNum(row.copy_balance),
        depositTotal,
      },
    });
  } catch {
    res.status(502).json({ error: 'Database connection error.' });
  }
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
