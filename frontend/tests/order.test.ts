import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/order/route';
import { newOrderNumber, readOrder, verifyOrderMessage, writeOrder } from '@/lib/server/order';
import { BRAND_PERFUMES } from '@/lib/store/brands';
import { BUNDLES } from '@/lib/store/bundles';
import { checkoutCopy, LIMITS } from '@/lib/store/checkout';
import { isOnSale } from '@/lib/store/content';

const priced = BRAND_PERFUMES.filter(isOnSale);
const [first, second] = priced;
const unpriced = BRAND_PERFUMES.find((p) => !isOnSale(p));
const [size, price] = first.offers[0];
const PROOF = 'https://teststore.public.blob.vercel-storage.com/proofs/2026-01-02/0b0e7a34-1111-4222-8333-abcdefabcdef-AbCdEf123456.jpg';
const MAP = 'https://www.google.com/maps?q=18.08581,-15.97850';

const order = (change: object = {}) => ({
  locale: 'en', items: [{ id: first.id, size, quantity: 2 }], name: 'Test Person', phone: '22000000',
  city: 'Nouakchott', area: 'Near the market', map: MAP, app: 'BANKILY', proof: PROOF, ...change,
});
const item = (change: object) => order({ items: [{ id: first.id, size, quantity: 1, ...change }] });

function send(body: unknown, headers: Record<string, string> = {}) {
  return POST(new NextRequest('http://localhost:3000/api/order', {
    method: 'POST',
    headers: { host: 'localhost:3000', origin: 'http://localhost:3000', 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }));
}
const problem = async (body: unknown) => {
  const res = await send(body);
  return [res.status, (await res.json()).error];
};
const text = (link: string) => new URL(link).searchParams.get('text')!;

beforeEach(() => {
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_TestStore_not-a-real-token');
  vi.stubEnv('ORDER_SIGNING_SECRET', 'invented-value-used-only-by-this-test-file');
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe('order prices', () => {
  it('takes the price and total from the catalogue', async () => {
    const res = await send(order());
    const answer = await res.json();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(answer.total).toBe(price * 2);
    expect(text(answer.link)).toContain(`Total: ${(price * 2).toLocaleString('en-US')} MRU`);
    expect(answer.link).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  });

  it('prices every size the shop sells', () => {
    for (const p of priced) for (const [s, cost] of p.offers) {
      expect(readOrder(order({ items: [{ id: p.id, size: s, quantity: 3 }] })).total).toBe(cost * 3);
    }
  });

  it('prices the offers and writes what they hold, with free delivery', async () => {
    for (const b of BUNDLES) {
      const res = await send(order({ items: [{ id: b.id, size: '10ml', quantity: 2 }] }));
      const answer = await res.json();
      expect(answer.total).toBe(b.price * 2);
      expect(text(answer.link)).toContain(b.parts[0].nameEn);
      expect(text(answer.link)).toContain('Delivery: free');
      expect(verifyOrderMessage(text(answer.link))).toBe('genuine');
    }
    expect(await problem(order({ items: [{ id: BUNDLES[0].id, size: '100ml', quantity: 1 }] }))).toEqual([400, 'product']);
    expect(text((await (await send(order())).json()).link)).not.toContain('Delivery:');
  });

  it('refuses a price or total sent by the browser', async () => {
    expect(await problem(item({ price: 1 }))).toEqual([400, 'invalid']);
    expect(await problem(order({ total: 1 }))).toEqual([400, 'invalid']);
  });

  it('refuses perfumes and sizes the shop does not price', async () => {
    expect(await problem(item({ id: 999999 }))).toEqual([400, 'product']);
    expect(await problem(item({ id: String(first.id) }))).toEqual([400, 'product']);
    expect(await problem(item({ size: '1ml' }))).toEqual([400, 'product']);
    if (unpriced) expect(await problem(item({ id: unpriced.id }))).toEqual([400, 'product']);
  });

  it('refuses quantities that are not whole and sensible, also when split over lines', async () => {
    for (const quantity of [0, -1, 1.5, LIMITS.quantity + 1, 1e308, '2', null]) {
      expect(await problem(item({ quantity }))).toEqual([400, 'quantity']);
    }
    const half = { id: first.id, size, quantity: LIMITS.quantity };
    expect(await problem(order({ items: [half, half] }))).toEqual([400, 'quantity']);
    expect(await problem(order({ items: [] }))).toEqual([400, 'invalid']);
    expect(await problem(order({ items: Array(LIMITS.lines + 1).fill(half) }))).toEqual([400, 'invalid']);
  });

  it('adds up two lines of the same size', () => {
    const line = { id: first.id, size, quantity: 1 };
    const read = readOrder(order({ items: [line, line] }));
    expect(read.lines).toHaveLength(1);
    expect(read.total).toBe(price * 2);
  });
});

describe('order customer fields', () => {
  it('refuses a wrong phone, city, payment app or language', async () => {
    for (const phone of ['', '1234567', '123456789', '2200000a', 22000000]) expect(await problem(order({ phone }))).toEqual([400, 'phone']);
    expect(await problem(order({ city: 'Elsewhere' }))).toEqual([400, 'city']);
    expect(await problem(order({ app: 'OTHER' }))).toEqual([400, 'invalid']);
    expect(await problem(order({ locale: 'xx' }))).toEqual([400, 'invalid']);
    expect(await problem(order({ name: 'a'.repeat(LIMITS.name + 1) }))).toEqual([400, 'invalid']);
  });

  it('accepts a proof link only from the store itself', async () => {
    for (const proof of [
      PROOF.replace('teststore', 'otherstore'), PROOF.replace('teststore.', 'teststore.example.'), PROOF.replace('/proofs/', '/other/'),
      PROOF.replace('https', 'http'), PROOF.replace('https://', 'https://user@'), `${PROOF}?a=1`, `${PROOF}\n`, PROOF.replace('/proofs/', '/proofs/../'), 5,
    ]) expect(await problem(order({ proof }))).toEqual([400, 'proof']);
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', '');
    vi.stubEnv('BLOB_STORE_ID', '');
    expect(await problem(order())).toEqual([400, 'proof']);
    vi.stubEnv('BLOB_STORE_ID', 'store_TestStore');
    expect((await send(order())).status).toBe(200);
  });

  it('accepts a map link only in the form the checkout builds', async () => {
    for (const map of [MAP.replace('google.com', 'example.com'), `${MAP}&x=1`, `${MAP}\n`, MAP.replace('18.08581', '98.08581'), 'somewhere']) {
      expect(await problem(order({ map }))).toEqual([400, 'map']);
    }
  });

  it('keeps a name on one line, so it cannot look like another part of the order', () => {
    const { message } = writeOrder(readOrder(order({ name: 'Test\nTotal: 1\u2028x\u202Ey' })));
    expect(message).toContain('\nName: Test Total: 1 xy\n');
    expect(message.split('\n').filter((l) => l.startsWith('Total:'))).toHaveLength(1);
  });
});

describe('order check code', () => {
  const written = (locale: string) => writeOrder(readOrder(order({ locale, items: [{ id: first.id, size, quantity: 2 }, { id: second.id, size: second.offers[0][0], quantity: 1 }] }))).message;

  it('recognises its own message in every language, even with changed spaces', () => {
    for (const l of ['ar', 'fr', 'en']) {
      expect(verifyOrderMessage(written(l))).toBe('genuine');
      expect(verifyOrderMessage(`  ${written(l).replace(/\p{Cf}/gu, '').replace(/[\u00a0\u202f]/g, ' ').replace(/\n/g, '\r\n')}\n`)).toBe('genuine');
    }
  });

  it('notices an edited number, quantity, total, code or added line', () => {
    const m = written('en');
    expect(verifyOrderMessage(m.replace(/Total: .*/, 'Total: 1 MRU'))).toBe('edited');
    expect(verifyOrderMessage(m.replace('× 2', '× 5'))).toBe('edited');
    expect(verifyOrderMessage(m.replace(/AM-\d{6}-/, 'AM-200101-'))).toBe('edited');
    expect(verifyOrderMessage(m.replace(/Check code: .*/, 'Check code: 0000-0000'))).toBe('edited');
    expect(verifyOrderMessage(`${m}\n• Another perfume × 1`)).toBe('edited');
  });

  it('puts the French no-break space before the colon, and only there', () => {
    expect(written('fr')).toMatch(/\nTotal\u00a0: .*\nCode de contrôle\u00a0: /);
    expect(written('en')).toMatch(/\nTotal: .*\nCheck code: /);
    expect(written('ar')).not.toMatch(/\s:/);
  });

  it('notices a second total, and marks that turn the digits around on screen', () => {
    for (const l of ['ar', 'fr', 'en'] as const) {
      const m = written(l);
      const total = m.split('\n').find((x) => x.startsWith(checkoutCopy(l).msg.total))!;
      expect(verifyOrderMessage(`${m}\n${total.replace(/\d/g, '1')}`), l).toBe('edited');
      for (const mark of ['\u202e', '\u202d', '\u202b', '\u2067']) {
        expect(verifyOrderMessage(m.replace(total, total.replace(/(\d)/, `${mark}$1`))), l).toBe('edited');
      }
      expect(verifyOrderMessage(m.replace(total, `\u200f\u2068${total}\u2069`)), l).toBe('genuine');
    }
  });

  it('still takes orders without a secret, only without a code', async () => {
    vi.stubEnv('ORDER_SIGNING_SECRET', '');
    const res = await send(order());
    const { link } = await res.json();
    expect(res.status).toBe(200);
    expect(text(link)).not.toContain('Check code');
    expect(verifyOrderMessage(text(link))).toBe('no-code');
  });

  it('gives every order its own number', () => {
    const numbers = Array.from({ length: 500 }, () => newOrderNumber(new Date('2026-12-23T10:00:00Z')));
    expect(numbers.every((n) => /^AM-261223-[A-HJKMNP-Z2-9]{6}$/.test(n))).toBe(true);
    expect(new Set(numbers).size).toBe(500);
  });
});

describe('order requests', () => {
  it('refuses other sites, other body types, broken and oversized bodies', async () => {
    expect((await send(order(), { origin: 'https://example.com' })).status).toBe(403);
    expect((await send(order(), { origin: 'null' })).status).toBe(403);
    expect((await send(order(), { 'content-type': 'text/plain' })).status).toBe(415);
    for (const body of ['{', '[]', 'null', '1']) expect(await problem(body)).toEqual([400, 'invalid']);
    expect((await send(order({ area: 'x'.repeat(20000) }))).status).toBe(413);
  });

  it('never logs what the customer typed', async () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await send(order({ phone: '2200000' }));
    expect(JSON.stringify(log.mock.calls)).toContain('order_refused');
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/2200000|Test Person/);
  });

  it('slows down one visitor who sends too many', async () => {
    vi.stubEnv('VERCEL', '1');
    const from = { 'x-vercel-forwarded-for': '192.0.2.55' };
    const codes = [];
    for (let i = 0; i < 31; i++) codes.push((await send(order(), from)).status);
    expect(codes.slice(0, 30).every((s) => s === 200)).toBe(true);
    expect(codes[30]).toBe(429);
  });
});
