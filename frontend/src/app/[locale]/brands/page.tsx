import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDict } from '@/lib/dict';
import { isLocale } from '@/lib/i18n';
import { getCopy } from '@/lib/store/copy';
import { listFacts } from '@/lib/store/facts';
import { KINDS, housesOf } from '@/lib/store/houses';
import { brandsWords, pageMeta } from '@/lib/store/search';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { BrandDoors } from '@/components/store/BrandDoors';
import { Facts } from '@/components/store/Facts';

interface PageProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMeta(locale, '/brands', brandsWords(locale)) : {};
}

/** Every company the shop carries, in three lists. */
export default async function BrandsPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getCopy(locale);
  const dict = getDict(locale);
  const titles = { niche: c.nicheTitle, designer: c.designerTitle, arab: c.arabTitle };

  return (
    <>
      <Facts data={listFacts(locale, [c.allBrandsPage, '/brands'])} />
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <header className="st-wrap st-houses-head">
          <h1>{c.allBrandsPage}</h1>
          <p className="st-lead">{c.brandsLead}</p>
        </header>
        {KINDS.map((kind) => (
          <section key={kind} id={kind} className={kind === 'niche' ? 'st-night st-houses' : 'st-houses'}>
            <h2 className="st-wrap st-h2">{titles[kind]}</h2>
            <BrandDoors brands={housesOf(kind)} locale={locale} />
          </section>
        ))}
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
