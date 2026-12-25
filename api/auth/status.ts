import {
  getEnvAdminPassword,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  res.status(200).json({ configured: Boolean(getEnvAdminPassword()) });
}
