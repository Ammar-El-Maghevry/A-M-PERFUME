'use client';

import { useId, useState } from 'react';
import type { Dict } from '@/lib/dict';
import { labelled, productName, type Locale } from '@/lib/i18n';
import type { Offer, Size, StoreItem } from '@/lib/store/brands';
import { quickOffers, sizeLabel } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { Price } from './Price';

/** The size a shopper has chosen for this perfume, the main bottle until they choose. Another perfume starts afresh. */
export function useSize(product: StoreItem) {
  const offers = quickOffers(product);
  const [picked, setPicked] = useState<{ id: number; size: Size }>();
  const chosen: Offer | undefined = (picked?.id === product.id && offers.find(([s]) => s === picked.size)) || offers[0];
  return { offers, size: chosen?.[0], pick: (size: Size) => setPicked({ id: product.id, size }) };
}

/** "100 ml", or just "bottle" and "set", where there is little room. */
export function shortSize(size: Size, locale: Locale) {
  const c = getCopy(locale);
  return size === 'full' ? c.theBottle : size === 'set' ? c.theSet : sizeLabel(size, locale);
}

interface SizePickerProps {
  product: StoreItem;
  offers: Offer[];
  size?: Size;
  onPick: (size: Size) => void;
  locale: Locale;
  dict: Dict;
}

/** Each size with its price, one tap to choose. With a single size there is nothing to choose, so it only shows the price. */
export function SizePicker({ product, offers, size, onPick, locale, dict }: SizePickerProps) {
  const c = getCopy(locale);
  const group = useId();
  const name = productName(product, locale);
  const face = (o: Offer) => <span><small>{shortSize(o[0], locale)}</small><span className="st-price"><Price offer={o} locale={locale} /></span></span>;

  if (offers.length < 2) return <div className="st-pick">{offers.map((o) => <div key={o[0]}>{face(o)}</div>)}</div>;
  return (
    <fieldset className="st-pick" data-n={offers.length}>
      <legend className="st-sr">{labelled(dict.product.size, name, locale)}</legend>
      {offers.map((o) => (
        <label key={o[0]}>
          <input
            type="radio"
            name={group}
            checked={o[0] === size}
            aria-label={labelled(name, c.sizeFor(sizeLabel(o[0], locale), `${formatPrice(o[1], locale)} ${currency(locale)}`), locale)}
            onChange={() => onPick(o[0])}
          />
          {face(o)}
        </label>
      ))}
    </fieldset>
  );
}
