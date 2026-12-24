import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { BRANDS } from '@/lib/store/brands';
import { BUNDLES, offerPath } from '@/lib/store/bundles';
import { STORE_CATEGORIES, STORE_ITEMS } from '@/lib/store/content';
import { languageUrls, pageUrl } from '@/lib/store/search';

/** Every page that may appear in search results, in the three languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '', '/catalog', ...STORE_CATEGORIES.map((c) => `/catalog?category=${c.slug}`), '/brands', '/about',
    ...BUNDLES.map(offerPath), ...BRANDS.map((b) => `/brands/${b.slug}`), ...STORE_ITEMS.map((p) => `/products/${p.slug}`),
  ];
  return paths.flatMap((path) => locales.map((l) => ({ url: pageUrl(l, path), alternates: { languages: languageUrls(path) } })));
}
