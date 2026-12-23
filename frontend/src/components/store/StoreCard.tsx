'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, isOnSale, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { formatPrice } from '@/lib/store/price';
import { useWishlist } from '@/store/wishlistStore';
import { Bottle } from './Bottle';
import { BagIcon, HeartIcon, WhatsAppIcon } from './Icons';
import { useAddToCart } from './useAddToCart';

interface StoreCardProps {
  product: StoreItem;
  locale: Locale;
  dict: Dict;
}

export function StoreCard({ product, locale, dict }: StoreCardProps) {
  const c = getCopy(locale);
  const add = useAddToCart();
  const toggle = useWishlist((s) => s.toggle);
  const inWishlist = useWishlist((s) => s.ids.includes(product.id));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wished = mounted && inWishlist;
  const name = productName(product, locale);
  const brand = brandOf(product);

  return (
    <article className="st-card">
      <div className="st-tile">
        <Bottle slug={product.slug} sizes="(min-width: 900px) 190px, 38vw" />
        {product.limited && <span className="st-tag">{c.limited}</span>}
      </div>
      <p className="st-kicker">{brand ? (locale === 'ar' ? brand.ar : brand.name) : 'A&M'}</p>
      <h3 className="st-card-name"><Link href={`/${locale}/products/${product.slug}`}>{name}</Link></h3>
      <p className="st-card-meta">{term(product.family, locale)}</p>
      <div className="st-card-foot">
        {isOnSale(product) ? (
          <>
            <p className="st-price">{formatPrice(product.price, locale)} <span>{dict.common.currency}</span></p>
            <button
              type="button"
              className="st-card-add"
              disabled={product.stock < 1}
              aria-label={`${product.stock < 1 ? dict.product.outOfStock : c.add}: ${name}`}
              onClick={() => add(product)}
            >
              <BagIcon />
            </button>
          </>
        ) : (
          <a className="st-card-ask" href={whatsappOrder(c.waAsk(name))} target="_blank" rel="noopener noreferrer" aria-label={`${c.askWa}: ${name}`}>
            <WhatsAppIcon />{c.askWa}
          </a>
        )}
      </div>
      {isOnSale(product) && (
        <button type="button" className="st-card-wish" aria-pressed={wished} aria-label={`${dict.product.addToWishlist}: ${name}`} onClick={() => toggle(product.id)}>
          <HeartIcon on={wished} />
        </button>
      )}
    </article>
  );
}
