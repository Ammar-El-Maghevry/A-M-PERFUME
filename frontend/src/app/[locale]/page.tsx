import { notFound } from 'next/navigation';
import { isLocale, productName, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { payApps } from '@/lib/store/checkout';
import { BEST, LUXURY, NICHE, PICKS, WHATSAPP_CHAT, findItemBySlug } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Bottle } from '@/components/store/Bottle';
import { BrandShop } from '@/components/store/BrandShop';
import { Hero } from '@/components/store/Hero';
import { CheckIcon, WhatsAppIcon } from '@/components/store/Icons';
import { ScentFinder } from '@/components/store/ScentFinder';
import { Shelf } from '@/components/store/Shelf';
import { StoreCard } from '@/components/store/StoreCard';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);
  const c = getCopy(locale);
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

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <Hero locale={locale} dict={dict} />

        <section className="st-section" id="shop">
          <div className="st-wrap">
            <h2 className="st-h2">{c.picksTitle}</h2>
            <div className="st-grid">{PICKS.map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
          </div>
        </section>

        <section className="st-night" id="niche">
          <Shelf slugs={NICHE.map((p) => p.slug)} locale={locale} dict={dict} title={c.nicheTitle} lead={c.nicheSub} />
        </section>

        <section className="st-section" id="best">
          <Shelf slugs={BEST.map((p) => p.slug)} locale={locale} dict={dict} title={c.bestTitle} lead={c.bestSub} />
        </section>

        <section className="st-night" id="luxury">
          <Shelf slugs={LUXURY.map((p) => p.slug)} locale={locale} dict={dict} title={c.luxuryTitle} lead={c.luxurySub} />
        </section>

        <BrandShop locale={locale} dict={dict} />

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
