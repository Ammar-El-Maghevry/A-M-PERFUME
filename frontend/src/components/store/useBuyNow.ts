'use client';

import { useRouter } from 'next/navigation';
import type { Locale } from '@/lib/i18n';
import type { Size } from '@/lib/store/brands';
import type { SaleItem } from '@/lib/store/content';
import { isLine, useCart } from '@/store/cartStore';

/** Puts the perfume in the cart, unless it is there already, and goes straight to checkout. */
export function useBuyNow(locale: Locale) {
  const router = useRouter();
  return (product: SaleItem, quantity?: number, size: Size = product.offers[0][0]) => {
    const { items, add, updateQty } = useCart.getState();
    if (!items.some((i) => isLine(i, product.id, size))) add(product.id, size, quantity);
    else if (quantity) updateQty(product.id, size, quantity);
    router.push(`/${locale}/checkout`);
  };
}
