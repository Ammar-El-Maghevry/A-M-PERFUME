import Link from 'next/link';
import type { CSSProperties } from 'react';
import { productName, type Locale } from '@/lib/i18n';
import { bottleOf } from '@/lib/store/bottles';
import type { BrandSlug } from '@/lib/store/brands';
import { comparisonOf } from '@/lib/store/which';
import { Bottle } from './Bottle';

/** Helps choose between perfumes with nearly the same name: by taste first, then three notes for each. */
export function WhichOne({ brand, locale }: { brand: BrandSlug; locale: Locale }) {
  const found = comparisonOf(brand, locale);
  if (!found) return null;
  return (
    <section className="st-section st-which" id="which">
      <div className="st-wrap">
        <h2 className="st-h2">{found.title}</h2>
        <p className="st-lead">{found.lead}</p>
        <div className="st-which-tastes">
          {found.tastes.map(({ taste, rows }) => (
            <div key={taste}>
              <h3>{taste}</h3>
              <ul>
                {rows.map(({ product, notes }) => (
                  <li key={product.slug}>
                    <Link href={`/${locale}/products/${product.slug}`} style={{ '--glow': bottleOf(product.slug).mist } as CSSProperties}>
                      <span className="st-which-bottle"><Bottle slug={product.slug} sizes="60px" /></span>
                      <span><b>{productName(product, locale)}</b><small>{notes}</small></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
