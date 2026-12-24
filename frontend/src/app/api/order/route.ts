import { NextResponse, type NextRequest } from 'next/server';
import { readCapped } from '@/lib/server/image';
import { OrderError, readOrder, writeOrder, type OrderProblem } from '@/lib/server/order';
import { rateLimit, tooMany } from '@/lib/server/rate-limit';
import { securityLog } from '@/lib/server/security-log';

export const runtime = 'nodejs';

const MAX_BYTES = 16 * 1024;
/** Generous, because many customers of one phone company can share an address. */
const LIMIT = { limit: 30, windowMs: 10 * 60 * 1000 };

const uncached = { 'Cache-Control': 'no-store' };
/** The reasons the security log knows. A customer's details are never logged. */
const LOGGED: Partial<Record<OrderProblem, string>> = { product: 'product', quantity: 'quantity' };

function refuse(error: string, status: number, reason = error) {
  securityLog('order_refused', { route: '/api/order', reason });
  return NextResponse.json({ error }, { status, headers: uncached });
}

function sameOrigin(req: NextRequest) {
  try {
    return new URL(req.headers.get('origin') ?? '').host === req.headers.get('host');
  } catch {
    return false;
  }
}

/** Prices an order from the catalogue and returns the WhatsApp message that carries it to the shop. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return refuse('origin', 403);
  // A form on another site can only send other types.
  if (!/^application\/json\s*(;|$)/i.test(req.headers.get('content-type') ?? '')) return refuse('type', 415);
  const { ok, retryAfter } = await rateLimit(req, 'order', LIMIT);
  if (!ok) {
    securityLog('rate_limited', { route: '/api/order', limit: 'order' });
    return tooMany(retryAfter);
  }

  const body = await readCapped(req, MAX_BYTES);
  if (body === 'size') return refuse('size', 413);
  if (body === 'body') return refuse('invalid', 400);
  try {
    const { number, total, link } = writeOrder(readOrder(JSON.parse(body.toString('utf8'))));
    return NextResponse.json({ number, total, link }, { headers: uncached });
  } catch (e) {
    if (e instanceof OrderError) return refuse(e.problem, 400, LOGGED[e.problem] ?? 'validation');
    if (e instanceof SyntaxError) return refuse('invalid', 400);
    securityLog('server_error', { route: '/api/order' });
    return NextResponse.json({ error: 'server' }, { status: 500, headers: uncached });
  }
}
