import {
  ADMIN_ID,
  extractBearerToken,
  revokeTokenId,
  verifyToken,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload && payload.sub === ADMIN_ID) {
      revokeTokenId(payload.jti);
    }
  }
  res.status(200).json({ ok: true });
}
