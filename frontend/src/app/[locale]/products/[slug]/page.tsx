import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/lib/data';
import { categoryName, isLocale, productName, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { STORE_ITEMS, allNotes, findItemBySlug, productText, relatedProducts } from '@/lib/store/content';
import { bottleOf } from '@/lib/store/bottles';
import { getCopy } from '@/lib/store/copy';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { BrandBox } from '@/components/store/BrandBox';
import { NotesTimeline } from '@/components/store/NotesTimeline';
import { RecentlyViewed } from '@/components/store/RecentlyViewed';
import { StoreCard } from '@/components/store/StoreCard';
import { ProductDetail } from './ProductDetail';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return STORE_ITEMS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = findItemBySlug(slug);
  if (!product || !isLocale(locale)) return {};
  return { title: `${productName(product, locale)} | A&M Perfume`, description: productText(product, locale).description, openGraph: { images: [bottleOf(product.slug).src] } };
}

export default async function ProductPage({ params }: PageProps) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);
  const c = getCopy(locale);
  const product = findItemBySlug(slug);
  if (!product) notFound();
  const cat = CATEGORIES.find((k) => k.slug === product.categorySlug)!;

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <nav className="st-wrap st-crumbs" aria-label={dict.nav.catalog}>
          <Link href={`/${locale}`}>{c.home}</Link>
          <Link href={`/${locale}/catalog`}>{dict.nav.catalog}</Link>
          <Link href={`/${locale}/catalog?category=${cat.slug}`}>{categoryName(cat, locale)}</Link>
        </nav>
        <ProductDetail key={product.slug} product={product} locale={locale} dict={dict} />
        {allNotes(product).length > 0 && <NotesTimeline product={product} locale={locale} dict={dict} />}
        <BrandBox product={product} locale={locale} />
        <section className="st-section">
          <div className="st-wrap">
            <h2 className="st-h2">{dict.product.related}</h2>
            <div className="st-grid st-grid-4">
              {relatedProducts(product, STORE_ITEMS).map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}
            </div>
          </div>
        </section>
        <RecentlyViewed current={product.id} locale={locale} dict={dict} />
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
