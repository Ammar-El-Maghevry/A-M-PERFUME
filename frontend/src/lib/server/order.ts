import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { isLocale, labelled, productName, type Locale } from '@/lib/i18n';
import { bundleCopy, deliversFree, findBundle } from '@/lib/store/bundles';
import { checkoutCopy, LIMITS, payApps, type AppKey } from '@/lib/store/checkout';
import type { Size } from '@/lib/store/brands';
import { cityOptions, OTHER_CITY } from '@/lib/store/cities';
import { findItem, isOnSale, lineDetail, whatsappOrder, type SaleItem } from '@/lib/store/content';
import { currency, formatPrice } from '@/lib/store/price';

/** Which part of an order was refused. The checkout turns it into a message for the customer. */
export type OrderProblem = 'invalid' | 'product' | 'quantity' | 'phone' | 'city' | 'map' | 'proof';

export class OrderError extends Error {
  constructor(readonly problem: OrderProblem) { super(problem); }
}

interface Line { product: SaleItem; size: Size; price: number; quantity: number }

export interface Order {
  locale: Locale;
  lines: Line[];
  total: number;
  name: string;
  phone: string;
  city: string;
  area: string;
  map: string;
  app: AppKey;
  /** Empty when the customer will send the screenshot in the chat. */
  proof: string;
}

const refuse = (problem: OrderProblem): never => { throw new OrderError(problem); };

/** An object holding exactly these keys, so a price or total sent by the browser is refused, not ignored. */
function fields(value: unknown, keys: string[], problem: OrderProblem = 'invalid'): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return refuse(problem);
  const found = Object.keys(value);
  if (found.length !== keys.length || !keys.every((k) => Object.hasOwn(value, k))) return refuse(problem);
  return value as Record<string, unknown>;
}

/** One line of plain text: a line break or hidden character could make a name look like another part of the order. */
function oneLine(value: unknown, max: number): string {
  if (typeof value !== 'string' || value.length > max) return refuse('invalid');
  return value.replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ').replace(/[\p{Cf}\p{Cs}\p{Co}]/gu, '').replace(/\s+/g, ' ').trim();
}

function readLines(value: unknown): Line[] {
  if (!Array.isArray(value) || !value.length || value.length > LIMITS.lines) return refuse('invalid');
  const lines = new Map<string, Line>();
  for (const raw of value) {
    const { id, size, quantity } = fields(raw, ['id', 'size', 'quantity']);
    const product = typeof id === 'number' ? findItem(id) ?? findBundle(id) : undefined;
    if (!product || !isOnSale(product)) return refuse('product');
    const offer = product.offers.find(([s]) => s === size);
    if (!offer || !Number.isSafeInteger(offer[1]) || offer[1] <= 0) return refuse('product');
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return refuse('quantity');
    const key = `${product.id}-${offer[0]}`;
    const together = (lines.get(key)?.quantity ?? 0) + quantity;
    if (together > LIMITS.quantity) return refuse('quantity');
    lines.set(key, { product, size: offer[0], price: offer[1], quantity: together });
  }
  return [...lines.values()];
}

/** The store's own Blob host, from the same settings the upload uses. */
function blobHost(): string | null {
  const id = process.env.BLOB_READ_WRITE_TOKEN?.split('_')[3] || process.env.BLOB_STORE_ID?.replace(/^store_/, '');
  return id && /^[a-z0-9]+$/i.test(id) ? `${id.toLowerCase()}.public.blob.vercel-storage.com` : null;
}

function readProof(value: unknown): string {
  if (value === '') return '';
  if (typeof value !== 'string' || value.length > 300) return refuse('proof');
  const link = /^https:\/\/([a-z0-9.-]+)\/proofs\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9-]{20,120}\.jpg$/.exec(value);
  return link && link[1] === blobHost() ? value : refuse('proof');
}

function readMap(value: unknown): string {
  if (value === '') return '';
  const link = typeof value === 'string' ? /^https:\/\/www\.google\.com\/maps\?q=(-?\d{1,2}\.\d{5}),(-?\d{1,3}\.\d{5})$/.exec(value) : null;
  return link && Math.abs(Number(link[1])) <= 90 && Math.abs(Number(link[2])) <= 180 ? link[0] : refuse('map');
}

/** Checks what the browser sent and takes every price from the catalogue. Throws OrderError. */
export function readOrder(body: unknown): Order {
  const b = fields(body, ['locale', 'items', 'name', 'phone', 'city', 'area', 'map', 'app', 'proof']);
  const { locale, phone, city } = b;
  if (typeof locale !== 'string' || !isLocale(locale)) return refuse('invalid');
  const lines = readLines(b.items);
  if (typeof phone !== 'string' || !/^\d{8}$/.test(phone)) return refuse('phone');
  if (typeof city !== 'string' || !cityOptions(locale).some((o) => o.value === city)) return refuse('city');
  const app = payApps(locale).find((a) => a.key === b.app) ?? refuse('invalid');
  return {
    locale, lines, phone, city, app: app.key,
    total: lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
    name: oneLine(b.name, LIMITS.name), area: oneLine(b.area, LIMITS.area), map: readMap(b.map), proof: readProof(b.proof),
  };
}

/** AM-261223-K7Q2MX: the date, then six random characters that are hard to confuse when read aloud. */
export function newOrderNumber(now = new Date()): string {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const tail = Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join('');
  return `AM-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${tail}`;
}

const CODE_LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const BULLET = '•';

/**
 * Copying a message can change its spaces and add or drop invisible marks, so neither counts.
 * Marks that turn the letters around do count: they could show 2100 as 0012.
 */
const plain = (text: string) => text.replace(/[\u200e\u200f\u061c\u2068\u2069\ufeff]/g, '').split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);

/** The code for the order number, lines and total. Null while no usable secret is set: orders work without it. */
function codeFor(signed: string[]): string | null {
  const secret = process.env.ORDER_SIGNING_SECRET ?? '';
  if (secret.length < 32) return null;
  const sum = createHmac('sha256', secret).update(`order-v1\n${signed.join('\n')}`).digest();
  const code = Array.from(sum.subarray(0, 8), (n) => CODE_LETTERS[n & 31]).join('');
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

/** Writes the WhatsApp message, in the customer's language. */
export function writeOrder(order: Order, number = newOrderNumber()): { number: string; total: number; message: string; link: string } {
  const { locale, lines, total } = order;
  const m = checkoutCopy(locale).msg;
  const say = (label: string, value: string) => labelled(label, value, locale);
  const money = (n: number) => `${formatPrice(n, locale)} ${currency(locale)}`;
  const app = payApps(locale).find((a) => a.key === order.app)!;
  const city = cityOptions(locale).find((o) => o.value === order.city)!.label;

  const signed = [
    `${m.head} ${number}`, '',
    ...lines.map((l) => say(`${BULLET} ${productName(l.product, locale)} (${lineDetail(l.product, l.size, locale)}) × ${l.quantity}`, money(l.price * l.quantity))),
    ...(deliversFree(lines) ? [say(checkoutCopy(locale).delivery, bundleCopy(locale).free)] : []),
    say(m.total, money(total)),
  ];
  const code = codeFor(plain(signed.join('\n')));
  const message = [
    ...signed, ...(code ? [say(m.code, code)] : []), '',
    ...(order.name ? [say(m.name, order.name)] : []), say(m.phone, order.phone),
    say(m.place, [order.city === OTHER_CITY && order.area ? '' : city, order.area].filter(Boolean).join(', ')),
    ...(order.map ? [say(m.map, order.map)] : []), '',
    say(m.paid, `${app.name} (${app.number.replace(/ /g, '')})`),
    order.proof ? say(m.proof, order.proof) : m.later,
  ].join('\n');
  return { number, total, message, link: whatsappOrder(message) };
}

/**
 * Tells whether the number, perfumes and total of a received message are still the ones the site wrote.
 * For the future admin panel only: never offer it to visitors, who could then try codes until one fits.
 */
export function verifyOrderMessage(message: string): 'genuine' | 'edited' | 'no-code' {
  const lines = plain(message);
  const labelsOf = (key: 'code' | 'total') => (['ar', 'fr', 'en'] as const).map((l) => plain(labelled(checkoutCopy(l).msg[key], '0', l))[0].slice(0, -1));
  const labels = labelsOf('code');
  const at = lines.findIndex((l) => labels.some((label) => l.startsWith(label)));
  if (at < 0) return 'no-code';
  const rest = lines.slice(at + 1);
  // The code covers only what is above it, so a perfume, total or second code below it was added.
  if (rest.some((l) => [BULLET, ...labels, ...labelsOf('total')].some((start) => l.startsWith(start)))) return 'edited';
  const given = Buffer.from(lines[at].slice(lines[at].indexOf(': ') + 2));
  const code = codeFor(lines.slice(0, at));
  if (!code) return 'no-code';
  const expected = Buffer.from(code);
  return given.length === expected.length && timingSafeEqual(given, expected) ? 'genuine' : 'edited';
}
