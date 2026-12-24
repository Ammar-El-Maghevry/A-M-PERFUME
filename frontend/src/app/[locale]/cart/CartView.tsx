'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LogoMark } from '@/components/store/BrandLogo';
import { LineBottles, LineName } from '@/components/store/Bundle';
import { Quantity } from '@/components/store/Quantity';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import { bundleCopy, deliversFree } from '@/lib/store/bundles';
import { checkoutCopy } from '@/lib/store/checkout';
import { cartLines } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { useCart } from '@/store/cartStore';

export function CartView({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const k = checkoutCopy(locale);
  const { items, updateQty, remove } = useCart();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <section className="st-page" />;

  const lines = cartLines(items);
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const money = (n: number) => `${formatPrice(n, locale)} ${currency(locale)}`;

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
            {lines.map(({ key, product, size, price, quantity }) => (
              <li key={key}>
                <span className="st-thumb"><LineBottles product={product} sizes="60px" /></span>
                <div>
                  <LineName product={product} size={size} locale={locale} />
                  <p className="st-price">{money(price * quantity)}</p>
                  <div className="st-line-actions">
                    <Quantity value={quantity} max={product.stock} onChange={(n) => updateQty(product.id, size, n)} locale={locale} />
                    <button type="button" className="st-link" onClick={() => remove(product.id, size)}>{c.remove}</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="st-sum">
            <p className="st-sum-row"><span>{k.delivery}</span><span>{deliversFree(lines) ? bundleCopy(locale).free : k.later}</span></p>
            <p className="st-sum-row st-sum-total"><span>{k.total}</span><span>{money(total)}</span></p>
            <Link href={`/${locale}/checkout`} className="st-btn st-btn-solid">{c.checkout}</Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
