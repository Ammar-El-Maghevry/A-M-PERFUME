'use client';

import { usePathname } from 'next/navigation';
import { defaultLocale, dir, isLocale } from '@/lib/i18n';

const TEXT = {
  ar: { title: 'حدث خطأ', body: 'تعذّر عرض هذه الصفحة. حاول مرة أخرى.', retry: 'إعادة المحاولة', home: 'العودة إلى الرئيسية', ref: 'رقم الخطأ' },
  fr: { title: 'Une erreur est survenue', body: "Cette page n'a pas pu s'afficher. Réessayez.", retry: 'Réessayer', home: "Retour à l'accueil", ref: "Numéro de l'erreur" },
  en: { title: 'Something went wrong', body: 'This page could not be shown. Please try again.', retry: 'Try again', home: 'Back to home', ref: 'Error number' },
};

const link = { background: 'none', border: 0, borderBottom: '1px solid #1A1A1A', color: 'inherit', cursor: 'pointer', font: 'inherit', padding: '10px 4px', textDecoration: 'none' };

/** Replaces the whole page, so it brings its own <html>. Shows only the digest: the message may hold internal details. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const path = usePathname() ?? (typeof window === 'undefined' ? '' : window.location.pathname);
  const first = path.split('/')[1] ?? '';
  const locale = isLocale(first) ? first : defaultLocale;
  const t = TEXT[locale];
  return (
    <html lang={locale} dir={dir(locale)}>
      <body style={{ background: '#F5EFE6', color: '#1A1A1A', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <main style={{ minHeight: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontSize: 32, fontWeight: 400, margin: 0 }}>{t.title}</h1>
          <p style={{ margin: 0 }}>{t.body}</p>
          <button type="button" onClick={reset} style={link}>{t.retry}</button>
          {/* A full page load, so a broken client state is thrown away. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href={`/${locale}`} style={link}>{t.home}</a>
          {error.digest && <small style={{ color: '#6B6560' }}>{t.ref}: <span dir="ltr">{error.digest}</span></small>}
        </main>
      </body>
    </html>
  );
}
