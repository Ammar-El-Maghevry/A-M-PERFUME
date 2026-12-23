'use client';

import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/data';
import type { Locale } from '@/lib/i18n';
import { useCart } from '@/store/cartStore';

/** Puts the perfume in the cart, unless it is there already, and goes straight to checkout. */
export function useBuyNow(locale: Locale) {
  const router = useRouter();
  return (product: Product, quantity?: number) => {
    const { items, add, updateQty } = useCart.getState();
    if (!items.some((i) => i.productId === product.id)) add(product.id, quantity);
    else if (quantity) updateQty(product.id, quantity);
    router.push(`/${locale}/checkout`);
  };
}
