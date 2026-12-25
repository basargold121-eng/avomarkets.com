import {
  ADMIN_ID,
  buildPublicAdmin,
  extractBearerToken,
  verifyToken,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.sub !== ADMIN_ID) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  res.status(200).json({ user: buildPublicAdmin() });
}
