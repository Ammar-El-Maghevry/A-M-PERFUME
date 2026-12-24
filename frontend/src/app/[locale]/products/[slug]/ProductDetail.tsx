'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import { openingOf } from '@/lib/store/bottles';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, fullName, isOnSale, productText, sizeLabel, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { hasInside } from '@/lib/store/sets';
import { NameMark } from '@/components/store/NameMark';
import { BrandMark } from '@/components/store/BrandMark';
import { SetFilm, SetInside } from '@/components/store/Film';
import { Gallery } from '@/components/store/Gallery';
import { BagIcon, HeartIcon, WhatsAppIcon } from '@/components/store/Icons';
import { CAP_OFF, OpenBottle, type OpenBottleHandle } from '@/components/store/OpenBottle';
import { Price } from '@/components/store/Price';
import { PutBack } from '@/components/store/PutBack';
import { Quantity } from '@/components/store/Quantity';
import { useAddToCart } from '@/components/store/useAddToCart';
import { useBuyNow } from '@/components/store/useBuyNow';
import { useWishlist } from '@/store/wishlistStore';

interface ProductDetailProps {
  product: StoreItem;
  locale: Locale;
  dict: Dict;
}

export function ProductDetail({ product, locale, dict }: ProductDetailProps) {
  const c = getCopy(locale);
  const buy = useBuyNow(locale);
  const [open, setOpen] = useState(false);
  const bottle = useRef<OpenBottleHandle>(null);
  const [qty, setQty] = useState(1);
  const [pick, setPick] = useState(0);
  const add = useAddToCart();
  const toggle = useWishlist((s) => s.toggle);
  const inWishlist = useWishlist((s) => s.ids.includes(product.id));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wished = mounted && inWishlist;
  const name = productName(product, locale);
  const text = productText(product, locale);
  const brand = brandOf(product)!;
  const maker = locale === 'ar' ? brand.ar : brand.name;
  const sale = isOnSale(product) ? product : null;
  const soldOut = sale !== null && sale.stock < 1;
  const [size, price] = product.offers[pick] ?? ['full', 0];
  const opening = openingOf(product.slug);
  const list = (items: string[]) => items.map((i) => term(i, locale)).join(locale === 'ar' ? '، ' : ', ');

  useEffect(() => {
    const a = setTimeout(() => setOpen(true), 1000);
    const b = setTimeout(() => bottle.current?.spray(), 1060 + CAP_OFF);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  const press = () => {
    if (open) return bottle.current?.spray();
    setOpen(true);
    setTimeout(() => bottle.current?.spray(), CAP_OFF + 60);
  };

  const facts = [
    [c.brand, maker],
    [dict.product.concentration, term(product.concentration, locale)],
    [dict.product.size, product.offers.map(([s]) => sizeLabel(s, locale)).join(locale === 'ar' ? '، ' : ', ')],
    [dict.product.longevity, term(product.longevity, locale)],
    [dict.product.sillage, term(product.sillage, locale)],
    [c.idealFor, list(product.occasions)],
    [c.season, list(product.seasons)],
  ].filter(([, v]) => v);

  return (
    <section className="st-product">
      <Gallery slug={product.slug} name={name} c={c} locale={locale}>
        {hasInside(product.slug)
          ? <SetFilm slug={product.slug} name={name} alt={fullName(product, locale)} price={product.price} locale={locale} />
          : <OpenBottle ref={bottle} slug={product.slug} alt={fullName(product, locale)} sizes="(min-width: 900px) 420px, 60vw" open={open} priority />}
        {opening && <button type="button" className="st-stand-press" aria-label={`${c.pressLabel} ${name}`} onClick={press}><span>{c.press}</span></button>}
        <PutBack slug={product.slug} open={open} onPress={() => setOpen(false)} locale={locale} />
      </Gallery>

      <div className="st-buy">
        <Link href={`/${locale}/brands/${brand.slug}`} className="st-buy-brand" aria-label={c.brandAll(maker)}><BrandMark slug={brand.slug} eager /></Link>
        <div className="st-buy-title">
          <h1>{name}{fullName(product, locale) !== name && <small> {c.by(maker)}</small>}</h1>
          <NameMark slug={product.slug} locale={locale} />
        </div>
        {sale ? (
          <>
            <p className="st-buy-price"><Price offer={product.offers[pick]} locale={locale} /></p>
            {/* Speaks only when a perfume runs low or out: the shop's stock is still a trial value. */}
            {sale.stock <= 5 && <p className="st-buy-stock" data-low>{soldOut ? dict.product.outOfStock : c.left(sale.stock)}</p>}
          </>
        ) : (
          <p className="st-buy-price">{c.askPrice}</p>
        )}
        {sale && sale.offers.length > 1 && (
          <fieldset className="st-chips st-sizes">
            <legend className="st-sr">{dict.product.size}</legend>
            {sale.offers.map(([s, amount], i) => (
              <label key={s} className="st-chip">
                <input type="radio" name="size" checked={pick === i} onChange={() => setPick(i)} />
                <span><b>{sizeLabel(s, locale)}</b><small>{formatPrice(amount, locale)}</small></span>
              </label>
            ))}
          </fieldset>
        )}
        <p className="st-buy-text">{text.description}</p>
        {hasInside(product.slug) && <SetInside slug={product.slug} locale={locale} />}
        {sale ? (
          <>
            <div className="st-buy-more">
              <Quantity value={qty} max={Math.max(1, sale.stock)} onChange={setQty} locale={locale} />
              <a className="st-btn st-btn-line" href={whatsappOrder(c.waMsg(`${name} (${sizeLabel(size, locale)})`, qty))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.whatsapp}</a>
              <button type="button" className="st-icon st-buy-wish" aria-pressed={wished} aria-label={dict.product.addToWishlist} onClick={() => toggle(product.id)}>
                <HeartIcon on={wished} />
              </button>
            </div>
            <div className="st-buy-bar">
              <p className="st-price">{formatPrice(price * qty, locale)} <span>{currency(locale)}</span></p>
              <button type="button" className="st-btn st-btn-line" disabled={soldOut} aria-label={c.add} onClick={() => add(sale, qty, size)}><BagIcon /><span>{c.add}</span></button>
              <button type="button" className="st-btn st-btn-solid" disabled={soldOut} onClick={() => buy(sale, qty, size)}>{soldOut ? dict.product.outOfStock : c.buyNow}</button>
            </div>
          </>
        ) : (
          <a className="st-btn st-btn-solid st-buy-ask" href={whatsappOrder(c.waAsk(name))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.askWa}</a>
        )}
        <dl className="st-specs">
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="st-muted">{dict.product.delivery}. {dict.product.payment}</p>
      </div>
    </section>
  );
}
