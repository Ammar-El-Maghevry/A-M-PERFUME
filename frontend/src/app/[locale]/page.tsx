import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { CATEGORIES, HOUSE_PRODUCTS, findProductBySlug } from '@/lib/data';
import { isLocale, categoryName, formatPrice, productName, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { BRANDS } from '@/lib/store/brands';
import { STORE_ITEMS, WHATSAPP_CHAT, productText } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { STAGE } from '@/lib/store/palette';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/store/Hero';
import { ScentFinder } from '@/components/store/ScentFinder';
import { StoreCard } from '@/components/store/StoreCard';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const CATEGORY_COVER = {
  women: 'fleur-de-nouakchott', men: 'mystere-noir', unisex: 'lumiere-du-sud', oriental: 'oud-royal', limited: 'or-et-encens',
} as const;

export default async function HomePage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDict(locale);
  const c = getCopy(locale);
  const limited = findProductBySlug('or-et-encens')!;
  const steps = [[c.s1, c.s1d], [c.s2, c.s2d], [c.s3, c.s3d], [c.s4, c.s4d]];

  return (
    <>
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <Hero locale={locale} dict={dict} />

        <section className="st-section" id="brands">
          <div className="st-wrap">
            <div className="st-head">
              <h2 className="st-h2">{c.brandsTitle}</h2>
              <Link href={`/${locale}/catalog`} className="st-link">{dict.home.seeAll}</Link>
            </div>
            <div className="st-brands">
              {BRANDS.map((b) => {
                const n = STORE_ITEMS.filter((p) => p.brand === b.slug).length;
                return (
                  <Link key={b.slug} href={`/${locale}/catalog?brand=${b.slug}`} className="st-brand">
                    <i><Image src={`/perfumes/${b.cover}.webp`} alt="" fill sizes="(min-width: 900px) 33vw, 50vw" /></i>
                    <span><strong>{locale === 'ar' ? b.ar : b.name}</strong><small>{n} {n === 1 ? c.perfume : c.perfumes}</small></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="st-nine">
          <div className="st-wrap">
            <div className="st-head">
              <div>
                <h2 className="st-h2">{c.nineTitle}</h2>
                <p className="st-lead">{c.nineSub}</p>
              </div>
              <Link href={`/${locale}/catalog?brand=afnan`} className="st-link">{c.seeAllNine}</Link>
            </div>
            <div className="st-grid st-grid-5">
              {STORE_ITEMS.filter((p) => p.slug.startsWith('afnan-9pm')).map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}
            </div>
          </div>
        </section>

        <section className="st-section">
          <div className="st-wrap">
            <div className="st-head">
              <h2 className="st-h2">{c.newest}</h2>
              <Link href={`/${locale}/catalog?brand=house`} className="st-link">{dict.home.seeAll}</Link>
            </div>
            <div className="st-grid">
              {HOUSE_PRODUCTS.slice(0, 6).map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}
            </div>
          </div>
        </section>

        <ScentFinder locale={locale} dict={dict} />

        <section className="st-section">
          <div className="st-wrap">
            <h2 className="st-h2">{c.universes}</h2>
            <div className="st-cats">
              {CATEGORIES.map((cat) => {
                const n = STORE_ITEMS.filter((p) => p.categorySlug === cat.slug).length;
                return (
                  <Link key={cat.id} href={`/${locale}/catalog?category=${cat.slug}`} className="st-cat">
                    <Image src={`/bottles/${CATEGORY_COVER[cat.slug]}.webp`} alt="" fill sizes="(min-width: 1024px) 40vw, 80vw" />
                    <span><strong>{categoryName(cat, locale)}</strong><small>{n} {n === 1 ? c.perfume : c.perfumes}</small></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="st-limited" style={{ '--bg': STAGE[limited.hue].bg } as CSSProperties}>
          <div className="st-wrap st-limited-grid">
            <div className="st-limited-photo">
              <Image src={`/bottles/${limited.slug}.webp`} alt={productName(limited, locale)} fill sizes="(min-width: 1024px) 45vw, 100vw" />
            </div>
            <div>
              <h2 className="st-h2">{c.limitedTitle}</h2>
              <p className="st-lead"><strong>{productName(limited, locale)}.</strong> {productText(limited, locale).description}</p>
              <dl className="st-facts">
                <div><dt>{c.copies}</dt><dd>200</dd></div>
                <div><dt>{dict.product.size}</dt><dd dir="ltr">{limited.size}</dd></div>
                <div><dt>{dict.catalog.price}</dt><dd>{formatPrice(limited.price, locale)} {dict.common.currency}</dd></div>
              </dl>
              <Link href={`/${locale}/products/${limited.slug}`} className="st-btn st-btn-brass">{c.limitedCta}</Link>
            </div>
          </div>
        </section>

        <section className="st-section st-story" id="story">
          <div className="st-wrap st-story-grid">
            <h2>{c.storyTitle}</h2>
            <div>
              <p>{dict.home.storyP1}</p>
              <p>{dict.home.storyP2}</p>
            </div>
          </div>
        </section>

        <section className="st-section st-order" id="order">
          <div className="st-wrap">
            <h2 className="st-h2">{c.serviceTitle}</h2>
            <ol className="st-steps">
              {steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="st-section" id="faq">
          <div className="st-wrap st-faq">
            <div>
              <h2 className="st-h2">{c.faqTitle}</h2>
              <a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer" className="st-btn st-btn-line">{c.askUs}</a>
            </div>
            <div>
              {c.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
