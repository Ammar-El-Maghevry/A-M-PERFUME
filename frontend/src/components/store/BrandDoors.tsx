import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import type { BRANDS } from '@/lib/store/brands';
import { ofBrand } from '@/lib/store/content';
import { perfumeCount } from '@/lib/store/copy';
import { BrandMark } from './BrandMark';

/** Company logos, each leading to its own page. */
export function BrandDoors({ brands, locale, rail }: { brands: readonly (typeof BRANDS)[number][]; locale: Locale; rail?: boolean }) {
  return (
    <ul className={rail ? 'st-doors st-doors-rail' : 'st-doors'}>
      {brands.map((b) => (
        <li key={b.slug}>
          <Link href={`/${locale}/brands/${b.slug}`} prefetch={false}>
            <i><BrandMark slug={b.slug} /></i>
            <strong>{locale === 'ar' ? b.ar : b.name}</strong>
            <small>{perfumeCount(ofBrand(b.slug).length, locale)}</small>
          </Link>
        </li>
      ))}
    </ul>
  );
}
