'use client';

import type { Product } from '@/lib/data';
import { useCart } from '@/store/cartStore';
import { useCartUi } from '@/store/cartUi';

/** Adds without going past the available stock, then opens the cart to confirm. */
export function useAddToCart() {
  const add = useCart((s) => s.add);
  const setOpen = useCartUi((s) => s.setOpen);
  return (product: Product, quantity = 1) => {
    const inCart = useCart.getState().items.find((i) => i.productId === product.id)?.quantity ?? 0;
    const allowed = Math.min(quantity, product.stock - inCart);
    if (allowed > 0) add(product.id, allowed);
    setOpen(true);
  };
}
