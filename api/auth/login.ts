import {
  EMAIL_REGEX,
  ADMIN_ID,
  buildPublicAdmin,
  checkRateLimit,
  clearRateLimit,
  getAllowedAdminEmail,
  getClientIp,
  getEnvAdminPassword,
  parseJsonBody,
  safeStringEqual,
  signToken,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const body = parseJsonBody(req);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please enter both a valid email and password.' });
      return;
    }

    const rateKey = `${getClientIp(req)}:${email}`;
    if (!checkRateLimit(rateKey)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute and try again.' });
      return;
    }

    const envPassword = getEnvAdminPassword();
    if (!envPassword) {
      res.status(503).json({
        error: 'Login is locked until ADMIN_PASSWORD is set in Vercel Environment Variables.',
      });
      return;
    }

    const emailOk = safeStringEqual(email, getAllowedAdminEmail());
    const passwordOk = safeStringEqual(password, envPassword);

    if (!emailOk || !passwordOk) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    clearRateLimit(rateKey);
    const token = signToken(ADMIN_ID);
    res.status(200).json({
      token,
      user: buildPublicAdmin(),
    });
  } catch {
    res.status(500).json({ error: 'Unable to log in right now. Please try again.' });
  }
}
