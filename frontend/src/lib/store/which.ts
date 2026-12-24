import type { Locale } from '@/lib/i18n';
import type { BrandSlug, StoreItem } from './brands';
import { allNotes, findItemBySlug, term } from './content';

type Words = Record<Locale, string>;
/** A perfume and the three of its own notes that set it apart from the others in the comparison. */
type Row = readonly [slug: string, ...notes: [string, string, string]];
interface Comparison { title: Words; tastes: readonly { taste: Words; rows: readonly Row[] }[] }

const FRESH: Words = { ar: 'منعش وبحري', fr: 'Frais et marin', en: 'Fresh and marine' };
const WOODS: Words = { ar: 'خشبي', fr: 'Boisé', en: 'Woody' };
export const whichLead: Words = {
  ar: 'ابدأ بالرائحة التي تحبها، ثم المس العطر لترى تفاصيله.',
  fr: 'Partez de l’odeur que vous aimez, puis touchez un parfum pour le découvrir.',
  en: 'Start with the kind of scent you like, then tap a perfume to see more.',
};

/** Families of perfumes that are easy to mix up, sorted by taste. */
const COMPARISONS: Partial<Record<BrandSlug, Comparison>> = {
  rasasi: {
    title: { ar: 'أي هوس تختار؟', fr: 'Quel Hawas choisir\u00a0?', en: 'Which Hawas should you choose?' },
    tastes: [
      { taste: FRESH, rows: [['hawas-for-him', 'Pomme', 'Cannelle', 'Cardamome'], ['hawas-ice', 'Pomme Glacée', 'Citron', 'Badiane']] },
      { taste: { ar: 'فاكهي', fr: 'Fruité', en: 'Fruity' }, rows: [['hawas-tropical', 'Noix de Coco', 'Figue', 'Menthe'], ['hawas-chrome', 'Pêche', 'Mangue', 'Notes Marines'], ['hawas-malibu', 'Ananas', 'Orange', 'Lavande']] },
      { taste: WOODS, rows: [['hawas-black', 'Ananas', 'Pamplemousse', 'Mousse de Chêne'], ['hawas-kobra', 'Gingembre', 'Cannelle', 'Thé Vert']] },
      { taste: { ar: 'حلو', fr: 'Gourmand', en: 'Sweet' }, rows: [['hawas-elixir', 'Chocolat Noir', 'Lavande', 'Vanille']] },
    ],
  },
  afnan: {
    title: { ar: 'أي \u20669 PM\u2069 تختار؟', fr: 'Quel 9 PM choisir\u00a0?', en: 'Which 9 PM should you choose?' },
    tastes: [
      { taste: { ar: 'شرقي دافئ', fr: 'Oriental et chaud', en: 'Warm and oriental' }, rows: [['afnan-9pm', 'Pomme', 'Cannelle', 'Vanille'], ['afnan-9pm-elixir', 'Muscade', 'Cuir', 'Cardamome'], ['afnan-9pm-night-out', 'Fruit du Dragon', 'Cognac', 'Caramel']] },
      { taste: WOODS, rows: [['afnan-9pm-rebel', 'Ananas', 'Mandarine', 'Caramel']] },
      { taste: FRESH, rows: [['afnan-9am-dive', 'Citron', 'Menthe', 'Cassis']] },
      { taste: { ar: 'زهري', fr: 'Floral', en: 'Floral' }, rows: [['afnan-9pm-pour-femme', 'Framboise', 'Rose', 'Violette']] },
    ],
  },
};

/** Notes named after a place or a trade keep their capital. */
const NAMES = /^(Akigalawood|Ambrofix|Ambroxan|Bourbon|Cambodian|Damask|Madagascar|Sambac|Sichuan|Taif|Timut)\b/;
/** "pomme, cannelle, vanille" */
export const noteList = (notes: string[], locale: Locale) =>
  notes.map((n) => term(n, locale)).map((n) => (locale === 'ar' || NAMES.test(n) ? n : n[0].toLowerCase() + n.slice(1))).join(locale === 'ar' ? '، ' : ', ');

export function comparisonOf(brand: BrandSlug, locale: Locale) {
  const found = COMPARISONS[brand];
  return found && {
    title: found.title[locale],
    lead: whichLead[locale],
    tastes: found.tastes.map(({ taste, rows }) => ({
      taste: taste[locale],
      rows: rows.map(([slug, ...notes]) => {
        const product = findItemBySlug(slug);
        const wrong = product ? notes.filter((n) => !allNotes(product).includes(n)) : [slug];
        // Stops the build, so the comparison can never name a note the perfume's own page does not.
        if (!product || wrong.length) throw new Error(`which.ts: ${slug} has no ${wrong.join(', ')}`);
        const list = noteList(notes, locale);
        return { product, notes: list[0].toUpperCase() + list.slice(1) };
      }),
    })),
  };
}

/** Up to three notes two perfumes share, the rarest in the shop first. Empty below three, which would say little. */
export function sharedNotes(a: StoreItem, b: StoreItem, all: StoreItem[]): string[] {
  const theirs = new Set(allNotes(b));
  const shared = [...new Set(allNotes(a))].filter((n) => theirs.has(n));
  if (shared.length < 3) return [];
  const uses = (n: string) => all.filter((p) => allNotes(p).includes(n)).length;
  return shared.map((n) => [n, uses(n)] as const).sort((x, y) => x[1] - y[1]).slice(0, 3).map(([n]) => n);
}
