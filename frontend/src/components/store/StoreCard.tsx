'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties, type PointerEvent } from 'react';
import type { Dict } from '@/lib/dict';
import { formatPrice, productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, isOnSale, photoOf, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { STAGE } from '@/lib/store/palette';
import { useWishlist } from '@/store/wishlistStore';
import { BagIcon, HeartIcon } from './Icons';
import { useAddToCart } from './useAddToCart';

interface StoreCardProps {
  product: StoreItem;
  locale: Locale;
  dict: Dict;
}

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
  e.currentTarget.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
}

function settle(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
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
    <article className="st-card" data-photo={product.image ? 'real' : undefined} onPointerMove={tilt} onPointerLeave={settle} style={{ '--bg': STAGE[product.hue].bg } as CSSProperties}>
      <div className="st-card-photo">
        <Image src={photoOf(product)} alt="" fill sizes="(min-width: 1024px) 30vw, 50vw" />
        {product.limited && <span className="st-tag">{c.limited}</span>}
      </div>
      <h3 className="st-card-name">
        <Link href={`/${locale}/products/${product.slug}`}>{name}</Link>
      </h3>
      <p className="st-card-meta">{brand ? `${brand.name}${locale === 'ar' ? '، ' : ', '}` : ''}{term(product.family, locale)}</p>
      {isOnSale(product) ? (
        <>
          <p className="st-price">{formatPrice(product.price, locale)} <span>{dict.common.currency}</span></p>
          <button
            type="button"
            className="st-card-wish"
            aria-pressed={wished}
            aria-label={`${dict.product.addToWishlist}: ${name}`}
            onClick={() => toggle(product.id)}
          >
            <HeartIcon on={wished} />
          </button>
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
        <a className="st-card-ask" href={whatsappOrder(c.waAsk(product.nameFr))} target="_blank" rel="noopener noreferrer" aria-label={`${c.askWa}: ${name}`}>
          {c.askWa}
        </a>
      )}
    </article>
  );
}
