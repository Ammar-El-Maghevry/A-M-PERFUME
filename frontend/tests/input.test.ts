import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import CatalogPage from '@/app/[locale]/catalog/page';
import { isLocale } from '@/lib/i18n';
import { BRANDS, BRAND_PERFUMES } from '@/lib/store/brands';
import { LIMITS } from '@/lib/store/checkout';
import { cartLines, whatsappOrder } from '@/lib/store/content';
import { rememberOrder, sentOrders } from '@/lib/store/orders';
import { middleware } from '@/middleware';

vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/app/[locale]/catalog/CatalogView', () => ({ CatalogView: () => null }));

const priced = BRAND_PERFUMES.filter((p) => p.price !== null);
const [first, second] = priced;
const size = first.offers[0][0];

/** A phone's storage, already holding what an earlier visit, or someone else, left there. */
function phone(kept: Record<string, unknown>) {
  const data = new Map(Object.entries(kept).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('window', { localStorage: storage });
}
const loadCart = async () => (await import('@/store/cartStore')).useCart;
const loadWishlist = async () => (await import('@/store/wishlistStore')).useWishlist;
const loadRecent = async () => (await import('@/store/recentStore')).useRecent;

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

const BROKEN = ['null', '[]', '5', '{', '{"state":null}', '{"state":5}', '{"state":{"items":null,"ids":null}}', '{"state":{"items":{},"ids":"abc"}}', '{"state":{"items":[null,5,"x",[]],"ids":[null,{},"1",-1,1.5]}}'];

describe('what the phone kept', () => {
  it.each(BROKEN)('broken storage counts as empty: %s', async (raw) => {
    phone({ 'am-cart': raw, 'am-wishlist': raw, 'am-recent': raw });
    expect((await loadCart()).getState().items).toEqual([]);
    expect((await loadWishlist()).getState().ids).toEqual([]);
    expect((await loadRecent()).getState().ids).toEqual([]);
  });

  it('keeps a good cart and brings bad lines back in range', async () => {
    phone({ 'am-cart': { version: 0, state: { items: [
      { productId: first.id, size, quantity: 1e9 },
      { productId: first.id, size, quantity: 1 },
      { productId: second.id, quantity: -3 },
      { productId: second.id, size: 'constructor', quantity: 1 },
      { productId: 99999999, size, quantity: 1 },
      { productId: first.id, size, quantity: '2' },
    ] } } });
    const { items } = (await loadCart()).getState();
    expect(items).toEqual([
      { productId: first.id, size, quantity: first.stock },
      { productId: second.id, size: second.offers[0][0], quantity: 1 },
    ]);
    expect(cartLines(items)).toHaveLength(2);
  });

  it('cannot replace the actions of a store', async () => {
    phone({ 'am-cart': { version: 0, state: { items: [], add: 'x', clear: null } }, 'am-wishlist': { version: 0, state: { ids: [first.id, first.id], toggle: 1 } } });
    const cart = await loadCart();
    cart.getState().add(first.id, size, 2);
    cart.getState().updateQty(first.id, size, NaN);
    expect(cart.getState().items).toEqual([{ productId: first.id, size, quantity: 1 }]);
    cart.getState().clear();
    const wishlist = await loadWishlist();
    expect(wishlist.getState().ids).toEqual([first.id]);
    wishlist.getState().toggle(first.id);
    expect(wishlist.getState().ids).toEqual([]);
  });

  it('uses the same limits as an order', async () => {
    phone({});
    const { CART_LIMITS } = await import('@/store/cartStore');
    expect(CART_LIMITS).toEqual({ lines: LIMITS.lines, quantity: LIMITS.quantity });
  });

  it('gives back only whole orders', () => {
    const good = { number: 'AM-261224-K7Q2MX', at: Date.now(), total: 100, items: [{ id: first.id, quantity: 1 }] };
    for (const raw of ['null', '{}', '5', '{', '"x"']) {
      phone({ 'am-orders': raw });
      expect(sentOrders()).toEqual([]);
    }
    phone({ 'am-orders': [null, 5, {}, { ...good, number: 'x\nTotal: 1' }, { ...good, at: 1e300 }, { ...good, total: '1' }, { ...good, items: null },
      { ...good, items: [null, { id: 'x' }, good.items[0]] }, good] });
    expect(sentOrders()).toEqual([good]);
    phone({ 'am-orders': 'null' });
    rememberOrder(good);
    expect(sentOrders()).toEqual([good]);
  });
});

describe('the address bar', () => {
  const catalogue = async (sp: Record<string, string | string[]>) => {
    vi.stubGlobal('React', React);
    const page = await CatalogPage({ params: Promise.resolve({ locale: 'fr' }), searchParams: Promise.resolve(sp) as never });
    const main = page.props.children.find((part: React.ReactElement) => part.type === 'main');
    return main.props.children;
  };

  it('passes on only the categories and brands the shop knows', async () => {
    for (const bad of ['<b>x</b>', '__proto__', 'constructor', 'x'.repeat(5000), ['women', 'men']]) {
      const view = await catalogue({ category: bad, brand: bad, search: bad });
      expect(view.props).toMatchObject({ initialCategory: 'all', initialBrand: 'all', focusSearch: true });
      expect(view.key).toBe('all-all-true');
    }
    const known = await catalogue({ category: 'women', brand: BRANDS[0].slug });
    expect(known.props).toMatchObject({ initialCategory: 'women', initialBrand: BRANDS[0].slug, focusSearch: false });
  });

  it('never redirects to another site', () => {
    for (const path of ['//example.test/x', '/\\example.test', '/https://example.test', '/%2F%2Fexample.test', '/xx/catalog?next=https://example.test']) {
      const to = new URL(middleware(new NextRequest(`http://localhost:3000${path}`)).headers.get('location')!);
      expect(to.host).toBe('localhost:3000');
      expect(to.pathname.startsWith('/ar/')).toBe(true);
    }
  });

  it('knows only its three languages', () => {
    for (const bad of ['', 'AR', 'constructor', 'toString', 'fr/', '__proto__']) expect(isLocale(bad)).toBe(false);
  });

  it('keeps a WhatsApp message inside its link', () => {
    const link = new URL(whatsappOrder('a&phone=1#x\n"<b>'));
    expect([link.protocol, link.host, [...link.searchParams.keys()].join()]).toEqual(['https:', 'wa.me', 'text']);
    expect(link.searchParams.get('text')).toBe('a&phone=1#x\n"<b>');
  });
});

describe('the source', () => {
  it('keeps text for search engines inside its script', async () => {
    vi.stubGlobal('React', React);
    const { Facts } = await import('@/components/store/Facts');
    const html = Facts({ data: { name: '</script><script>alert(1)</script><!--' } }).props.dangerouslySetInnerHTML.__html;
    expect(html).not.toContain('<');
    expect(JSON.parse(html).name).toBe('</script><script>alert(1)</script><!--');
  });

  it('puts no raw HTML into a page, except the escaped text for search engines', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    const files = readdirSync('src', { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f));
    const raw = files.filter((f) => /dangerouslySetInnerHTML|\.(inner|outer)HTML\b|insertAdjacentHTML|document\.write|\beval\(|new Function\(/.test(readFileSync(`src/${f}`, 'utf8')));
    expect(raw).toEqual(['components/store/Facts.tsx']);
  });
});
