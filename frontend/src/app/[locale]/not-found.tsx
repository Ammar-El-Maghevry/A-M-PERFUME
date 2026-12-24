'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { LogoMark } from '@/components/store/BrandLogo';
import { getDict } from '@/lib/dict';
import { defaultLocale, isLocale } from '@/lib/i18n';
import { getCopy } from '@/lib/store/copy';

export default function NotFound() {
  const given = String(useParams()?.locale ?? '');
  const locale = isLocale(given) ? given : defaultLocale;
  const dict = getDict(locale);
  const c = getCopy(locale);
  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <section className="st-page">
          <div className="st-wrap st-blank">
            <LogoMark level={0.08} />
            <h1>{c.notFound}</h1>
            <Link href={`/${locale}/catalog`} className="st-btn st-btn-solid">{c.seeAllShop}</Link>
            <Link href={`/${locale}`} className="st-link">{c.home}</Link>
          </div>
        </section>
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
