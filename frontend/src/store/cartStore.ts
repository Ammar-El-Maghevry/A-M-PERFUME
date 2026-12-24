'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BRAND_PERFUMES, type Size } from '@/lib/store/brands';
import { findBundle } from '@/lib/store/bundles';
import { isId, savedList } from './saved';

export interface CartItem {
  productId: number;
  /** Missing in carts saved before sizes existed: those hold the perfume's first size. */
  size?: Size;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  add: (productId: number, size: Size, quantity?: number) => void;
  remove: (productId: number, size: Size) => void;
  updateQty: (productId: number, size: Size, quantity: number) => void;
  clear: () => void;
}

/** The same limits as an order. Written here so that every page does not load the checkout's texts. */
export const CART_LIMITS = { lines: 60, quantity: 20 };

/** A perfume, or an offer of several. */
const perfume = (id: number) => BRAND_PERFUMES.find((p) => p.id === id) ?? findBundle(id);
const firstSize = (id: number) => perfume(id)?.offers[0]?.[0];
/** A whole number from 1 to what the shop has. */
const allowed = (id: number, quantity: number) =>
  Math.max(1, Math.min(Math.floor(quantity) || 1, perfume(id)?.stock ?? CART_LIMITS.quantity, CART_LIMITS.quantity));
/** Two sizes of one perfume are two lines. */
export const isLine = (i: CartItem, productId: number, size: Size) =>
  i.productId === productId && (i.size ?? firstSize(productId)) === size;

/** The cart kept on the phone can be old or edited there: a bad line is dropped and a bad quantity brought back in range. */
function savedItems(saved: unknown): CartItem[] {
  const items: CartItem[] = [];
  for (const raw of savedList(saved, 'items')) {
    const { productId, size, quantity } = (raw ?? {}) as Partial<CartItem>;
    if (!isId(productId) || typeof quantity !== 'number') continue;
    const known = size === undefined ? firstSize(productId) : perfume(productId)?.offers.find(([s]) => s === size)?.[0];
    if (!known || items.some((i) => isLine(i, productId, known))) continue;
    items.push({ productId, size: known, quantity: allowed(productId, quantity) });
  }
  return items.slice(0, CART_LIMITS.lines);
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (productId, size, quantity = 1) =>
        set(({ items }) => ({
          items: items.some((i) => isLine(i, productId, size))
            ? items.map((i) => (isLine(i, productId, size) ? { ...i, quantity: allowed(productId, i.quantity + quantity) } : i))
            : [...items, { productId, size, quantity: allowed(productId, quantity) }],
        })),
      remove: (productId, size) => set(({ items }) => ({ items: items.filter((i) => !isLine(i, productId, size)) })),
      updateQty: (productId, size, quantity) =>
        set(({ items }) => ({
          items: items.map((i) => (isLine(i, productId, size) ? { ...i, quantity: allowed(productId, quantity) } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: 'am-cart', merge: (saved, now) => ({ ...now, items: savedItems(saved) }) },
  ),
);
