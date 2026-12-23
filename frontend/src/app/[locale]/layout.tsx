import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Amiri, IBM_Plex_Sans_Arabic } from 'next/font/google';
import { LegacyFonts } from '@/components/layout/LegacyFonts';
import '@/styles/globals.css';
import '@/styles/store.css';
import { isLocale, locales, dir, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';

const display = Amiri({ subsets: ['arabic', 'latin'], weight: '400', variable: '--st-display', display: 'swap' });
const body = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'], weight: ['400', '500'], variable: '--st-body', display: 'swap',
});

export const metadata: Metadata = {
  title: 'A&M Perfume | Nouakchott',
  description:
    "Hawas, Afnan, Creed, Xerjoff, Sospiro et Thomas Kosmala à Nouakchott. Paiement par Bankily, Masrvi ou Sedad.",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const d = getDict(locale);

  return (
    <html lang={locale} dir={dir(locale)} className={`${display.variable} ${body.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <LegacyFonts />
      </head>
      <body dir={d.dir}>{children}</body>
    </html>
  );
}
