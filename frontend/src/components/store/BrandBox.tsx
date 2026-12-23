import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { brandOf, ofBrand } from '@/lib/store/content';
import { getCopy, perfumeCount } from '@/lib/store/copy';
import { houseOf } from '@/lib/store/houses';
import { BrandMark } from './BrandMark';

/** On a perfume's page: the company it comes from, with its logo, its story and the way to its other perfumes. */
export function BrandBox({ product, locale }: { product: StoreItem; locale: Locale }) {
  const c = getCopy(locale);
  const brand = brandOf(product)!;
  const house = houseOf(brand.slug, locale);
  const name = locale === 'ar' ? brand.ar : brand.name;

  return (
    <section className="st-wrap st-house" id="brand" aria-label={c.aboutBrand}>
      <Link href={`/${locale}/brands/${brand.slug}`} className="st-house-mark" aria-label={c.brandAll(name)}><BrandMark slug={brand.slug} /></Link>
      <div>
        <p className="st-kicker">{c.aboutBrand}</p>
        <h2>{name}</h2>
        <p className="st-house-text">{house.about}</p>
        <dl className="st-house-facts">
          <div><dt>{c.origin}</dt><dd>{house.place}</dd></div>
          {house.since && <div><dt>{c.since}</dt><dd>{house.since}</dd></div>}
          <div><dt>{c.ourPerfumes}</dt><dd>{perfumeCount(ofBrand(brand.slug).length, locale)}</dd></div>
        </dl>
        <Link href={`/${locale}/brands/${brand.slug}`} className="st-btn st-btn-line">{c.brandAll(name)}</Link>
      </div>
    </section>
  );
}
