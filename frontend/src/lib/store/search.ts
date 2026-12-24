import type { Metadata } from 'next';
import type { CategorySlug } from '@/lib/data';
import { locales, productName, type Locale } from '@/lib/i18n';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { BRANDS, type StoreItem } from './brands';
import { STORE_ITEMS, brandOf, fullName, lowestPrice, ofBrand, productText, sizeLabel } from './content';
import { perfumeCount } from './copy';
import { houseOf } from './houses';
import type { Bundle } from './bundles';
import { PREVIEWS } from './previews';
import { currency, formatPrice } from './price';

/**
 * What search engines and link previews read: titles, descriptions and pictures.
 * Prices and counts come from the shop's own lists, so they can never disagree with the page.
 */

export interface PageWords { title: string; description: string }

/** The shop's name with its city, its Arabic spelling and its usual short form. Google asks for the bare domain at the end. */
export const NAME_VARIANTS = [`${SITE_NAME} Nouakchott`, 'إيه آند إم برفيوم', 'AM Perfume', 'am-perfume.store'];

/** Short names people type for the big houses. */
const SHORT: Partial<Record<string, string>> = { ysl: 'YSL', gaultier: 'JPG', 'dolce-gabbana': 'D&G', 'calvin-klein': 'CK' };

/** The line under the logo on the shop's own preview picture. */
export const shareLine = (locale: Locale) => ({
  ar: 'عطور النيش والديزاينر والعطور العربية في نواكشوط',
  fr: 'Parfums de niche, de créateurs et parfums arabes à Nouakchott',
  en: 'Niche, designer and Arabian perfumes in Nouakchott',
})[locale];

export const homeWords = (locale: Locale): PageWords => ({
  ar: {
    title: `${SITE_NAME} | متجر عطور في نواكشوط، موريتانيا`,
    description: `${SITE_NAME} (إيه آند إم برفيوم) متجر عطور في نواكشوط. عطور كريد وزيرجوف وشانيل وأفنان ولطافة، قوارير كاملة وأحجام من 5 مل، مع التوصيل داخل نواكشوط.`,
  },
  fr: {
    title: `${SITE_NAME} | Parfumerie à Nouakchott, Mauritanie`,
    description: `${SITE_NAME}, votre parfumerie à Nouakchott, en boutique et en ligne. Creed, Xerjoff, Chanel, Afnan et Lattafa, en flacon entier ou en petit format dès 5\u00a0ml, livrés à Nouakchott.`,
  },
  en: {
    title: `${SITE_NAME} | Perfume shop in Nouakchott, Mauritania`,
    description: `${SITE_NAME} is a perfume shop in Nouakchott, in person and online. Creed, Xerjoff, Chanel, Afnan and Lattafa, in full bottles or small sizes from 5\u00a0ml, delivered in Nouakchott.`,
  },
})[locale];

/** The page about the shop. Only what the shop itself has said. */
export function aboutWords(locale: Locale): PageWords {
  const count = perfumeCount(STORE_ITEMS.length, locale);
  return {
    ar: { title: `من نحن | ${SITE_NAME}، متجر عطور في نواكشوط`, description: `تعرّف على ${SITE_NAME}، محل عطور في نواكشوط، موريتانيا، قرب مسجد بداه: ${count} من ${BRANDS.length} شركة، والطلب من الموقع أو عبر واتساب، والدفع ببنكيلي أو مصرفي أو سداد.` },
    fr: { title: `À propos de ${SITE_NAME}, parfumerie à Nouakchott`, description: `${SITE_NAME} est une parfumerie de Nouakchott, près de la mosquée Bouddah. ${count} de ${BRANDS.length} marques, commande sur le site ou par WhatsApp, paiement par Bankily, Masrvi ou Sedad.` },
    en: { title: `About ${SITE_NAME}, a perfume shop in Nouakchott`, description: `${SITE_NAME} is a perfume shop in Nouakchott, near the Bouddah mosque. ${count} from ${BRANDS.length} brands, orders on the site or by WhatsApp, payment by Bankily, Masrvi or Sedad.` },
  }[locale];
}

export const CATALOGUE: Record<Locale, Record<CategorySlug | 'all', string>> = {
  ar: { all: 'كل العطور وأسعارها', women: 'عطور نسائية', men: 'عطور رجالية', unisex: 'عطور للجنسين', oriental: 'عطور شرقية', limited: 'عطور بإصدار محدود' },
  fr: { all: 'Tous les parfums et leurs prix', women: 'Parfums femme', men: 'Parfums homme', unisex: 'Parfums mixtes', oriental: 'Parfums orientaux', limited: 'Parfums en édition limitée' },
  en: { all: 'All perfumes and prices', women: 'Women’s perfumes', men: 'Men’s perfumes', unisex: 'Unisex perfumes', oriental: 'Oriental perfumes', limited: 'Limited edition perfumes' },
};

export function catalogueWords(locale: Locale, category: CategorySlug | 'all'): PageWords {
  const items = category === 'all' ? STORE_ITEMS : STORE_ITEMS.filter((p) => p.categorySlug === category);
  const count = perfumeCount(items.length, locale);
  const name = CATALOGUE[locale][category];
  const low = `${formatPrice(lowestPrice(items), locale)} ${currency(locale)}`;
  const some = [...new Set(items.map((p) => brandOf(p)!))].slice(0, 3).map((b) => (locale === 'ar' ? b.ar : b.name)).join(locale === 'ar' ? ' و' : ', ');
  return {
    ar: { title: `${name} في نواكشوط | ${SITE_NAME}`, description: `${name} في نواكشوط: ${count} من ${some} وغيرها، تبدأ من ${low}. القارورة كاملة أو حجم صغير للتجربة، والدفع من هاتفك.` },
    fr: { title: `${name} à Nouakchott | ${SITE_NAME}`, description: `${name} à Nouakchott\u00a0: ${count}, de marques comme ${some}, dès ${low}. Flacon entier ou petit format pour essayer, paiement depuis votre téléphone.` },
    en: { title: `${name} in Nouakchott | ${SITE_NAME}`, description: `${name} in Nouakchott: ${count} from brands such as ${some}, starting at ${low}. Buy the full bottle or a small size to try, and pay from your phone.` },
  }[locale];
}

export const brandsWords = (locale: Locale): PageWords => ({
  ar: { title: `ماركات العطور في نواكشوط | ${SITE_NAME}`, description: `${BRANDS.length} شركة عطور في متجر واحد في نواكشوط: دور النيش مثل كريد وزيرجوف، ودور الأزياء مثل شانيل وسان لوران، والعطور العربية مثل أفنان ولطافة والرصاصي.` },
  fr: { title: `Marques de parfum à Nouakchott | ${SITE_NAME}`, description: `${BRANDS.length} marques de parfum réunies à Nouakchott\u00a0: la niche avec Creed et Xerjoff, les créateurs avec Chanel et Saint Laurent, et les maisons arabes Afnan, Lattafa et Rasasi.` },
  en: { title: `Perfume brands in Nouakchott | ${SITE_NAME}`, description: `${BRANDS.length} perfume brands in one Nouakchott shop: niche houses such as Creed and Xerjoff, designers such as Chanel and Saint Laurent, and Arabian names such as Afnan, Lattafa and Rasasi.` },
})[locale];

export function brandWords(brand: (typeof BRANDS)[number], locale: Locale): PageWords {
  const items = ofBrand(brand.slug);
  const short = SHORT[brand.slug] ? ` (${SHORT[brand.slug]})` : '';
  const priced = items.filter((p) => p.price !== null);
  const low = priced.length ? `${formatPrice(lowestPrice(priced), locale)} ${currency(locale)}` : null;
  const names = list(items.slice(0, 4).map((p) => (locale === 'ar' ? p.nameAr : locale === 'fr' ? p.nameFr : p.nameEn)), locale);
  const count = perfumeCount(items.length, locale);
  const { about } = houseOf(brand.slug, locale);
  return {
    ar: { title: `عطور ${brand.ar} ${brand.name}${short} في نواكشوط | ${SITE_NAME}`, description: fit([`عطور ${brand.ar} في نواكشوط${low ? `، تبدأ من ${low}` : ''}: ${names}.`, ...sentences(about)]) },
    fr: { title: `Parfums ${brand.name}${short} à Nouakchott | ${SITE_NAME}`, description: fit([`${count} ${brand.name} à Nouakchott${low ? `, dès ${low}` : ''}\u00a0: ${names}.`, ...sentences(about)]) },
    en: { title: `${brand.name}${short} perfumes in Nouakchott | ${SITE_NAME}`, description: fit([`${count} by ${brand.name} in Nouakchott${low ? `, from ${low}` : ''}: ${names}.`, ...sentences(about)]) },
  }[locale];
}

const FOR: Record<Locale, Partial<Record<CategorySlug, string>>> = {
  ar: { women: ' للنساء', men: ' للرجال', unisex: ' للجنسين' }, fr: { women: ' pour femme', men: ' pour homme', unisex: ' mixte' }, en: { women: ' for women', men: ' for men', unisex: ' for men and women' },
};

/** A name that already says it is a perfume. */
const PERFUME = /parfum|toilette/i;

/** The first wording that a search result shows whole. The company, the perfume and the city always stay. A long company name may become its usual short one, such as YSL, and only then the shop's name goes. */
function perfumeTitle(names: string[], place: string, company: string, short = company, room = 65) {
  const shorter = names.map((n) => n.replace(company, short));
  const all = [...[...names, ...shorter].map((n) => `${n} ${place} | ${SITE_NAME}`), ...[...names, ...shorter].map((n) => `${n} ${place}`)];
  // The marks around "9 PM" take no room on the screen.
  return all.find((t) => t.replace(/[\u2066\u2069]/g, '').length <= room) ?? all[all.length - 1];
}

export function perfumeWords(p: StoreItem, locale: Locale): PageWords {
  const latin = fullName(p, locale === 'fr' ? 'fr' : 'en');
  const arabic = fullName(p, 'ar');
  const isSet = p.offers[0]?.[0] === 'set';
  // Some names already say who the perfume is for, or that it is one.
  const who = isSet || /\b(homme|femme|him|men|man|donna)\b/i.test(p.nameEn) || /رجال|نساء/.test(p.nameAr) ? '' : FOR[locale][p.categorySlug] ?? '';
  const opening = sentences(productText(p, locale).description)[0] ?? '';
  const price = ([size, amount]: StoreItem['offers'][number]) => {
    const label = sizeLabel(size, locale);
    return `${locale === 'ar' ? label : label[0].toLowerCase() + label.slice(1)} ${{ ar: 'بـ', fr: 'à', en: 'for' }[locale]} ${formatPrice(amount, locale)} ${currency(locale)}`;
  };
  const small = p.offers.length > 1 ? p.offers.reduce((a, b) => (b[1] < a[1] ? b : a)) : null;
  const prices = [p.offers[0], small].flatMap((o) => (o ? [price(o)] : [])).join(locale === 'ar' ? '، ' : ', ');
  const ask = { ar: 'السعر عند الطلب على واتساب', fr: 'prix sur demande sur WhatsApp', en: 'price on request on WhatsApp' }[locale];
  const named = /[\u0600-\u06ff]/.test(p.nameAr) ? `${p.nameAr} ${latin}` : `${latin} ${brandOf(p)!.ar}`;
  const house = brandOf(p)!;
  const isPerfume = isSet || PERFUME.test(latin);
  const pay = { ar: ['الدفع ببنكيلي أو مصرفي أو سداد.', 'التوصيل داخل نواكشوط.'], fr: ['Paiement par Bankily, Masrvi ou Sedad.', 'Livraison à Nouakchott.'], en: ['Pay with Bankily, Masrvi or Sedad.', 'Delivery in Nouakchott.'] }[locale];
  return {
    ar: { title: perfumeTitle(isSet ? [named] : [...(prices ? [`سعر عطر ${named}`] : []), `عطر ${named}`, named], 'في نواكشوط', house.name, SHORT[house.slug]), description: fit([`${arabic}${who} في نواكشوط: ${prices || ask}.`, opening, ...pay]) },
    fr: { title: perfumeTitle([...(prices && !isPerfume ? [`${latin}\u00a0: parfum et prix`] : []), `${latin}${isPerfume ? '' : ', parfum'}${who}`, `${latin}${isPerfume ? '' : ', parfum'}`, latin], 'à Nouakchott', house.name, SHORT[house.slug]), description: fit([`${latin}${who} à Nouakchott\u00a0: ${prices || ask}.`, opening, ...pay]) },
    en: { title: perfumeTitle([...(prices && !isPerfume ? [`${latin} perfume price`] : []), `${latin}${isPerfume ? '' : ' perfume'}${who}`, `${latin}${isPerfume ? '' : ' perfume'}`, latin], 'in Nouakchott', house.name, SHORT[house.slug]), description: fit([`${latin}${who} in Nouakchott: ${prices || ask}.`, opening, ...pay]) },
  }[locale];
}

export function offerWords(b: Bundle, locale: Locale): PageWords {
  const name = productName(b, locale);
  const inside = list(b.parts.map((p) => fullName(p, locale)), locale);
  const price = `${formatPrice(b.price, locale)} ${currency(locale)}`;
  return {
    ar: { title: `عرض ${name} في نواكشوط | ${SITE_NAME}`, description: fit([`قارورة 10 مل من ${inside} بـ${price}.`, 'التوصيل مجاني.', 'الدفع ببنكيلي أو مصرفي أو سداد.']) },
    fr: { title: `${name}, offre à Nouakchott | ${SITE_NAME}`, description: fit([`10\u00a0ml de ${inside} pour ${price}.`, 'Livraison gratuite.', 'Paiement par Bankily, Masrvi ou Sedad.']) },
    en: { title: `${name}, offer in Nouakchott | ${SITE_NAME}`, description: fit([`10\u00a0ml each of ${inside} for ${price}.`, 'Free delivery.', 'Pay with Bankily, Masrvi or Sedad.']) },
  }[locale];
}

/** Whole sentences only, as many as a search result has room for. */
function fit(parts: string[], room = 170) {
  return parts.filter(Boolean).reduce((all, s) => (all.length + s.length < (all.length < 80 ? 200 : room) ? `${all} ${s}`.trim() : all), '');
}
const sentences = (text: string) => text.split(/(?<=\.) /).filter(Boolean);
const list = (items: string[], locale: Locale) =>
  locale === 'ar' ? items.join(' و') : items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${locale === 'fr' ? 'et' : 'and'} ${items[items.length - 1]}`;


export const pageUrl = (locale: Locale, path = '') => `${SITE_URL}/${locale}${path}`;
export const languageUrls = (path = '') => ({ ...Object.fromEntries(locales.map((l) => [l, pageUrl(l, path)])), 'x-default': pageUrl('ar', path) });

/** The languages as Facebook writes them. */
const OG_LOCALE: Record<Locale, string> = { ar: 'ar_AR', fr: 'fr_FR', en: 'en_US' };

/** The picture and words shown when somebody sends a link. `preview` is a perfume's slug or `brand-` and a company's. */
export function shareMeta(locale: Locale, words: PageWords, path?: string, preview?: string): Pick<Metadata, 'openGraph' | 'twitter'> {
  const own = preview && PREVIEWS[preview];
  const images = [{ url: `${SITE_URL}/share/${own || PREVIEWS[`shop-${locale}`]}`, width: 1200, height: 630, type: 'image/jpeg', alt: own ? words.title : `${SITE_NAME}. ${shareLine(locale)}` }];
  return {
    openGraph: {
      type: 'website', siteName: SITE_NAME, locale: OG_LOCALE[locale], alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      ...words, ...(path === undefined ? {} : { url: pageUrl(locale, path) }), images,
    },
    twitter: { card: 'summary_large_image', ...words, images },
  };
}

/** Everything the head of a page that may appear in search results needs. `path` comes after the language. */
export const pageMeta = (locale: Locale, path: string, words: PageWords, { preview }: { preview?: string } = {}): Metadata => ({
  ...words,
  alternates: { canonical: pageUrl(locale, path), languages: languageUrls(path) },
  ...shareMeta(locale, words, path, preview),
});

/** Pages about one visitor, such as the cart. Crawlers may open them, or they could never read this. */
export const PRIVATE: Metadata = { robots: { index: false, follow: true } };
