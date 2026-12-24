'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Dict } from '@/lib/dict';
import { labelled, productName, type Locale } from '@/lib/i18n';
import { bottleOf } from '@/lib/store/bottles';
import { bundleCopy, contentsOf, findBundle, offerPath, picturesOf, type Bundle } from '@/lib/store/bundles';
import { sizeLabel, type CartLine } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { Bottle } from './Bottle';
import { BagIcon } from './Icons';
import { useAddToCart } from './useAddToCart';
import { useBuyNow } from './useBuyNow';

/** One bottle, or the bottles of an offer standing together. */
export function LineBottles({ product, sizes }: { product: CartLine['product']; sizes: string }) {
  const slugs = picturesOf(product);
  if (slugs.length < 2) return <Bottle slug={product.slug} sizes={sizes} />;
  return <span className="st-group" data-n={slugs.length}>{slugs.map((s) => <Bottle key={s} slug={s} sizes={sizes} />)}</span>;
}

/** What a cart line holds: a perfume and its size, or an offer and its perfumes. */
export function LineName({ product, size, locale }: Pick<CartLine, 'product' | 'size'> & { locale: Locale }) {
  const bundle = findBundle(product.id);
  if (!bundle) {
    return (
      <>
        <Link href={`/${locale}/products/${product.slug}`}>{productName(product, locale)}</Link>
        <p className="st-kicker">{sizeLabel(size, locale)}</p>
      </>
    );
  }
  return (
    <>
      <Link href={`/${locale}${offerPath(bundle)}`} className="st-bundle-line">{productName(bundle, locale)}</Link>
      <p className="st-kicker">{contentsOf(bundle, locale)}</p>
      <p className="st-kicker">{bundleCopy(locale).each}</p>
    </>
  );
}

/** An offer in a shelf. */
export function BundleCard({ bundle, locale, dict }: { bundle: Bundle; locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const b = bundleCopy(locale);
  const add = useAddToCart();
  const buy = useBuyNow(locale);
  const name = productName(bundle, locale);
  const vials = b.vials(bundle.parts.length);
  const chosen = `${name}${locale === 'ar' ? '، ' : ', '}${vials}`;
  const soldOut = bundle.stock < 1;

  return (
    <article className="st-card st-bundle" style={{ '--glow': bottleOf(bundle.parts[0].slug).mist } as CSSProperties}>
      <Link href={`/${locale}${offerPath(bundle)}`} className="st-tile" tabIndex={-1} aria-hidden><LineBottles product={bundle} sizes="110px" /></Link>
      <h3 className="st-card-name"><Link href={`/${locale}${offerPath(bundle)}`}>{name}</Link></h3>
      <p className="st-card-meta">{b.each}</p>
      <ul aria-label={labelled(b.inside, name, locale)}>
        {bundle.parts.map((p) => <li key={p.id}><Link href={`/${locale}/products/${p.slug}`}>{productName(p, locale)}</Link></li>)}
      </ul>
      <div className="st-bundle-price">
        <p className="st-price">{formatPrice(bundle.price, locale)} <span>{currency(locale)}</span></p>
        <p>{b.freeDelivery}</p>
      </div>
      <div className="st-card-foot">
        <button type="button" className="st-card-buy" disabled={soldOut} aria-label={labelled(soldOut ? dict.product.outOfStock : c.buyNow, chosen, locale)} onClick={() => buy(bundle)}>{soldOut ? dict.product.outOfStock : <>{c.buyNow}<small>{vials}</small></>}</button>
        <button type="button" className="st-card-add" disabled={soldOut} aria-label={labelled(c.add, chosen, locale)} onClick={() => add(bundle)}><BagIcon /></button>
      </div>
    </article>
  );
}
