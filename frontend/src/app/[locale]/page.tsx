import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, productName, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { BRANDS } from '@/lib/store/brands';
import { STORE_ITEMS, WHATSAPP_CHAT, isOnSale } from '@/lib/store/content';
import { getCopy, perfumeCount } from '@/lib/store/copy';
import { formatPrice } from '@/lib/store/price';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Bottle } from '@/components/store/Bottle';
import { LogoMark } from '@/components/store/BrandLogo';
import { Hero } from '@/components/store/Hero';
import { WhatsAppIcon } from '@/components/store/Icons';
import { ScentFinder } from '@/components/store/ScentFinder';
import { ShopGrid } from '@/components/store/ShopGrid';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const NINE = STORE_ITEMS.filter((p) => p.slug.startsWith('afnan-9pm'));

export default async function HomePage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);
  const c = getCopy(locale);
  const steps = [[c.p1, c.p1d], [c.p2, c.p2d], [c.p3, c.p3d]];

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <Hero locale={locale} dict={dict} />
        <ShopGrid locale={locale} dict={dict} />

        <section className="st-nine">
          <div className="st-wrap st-head">
            <div>
              <h2 className="st-h2">{c.nineTitle}</h2>
              <p className="st-lead">{c.nineSub}</p>
            </div>
            <Link href={`/${locale}/catalog?brand=afnan`} className="st-link">{c.seeAllNine}</Link>
          </div>
          <div className="st-shelf">
            <ul>
              {NINE.map((p) => (
                <li key={p.id}>
                  <Link href={`/${locale}/products/${p.slug}`}>
                    <Bottle slug={p.slug} sizes="(min-width: 900px) 170px, 42vw" />
                    <strong>{productName(p, locale)}</strong>
                    <small>{isOnSale(p) ? `${formatPrice(p.price, locale)} ${dict.common.currency}` : c.askPrice}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="st-section" id="brands">
          <div className="st-wrap">
            <h2 className="st-h2">{c.brandsTitle}</h2>
            <ul className="st-brands">
              {BRANDS.map((b) => {
                const n = STORE_ITEMS.filter((p) => p.brand === b.slug).length;
                return (
                  <li key={b.slug}>
                    <Link href={`/${locale}/catalog?brand=${b.slug}`}>
                      <i><Bottle slug={b.cover} sizes="80px" /></i>
                      <strong>{locale === 'ar' ? b.ar : b.name}</strong>
                      <small>{perfumeCount(n, locale)}</small>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="st-pay" id="order">
          <div className="st-wrap">
            <h2 className="st-h2">{c.payTitle}</h2>
            <ol className="st-steps">
              {steps.map(([title, text], i) => <li key={title}><LogoMark level={[0.25, 0.62, 1][i]} /><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </div>
        </section>

        <ScentFinder locale={locale} dict={dict} />

        <section className="st-section" id="faq">
          <div className="st-wrap st-faq">
            <div>
              <h2 className="st-h2">{c.faqTitle}</h2>
              <a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer" className="st-btn st-btn-line"><WhatsAppIcon />{c.askUs}</a>
            </div>
            <div>{c.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
        </section>
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
