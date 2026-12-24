import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/lib/data';
import { BRANDS } from '@/lib/store/brands';
import { isLocale, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { STORE_CATEGORIES } from '@/lib/store/content';
import { listFacts } from '@/lib/store/facts';
import { CATALOGUE, brandWords, catalogueWords, pageMeta } from '@/lib/store/search';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Facts } from '@/components/store/Facts';
import { CatalogView } from './CatalogView';

interface PageProps {
  params: Promise<{ locale: string }>;
  /** Repeating a name in the address gives a list instead of a text. */
  searchParams: Promise<Record<'category' | 'brand' | 'search', string | string[] | undefined>>;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const [{ locale }, { category, brand, search }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) return {};
  // A company's perfumes already have their own page, a category is a page of its own, and any other mix is the catalogue again.
  const house = !category && !search && BRANDS.find((b) => b.slug === brand);
  if (house) return pageMeta(locale, `/brands/${house.slug}`, brandWords(house, locale), { preview: `brand-${house.slug}` });
  const one = !brand && !search && STORE_CATEGORIES.find((c) => c.slug === category);
  return pageMeta(locale, one ? `/catalog?category=${one.slug}` : '/catalog', catalogueWords(locale, one ? one.slug : 'all'));
}

export default async function CatalogPage({ params, searchParams }: PageProps) {
  const [{ locale: localeParam }, sp] = await Promise.all([params, searchParams]);
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);
  // Only names the shop knows go further. Anything else shows the whole catalogue.
  const category = CATEGORIES.find((c) => c.slug === sp.category)?.slug ?? 'all';
  const brand = BRANDS.find((b) => b.slug === sp.brand)?.slug ?? 'all';
  const focusSearch = Boolean(sp.search);
  const { all: _, ...titles } = CATALOGUE[locale];
  const one = !sp.brand && !sp.search && STORE_CATEGORIES.find((c) => c.slug === sp.category);

  return (
    <>
      <Facts data={listFacts(locale, [dict.nav.catalog, '/catalog'], ...(one ? [[titles[one.slug], `/catalog?category=${one.slug}`] as [string, string]] : []))} />
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <CatalogView
          key={`${category}-${brand}-${focusSearch}`}
          locale={locale}
          dict={dict}
          titles={titles}
          initialCategory={category}
          initialBrand={brand}
          focusSearch={focusSearch}
        />
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
