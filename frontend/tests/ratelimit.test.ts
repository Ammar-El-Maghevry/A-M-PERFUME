import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const MINUTE = 60_000;
const START = new Date('2030-01-01T00:00:00Z');
const from = (ip: string, extra: Record<string, string> = {}) =>
  new Request('http://localhost/api/x', { method: 'POST', headers: { 'x-vercel-forwarded-for': ip, 'x-real-ip': ip, ...extra } });

let lib: typeof import('@/lib/server/rate-limit');
let ips: typeof import('@/lib/server/client-ip');
const fetchMock = vi.fn();

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: START });
  vi.stubEnv('VERCEL', '1');
  for (const k of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) vi.stubEnv(k, '');
  vi.stubGlobal('fetch', fetchMock.mockReset());
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.resetModules();
  lib = await import('@/lib/server/rate-limit');
  ips = await import('@/lib/server/client-ip');
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const advance = (ms: number) => vi.setSystemTime(Date.now() + ms);

describe('counting in memory', () => {
  const two = { limit: 2, windowMs: MINUTE };

  it('refuses past the limit, says when to retry, then allows again', async () => {
    const req = from('203.0.113.1');
    expect((await lib.rateLimit(req, 'a', two)).ok).toBe(true);
    expect((await lib.rateLimit(req, 'a', two)).ok).toBe(true);
    advance(20_000);
    expect(await lib.rateLimit(req, 'a', two)).toEqual({ ok: false, retryAfter: 40 });
    advance(40_000);
    expect((await lib.rateLimit(req, 'a', two)).ok).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('logs a refused visitor once per window, without the address', async () => {
    for (let n = 0; n < 9; n++) await lib.rateLimit(from('203.0.113.1'), 'a', two);
    const lines = vi.mocked(console.warn).mock.calls.map(String);
    expect(lines.filter((l) => l.includes('rate_limited'))).toHaveLength(1);
    expect(lines.join()).not.toContain('203.0.113.1');
  });

  it('counts visitors and named limits apart', async () => {
    const one = { limit: 1, windowMs: MINUTE };
    expect((await lib.rateLimit(from('203.0.113.1'), 'a', one)).ok).toBe(true);
    expect((await lib.rateLimit(from('203.0.113.2'), 'a', one)).ok).toBe(true);
    expect((await lib.rateLimit(from('203.0.113.1'), 'b', one)).ok).toBe(true);
    expect((await lib.rateLimit(from('203.0.113.1'), 'a', one)).ok).toBe(false);
  });

  it('forgets the oldest visitor once full, so memory stays bounded', async () => {
    const one = { limit: 1, windowMs: MINUTE };
    const ip = (n: number) => `10.0.${n >> 8}.${n & 255}`;
    for (let n = 0; n < lib.MAX_VISITORS; n++) await lib.rateLimit(from(ip(n)), 'a', one);
    expect((await lib.rateLimit(from(ip(0)), 'a', one)).ok).toBe(false);
    await lib.rateLimit(from('203.0.113.9'), 'a', one);
    expect((await lib.rateLimit(from(ip(1)), 'a', one)).ok).toBe(false);
    expect((await lib.rateLimit(from(ip(0)), 'a', one)).ok).toBe(true);
  });

  it('answers 429 with Retry-After', () => {
    const res = lib.tooMany(40);
    expect(res.status).toBe(429);
    expect(res.headers.get('retry-after')).toBe('40');
  });
});

describe('who the visitor is', () => {
  it('ignores headers a visitor can write', async () => {
    const one = { limit: 1, windowMs: MINUTE };
    const forged = (v: string) => from('203.0.113.1', { 'x-forwarded-for': v, 'cf-connecting-ip': v, 'true-client-ip': v, forwarded: `for=${v}` });
    expect((await lib.rateLimit(forged('198.51.100.1'), 'a', one)).ok).toBe(true);
    expect((await lib.rateLimit(forged('198.51.100.2'), 'a', one)).ok).toBe(false);
  });

  it('trusts no header outside Vercel, and still limits', async () => {
    vi.stubEnv('VERCEL', '');
    expect(ips.clientIp(from('203.0.113.1'))).toBe(ips.UNKNOWN_VISITOR);
    const one = { limit: 1, windowMs: MINUTE };
    for (let n = 0; n < lib.UNKNOWN_FACTOR; n++) expect((await lib.rateLimit(from(`203.0.113.${n}`), 'a', one)).ok).toBe(true);
    expect((await lib.rateLimit(from('203.0.113.99'), 'a', one)).ok).toBe(false);
  });

  it('puts one IPv6 line and every spelling of an address under one key', () => {
    expect(ips.normaliseIp('2001:DB8:0:1::1')).toBe('2001:db8:0:1::/64');
    expect(ips.normaliseIp('2001:db8:0000:0001:ffff:1:2:3')).toBe('2001:db8:0:1::/64');
    expect(ips.normaliseIp('::ffff:203.0.113.1')).toBe('203.0.113.1');
    for (const bad of ['', 'x', '999.1.1.1', '1::2::3', '1:2:3', 'a'.repeat(5000)]) expect(ips.normaliseIp(bad)).toBeNull();
  });
});

describe('optional shared store', () => {
  const one = { limit: 1, windowMs: MINUTE };
  const reply = (count: number, left: number) => Response.json([{ result: null }, { result: count }, { result: left }]);
  beforeEach(() => {
    vi.stubEnv('KV_REST_API_URL', 'https://store.invalid');
    vi.stubEnv('KV_REST_API_TOKEN', 'test-value');
  });

  it('refuses when other instances already used the limit, without sending the address', async () => {
    fetchMock.mockResolvedValue(reply(2, 12_000));
    expect(await lib.rateLimit(from('203.0.113.1'), 'a', one)).toEqual({ ok: false, retryAfter: 12 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://store.invalid/multi-exec');
    expect(init.body).not.toContain('203.0.113.1');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it.each([
    ['unreachable', () => Promise.reject(new Error('down'))],
    ['failing', () => Promise.resolve(new Response('', { status: 500 }))],
    ['answering nonsense', () => Promise.resolve(Response.json({ error: 'x' }))],
  ])('keeps limiting from memory when the store is %s, and stops calling it for a while', async (_n, answer) => {
    fetchMock.mockImplementation(answer);
    const req = from('203.0.113.1');
    expect((await lib.rateLimit(req, 'a', one)).ok).toBe(true);
    expect((await lib.rateLimit(req, 'a', one)).ok).toBe(false);
    await lib.rateLimit(from('203.0.113.2'), 'a', one);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    advance(30_000);
    await lib.rateLimit(from('203.0.113.3'), 'a', one);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('never sends the token over plain http', async () => {
    vi.stubEnv('KV_REST_API_URL', 'http://store.invalid');
    await lib.rateLimit(from('203.0.113.1'), 'a', one);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

it('robots keeps crawlers off the API without naming the admin panel', async () => {
  const text = JSON.stringify((await import('@/app/robots')).default());
  expect(text).toContain('/api/');
  expect(text).not.toContain('admin');
});
