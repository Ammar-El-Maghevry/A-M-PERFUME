import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, productName, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { getAbout } from '@/lib/store/about';
import { BRANDS, type StoreItem } from '@/lib/store/brands';
import { payApps } from '@/lib/store/checkout';
import { ARAB, BEST, COLLECTION, DESIGNER, LUXURY, NICHE, NINE, OFFERS, PICKS, STORE_ITEMS, WHATSAPP_CHAT, findItemBySlug, lowestPrice } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { storeFacts } from '@/lib/store/facts';
import { currency, formatPrice } from '@/lib/store/price';
import { homeWords, pageMeta } from '@/lib/store/search';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Bottle } from '@/components/store/Bottle';
import { BrandDoors } from '@/components/store/BrandDoors';
import { Facts } from '@/components/store/Facts';
import { Hero } from '@/components/store/Hero';
import { CheckIcon, WhatsAppIcon } from '@/components/store/Icons';
import { ScentFinder } from '@/components/store/ScentFinder';
import { Shelf } from '@/components/store/Shelf';
import { StoreCard } from '@/components/store/StoreCard';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMeta(locale, '', homeWords(locale)) : {};
}

export default async function HomePage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);
  const c = getCopy(locale);
  const about = getAbout(locale);
  const steps = [[c.p1, c.p1d], [c.p2, c.p2d], [c.p3, c.p3d]];
  const sample = findItemBySlug('afnan-turathi-blue')!;
  const price = sample.price === null ? c.askPrice : `${formatPrice(sample.price, locale)} ${currency(locale)}`;
  const bank = payApps(locale)[0];
  // Each step shows the very screen the shopper will meet.
  const scenes = [
    <div key="choose" className="st-scene-card st-scene-pick">
      <Bottle slug={sample.slug} sizes="90px" />
      <span><b>{productName(sample, locale)}</b><small>{price}</small><em>{c.add}</em></span>
    </div>,
    <div key="send" className="st-scene-card st-scene-send">
      <small>{bank.name}</small><b dir="ltr">{bank.number}</b><small>{price}</small>
    </div>,
    <div key="proof" className="st-scene-card st-scene-proof">
      <span><i /><i /><i /></span><CheckIcon />
    </div>,
  ];

  const shelf = (id: string, look: string, items: StoreItem[], title: string, lead: string, all?: string) => (
    <section id={id} className={look}>
      <Shelf slugs={items.map((p) => p.slug)} locale={locale} dict={dict} title={title} lead={lead} all={all && `/${locale}${all}`} />
    </section>
  );

  return (
    <>
      <Facts data={storeFacts(locale)} />
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <Hero locale={locale} dict={dict} />
        <p className="st-wrap st-hello">{about.hello} <Link href={`/${locale}/about`}>{about.nav}</Link></p>

        {shelf('offers', 'st-section st-offers', OFFERS, c.offersTitle, c.offersSub(`${formatPrice(lowestPrice(STORE_ITEMS), locale)} ${currency(locale)}`))}
        {shelf('niche', 'st-night', NICHE, c.nicheTitle, c.nicheSub, '/brands#niche')}
        {shelf('designer', 'st-section', DESIGNER, c.designerTitle, c.designerSub, '/brands#designer')}
        {shelf('arab', 'st-section st-offers', ARAB, c.arabTitle, c.arabSub, '/brands#arab')}
        {shelf('best', 'st-night', BEST, c.bestTitle, c.bestSub)}

        <section className="st-section" id="shop">
          <div className="st-wrap">
            <h2 className="st-h2">{c.picksTitle}</h2>
            <div className="st-grid">{PICKS.map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
          </div>
        </section>

        {shelf('collection', 'st-section st-offers', COLLECTION, c.oursTitle, c.oursSub, '/catalog')}
        {shelf('luxury', 'st-night', LUXURY, c.luxuryTitle, c.luxurySub)}

        <section className="st-section" id="brands">
          <div className="st-wrap st-shelf-head">
            <div><h2 className="st-h2">{c.brandsTitle}</h2><p className="st-lead">{c.brandsLead}</p></div>
            <div><Link href={`/${locale}/brands`} className="st-shelf-all" aria-label={c.allBrandsPage}>{c.seeAll}</Link></div>
          </div>
          <BrandDoors brands={BRANDS} locale={locale} rail />
        </section>

        {shelf('nine', 'st-night', NINE, c.nineTitle, c.nineSub, '/brands/afnan')}

        <section className="st-pay" id="order">
          <div className="st-wrap">
            <h2 className="st-h2">{c.payTitle}</h2>
            <ol className="st-steps">
              {steps.map(([title, text], i) => (
                <li key={title}>
                  <div className="st-scene" aria-hidden>{scenes[i]}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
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
