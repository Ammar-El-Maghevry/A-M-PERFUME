'use client';

import type { Size } from '@/lib/store/brands';
import type { SaleItem } from '@/lib/store/content';
import { isLine, useCart } from '@/store/cartStore';
import { useCartUi } from '@/store/cartUi';

/** Adds without going past the available stock, then opens the cart to confirm. */
export function useAddToCart() {
  const add = useCart((s) => s.add);
  const setOpen = useCartUi((s) => s.setOpen);
  return (product: SaleItem, quantity = 1, size: Size = product.offers[0][0]) => {
    const inCart = useCart.getState().items.find((i) => isLine(i, product.id, size))?.quantity ?? 0;
    const allowed = Math.min(quantity, product.stock - inCart);
    if (allowed > 0) add(product.id, size, allowed);
    setOpen(true);
  };
}
