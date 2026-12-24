import type { Product } from '@/lib/data';
import { productName, type Locale } from '@/lib/i18n';
import { BRAND_PERFUMES, type Size, type StoreItem } from './brands';

/** The owner's offers: a 10 ml vial of each perfume at one price, delivered free. */
export type Bundle = StoreItem & Product & { parts: StoreItem[] };

/** Every perfume in an offer comes in this size. */
const VIAL: Size = '10ml';

/**
 * `price` is the owner's, in new ouguiya. For the first two it equals the vials bought one by one: their gain is the
 * delivery, so never show it as a saving. Carts on customers' phones hold the `id`, so never change one or give it to another offer.
 */
function bundle(id: number, slug: string, [nameAr, nameFr, nameEn]: [string, string, string], price: number, slugs: string[]): Bundle {
  const parts = slugs.map((s) => BRAND_PERFUMES.find((p) => p.slug === s)!);
  // Without one of its vials the offer is sold out.
  const stock = Math.min(...parts.map((p) => (p.offers.some(([size]) => size === VIAL) ? p.stock ?? 0 : 0)));
  return { ...parts[0], id, slug, sku: `OF-${id}`, nameAr, nameFr, nameEn, price, stock, size: VIAL, offers: [[VIAL, price]], parts };
}

export const BUNDLES: Bundle[] = [
  bundle(9001, 'offer-french-avenue-duo', ['ثنائي فرنش أفينيو', 'Duo French Avenue', 'French Avenue duo'], 800, ['fa-liquid-brun', 'fa-vulcan-feu']),
  bundle(9002, 'offer-armani-afnan-trio', ['ثلاثي أرماني وأفنان', 'Trio Armani et Afnan', 'Armani and Afnan trio'], 1350, ['armani-stronger-with-you-intensely', 'afnan-lynked-freedom', 'afnan-turathi-blue']),
  bundle(9003, 'offer-gaultier-afnan-davidoff-trio', ['ثلاثي غوتييه وأفنان ودافيدوف', 'Trio Gaultier, Afnan et Davidoff', 'Gaultier, Afnan and Davidoff trio'], 1250, ['jpg-le-male-elixir', 'afnan-9pm-rebel', 'davidoff-cool-water']),
];

/** Every offer's slug starts with this. Its page's address leaves it out. */
export const OFFER = 'offer-';
export const offerPath = (b: Bundle) => `/offers/${b.slug.slice(OFFER.length)}`;

export const findBundle = (id: number) => BUNDLES.find((b) => b.id === id);
export const findBundleBySlug = (slug: string) => BUNDLES.find((b) => b.slug === slug);

/** The bottles that picture an item: its own, or those of every perfume in the offer. */
export const picturesOf = (p: StoreItem) => findBundle(p.id)?.parts.map((x) => x.slug) ?? [p.slug];

/** One offer makes the delivery of the whole order free, whatever else is in it. */
export const deliversFree = (lines: { product: StoreItem }[]) => lines.some((l) => findBundle(l.product.id));

/** "Liquid Brun, Vulcan Feu" */
export const contentsOf = (b: Bundle, locale: Locale) => b.parts.map((p) => productName(p, locale)).join(locale === 'ar' ? '، ' : ', ');

const COPY = {
  ar: { each: 'قارورة 10 مل من كل عطر', vials: (n: number) => `${n} × 10 مل`, inside: 'العطور في العرض', free: 'مجاني', freeDelivery: 'التوصيل مجاني', inBox: 'القوارير داخل العلبة', replay: 'أعد المشهد', skip: 'تخطَّ المشهد', others: 'عروض أخرى', othersLead: 'عروض ومجموعات هدايا من المتجر.' },
  fr: { each: 'Flacons de 10\u00a0ml', vials: (n: number) => `${n} × 10\u00a0ml`, inside: 'Parfums de l’offre', free: 'gratuite', freeDelivery: 'Livraison gratuite', inBox: 'Flacons du coffret', replay: 'Revoir la scène', skip: 'Passer', others: 'Autres offres', othersLead: 'Offres et coffrets cadeaux de la boutique.' },
  en: { each: '10\u00a0ml vials', vials: (n: number) => `${n} × 10\u00a0ml`, inside: 'Perfumes in this offer', free: 'free', freeDelivery: 'Free delivery', inBox: 'Bottles in the box', replay: 'Play again', skip: 'Skip', others: 'Other offers', othersLead: 'Offers and gift sets from the shop.' },
};
export const bundleCopy = (locale: Locale) => COPY[locale];
