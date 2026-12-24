import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDict } from '@/lib/dict';
import { isLocale, productName } from '@/lib/i18n';
import { SHOP_PLACE, getAbout } from '@/lib/store/about';
import { payApps } from '@/lib/store/checkout';
import { WHATSAPP_CHAT, findItemBySlug } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { aboutFacts } from '@/lib/store/facts';
import { aboutWords, pageMeta } from '@/lib/store/search';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Bottle } from '@/components/store/Bottle';
import { Facts } from '@/components/store/Facts';
import { PinIcon, WhatsAppIcon } from '@/components/store/Icons';
import { PlaceArt } from '@/components/store/PlaceArt';

interface PageProps { params: Promise<{ locale: string }> }

/** Niche, fashion and Arabian houses side by side, as on the shop's shelves. */
const SHELF = ['xerjoff-naxos', 'lattafa-khamrah', 'creed-green-irish-tweed', 'hawas-ice', 'ysl-libre'].map((slug) => findItemBySlug(slug)!);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMeta(locale, '/about', aboutWords(locale)) : {};
}

/** Who the shop is, how an order works, and how to reach it. */
export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const a = getAbout(locale);
  const c = getCopy(locale);
  const dict = getDict(locale);

  return (
    <>
      <Facts data={aboutFacts(locale, a.nav)} />
      <Navbar locale={locale} dict={dict} />
      <main className="st">
        <header className="st-wrap st-about-top">
          <div>
            <h1>{a.title}</h1>
            <p className="st-lead">{a.lead}</p>
            <Link href={`/${locale}/catalog`} className="st-btn st-btn-solid">{c.seeAllShop}</Link>
          </div>
          <ul>
            {SHELF.map((p, i) => (
              <li key={p.id}>
                <Link href={`/${locale}/products/${p.slug}`}><Bottle slug={p.slug} alt={productName(p, locale)} sizes="(min-width: 900px) 120px, 18vw" priority={i < 3} /></Link>
              </li>
            ))}
          </ul>
        </header>

        <section className="st-section" id="visit">
          <div className="st-wrap st-about-visit">
            <PlaceArt />
            <div>
              <h2 className="st-h2">{a.visitTitle}</h2>
              <address><strong>{a.visitStreet}</strong>{a.visitCity}</address>
              <p>{a.visitText}</p>
              <div className="st-row">
                <a href={SHOP_PLACE.map} target="_blank" rel="noopener noreferrer" className="st-btn st-btn-solid"><PinIcon />{a.visitMap}<span className="st-sr">{` ${a.newTab}`}</span></a>
                <a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer" className="st-btn st-btn-line"><WhatsAppIcon />{a.visitAsk}<span className="st-sr">{` ${a.newTab}`}</span></a>
              </div>
            </div>
          </div>
        </section>

        <section className="st-section">
          <div className="st-wrap">
            <h2 className="st-h2">{a.stepsTitle}</h2>
            <ol className="st-about-steps">
              {a.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="st-night">
          <div className="st-wrap">
            <h2 className="st-h2">{a.payTitle}</h2>
            <p className="st-lead">{a.payText}</p>
            <ul className="st-about-apps">{payApps(locale).map((app) => <li key={app.key} className="st-serif">{app.name}</li>)}</ul>
          </div>
        </section>

        <section className="st-section">
          <div className="st-wrap st-about-end">
            <div>
              <h2>{a.deliveryTitle}</h2>
              <p>{a.deliveryText}</p>
            </div>
            <div>
              <h2>{a.contactTitle}</h2>
              <p>{a.contactText}</p>
              <a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer" className="st-btn st-btn-line"><WhatsAppIcon /><span dir="ltr">+222 26 56 62 69</span></a>
            </div>
          </div>
        </section>
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
