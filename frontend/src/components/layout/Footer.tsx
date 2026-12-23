import Link from 'next/link';
import type { Dict } from '@/lib/dict';
import { categoryName, productName, type Locale } from '@/lib/i18n';
import { Bottle } from '@/components/store/Bottle';
import { BrandLogo } from '@/components/store/BrandLogo';
import { WhatsAppIcon } from '@/components/store/Icons';
import { STORE_CATEGORIES, STORE_ITEMS, WHATSAPP_CHAT } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';

/** A walk through the whole shop, so the bottles standing together come from different brands. */
const LINE_UP = Array.from({ length: 24 }, (_, i) => STORE_ITEMS[Math.floor((i * STORE_ITEMS.length) / 24)]);

interface FooterProps {
  locale: Locale;
  dict: Dict;
}

export function Footer({ locale, dict }: FooterProps) {
  const c = getCopy(locale);
  const home = `/${locale}`;
  return (
    <footer className="st st-footer">
      <div className="st-lineup" role="group" aria-label={c.allPerfumes}>
        <ul>
          {LINE_UP.map((p) => (
            <li key={p.id}><Link href={`${home}/products/${p.slug}`} aria-label={productName(p, locale)} tabIndex={-1}><Bottle slug={p.slug} sizes="64px" /></Link></li>
          ))}
        </ul>
      </div>
      <div className="st-wrap">
        <div className="st-footer-grid">
          <div>
            <BrandLogo stacked />
            <a className="st-footer-wa" href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp 26566269"><WhatsAppIcon /><span dir="ltr">26566269</span></a>
          </div>
          <nav aria-label={dict.home.footerShop}>
            <h2>{dict.home.footerShop}</h2>
            <Link href={`${home}/catalog`}>{dict.nav.catalog}</Link>
            {STORE_CATEGORIES.map((cat) => (
              <Link key={cat.id} href={`${home}/catalog?category=${cat.slug}`}>{categoryName(cat, locale)}</Link>
            ))}
          </nav>
          <nav aria-label={dict.home.footerHelp}>
            <h2>{dict.home.footerHelp}</h2>
            <Link href={`${home}#order`}>{c.payTitle}</Link>
            <Link href={`${home}#faq`}>{c.faqTitle}</Link>
            <Link href={`${home}#finder`}>{c.finderNav}</Link>
          </nav>
          <div>
            <h2>{c.contact}</h2>
            <a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer">{c.askUs}</a>
            <a href="tel:+22226566269" dir="ltr">+222 26 56 62 69</a>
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
