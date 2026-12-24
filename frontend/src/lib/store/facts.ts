import { categoryName, type Locale } from '@/lib/i18n';
import { CATEGORIES, WHATSAPP_NUMBER } from '@/lib/data';
import { getDict } from '@/lib/dict';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { bottleOf } from './bottles';
import type { BRANDS, StoreItem } from './brands';
import { TIKTOK_PAGE, brandOf, fullName, productText, sizeLabel, term } from './content';
import { getCopy } from './copy';
import { PREVIEWS } from './previews';
import { NAME_VARIANTS, aboutWords, homeWords, pageUrl } from './search';

/**
 * Structured data (schema.org) for search engines. It only repeats what the pages say: no ratings, street address,
 * opening hours or stock, because the shop has not given any.
 */
const STORE_ID = `${SITE_URL}/#store`;
const plain = (s: string) => s.replace(/[\u2066\u2069]/g, '');

export const storeFacts = (locale: Locale) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'OnlineStore', '@id': STORE_ID, name: SITE_NAME, alternateName: NAME_VARIANTS, url: `${SITE_URL}/`,
      description: homeWords(locale).description,
      logo: `${SITE_URL}/share/icon-512.png`, image: `${SITE_URL}/share/${PREVIEWS[`shop-${locale}`]}`,
      telephone: `+${WHATSAPP_NUMBER}`,
      sameAs: [TIKTOK_PAGE],
      address: { '@type': 'PostalAddress', addressLocality: 'Nouakchott', addressCountry: 'MR' },
      areaServed: { '@type': 'City', name: 'Nouakchott' },
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, alternateName: NAME_VARIANTS, url: `${SITE_URL}/`, inLanguage: ['ar', 'fr', 'en'], publisher: { '@id': STORE_ID } },
  ],
});

/** The way to a page, as its own links show it. The last step is the page itself. */
const trail = (locale: Locale, steps: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[getCopy(locale).home, ''], ...steps].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name: plain(name), item: pageUrl(locale, path) })),
});

export const listFacts = (locale: Locale, ...steps: [name: string, path: string][]) => ({ '@context': 'https://schema.org', ...trail(locale, steps) });

/** `name` is the page's name as its own breadcrumb shows it. */
export const aboutFacts = (locale: Locale, name: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    trail(locale, [[name, '/about']]),
    {
      '@type': 'AboutPage', '@id': `${pageUrl(locale, '/about')}#page`, url: pageUrl(locale, '/about'), name: plain(aboutWords(locale).title),
      description: aboutWords(locale).description, inLanguage: locale,
      mainEntity: { '@type': 'OnlineStore', '@id': STORE_ID, name: SITE_NAME, url: `${SITE_URL}/` },
    },
  ],
});

export const brandFacts = (locale: Locale, brand: (typeof BRANDS)[number]) => ({
  '@context': 'https://schema.org',
  ...trail(locale, [[getCopy(locale).allBrandsPage, '/brands'], [locale === 'ar' ? brand.ar : brand.name, `/brands/${brand.slug}`]]),
});

export function perfumeFacts(p: StoreItem, locale: Locale) {
  const path = `/products/${p.slug}`;
  const url = pageUrl(locale, path);
  const brand = brandOf(p)!;
  const cat = CATEGORIES.find((k) => k.slug === p.categorySlug)!;
  const name = plain(fullName(p, locale));
  const other = plain(fullName(p, locale === 'ar' ? 'en' : 'ar'));
  const { description } = productText(p, locale);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      trail(locale, [[getDict(locale).nav.catalog, '/catalog'], [categoryName(cat, locale), `/catalog?category=${cat.slug}`], [name, path]]),
      {
        '@type': 'Product', '@id': `${url}#product`, name, alternateName: other, url, sku: p.sku,
        image: [`${SITE_URL}${bottleOf(p.slug).src}`, ...(PREVIEWS[p.slug] ? [`${SITE_URL}/share/${PREVIEWS[p.slug]}`] : [])],
        ...(description ? { description } : {}),
        brand: { '@type': 'Brand', name: brand.name },
        category: term(p.family, locale),
        // A perfume without a price has no offer here either.
        ...(p.offers.length ? {
          offers: p.offers.map(([size, price]) => ({
            '@type': 'Offer', name: `${name}, ${sizeLabel(size, locale).replace('\u00a0', ' ')}`, price, priceCurrency: 'MRU', url,
            seller: { '@type': 'OnlineStore', '@id': STORE_ID, name: SITE_NAME },
          })),
        } : {}),
      },
    ],
  };
}
