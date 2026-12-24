import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/lib/data';
import { BRANDS } from '@/lib/store/brands';
import { isLocale, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { getCopy } from '@/lib/store/copy';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CatalogView } from './CatalogView';

interface PageProps {
  params: Promise<{ locale: string }>;
  /** Repeating a name in the address gives a list instead of a text. */
  searchParams: Promise<Record<'category' | 'brand' | 'search', string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getDict(locale).catalog.title} | A&M Perfume`, description: getCopy(locale).catalogLead };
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

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <CatalogView
          key={`${category}-${brand}-${focusSearch}`}
          locale={locale}
          dict={dict}
          initialCategory={category}
          initialBrand={brand}
          focusSearch={focusSearch}
        />
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
