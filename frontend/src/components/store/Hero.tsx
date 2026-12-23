'use client';

import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';
import { findProductBySlug, type Product } from '@/lib/data';
import type { Dict } from '@/lib/dict';
import { formatPrice, productName, type Locale } from '@/lib/i18n';
import { productText, term } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { STAGE } from '@/lib/store/palette';
import { BottleStage, type BottleStageHandle } from './BottleStage';
import { SprayIcon } from './Icons';
import { useAddToCart } from './useAddToCart';

const PICKS = ['nuit-datlas', 'oud-royal', 'rose-de-chinguetti', 'brise-du-desert', 'or-et-encens']
  .map(findProductBySlug)
  .filter((p): p is Product => Boolean(p));

export function Hero({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const [product, setProduct] = useState(PICKS[0]);
  const stage = useRef<BottleStageHandle>(null);
  const add = useAddToCart();
  const { bg, sand } = STAGE[product.hue];

  return (
    <section className="st-hero" style={{ '--bg': bg, '--sand': sand } as CSSProperties}>
      <BottleStage ref={stage} product={product} label={`${c.viewer}: ${productName(product, locale)}`} />
      <div className="st-hero-grid">
        <div className="st-hero-title">
          <h1>{dict.home.heroTitle}</h1>
          <p>{dict.home.heroSub}</p>
          <Link href={`/${locale}/catalog`} className="st-btn st-btn-light">{dict.home.heroCta}</Link>
        </div>
        <div className="st-hero-buy">
          <div aria-live="polite" key={product.id} className="st-swap">
            <h2>{productName(product, locale)}</h2>
            <p>{productText(product, locale).tagline}</p>
            <p className="st-hero-notes">
              {[product.notes.top[0], product.notes.heart[0], product.notes.base[0]].map((n) => <span key={n}>{term(n, locale)}</span>)}
            </p>
            <p className="st-price">{formatPrice(product.price, locale)} <span>{dict.common.currency}</span></p>
          </div>
          <div className="st-row">
            <button type="button" className="st-btn st-btn-brass" disabled={product.stock < 1} onClick={() => add(product)}>{c.add}</button>
            <Link href={`/${locale}/products/${product.slug}`} className="st-link">{c.details}</Link>
          </div>
        </div>
        <div className="st-hero-bar">
          <fieldset className="st-picker">
            <legend className="st-sr">{c.choose}</legend>
            {PICKS.map((p) => (
              <label key={p.id} style={{ '--liquid': STAGE[p.hue].liquid } as CSSProperties}>
                <input type="radio" name="hero-perfume" checked={p.id === product.id} onChange={() => setProduct(p)} />
                <span>{productName(p, locale)}</span>
              </label>
            ))}
          </fieldset>
          <div className="st-hero-play">
            <span>{c.heroHint}</span>
            <button type="button" className="st-btn st-btn-glass" onClick={() => stage.current?.spray()}><SprayIcon />{c.spray}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
