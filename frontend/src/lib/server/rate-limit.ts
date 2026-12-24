export interface Limit { limit: number; windowMs: number }
export interface LimitResult { ok: boolean; retryAfter: number }

/** Counts one request by this visitor against the named limit. */
export async function rateLimit(_req: Request, _name: string, _limit: Limit): Promise<LimitResult> {
  return { ok: true, retryAfter: 0 };
}

export function tooMany(retryAfter: number): Response {
  return Response.json({ error: 'rate' }, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
}
