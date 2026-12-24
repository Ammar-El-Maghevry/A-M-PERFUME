import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { STORE_ITEMS, relatedProducts } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { noteList, sharedNotes } from '@/lib/store/which';
import { StoreCard } from './StoreCard';

/** Perfumes close to this one, each with the notes they share when there are enough of them. */
export function RelatedProducts({ product, locale, dict }: { product: StoreItem; locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  return (
    <section className="st-section">
      <div className="st-wrap">
        <h2 className="st-h2">{dict.product.related}</h2>
        <div className="st-grid st-grid-4">
          {relatedProducts(product, STORE_ITEMS).map((p) => {
            const shared = sharedNotes(product, p, STORE_ITEMS);
            return (
              <div key={p.id} className="st-related">
                <StoreCard product={p} locale={locale} dict={dict} />
                {shared.length > 0 && <p><span>{c.inCommon}</span> {noteList(shared, locale)}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
