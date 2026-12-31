import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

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

export default function handler(req: IncomingMessage, res: VercelRes): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  sendJson(res, 200, {
    configured: Boolean(
      normalizeEnvValue(process.env.ADMIN_PASSWORD) ||
      normalizeEnvValue(process.env.USER2_PASSWORD) ||
      normalizeEnvValue(process.env.USER3_PASSWORD)
    ),
  });
}
