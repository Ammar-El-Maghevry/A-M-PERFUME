import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDict } from '@/lib/dict';
import { isLocale } from '@/lib/i18n';
import { BRANDS } from '@/lib/store/brands';
import { NINE, lowestPrice, ofBrand } from '@/lib/store/content';
import { getCopy, perfumeCount } from '@/lib/store/copy';
import { brandFacts } from '@/lib/store/facts';
import { houseOf, housesOf } from '@/lib/store/houses';
import { currency, formatPrice } from '@/lib/store/price';
import { brandKeywords, brandWords, pageMeta } from '@/lib/store/search';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Bottle } from '@/components/store/Bottle';
import { BrandDoors } from '@/components/store/BrandDoors';
import { BrandMark } from '@/components/store/BrandMark';
import { Facts } from '@/components/store/Facts';
import { StoreCard } from '@/components/store/StoreCard';
import { WhichOne } from '@/components/store/WhichOne';

interface PageProps { params: Promise<{ locale: string; slug: string }> }

const find = (slug: string) => BRANDS.find((b) => b.slug === slug);

export function generateStaticParams() {
  return BRANDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const brand = find(slug);
  if (!brand || !isLocale(locale)) return {};
  return pageMeta(locale, `/brands/${brand.slug}`, brandWords(brand, locale), { preview: `brand-${brand.slug}`, words: brandKeywords(brand) });
}

/** A company's own page: its logo over its bottles, its story, then everything the shop has from it. */
export default async function BrandPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const brand = find(slug);
  if (!brand || !isLocale(locale)) notFound();
  const c = getCopy(locale);
  const dict = getDict(locale);
  const house = houseOf(brand.slug, locale);
  const name = locale === 'ar' ? brand.ar : brand.name;
  const items = ofBrand(brand.slug);
  const low = items.some((p) => p.price !== null) ? lowestPrice(items) : null;
  // The cover stands in the middle, with up to two bottles on each side.
  const [a, b, d, e] = items.filter((p) => p.slug !== brand.cover && p.offers[0]?.[0] !== 'set').map((p) => p.slug);
  const front = [d, a, brand.cover, b, e].filter((s): s is string => Boolean(s));
  const groups = brand.slug === 'afnan'
    ? [{ title: c.nineTitle, list: NINE }, { title: c.brandAll(name), list: items.filter((p) => !NINE.includes(p)) }]
    : [{ title: c.brandAll(name), list: items }];
  const others = housesOf(house.kind).filter((h) => h.slug !== brand.slug);

  return (
    <>
      <Facts data={brandFacts(locale, brand)} />
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <header className="st-maison">
          <nav className="st-wrap st-crumbs" aria-label={c.allBrandsPage}>
            <Link href={`/${locale}`}>{c.home}</Link>
            <Link href={`/${locale}/brands`}>{c.allBrandsPage}</Link>
          </nav>
          <div className="st-wrap st-maison-text">
            <div className="st-mark-light"><BrandMark slug={brand.slug} eager /></div>
            <h1>{name}</h1>
            <p className="st-maison-place">{house.place}{house.since && <span>{c.since} {house.since}</span>}</p>
            <p>{house.about}</p>
            {low !== null && <p className="st-maison-count">{perfumeCount(items.length, locale)}<span>{c.from} {formatPrice(low, locale)} {currency(locale)}</span></p>}
          </div>
          <div className="st-maison-row" data-n={front.length} aria-hidden>
            {front.map((s) => <span key={s} data-cover={s === brand.cover || undefined}><Bottle slug={s} sizes="(min-width: 900px) 200px, 30vw" priority={s === brand.cover} /></span>)}
          </div>
        </header>
        <WhichOne brand={brand.slug} locale={locale} />
        {groups.map((g) => (
          <section key={g.title} className="st-section st-maison-list">
            <div className="st-wrap">
              <h2 className="st-h2">{g.title}</h2>
              <div className="st-grid">{g.list.map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
            </div>
          </section>
        ))}
        <section className="st-houses st-houses-more">
          <h2 className="st-wrap st-h2">{c.otherBrands}</h2>
          <BrandDoors brands={others} locale={locale} rail />
        </section>
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
