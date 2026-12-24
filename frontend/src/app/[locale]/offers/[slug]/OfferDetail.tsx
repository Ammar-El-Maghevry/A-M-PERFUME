'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bottle } from '@/components/store/Bottle';
import { BundleFilm } from '@/components/store/Film';
import { BagIcon, WhatsAppIcon } from '@/components/store/Icons';
import { NameMark } from '@/components/store/NameMark';
import { Quantity } from '@/components/store/Quantity';
import { useAddToCart } from '@/components/store/useAddToCart';
import { useBuyNow } from '@/components/store/useBuyNow';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import { bundleCopy, contentsOf, type Bundle } from '@/lib/store/bundles';
import { brandOf, productText, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';

export function OfferDetail({ bundle, locale, dict }: { bundle: Bundle; locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const b = bundleCopy(locale);
  const add = useAddToCart();
  const buy = useBuyNow(locale);
  const [qty, setQty] = useState(1);
  const name = productName(bundle, locale);
  const soldOut = bundle.stock < 1;

  return (
    <section className="st-product">
      <div className="st-gallery"><BundleFilm bundle={bundle} locale={locale} /></div>
      <div className="st-buy">
        <h1>{name}</h1>
        <p className="st-buy-price">{formatPrice(bundle.price, locale)} <span>{currency(locale)}</span></p>
        <p className="st-offer-free">{b.freeDelivery}</p>
        <p className="st-buy-text">{b.each}</p>
        <ul className="st-offer-parts" aria-label={b.inside}>
          {bundle.parts.map((p) => (
            <li key={p.id}>
              <Link href={`/${locale}/products/${p.slug}`}>
                <span><Bottle slug={p.slug} sizes="64px" /></span>
                <div>
                  <small>{locale === 'ar' ? brandOf(p)!.ar : brandOf(p)!.name}</small>
                  <b>{productName(p, locale)}</b>
                  <p>{productText(p, locale).description}</p>
                </div>
                <NameMark slug={p.slug} locale={locale} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="st-buy-more">
          <Quantity value={qty} max={Math.max(1, bundle.stock)} onChange={setQty} locale={locale} />
          <a className="st-btn st-btn-line" href={whatsappOrder(c.waMsg(`${name} (${contentsOf(bundle, locale)})`, qty))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.whatsapp}</a>
        </div>
        <div className="st-buy-bar">
          <p className="st-price">{formatPrice(bundle.price * qty, locale)} <span>{currency(locale)}</span></p>
          <button type="button" className="st-btn st-btn-line" disabled={soldOut} aria-label={c.add} onClick={() => add(bundle, qty)}><BagIcon /><span>{c.add}</span></button>
          <button type="button" className="st-btn st-btn-solid" disabled={soldOut} onClick={() => buy(bundle, qty)}>{soldOut ? dict.product.outOfStock : c.buyNow}</button>
        </div>
        <p className="st-muted">{dict.product.payment}</p>
      </div>
    </section>
  );
}
