'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BRAND_PERFUMES, type Size } from '@/lib/store/brands';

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

const firstSize = (id: number) => BRAND_PERFUMES.find((p) => p.id === id)?.offers[0]?.[0];
/** Two sizes of one perfume are two lines. */
export const isLine = (i: CartItem, productId: number, size: Size) =>
  i.productId === productId && (i.size ?? firstSize(productId)) === size;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (productId, size, quantity = 1) =>
        set(({ items }) => ({
          items: items.some((i) => isLine(i, productId, size))
            ? items.map((i) => (isLine(i, productId, size) ? { ...i, quantity: i.quantity + quantity } : i))
            : [...items, { productId, size, quantity }],
        })),
      remove: (productId, size) => set(({ items }) => ({ items: items.filter((i) => !isLine(i, productId, size)) })),
      updateQty: (productId, size, quantity) =>
        set(({ items }) => ({
          items: items.map((i) => (isLine(i, productId, size) ? { ...i, quantity: Math.max(1, quantity) } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: 'am-cart' },
  ),
);
