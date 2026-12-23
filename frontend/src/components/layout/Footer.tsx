import Link from 'next/link';
import { CATEGORIES } from '@/lib/data';
import type { Dict } from '@/lib/dict';
import { categoryName, type Locale } from '@/lib/i18n';
import { WHATSAPP_CHAT } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';

interface FooterProps {
  locale: Locale;
  dict: Dict;
}

export function Footer({ locale, dict }: FooterProps) {
  const c = getCopy(locale);
  const home = `/${locale}`;
  return (
    <footer className="st st-footer">
      <div className="st-wrap">
        <div className="st-footer-grid">
          <div>
            <p className="st-logo st-logo-big">A&amp;M<span>Perfume</span></p>
            <p className="st-footer-tag">{dict.home.footerTagline}</p>
          </div>
          <nav aria-label={dict.home.footerShop}>
            <h2>{dict.home.footerShop}</h2>
            <Link href={`${home}/catalog`}>{dict.nav.catalog}</Link>
            {CATEGORIES.map((cat) => (
              <Link key={cat.id} href={`${home}/catalog?category=${cat.slug}`}>{categoryName(cat, locale)}</Link>
            ))}
          </nav>
          <nav aria-label={dict.home.footerHelp}>
            <h2>{dict.home.footerHelp}</h2>
            <Link href={`${home}#order`}>{c.helpOrder}</Link>
            <Link href={`${home}#faq`}>{c.faqTitle}</Link>
            <Link href={`${home}#finder`}>{c.finderNav}</Link>
          </nav>
          <div>
            <h2>{c.contact}</h2>
            <a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href="tel:+22238120404" dir="ltr">+222 38 12 04 04</a>
            <p>{dict.product.payment}</p>
          </div>
        </div>
        <div className="st-footer-end">
          <span>© 2026 A&amp;M Perfume. {c.rights}</span>
          <Link href={`${home}/admin`}>{c.admin}</Link>
        </div>
      </div>
    </footer>
  );
}
