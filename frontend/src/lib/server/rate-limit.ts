import { clientIp, UNKNOWN_VISITOR } from './client-ip';
import { securityLog } from './security-log';

/*
 * Counts live in the memory of one server instance. Vercel may run several instances at once and
 * drops them when idle, so the real ceiling is about "limit × running instances", and a restart
 * forgets everything. That stops a single noisy visitor, not a distributed attack.
 * To share one count between instances, set either pair below to an Upstash-compatible Redis REST store:
 *   KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * If that store is slow or down, the memory count alone decides, so customers can still order.
 */

export interface Limit { limit: number; windowMs: number }
export interface LimitResult { ok: boolean; retryAfter: number }

interface Window { count: number; endsAt: number; refused?: boolean }

/** Most visitors remembered for one named limit. */
export const MAX_VISITORS = 5000;
/** Visitors nobody can tell apart share one count, so it is wider: one of them must not lock out the rest. */
export const UNKNOWN_FACTOR = 20;
const STORE_TIMEOUT_MS = 800;
const STORE_PAUSE_MS = 30_000;

const windows = new Map<string, Map<string, Window>>();
let storePausedUntil = 0;

const seconds = (ms: number) => Math.max(1, Math.ceil(ms / 1000));

function countInMemory(name: string, visitor: string, { limit, windowMs }: Limit): LimitResult {
  const now = Date.now();
  const group = `${name}:${windowMs}`;
  let seen = windows.get(group);
  if (!seen) windows.set(group, (seen = new Map()));

  let w = seen.get(visitor);
  if (!w || w.endsAt <= now) {
    seen.delete(visitor);
    // Every window in a group is equally long, so the oldest entry is always the first to end.
    for (const [key, old] of seen) {
      if (old.endsAt > now && seen.size < MAX_VISITORS) break;
      seen.delete(key);
    }
    w = { count: 0, endsAt: now + windowMs };
    seen.set(visitor, w);
  }
  if (w.count >= limit) {
    // One line per visitor and window: enough to notice, too few to flood the log.
    if (!w.refused) securityLog('rate_limited', { limit: name });
    w.refused = true;
    return { ok: false, retryAfter: seconds(w.endsAt - now) };
  }
  w.count += 1;
  return { ok: true, retryAfter: 0 };
}

function sharedStore(): { url: string; token: string } | null {
  const { KV_REST_API_URL, KV_REST_API_TOKEN, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = process.env;
  const [url, token] = KV_REST_API_URL && KV_REST_API_TOKEN
    ? [KV_REST_API_URL, KV_REST_API_TOKEN]
    : [UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN];
  return url?.startsWith('https://') && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

/** The store never receives the visitor's address, only a keyed hash of it. */
async function hashed(visitor: string, secret: string): Promise<string> {
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', text.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sum = new Uint8Array(await crypto.subtle.sign('HMAC', key, text.encode(visitor)));
  return Array.from(sum.subarray(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function countInStore(
  store: { url: string; token: string }, name: string, visitor: string, { limit, windowMs }: Limit,
): Promise<LimitResult> {
  const key = `rl:${name}:${windowMs}:${await hashed(visitor, store.token)}`;
  const res = await fetch(`${store.url}/multi-exec`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${store.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([['SET', key, '0', 'PX', String(windowMs), 'NX'], ['INCR', key], ['PTTL', key]]),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error('store status');
  const answer = await res.json();
  const count = answer?.[1]?.result;
  const left = answer?.[2]?.result;
  if (typeof count !== 'number' || typeof left !== 'number') throw new Error('store answer');
  return count <= limit ? { ok: true, retryAfter: 0 } : { ok: false, retryAfter: seconds(left > 0 ? left : windowMs) };
}

/** Counts one request by this visitor against the named limit. */
export async function rateLimit(req: Request, name: string, limit: Limit): Promise<LimitResult> {
  const visitor = clientIp(req);
  const effective = visitor === UNKNOWN_VISITOR ? { ...limit, limit: limit.limit * UNKNOWN_FACTOR } : limit;

  const local = countInMemory(name, visitor, effective);
  const store = sharedStore();
  if (!local.ok || !store || Date.now() < storePausedUntil) return local;
  try {
    return await countInStore(store, name, visitor, effective);
  } catch {
    // Do not make every customer wait for a store that is down: leave it alone for a while.
    storePausedUntil = Date.now() + STORE_PAUSE_MS;
    securityLog('rate_store_down', { limit: name });
    return local;
  }
}

export function tooMany(retryAfter: number): Response {
  return Response.json({ error: 'rate' }, { status: 429, headers: { 'Retry-After': String(retryAfter), 'Cache-Control': 'no-store' } });
}
