import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { getCopy } from '@/lib/store/copy';
import { PRIVATE } from '@/lib/store/search';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AccountView } from './AccountView';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { ...PRIVATE, title: `${getCopy(locale).favTitle} | A&M Perfume` };
}

export default async function AccountPage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st"><AccountView locale={locale} dict={dict} /></main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
