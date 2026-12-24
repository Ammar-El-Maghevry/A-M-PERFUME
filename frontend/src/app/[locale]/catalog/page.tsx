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
  searchParams: Promise<{ category?: string; brand?: string; search?: string }>;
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

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <CatalogView
          key={`${sp.category}-${sp.brand}-${sp.search}`}
          locale={locale}
          dict={dict}
          initialCategory={CATEGORIES.some((c) => c.slug === sp.category) ? sp.category! : 'all'}
          initialBrand={BRANDS.some((b) => b.slug === sp.brand) ? sp.brand! : 'all'}
          focusSearch={Boolean(sp.search)}
        />
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
