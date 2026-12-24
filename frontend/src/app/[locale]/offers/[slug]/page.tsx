import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Facts } from '@/components/store/Facts';
import { Shelf } from '@/components/store/Shelf';
import { getDict } from '@/lib/dict';
import { isLocale } from '@/lib/i18n';
import { BUNDLES, bundleCopy, findBundleBySlug, offerPath, OFFER } from '@/lib/store/bundles';
import { OFFERS } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { offerFacts } from '@/lib/store/facts';
import { offerWords, pageMeta } from '@/lib/store/search';
import { OfferDetail } from './OfferDetail';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return BUNDLES.map((b) => ({ slug: b.slug.slice(OFFER.length) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const bundle = findBundleBySlug(OFFER + slug);
  if (!bundle || !isLocale(locale)) return {};
  return pageMeta(locale, offerPath(bundle), offerWords(bundle, locale), { preview: bundle.slug });
}

export default async function OfferPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const bundle = findBundleBySlug(OFFER + slug);
  if (!isLocale(locale) || !bundle) notFound();
  const dict = getDict(locale);
  const c = getCopy(locale);
  return (
    <>
      <Facts data={offerFacts(bundle, locale)} />
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <nav className="st-wrap st-crumbs" aria-label={c.offersTitle}>
          <Link href={`/${locale}`}>{c.home}</Link>
          <Link href={`/${locale}#offers`}>{c.offersTitle}</Link>
        </nav>
        <OfferDetail bundle={bundle} locale={locale} dict={dict} />
        <section className="st-section">
          <Shelf slugs={OFFERS.filter((p) => p.id !== bundle.id).map((p) => p.slug)} locale={locale} dict={dict} title={bundleCopy(locale).others} lead={bundleCopy(locale).othersLead} />
        </section>
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
