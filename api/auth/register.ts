import type { ApiRequest, ApiResponse } from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  res.status(403).json({ error: 'your upline missing' });
}
