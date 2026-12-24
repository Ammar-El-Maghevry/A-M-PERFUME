'use client';

import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import type { Dict } from '@/lib/dict';
import { labelled, productName, type Locale } from '@/lib/i18n';
import { bottleOf } from '@/lib/store/bottles';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, isOnSale, sizeLabel, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { useWishlist } from '@/store/wishlistStore';
import { Bottle } from './Bottle';
import { BagIcon, HeartIcon, WhatsAppIcon } from './Icons';
import { Price } from './Price';
import { useAddToCart } from './useAddToCart';
import { useBuyNow } from './useBuyNow';

interface StoreCardProps {
  product: StoreItem;
  locale: Locale;
  dict: Dict;
}

/** A perfume with its price beside it, and both ways to take it: straight to checkout, or into the cart. */
export function StoreCard({ product, locale, dict }: StoreCardProps) {
  const c = getCopy(locale);
  const add = useAddToCart();
  const buy = useBuyNow(locale);
  const toggle = useWishlist((s) => s.toggle);
  const inWishlist = useWishlist((s) => s.ids.includes(product.id));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wished = mounted && inWishlist;
  const name = productName(product, locale);
  const brand = brandOf(product)!;
  // Outside, two prices are enough: the 100 ml bottle (or the only full one) and the 10 ml.
  const main = product.offers.find(([s]) => s === '100ml') ?? product.offers[0];
  const shown = [main, ...product.offers.filter((o) => o[0] === '10ml' && o !== main)];
  const soldOut = isOnSale(product) && product.stock < 1;

  return (
    <article className="st-card" style={{ '--glow': bottleOf(product.slug).mist } as CSSProperties}>
      <div className="st-tile"><Bottle slug={product.slug} sizes="(min-width: 900px) 190px, 38vw" /></div>
      <p className="st-kicker">{locale === 'ar' ? brand.ar : brand.name}</p>
      <h3 className="st-card-name"><Link href={`/${locale}/products/${product.slug}`}>{name}</Link></h3>
      <p className="st-card-meta">{term(product.family, locale)}</p>
      {isOnSale(product) ? (
        <>
          <ul className="st-card-prices">{shown.map((o) => <li key={o[0]}><small>{o[0] === 'full' ? c.theBottle : o[0] === 'set' ? c.theSet : sizeLabel(o[0], locale)}</small><span className="st-price"><Price offer={o} locale={locale} /></span></li>)}</ul>
          <div className="st-card-foot">
            <button type="button" className="st-card-buy" disabled={soldOut} aria-label={labelled(c.buyNow, name, locale)} onClick={() => buy(product, 1, main[0])}>{soldOut ? dict.product.outOfStock : c.buyNow}</button>
            <button type="button" className="st-card-add" disabled={soldOut} aria-label={labelled(c.add, name, locale)} onClick={() => add(product, 1, main[0])}><BagIcon /></button>
          </div>
        </>
      ) : (
        <a className="st-card-ask" href={whatsappOrder(c.waAsk(name))} target="_blank" rel="noopener noreferrer" aria-label={labelled(c.askWa, name, locale)}><WhatsAppIcon />{c.askWa}</a>
      )}
      <button type="button" className="st-card-wish" aria-pressed={wished} aria-label={labelled(dict.product.addToWishlist, name, locale)} onClick={() => toggle(product.id)}>
        <HeartIcon on={wished} />
      </button>
    </article>
  );
}
