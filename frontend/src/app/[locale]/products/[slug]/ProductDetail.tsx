'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Dict } from '@/lib/dict';
import { formatPrice, productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, isOnSale, photoOf, productText, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { STAGE } from '@/lib/store/palette';
import { BottleStage, type BottleStageHandle } from '@/components/store/BottleStage';
import { HeartIcon, SprayIcon } from '@/components/store/Icons';
import { Quantity } from '@/components/store/Quantity';
import { useAddToCart } from '@/components/store/useAddToCart';
import { useWishlist } from '@/store/wishlistStore';

interface ProductDetailProps {
  product: StoreItem;
  locale: Locale;
  dict: Dict;
}

export function ProductDetail({ product, locale, dict }: ProductDetailProps) {
  const c = getCopy(locale);
  const stage = useRef<BottleStageHandle>(null);
  const [qty, setQty] = useState(1);
  const add = useAddToCart();
  const toggle = useWishlist((s) => s.toggle);
  const inWishlist = useWishlist((s) => s.ids.includes(product.id));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wished = mounted && inWishlist;
  const name = productName(product, locale);
  const text = productText(product, locale);
  const sale = isOnSale(product) ? product : null;
  const soldOut = sale !== null && sale.stock < 1;
  const brand = brandOf(product);
  const { bg, sand } = STAGE[product.hue];
  const list = (items: string[]) => items.map((i) => term(i, locale)).join(locale === 'ar' ? '، ' : ', ');

  const facts = [
    [c.brand, brand?.name ?? 'A&M Perfume'],
    [dict.product.concentration, term(product.concentration, locale)],
    [dict.product.size, product.size],
    [dict.product.longevity, term(product.longevity, locale)],
    [dict.product.sillage, term(product.sillage, locale)],
    [c.idealFor, list(product.occasions)],
    [c.season, list(product.seasons)],
  ].filter(([, v]) => v);

  return (
    <section className="st-product" style={{ '--bg': bg, '--sand': sand } as CSSProperties}>
      {product.image ? (
        <div className="st-photo"><Image src={photoOf(product)} alt={name} fill priority sizes="(min-width: 900px) 54vw, 100vw" /></div>
      ) : (
        <div className="st-viewer">
          <BottleStage ref={stage} product={product} label={`${c.viewer}: ${name}`} />
          <div className="st-viewer-tools">
            <span>{c.heroHint}</span>
            <div>
              <button type="button" className="st-btn st-btn-glass" onClick={() => stage.current?.turnTo(0)}>{c.front}</button>
              <button type="button" className="st-btn st-btn-glass" onClick={() => stage.current?.turnTo(-Math.PI / 2.3)}>{c.side}</button>
              <button type="button" className="st-btn st-btn-glass" onClick={() => stage.current?.turnTo(Math.PI)}>{c.back}</button>
              <button type="button" className="st-btn st-btn-glass" onClick={() => stage.current?.spray()}><SprayIcon />{c.spray}</button>
            </div>
          </div>
        </div>
      )}

      <div className="st-buy">
        <h1>{name}</h1>
        <p className="st-buy-tag">{text.tagline}</p>
        {sale ? (
          <>
            <p className="st-buy-price">{formatPrice(sale.price, locale)} <span>{dict.common.currency}</span></p>
            <p className="st-buy-stock" data-low={sale.stock <= 5}>
              {soldOut ? dict.product.outOfStock : sale.stock <= 5 ? c.left(sale.stock) : dict.product.inStock}
            </p>
          </>
        ) : (
          <p className="st-buy-price">{c.askPrice}</p>
        )}
        <p className="st-buy-text">{text.description}</p>
        {sale ? (
          <>
            <div className="st-buy-bar">
              <Quantity value={qty} max={Math.max(1, sale.stock)} onChange={setQty} locale={locale} />
              <button type="button" className="st-btn st-btn-solid" disabled={soldOut} onClick={() => add(sale, qty)}>
                {soldOut ? dict.product.outOfStock : c.add}
              </button>
              <button type="button" className="st-icon st-buy-wish" aria-pressed={wished} aria-label={dict.product.addToWishlist} onClick={() => toggle(product.id)}>
                <HeartIcon on={wished} />
              </button>
            </div>
            <a className="st-btn st-btn-line" href={whatsappOrder(c.waMsg(name, qty))} target="_blank" rel="noopener noreferrer">{c.whatsapp}</a>
          </>
        ) : (
          <a className="st-btn st-btn-solid st-buy-ask" href={whatsappOrder(c.waAsk(product.nameFr))} target="_blank" rel="noopener noreferrer">{c.askWa}</a>
        )}
        <dl className="st-specs">
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="st-muted">{dict.product.delivery}. {dict.product.payment}</p>
      </div>
    </section>
  );
}
