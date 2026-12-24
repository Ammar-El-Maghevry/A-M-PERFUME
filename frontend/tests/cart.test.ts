import { describe, expect, it, vi } from 'vitest';
import { BUNDLES } from '@/lib/store/bundles';

// The cart is only kept where there is browser storage, and Node has none.
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
const { useCart } = await import('@/store/cartStore');

const merge = (items: unknown) => useCart.persist.getOptions().merge!({ items }, useCart.getState()).items;

describe('saved cart', () => {
  it('keeps the offers when the page opens again', () => {
    const items = BUNDLES.map((b) => ({ productId: b.id, size: '10ml', quantity: 2 }));
    expect(merge(items)).toEqual(items);
  });

  it('drops what the shop does not sell', () => {
    expect(merge([{ productId: 999999, size: '10ml', quantity: 1 }, { productId: BUNDLES[0].id, size: '1ml', quantity: 1 }, null])).toEqual([]);
  });
});
