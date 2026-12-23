'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bottle } from '@/components/store/Bottle';
import { LogoMark } from '@/components/store/BrandLogo';
import { Quantity } from '@/components/store/Quantity';
import { findProduct } from '@/lib/data';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import { checkoutCopy } from '@/lib/store/checkout';
import { getCopy } from '@/lib/store/copy';
import { formatPrice } from '@/lib/store/price';
import { useCart } from '@/store/cartStore';

export function CartView({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const k = checkoutCopy(locale);
  const { items, updateQty, remove } = useCart();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <section className="st-page" />;

  const lines = items.flatMap((i) => {
    const product = findProduct(i.productId);
    return product ? [{ product, quantity: i.quantity }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const money = (n: number) => `${formatPrice(n, locale)} ${dict.common.currency}`;

  if (!lines.length) {
    return (
      <section className="st-page">
        <div className="st-wrap st-blank">
          <LogoMark level={0.08} />
          <p>{c.cartEmpty}</p>
          <Link href={`/${locale}/catalog`} className="st-btn st-btn-solid">{k.shop}</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="st-page">
      <div className="st-wrap">
        <h1>{c.cartTitle}</h1>
        <div className="st-split">
          <ul className="st-lines">
            {lines.map(({ product, quantity }) => (
              <li key={product.id}>
                <span className="st-thumb"><Bottle slug={product.slug} sizes="60px" /></span>
                <div>
                  <Link href={`/${locale}/products/${product.slug}`}>{productName(product, locale)}</Link>
                  <p className="st-price">{money(product.price * quantity)}</p>
                  <div className="st-line-actions">
                    <Quantity value={quantity} max={product.stock} onChange={(n) => updateQty(product.id, n)} locale={locale} />
                    <button type="button" className="st-link" onClick={() => remove(product.id)}>{c.remove}</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="st-sum">
            <p className="st-sum-row"><span>{k.delivery}</span><span>{k.later}</span></p>
            <p className="st-sum-row st-sum-total"><span>{k.total}</span><span>{money(total)}</span></p>
            <Link href={`/${locale}/checkout`} className="st-btn st-btn-solid">{c.checkout}</Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
