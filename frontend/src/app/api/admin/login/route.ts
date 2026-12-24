import { rateLimit, tooMany } from '@/lib/server/rate-limit';
import { securityLog } from '@/lib/server/security-log';
import { adminConfigured, checkCredentials, createSession, sameOrigin, sessionCookie } from '@/lib/server/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };
const MAX_CHARS = 2048;

function answer(status: number, body: object, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

function readCredentials(text: string): { email: string; password: string } | null {
  try {
    const body: unknown = JSON.parse(text);
    if (typeof body !== 'object' || body === null) return null;
    const { email, password } = body as Record<string, unknown>;
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) return null;
    return { email, password };
  } catch {
    return null;
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!sameOrigin(req)) {
    securityLog('admin_login_origin_refused');
    return answer(403, { error: 'origin' });
  }
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return answer(415, { error: 'type' });
  if (Number(req.headers.get('content-length') ?? 0) > MAX_CHARS) return answer(413, { error: 'size' });

  // Counted before the costly password check, so repeated guesses cannot use up the server.
  const allowed = await rateLimit(req, 'admin-login', LIMIT);
  if (!allowed.ok) return tooMany(allowed.retryAfter);
  if (!adminConfigured()) {
    securityLog('admin_login_not_configured');
    return answer(503, { error: 'unavailable' });
  }

  const text = await req.text();
  if (text.length > MAX_CHARS) return answer(413, { error: 'size' });
  const credentials = readCredentials(text);
  if (!credentials || !(await checkCredentials(credentials.email, credentials.password))) {
    securityLog('admin_login_failed');
    return answer(401, { error: 'credentials' });
  }
  securityLog('admin_login_ok');
  return answer(200, { ok: true }, { 'Set-Cookie': sessionCookie(createSession()) });
}
