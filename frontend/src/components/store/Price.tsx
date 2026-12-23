import type { Locale } from '@/lib/i18n';
import type { Offer } from '@/lib/store/brands';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';

/** A price, with the one it replaces crossed out before it. */
export function Price({ offer: [, price, was], locale }: { offer: Offer; locale: Locale }) {
  return (
    <>
      {was && <><span className="st-sr">{getCopy(locale).before}</span><s>{formatPrice(was, locale)}</s></>}
      {formatPrice(price, locale)} <span>{currency(locale)}</span>
    </>
  );
}
