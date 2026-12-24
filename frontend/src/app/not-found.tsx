import Link from 'next/link';
import { defaultLocale, dir, locales } from '@/lib/i18n';
import { getCopy } from '@/lib/store/copy';

/** Only for addresses outside the three languages. Inside them, [locale]/not-found.tsx answers. */
export default function NotFound() {
  return (
    <html lang={defaultLocale} dir={dir(defaultLocale)}>
      <body style={{ background: '#F5EFE6', color: '#1A1A1A', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', gap: 28, padding: 24, textAlign: 'center' }}>
          {[defaultLocale, ...locales.filter((l) => l !== defaultLocale)].map((l) => (
            <p key={l} lang={l} dir={dir(l)} style={{ margin: 0, fontSize: 20, lineHeight: 1.7 }}>
              {getCopy(l).notFound}<br />
              <Link href={`/${l}`} style={{ color: 'inherit', textUnderlineOffset: 5 }}>{getCopy(l).home}</Link>
            </p>
          ))}
        </main>
      </body>
    </html>
  );
}
