import { securityLog } from '@/lib/server/security-log';
import { sameOrigin, sessionCookie } from '@/lib/server/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request): Promise<Response> {
  if (!sameOrigin(req)) return Response.json({ error: 'origin' }, { status: 403 });
  securityLog('admin_logout');
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store', 'Set-Cookie': sessionCookie('') } });
}
