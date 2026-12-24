import { productName, type Locale } from '@/lib/i18n';
import { findItemBySlug } from './content';

/** What is really inside Afnan's two travel sets, cut out of the company's own product photos (`public/set`), in the order they stand in the box. */
interface Inside {
  /** File in `public/set`, without its ending. */
  file: string;
  /** The full bottle of the same perfume, when the shop sells it. */
  slug?: string;
  name?: Record<Locale, string>;
}

const INSIDE: Record<string, { film: string; bottles: Inside[] }> = {
  'afnan-9-collection': {
    film: 'film-9',
    bottles: [
      { file: '9pm', slug: 'afnan-9pm' },
      { file: '9pm-rebel', slug: 'afnan-9pm-rebel' },
      { file: '9pm-night-out', slug: 'afnan-9pm-night-out' },
      { file: '9pm-elixir', slug: 'afnan-9pm-elixir' },
      { file: '9am-dive', slug: 'afnan-9am-dive' },
    ],
  },
  'afnan-summer-collection': {
    film: 'film-summer',
    bottles: [
      { file: 'turathi-blue', slug: 'afnan-turathi-blue' },
      { file: 'turathi-electric', slug: 'afnan-turathi-electric' },
      { file: 'lynked-freedom', slug: 'afnan-lynked-freedom' },
      { file: 'rare-reef', slug: 'afnan-rare-reef' },
      { file: 'historic-olmeda', name: { ar: 'هيستوريك أولميدا', fr: 'Historic Olmeda', en: 'Historic Olmeda' } },
    ],
  },
};

export const hasInside = (slug: string) => slug in INSIDE;
export function insideOf(slug: string, locale: Locale) {
  const { film, bottles } = INSIDE[slug];
  return {
    film: `/set/${film}`,
    bottles: bottles.map((b) => ({ src: `/set/${b.file}.webp`, slug: b.slug, name: b.name?.[locale] ?? productName(findItemBySlug(b.slug!)!, locale) })),
  };
}
