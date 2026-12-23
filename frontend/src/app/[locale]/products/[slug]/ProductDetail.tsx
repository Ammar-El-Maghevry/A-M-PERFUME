'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, isOnSale, productText, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { formatPrice } from '@/lib/store/price';
import { Bottle } from '@/components/store/Bottle';
import { LogoLetters } from '@/components/store/BrandLogo';
import { HeartIcon, WhatsAppIcon } from '@/components/store/Icons';
import { Quantity } from '@/components/store/Quantity';
import { useAddToCart } from '@/components/store/useAddToCart';
import { useCart } from '@/store/cartStore';
import { useWishlist } from '@/store/wishlistStore';

interface ProductDetailProps {
  product: StoreItem;
  locale: Locale;
  dict: Dict;
}

export function ProductDetail({ product, locale, dict }: ProductDetailProps) {
  const c = getCopy(locale);
  const router = useRouter();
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
  const list = (items: string[]) => items.map((i) => term(i, locale)).join(locale === 'ar' ? '، ' : ', ');

  const buyNow = () => {
    if (!sale) return;
    const { items, add: put, updateQty } = useCart.getState();
    if (items.some((i) => i.productId === sale.id)) updateQty(sale.id, qty);
    else put(sale.id, qty);
    router.push(`/${locale}/checkout`);
  };

  const facts = [
    [c.brand, brand ? (locale === 'ar' ? brand.ar : brand.name) : 'A&M Perfume'],
    [dict.product.concentration, term(product.concentration, locale)],
    [dict.product.size, product.size],
    [dict.product.longevity, term(product.longevity, locale)],
    [dict.product.sillage, term(product.sillage, locale)],
    [c.idealFor, list(product.occasions)],
    [c.season, list(product.seasons)],
  ].filter(([, v]) => v);

  return (
    <section className="st-product">
      <div className="st-stand"><LogoLetters /><Bottle slug={product.slug} alt={name} sizes="(min-width: 900px) 420px, 64vw" priority /></div>

      <div className="st-buy">
        <p className="st-kicker">{brand ? (locale === 'ar' ? brand.ar : brand.name) : 'A&M'}</p>
        <h1>{name}</h1>
        {!brand && <p className="st-buy-tag">{text.tagline}</p>}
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
              <button type="button" className="st-btn st-btn-solid" disabled={soldOut} onClick={buyNow}>
                {soldOut ? dict.product.outOfStock : c.buyNow}
              </button>
              <button type="button" className="st-icon st-buy-wish" aria-pressed={wished} aria-label={dict.product.addToWishlist} onClick={() => toggle(product.id)}>
                <HeartIcon on={wished} />
              </button>
            </div>
            <div className="st-buy-more">
              <button type="button" className="st-btn st-btn-line" disabled={soldOut} onClick={() => add(sale, qty)}>{c.add}</button>
              <a className="st-btn st-btn-line" href={whatsappOrder(c.waMsg(name, qty))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.whatsapp}</a>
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
