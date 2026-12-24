import { fileOf } from './files';
import type { CategorySlug, FragranceNotes, Hue, Product } from '@/lib/data';

export const BRANDS = [
  { slug: 'afnan', name: 'Afnan', ar: 'أفنان', cover: 'afnan-turathi-blue' },
  { slug: 'rasasi', name: 'Rasasi', ar: 'الرصاصي', cover: 'hawas-ice' },
  { slug: 'lattafa', name: 'Lattafa', ar: 'لطافة', cover: 'lattafa-khamrah' },
  { slug: 'ysl', name: 'Yves Saint Laurent', ar: 'إيف سان لوران', cover: 'ysl-libre' },
  { slug: 'gaultier', name: 'Jean Paul Gaultier', ar: 'جان بول غوتييه', cover: 'jpg-le-male-elixir' },
  { slug: 'armani', name: 'Armani', ar: 'أرماني', cover: 'armani-stronger-with-you-intensely' },
  { slug: 'chanel', name: 'Chanel', ar: 'شانيل', cover: 'bleu-de-chanel' },
  { slug: 'creed', name: 'Creed', ar: 'كريد', cover: 'creed-green-irish-tweed' },
  { slug: 'xerjoff', name: 'Xerjoff', ar: 'زيرجوف', cover: 'xerjoff-naxos' },
  { slug: 'hersh', name: 'Hersh', ar: 'هرش', cover: 'hersh-55' },
  { slug: 'armaf', name: 'Armaf', ar: 'أرماف', cover: 'armaf-cdn-intense-man' },
  { slug: 'versace', name: 'Versace', ar: 'فيرساتشي', cover: 'versace-dylan-blue' },
  { slug: 'dolce-gabbana', name: 'Dolce & Gabbana', ar: 'دولتشي آند غابانا', cover: 'dg-the-one-men' },
  { slug: 'givenchy', name: 'Givenchy', ar: 'جيفنشي', cover: 'givenchy-gentleman-reserve-privee' },
  { slug: 'calvin-klein', name: 'Calvin Klein', ar: 'كالفن كلاين', cover: 'ck-one' },
  { slug: 'boss', name: 'Hugo Boss', ar: 'هوغو بوس', cover: 'hugo-man' },
  { slug: 'french-avenue', name: 'French Avenue', ar: 'فرنش أفينيو', cover: 'fa-vulcan-feu' },
  { slug: 'golden', name: 'Golden Collections', ar: 'جولدن كولكشن', cover: 'golden-blue-talisman' },
  { slug: 'sospiro', name: 'Sospiro', ar: 'سوسبيرو', cover: 'sospiro-vibrato' },
  { slug: 'nishane', name: 'Nishane', ar: 'نيشاني', cover: 'nishane-hacivat' },
  { slug: 'goldfield', name: 'Goldfield & Banks', ar: 'غولدفيلد آند بانكس', cover: 'goldfield-ingenious-ginger' },
  { slug: 'kosmala', name: 'Thomas Kosmala', ar: 'توماس كوسمالا', cover: 'kosmala-no4-apres-lamour' },
  { slug: 'prada', name: 'Prada', ar: 'برادا', cover: 'prada-paradoxe' },
  { slug: 'valentino', name: 'Valentino', ar: 'فالنتينو', cover: 'valentino-born-in-roma-donna' },
  { slug: 'azzaro', name: 'Azzaro', ar: 'أزارو', cover: 'azzaro-most-wanted' },
  { slug: 'montblanc', name: 'Montblanc', ar: 'مون بلان', cover: 'montblanc-explorer' },
  { slug: 'davidoff', name: 'Davidoff', ar: 'دافيدوف', cover: 'davidoff-cool-water' },
  { slug: 'jaguar', name: 'Jaguar', ar: 'جاغوار', cover: 'jaguar-classic-black' },
  { slug: 'rayhaan', name: 'Rayhaan', ar: 'ريحان', cover: 'rayhaan-vantage' },
  { slug: 'alhambra', name: 'Maison Alhambra', ar: 'ميزون الحمراء', cover: 'glacier-bella' },
  { slug: 'arabiyat', name: 'Arabiyat Prestige', ar: 'عربيات بريستيج', cover: 'arabiyat-marwa' },
  { slug: 'rue-broca', name: 'Rue Broca', ar: 'رو بروكا', cover: 'rue-broca-hooked-intensely' },
  { slug: 'khadlaj', name: 'Khadlaj', ar: 'خدلج', cover: 'khadlaj-island-dreams' },
  { slug: 'riiffs', name: 'Riiffs', ar: 'ريفز', cover: 'riffs-freeze' },
  { slug: 'rave', name: 'Rave', ar: 'ريف', cover: 'rave-now' },
  { slug: 'street-origins', name: 'Street Origins', ar: 'ستريت أوريجنز', cover: 'street-origins-seoul-fever' },
] as const;
export type BrandSlug = (typeof BRANDS)[number]['slug'];

/** "100ml", "10ml"... `full` is the whole bottle when its volume is not confirmed yet, `set` a gift box. */
export type Size = `${number}ml` | 'full' | 'set';
/** `was` is the price this size was really sold at before. It shows crossed out beside the new one, so never make one up. */
export type Offer = readonly [size: Size, price: number, was?: number];

/**
 * PRICES, in MRU, exactly as spoken in the shop's own videos (the owner confirmed they are in new ouguiya).
 * The first size is the one shown first. Change them here and the whole shop follows.
 * A perfume missing from this list shows "ask for the price" with a WhatsApp button.
 */
const PRICES: Record<string, Offer[]> = {
  'hawas-malibu': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'rasasi-daarej': [['100ml', 15000], ['10ml', 3000], ['5ml', 2000]],
  'afnan-9am-dive': [['100ml', 22000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-supremacy-in-heaven': [['full', 26000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-supremacy-tapis-rouge': [['full', 25000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-rare-reef': [['full', 28500], ['10ml', 4000], ['5ml', 2500]],
  'afnan-stardust': [['100ml', 28000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-9-collection': [['set', 28000]],
  'afnan-summer-collection': [['set', 28000]],
  'rayhaan-vantage': [['100ml', 28500], ['10ml', 4000], ['5ml', 2500]],
  'fa-liquid-brun': [['full', 26000], ['10ml', 4000], ['5ml', 2500]],
  'fa-vulcan-feu': [['full', 26000], ['10ml', 4000], ['5ml', 2500]],
  'fa-ravine-ginger': [['100ml', 30000], ['10ml', 4000], ['5ml', 2500]],
  'lattafa-yara': [['100ml', 15000], ['10ml', 3000], ['5ml', 2000]],
  'lattafa-khamrah': [['100ml', 16000], ['10ml', 3000], ['5ml', 2000]],
  'lattafa-khamrah-qahwa': [['100ml', 18500], ['10ml', 3000], ['5ml', 2000]],
  'lattafa-jasoor': [['100ml', 18500], ['10ml', 3000], ['5ml', 2000]],
  'lattafa-asad-bourbon': [['100ml', 15000], ['10ml', 3000], ['5ml', 2000]],
  'lattafa-asad-elixir': [['100ml', 20000], ['10ml', 4000], ['5ml', 2500]],
  'lattafa-qaed-al-fursan': [['full', 12500]],
  'lattafa-his-confession': [['100ml', 25000], ['10ml', 4000], ['5ml', 2500]],
  'lattafa-musamam-black-intense': [['100ml', 25000], ['10ml', 4000], ['5ml', 2000]],
  'lattafa-art-of-universe': [['10ml', 4000], ['5ml', 2500]],
  'lattafa-dynasty': [['100ml', 20000], ['10ml', 4000], ['5ml', 2500]],
  'glacier-bella': [['full', 20000], ['10ml', 4000], ['5ml', 2500]],
  'arabiyat-marwa': [['100ml', 28000], ['10ml', 4000], ['5ml', 2500]],
  'armaf-cdn-intense-man': [['100ml', 20000], ['200ml', 35000], ['10ml', 3500], ['5ml', 2000]],
  'armaf-cdn-urban-elixir': [['full', 22000], ['10ml', 4000], ['5ml', 2500]],
  'armaf-odyssey-homme': [['full', 18000], ['10ml', 3000], ['5ml', 2000]],
  'armaf-odyssey-mega': [['full', 22000], ['10ml', 3500], ['5ml', 2500]],
  'rue-broca-hooked-intensely': [['full', 22000], ['10ml', 4000], ['5ml', 2500]],
  'khadlaj-island-dreams': [['full', 25000], ['10ml', 4000], ['5ml', 2500]],
  'riffs-freeze': [['100ml', 25000], ['10ml', 4000], ['5ml', 2500]],
  'rave-now': [['100ml', 16000], ['10ml', 3000], ['5ml', 2000]],
  'hersh-lahab': [['100ml', 28000], ['10ml', 4500], ['5ml', 3000]],
  'hersh-55': [['100ml', 28000], ['10ml', 5000], ['5ml', 3500]],
  'hersh-2': [['100ml', 28000], ['10ml', 5000], ['5ml', 3500]],
  'hersh-mehwar': [['100ml', 28000], ['10ml', 5000], ['5ml', 3500]],
  'street-origins-seoul-fever': [['10ml', 4000], ['5ml', 2500]],
  'golden-tiger': [['50ml', 15000], ['10ml', 5000]],
  'golden-blue-talisman': [['50ml', 15000], ['10ml', 5000]],
  'golden-god-of-fire': [['50ml', 15000], ['10ml', 5000]],
  'golden-hibiscus': [['50ml', 15000], ['10ml', 5000]],
  'creed-green-irish-tweed': [['100ml', 160000], ['10ml', 20000], ['5ml', 12000]],
  'xerjoff-erba-pura': [['full', 105000], ['10ml', 13000], ['5ml', 8000]],
  'nishane-hacivat': [['full', 115000], ['10ml', 14000], ['5ml', 8000]],
  'goldfield-ingenious-ginger': [['full', 115000], ['10ml', 14000], ['5ml', 8000]],
  'bleu-de-chanel': [['full', 70000], ['10ml', 8500], ['5ml', 4500]],
  'ysl-libre': [['full', 60000], ['10ml', 7500], ['5ml', 4000]],
  'ysl-y-edp': [['full', 53000], ['10ml', 6000], ['5ml', 4000]],
  'ysl-myslf': [['full', 50000], ['10ml', 7000], ['5ml', 4000]],
  'ysl-myslf-le-parfum': [['full', 55000], ['10ml', 7000], ['5ml', 5000]],
  'ysl-m7': [['full', 60000], ['10ml', 8000], ['5ml', 5000]],
  'jpg-le-male-elixir': [['full', 55000], ['10ml', 6500], ['5ml', 4000]],
  'jpg-le-beau-paradise-garden': [['full', 55000], ['10ml', 6500], ['5ml', 4000]],
  'jpg-scandal-pour-homme': [['full', 45000], ['10ml', 5500], ['5ml', 3000]],
  'armani-stronger-with-you-intensely': [['full', 48000], ['10ml', 5500], ['5ml', 3500]],
  'armani-stronger-with-you-absolutely': [['full', 55000], ['10ml', 7000], ['5ml', 4000]],
  'armani-stronger-with-you-parfum': [['full', 55000], ['10ml', 7000], ['5ml', 4000]],
  'versace-dylan-blue': [['full', 45000], ['10ml', 5000], ['5ml', 3000]],
  'versace-eros-edp': [['100ml', 40000], ['10ml', 4500], ['5ml', 3000]],
  'dg-light-blue-pour-homme': [['200ml', 50000], ['75ml', 25000], ['10ml', 4500], ['5ml', 2500]],
  'dg-light-blue-set': [['set', 60000]],
  'dg-the-one-men': [['100ml', 40000], ['150ml', 50000], ['10ml', 5000], ['5ml', 3000]],
  'givenchy-gentleman-reserve-privee': [['full', 48000], ['10ml', 5500], ['5ml', 3000]],
  'givenchy-gentleman-boisee': [['full', 45000], ['10ml', 5500], ['5ml', 3000]],
  'givenchy-gentleman-intense': [['full', 42000], ['10ml', 4500], ['5ml', 3000]],
  'azzaro-most-wanted': [['full', 45000], ['10ml', 5500], ['5ml', 3000]],
  'prada-paradoxe': [['full', 65000], ['10ml', 8000], ['5ml', 5000]],
  'montblanc-explorer': [['full', 40000], ['10ml', 5000], ['5ml', 3000]],
  'boss-bottled-night': [['full', 30000], ['10ml', 3000], ['5ml', 2000]],
  'hugo-man': [['200ml', 30000], ['100ml', 25000], ['10ml', 3500], ['5ml', 2000]],
  'ck-one': [['200ml', 23000], ['10ml', 2500]],
  'ck-defy': [['full', 15000], ['10ml', 3000], ['5ml', 2000]],
  'ck-in2u-him': [['full', 15000], ['10ml', 3000], ['5ml', 2000]],
  'davidoff-cool-water': [['200ml', 25000], ['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'jaguar-classic-black': [['full', 15000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-for-him': [['100ml', 17000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-ice': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-black': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-kobra': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-tropical': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-chrome': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'hawas-elixir': [['100ml', 20000], ['10ml', 3000], ['5ml', 2000]],
  'afnan-9pm': [['100ml', 20000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-9pm-rebel': [['100ml', 24000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-9pm-elixir': [['100ml', 24000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-9pm-night-out': [['100ml', 25000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-9pm-pour-femme': [['100ml', 20000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-turathi-blue': [['90ml', 28000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-turathi-brown': [['full', 28500], ['10ml', 4000], ['5ml', 2500]],
  'afnan-turathi-electric': [['90ml', 28500], ['10ml', 4000], ['5ml', 2500]],
  'afnan-supremacy-collectors': [['100ml', 30000], ['10ml', 4000], ['5ml', 2500]],
  'afnan-lynked-freedom': [['100ml', 27000], ['10ml', 4000], ['5ml', 2500]],
  'xerjoff-naxos': [['100ml', 120000], ['10ml', 14000], ['5ml', 8000]],
  'sospiro-vibrato': [['100ml', 110000], ['10ml', 14000], ['5ml', 8500]],
  'kosmala-no4-apres-lamour': [['100ml', 55000], ['10ml', 8000], ['5ml', 5000]],
};
/** TRIAL VALUE: the shop has not sent its stock yet. */
const STOCK = 10;

type Row = [
  slug: string, brand: BrandSlug, name: string, nameAr: string, category: CategorySlug, family: string,
  concentration: string, hue: Hue, top: string, heart: string, base: string,
];

const EDP = 'Eau de Parfum';
const EDT = 'Eau de Toilette';
const PARFUM = 'Parfum';
const EXTRAIT = 'Extrait de Parfum';

// \u2066 and \u2069 keep "9 PM" in the right order inside Arabic text.
// A row's place gives its id, which carts and favourites remember: add at the end, and leave `null` where one is removed.
const ROWS: (Row | null)[] = [
  ['hawas-for-him', 'rasasi', 'Hawas for Him', 'هوس للرجال', 'men', 'Frais Aquatique', EDP, 'midnight', 'Pomme, Bergamote, Citron, Cannelle', 'Fleur d’Oranger, Cardamome, Prune', 'Ambre Gris, Musc, Patchouli, Bois Flotté'],
  ['hawas-ice', 'rasasi', 'Hawas Ice', 'هوس آيس', 'men', 'Frais Aquatique', EDP, 'water', 'Pomme Glacée, Bergamote, Citron, Badiane', 'Fleur d’Oranger, Prune, Cardamome', 'Mousse de Chêne, Bois Flotté, Ambre, Musc'],
  ['hawas-black', 'rasasi', 'Hawas Black', 'هوس بلاك', 'men', 'Boisé Fruité', EDP, 'noir', 'Bergamote, Ananas, Pamplemousse', 'Patchouli, Cèdre, Jasmin', 'Mousse de Chêne, Notes Boisées, Ambre'],
  ['hawas-kobra', 'rasasi', 'Hawas Kobra', 'هوس كوبرا', 'men', 'Boisé Épicé', EDP, 'noir', 'Gingembre, Bergamote, Mandarine', 'Cannelle, Néroli, Thé Vert', 'Musc, Notes Boisées, Ambre'],
  ['hawas-tropical', 'rasasi', 'Hawas Tropical', 'هوس تروبيكال', 'men', 'Frais Fruité', EDP, 'water', 'Eau de Coco, Gingembre, Feuille de Figuier', 'Noix de Coco, Figue, Menthe', 'Fève Tonka, Santal, Musc'],
  ['hawas-chrome', 'rasasi', 'Hawas Chrome', 'هوس كروم', 'men', 'Frais Fruité', EDP, 'noir', 'Pêche, Orange, Fruits Jaunes', 'Fruit de la Passion, Mangue, Notes Marines', 'Musc, Ambre, Vanille'],
  ['hawas-elixir', 'rasasi', 'Hawas Elixir', 'هوس إليكسير', 'unisex', 'Oriental Gourmand', EDP, 'amber', 'Menthe, Bergamote, Armoise', 'Chocolat Noir, Lavande, Benjoin', 'Vanille, Fève Tonka, Musc Blanc'],
  ['afnan-9pm', 'afnan', '9 PM', '\u20669 PM\u2069', 'unisex', 'Oriental Gourmand', EDP, 'noir', 'Pomme, Cannelle, Lavandin, Bergamote', 'Fleur d’Oranger, Muguet', 'Vanille, Fève Tonka, Ambre, Patchouli'],
  ['afnan-9pm-rebel', 'afnan', '9 PM Rebel', '\u20669 PM\u2069 ريبل', 'unisex', 'Boisé Fruité', EDP, 'rose', 'Mandarine, Ananas, Pomme', 'Cèdre, Mousse de Chêne, Vanille', 'Caramel, Bois Sec, Ambre Gris, Musc'],
  ['afnan-9pm-elixir', 'afnan', '9 PM Elixir', '\u20669 PM\u2069 إليكسير', 'unisex', 'Oriental Épicé', EXTRAIT, 'oud', 'Muscade, Élémi, Cardamome', 'Piment, Lavandin, Cuir', 'Ciste, Labdanum, Patchouli, Vanille'],
  ['afnan-9pm-night-out', 'afnan', '9 PM Night Out', '\u20669 PM\u2069 نايت آوت', 'unisex', 'Oriental Fruité', EXTRAIT, 'noir', 'Fruit du Dragon, Bergamote, Cognac, Lavande, Pomme', 'Cardamome, Daim, Caramel, Cèdre', 'Fève Tonka, Akigalawood, Ambrofix, Patchouli'],
  ['afnan-9pm-pour-femme', 'afnan', '9 PM Pour Femme', '\u20669 PM\u2069 للنساء', 'women', 'Floral Fruité', EDP, 'midnight', 'Framboise, Pomme, Violette, Orange', 'Rose, Pivoine, Iris, Jasmin', 'Cèdre, Cyprès, Pin, Ambre'],
  ['afnan-turathi-blue', 'afnan', 'Turathi Blue', 'تراثي بلو', 'men', 'Hespéridé Boisé', EDP, 'midnight', 'Bergamote, Mandarine', 'Ambre, Notes Boisées', 'Musc, Patchouli, Épices'],
  ['afnan-turathi-brown', 'afnan', 'Turathi Brown', 'تراثي براون', 'men', 'Boisé Épicé', EDP, 'oud', 'Patchouli, Ambre, Notes Boisées', 'Épices, Vanille', 'Notes Balsamiques, Rose, Notes Marines'],
  ['afnan-turathi-electric', 'afnan', 'Turathi Electric', 'تراثي إلكتريك', 'unisex', 'Frais Fruité', EDP, 'water', 'Bergamote, Pamplemousse, Poire, Mandarine', 'Pomme, Cèdre, Fleur d’Oranger', 'Vanille, Ambre, Musc, Ambroxan'],
  ['afnan-supremacy-collectors', 'afnan', 'Supremacy Collector’s Edition', 'سوبريماسي كوليكتر إديشن', 'men', 'Boisé Fruité', EDP, 'cedar', 'Ananas, Bergamote, Pomme, Fleurs Blanches', 'Fleur d’Oranger, Bouleau, Ambre', 'Mousse de Chêne, Musc, Ambre Gris'],
  ['afnan-lynked-freedom', 'afnan', 'Lynked Freedom', 'لينكد فريدم', 'men', 'Aromatique Frais', EDP, 'cedar', 'Bergamote, Pamplemousse, Sauge', 'Lavande, Cardamome, Genièvre', 'Vétiver, Notes Orientales, Caramel'],
  null, // 118 was Creed Aventus
  ['xerjoff-naxos', 'xerjoff', 'Naxos', 'زيرجوف ناكسوس', 'unisex', 'Oriental Gourmand', EDP, 'sun', 'Lavande, Bergamote, Citron', 'Miel, Cannelle, Cachemire, Jasmin Sambac', 'Tabac, Fève Tonka, Vanille'],
  ['sospiro-vibrato', 'sospiro', 'Vibrato', 'سوسبيرو فيبراتو', 'unisex', 'Hespéridé Boisé', EDP, 'cedar', 'Pamplemousse, Bergamote, Mandarine, Gingembre, Romarin', 'Magnolia, Rose de Damas, Bois Blond', 'Vétiver, Patchouli, Santal, Musc, Ambre, Fève Tonka'],
  null, // 121 was a second photo of the Kosmala perfume below
  ['kosmala-no4-apres-lamour', 'kosmala', 'No.4 Après l’Amour', 'كوسمالا أبري لامور', 'unisex', 'Boisé Musqué', EDP, 'sand', 'Orange Amère, Citron', 'Notes Aromatiques, Épices', 'Bois Sec, Ambre, Musc'],
  ['hawas-malibu', 'rasasi', 'Hawas Malibu', 'هوس ماليبو', 'men', 'Frais Fruité', EDP, 'water', 'Ananas, Orange, Pamplemousse', 'Ambre, Iris, Lavande', 'Fève Tonka, Musc, Patchouli, Cachemire'],
  ['rasasi-daarej', 'rasasi', 'Daarej', 'دارج', 'men', 'Oriental Épicé', EDP, 'midnight', 'Cumin, Cardamome, Armoise', 'Rose, Iris', 'Vanille, Fève Tonka, Ambre, Santal, Patchouli, Musc'],
  ['afnan-9am-dive', 'afnan', '9 AM Dive', '\u20669 AM\u2069 دايف', 'unisex', 'Frais Aquatique', EDP, 'water', 'Citron, Menthe, Cassis, Poivre Rose', 'Pomme, Encens, Cèdre', 'Patchouli, Jasmin, Gingembre, Santal'],
  ['afnan-supremacy-in-heaven', 'afnan', 'Supremacy In Heaven', 'سوبريماسي إن هيفن', 'unisex', 'Frais Aquatique', EDP, 'water', 'Bergamote, Mandarine', 'Thé Vert, Cassis', 'Musc, Santal, Notes Boisées'],
  ['afnan-supremacy-tapis-rouge', 'afnan', 'Supremacy Tapis Rouge', 'سوبريماسي تابي روج', 'women', 'Floral Fruité', EDP, 'rose', 'Cerise Noire, Pêche, Litchi', 'Prune, Rose, Jasmin', 'Clou de Girofle, Vétiver, Pivoine'],
  ['afnan-rare-reef', 'afnan', 'Rare Reef', 'رير ريف', 'unisex', 'Frais Fruité', EXTRAIT, 'midnight', 'Cassis, Orange, Menthe, Pamplemousse, Coriandre', 'Abricot, Basilic, Rose, Feuille de Violette', 'Figue, Dattes, Ambrette, Bois Ambré'],
  ['afnan-stardust', 'afnan', 'Stardust', 'ستاردست', 'unisex', 'Oriental Gourmand', EXTRAIT, 'amber', 'Pamplemousse, Aldéhydes, Mandarine, Bergamote', 'Cannelle, Cognac, Caramel', 'Ambre, Myrrhe, Santal, Fève Tonka, Musc'],
  ['afnan-9-collection', 'afnan', '9 Collection', 'مجموعة \u20669 PM\u2069 و\u20669 AM\u2069', 'unisex', 'Coffret', EDP, 'midnight', '', '', ''],
  ['afnan-summer-collection', 'afnan', 'Summer Collection', 'مجموعة الصيف من أفنان', 'unisex', 'Coffret', EDP, 'water', '', '', ''],
  null, // 132 was Rayhaan Elixir, the shop has Rayhaan Vantage
  ['fa-liquid-brun', 'french-avenue', 'Liquid Brun', 'ليكويد برون', 'men', 'Oriental Gourmand', EDP, 'oud', 'Fleur d’Oranger, Cardamome, Bergamote, Cannelle', 'Vanille Bourbon, Élémi', 'Praliné, Ambroxan, Gaïac, Musc'],
  ['fa-vulcan-feu', 'french-avenue', 'Vulcan Feu', 'فولكان فو', 'unisex', 'Oriental Fruité', EDP, 'water', 'Mangue, Citron, Gingembre, Rhubarbe', 'Jasmin, Praliné, Violette, Poivre Rose', 'Ambre Gris, Cèdre, Fève Tonka'],
  ['fa-ravine-ginger', 'french-avenue', 'Ravine Ginger', 'رافين جينجر', 'unisex', 'Oriental Épicé', EDP, 'amber', 'Gingembre, Bergamote, Citron', 'Fleur d’Oranger, Jasmin, Magnolia, Rose', 'Vanille, Musc, Santal, Ambre, Patchouli, Cachemire'],
  ['lattafa-yara', 'lattafa', 'Yara', 'يارا', 'women', 'Floral Gourmand', EDP, 'rose', 'Orchidée, Héliotrope, Mandarine', 'Accord Gourmand, Fruits Tropicaux', 'Vanille, Musc, Santal'],
  ['lattafa-khamrah', 'lattafa', 'Khamrah', 'خمرة', 'unisex', 'Oriental Gourmand', EDP, 'amber', 'Cannelle, Muscade, Bergamote', 'Dattes, Praliné, Tubéreuse', 'Vanille, Fève Tonka, Bois Ambré, Myrrhe, Benjoin'],
  ['lattafa-khamrah-qahwa', 'lattafa', 'Khamrah Qahwa', 'خمرة قهوة', 'unisex', 'Oriental Gourmand', EDP, 'oud', 'Cannelle, Cardamome, Gingembre', 'Praliné, Fruits Confits, Fleurs Blanches', 'Café, Vanille, Fève Tonka, Benjoin, Musc'],
  ['lattafa-jasoor', 'lattafa', 'Jasoor', 'جسور', 'men', 'Oriental Boisé', EDP, 'sun', 'Bergamote, Cardamome, Pomme', 'Lavande, Tabac, Géranium', 'Cuir, Fève Tonka, Patchouli, Vétiver'],
  ['lattafa-asad-bourbon', 'lattafa', 'Asad Bourbon', 'أسد بوربون', 'men', 'Oriental Épicé', EDP, 'oud', 'Poivre Rose, Lavande, Mirabelle', 'Cacao, Davana, Muscade', 'Vétiver, Vanille Bourbon, Ambre'],
  ['lattafa-asad-elixir', 'lattafa', 'Asad Elixir', 'أسد إليكسير', 'men', 'Oriental Épicé', EDP, 'noir', 'Poivre Rose, Safran, Pamplemousse', 'Tabac, Cèdre, Vanille', 'Patchouli, Encens, Cachemire, Ambre'],
  ['lattafa-qaed-al-fursan', 'lattafa', 'Qaed Al Fursan', 'قائد الفرسان', 'unisex', 'Boisé Fruité', EDP, 'noir', 'Ananas, Safran', 'Sapin Baumier, Jasmin', 'Ambre, Cèdre, Oud'],
  ['lattafa-fakhar-black', 'lattafa', 'Fakhar Black', 'فخر بلاك', 'men', 'Aromatique Frais', EDP, 'noir', 'Pomme, Bergamote, Gingembre', 'Lavande, Sauge, Genièvre, Géranium', 'Fève Tonka, Cèdre, Bois Ambré, Vétiver'],
  ['lattafa-his-confession', 'lattafa', 'His Confession', 'هيز كونفيشن', 'men', 'Oriental Épicé', EDP, 'noir', 'Mandarine, Cannelle, Lavande', 'Iris, Cyprès, Benjoin', 'Vanille, Fève Tonka, Patchouli, Cèdre, Encens, Ambre'],
  ['lattafa-musamam-black-intense', 'lattafa', 'Musamam Black Intense', 'مسمم بلاك إنتنس', 'men', 'Boisé Épicé', EDP, 'noir', 'Lavande, Muscade, Bergamote, Sauge', 'Géranium, Cèdre', 'Bois d’Érable, Patchouli, Fève Tonka, Cacao, Ambre'],
  ['lattafa-art-of-universe', 'lattafa', 'Art of Universe', 'آرت أوف يونيفرس', 'unisex', 'Hespéridé Fruité', EDP, 'midnight', 'Mandarine, Bergamote, Gingembre, Menthe', 'Poire, Fleur d’Oranger', 'Cèdre, Ambre, Musc'],
  ['lattafa-dynasty', 'lattafa', 'Dynasty', 'ديناستي', 'men', 'Boisé Épicé', EDP, 'sand', 'Bergamote, Gingembre, Sauge, Muscade, Framboise', 'Thé Rooibos, Daim', 'Bois Ambré, Cèdre, Cachemire'],
  ['glacier-bella', 'alhambra', 'Glacier Bella', 'غلاسيير بيلا', 'women', 'Floral Fruité', EDP, 'rose', 'Poire, Bergamote', 'Fleurs, Cuir', 'Vanille, Vétiver, Ambre, Musc'],
  ['arabiyat-marwa', 'arabiyat', 'Marwa', 'مروة', 'men', 'Boisé Aromatique', EDP, 'sand', 'Bergamote, Petitgrain, Gingembre', 'Géranium, Thé, Encens', 'Gaïac, Ambroxan, Musc'],
  ['armaf-cdn-intense-man', 'armaf', 'Club de Nuit Intense Man', 'كلوب دي نوي إنتنس مان', 'men', 'Boisé Fruité', '', 'noir', 'Citron, Ananas, Cassis, Bergamote, Pomme', 'Bouleau, Jasmin, Rose', 'Musc, Ambre Gris, Patchouli, Vanille'],
  ['armaf-cdn-urban-elixir', 'armaf', 'Club de Nuit Urban Elixir', 'كلوب دي نوي أوربان إليكسير', 'men', 'Aromatique Frais', EDP, 'cedar', 'Bergamote, Poivre Rose, Jasmin, Fleur d’Oranger', 'Lavande, Élémi, Géranium, Safran, Vétiver', 'Ambroxan, Ambre, Patchouli, Cèdre, Labdanum'],
  ['armaf-odyssey-homme', 'armaf', 'Odyssey Homme', 'أوديسي هوم', 'men', 'Oriental Gourmand', EDP, 'noir', 'Mandarine, Néroli, Cardamome', 'Rose, Fleur d’Oranger', 'Vanille, Ambre, Santal'],
  ['armaf-odyssey-mega', 'armaf', 'Odyssey Mega', 'أوديسي ميغا', 'men', 'Hespéridé Aromatique', EDP, 'sun', 'Orange, Bergamote, Citron, Gingembre, Menthe', 'Ananas, Genièvre, Sauge, Géranium', 'Musc, Fève Tonka, Cèdre, Vétiver'],
  ['rue-broca-hooked-intensely', 'rue-broca', 'Hooked Intensely', 'هوكد إنتنسلي', 'men', 'Oriental Épicé', EDP, 'amber', 'Poivre Rose, Genièvre, Violette', 'Cannelle, Sauge', 'Cèdre, Ambre, Fève Tonka, Vanille'],
  ['khadlaj-island-dreams', 'khadlaj', 'Island Dreams', 'آيلاند دريمز', 'unisex', 'Hespéridé Boisé', EXTRAIT, 'water', 'Bergamote, Gingembre', 'Pamplemousse', 'Musc, Ambroxan'],
  ['riffs-freeze', 'riiffs', 'Freeze', 'فريز', 'unisex', 'Hespéridé Aromatique', EXTRAIT, 'water', 'Menthe, Citron, Bergamote, Pamplemousse', 'Accord Glacé, Thé, Gingembre, Sauge', 'Ambre, Pivoine, Cèdre'],
  ['rave-now', 'rave', 'Rave Now', 'ريف ناو', 'men', 'Boisé Fruité', EDP, 'noir', 'Ananas, Bergamote, Cassis, Pomme', 'Patchouli, Bouleau, Jasmin, Rose', 'Musc, Vanille, Mousse de Chêne, Ambre Gris'],
  ['hersh-lahab', 'hersh', 'Hersh Lahab', 'هرش لهب', 'unisex', 'Boisé Épicé', EDP, 'sun', 'Poivre Noir, Vétiver, Basilic', 'Poivre de Timut, Pamplemousse', 'Patchouli'],
  ['hersh-55', 'hersh', 'Hersh 55°', 'هرش 55', 'unisex', 'Hespéridé Boisé', EDP, 'water', 'Bergamote, Poivre Rose', 'Pamplemousse, Ambre, Vétiver', 'Musc, Notes Boisées'],
  ['hersh-2', 'hersh', 'Hersh 2', 'هرش 2', 'unisex', 'Hespéridé Aromatique', EDP, 'sand', 'Citron, Bergamote, Orange', 'Gingembre, Cannelle, Fleur d’Oranger', 'Ambroxan, Thé, Gaïac, Encens'],
  ['hersh-mehwar', 'hersh', 'Hersh Mehwar', 'هرش محور', 'unisex', 'Floral', EDP, 'sand', 'Fleur de Tilleul, Jasmin Sambac, Genêt', '', 'Notes Boisées, Musc'],
  ['street-origins-seoul-fever', 'street-origins', 'Seoul Fever', 'سيول فيفر', 'unisex', 'Aromatique Frais', EXTRAIT, 'midnight', 'Menthe, Mandarine', 'Lavande, Thym, Sauge', 'Labdanum, Bois Sec, Notes Poudrées'],
  ['golden-tiger', 'golden', 'Tiger', 'تايغر', 'unisex', 'Hespéridé Épicé', EDP, 'sand', 'Pamplemousse, Agrumes', 'Gingembre, Épices', 'Ambroxan, Notes Boisées'],
  ['golden-blue-talisman', 'golden', 'Blue Talisman', 'بلو تاليسمان', 'unisex', 'Hespéridé Fruité', EDP, 'sand', 'Agrumes, Poire', 'Fleurs, Fruits', 'Musc, Notes Boisées'],
  ['golden-god-of-fire', 'golden', 'God of Fire', 'قود أوف فاير', 'unisex', 'Oriental Fruité', EDP, 'sand', 'Mangue, Agrumes, Gingembre', 'Notes Aromatiques, Épices', 'Notes Boisées, Musc'],
  ['golden-hibiscus', 'golden', 'Hibiscus', 'هيبسكوس', 'unisex', 'Floral Gourmand', EDP, 'sand', 'Fruit de la Passion, Caramel Salé, Bergamote', 'Hibiscus', 'Vanille, Santal'],
  ['creed-green-irish-tweed', 'creed', 'Green Irish Tweed', 'كريد غرين آيرش تويد', 'men', 'Aromatique Frais', EDP, 'noir', 'Citron, Verveine, Menthe', 'Feuille de Violette', 'Iris, Santal, Ambre Gris'],
  ['xerjoff-erba-pura', 'xerjoff', 'Erba Pura', 'زيرجوف إربا بورا', 'unisex', 'Oriental Fruité', EDP, 'water', 'Orange, Bergamote, Citron', 'Fruits', 'Musc Blanc, Ambre, Vanille de Madagascar'],
  ['nishane-hacivat', 'nishane', 'Hacivat', 'نيشاني هاجيفات', 'unisex', 'Boisé Fruité', EXTRAIT, 'sand', 'Ananas, Pamplemousse, Bergamote', 'Cèdre, Patchouli, Jasmin', 'Mousse de Chêne, Notes Boisées'],
  ['goldfield-ingenious-ginger', 'goldfield', 'Ingenious Ginger', 'إنجينيوس جينجر', 'unisex', 'Oriental Épicé', PARFUM, 'amber', 'Gingembre, Bergamote, Citron', 'Magnolia, Jasmin, Rose, Mandarine', 'Santal, Patchouli, Vanille, Ambre, Musc'],
  ['bleu-de-chanel', 'chanel', 'Bleu de Chanel', 'بلو دي شانيل', 'men', 'Boisé Aromatique', EDP, 'midnight', 'Agrumes', 'Cèdre, Labdanum', 'Santal, Fève Tonka, Vanille'],
  ['ysl-libre', 'ysl', 'Libre Intense', 'ليبر إنتنس', 'women', 'Floral Gourmand', EDP, 'amber', 'Mandarine, Bergamote, Lavande', 'Jasmin Sambac, Fleur d’Oranger, Orchidée', 'Fève Tonka, Vanille, Ambre Gris, Vétiver'],
  ['ysl-y-edp', 'ysl', 'Y Eau de Parfum', 'واي أو دو بارفان', 'men', 'Aromatique Frais', EDP, 'midnight', 'Pomme, Bergamote, Gingembre', 'Sauge, Genièvre, Géranium', 'Fève Tonka, Encens, Vétiver'],
  ['ysl-myslf', 'ysl', 'MYSLF', 'ماي سيلف', 'men', 'Floral Boisé', EDP, 'noir', 'Bergamote', 'Fleur d’Oranger', 'Notes Boisées, Patchouli'],
  ['ysl-myslf-le-parfum', 'ysl', 'MYSLF Le Parfum', 'ماي سيلف لو بارفان', 'men', 'Floral Boisé', PARFUM, 'noir', 'Poivre Noir', 'Fleur d’Oranger', 'Vanille Bourbon, Notes Boisées'],
  ['ysl-m7', 'ysl', 'M7 Oud Absolu', '\u2066M7\u2069 عود أبسولو', 'men', 'Oriental Boisé', EDT, 'sun', 'Mandarine', 'Patchouli', 'Oud, Labdanum, Myrrhe, Ambre'],
  ['jpg-le-male-elixir', 'gaultier', 'Le Male Elixir', 'لو ميل إليكسير', 'men', 'Oriental Gourmand', PARFUM, 'amber', 'Lavande, Menthe', 'Vanille, Benjoin', 'Miel, Fève Tonka, Tabac'],
  ['jpg-le-beau-paradise-garden', 'gaultier', 'Le Beau Paradise Garden', 'لو بو باراديس غاردن', 'men', 'Frais Fruité', EDP, 'cedar', 'Notes Aquatiques, Menthe, Gingembre', 'Noix de Coco, Figue', 'Santal, Fève Tonka'],
  ['jpg-scandal-pour-homme', 'gaultier', 'Scandal Pour Homme', 'سكاندال للرجال', 'men', 'Oriental Gourmand', EDT, 'noir', 'Sauge, Mandarine', 'Caramel, Fève Tonka', 'Vétiver'],
  ['armani-stronger-with-you-intensely', 'armani', 'Stronger With You Intensely', 'سترونغر ويذ يو إنتنسلي', 'men', 'Oriental Gourmand', EDP, 'amber', 'Poivre Rose, Genièvre, Violette', 'Cannelle, Sauge, Caramel', 'Vanille, Fève Tonka, Ambre, Daim'],
  ['armani-stronger-with-you-absolutely', 'armani', 'Stronger With You Absolutely', 'سترونغر ويذ يو أبسولوتلي', 'men', 'Oriental Gourmand', PARFUM, 'amber', 'Rhum, Bergamote, Élémi', 'Lavande, Davana', 'Châtaigne, Vanille, Cèdre, Patchouli'],
  ['armani-stronger-with-you-parfum', 'armani', 'Stronger With You Parfum', 'سترونغر ويذ يو بارفان', 'men', 'Oriental Gourmand', PARFUM, 'oud', 'Mandarine, Poivre Rose', 'Lavande, Sauge', 'Châtaigne, Vanille'],
  ['versace-dylan-blue', 'versace', 'Dylan Blue', 'ديلان بلو', 'men', 'Aromatique Frais', EDT, 'midnight', 'Bergamote, Pamplemousse, Feuille de Figuier, Notes Aquatiques', 'Ambroxan, Poivre Noir, Patchouli, Feuille de Violette', 'Encens, Musc, Fève Tonka, Safran'],
  ['versace-eros-edp', 'versace', 'Eros Eau de Parfum', 'إيروس أو دو بارفان', 'men', 'Boisé Aromatique', EDP, 'water', 'Citron, Mandarine, Menthe, Pomme', 'Géranium, Sauge, Ambre', 'Cèdre, Vétiver, Patchouli, Santal, Vanille'],
  ['dg-light-blue-pour-homme', 'dolce-gabbana', 'Light Blue Pour Homme', 'لايت بلو للرجال', 'men', 'Hespéridé Aromatique', EDT, 'water', 'Bergamote, Mandarine, Pamplemousse, Genièvre', 'Romarin, Poivre de Sichuan, Bois de Rose', 'Encens, Mousse de Chêne, Musc'],
  ['dg-light-blue-set', 'dolce-gabbana', 'Light Blue Gift Set', 'طقم هدية لايت بلو', 'men', 'Coffret', EDT, 'water', 'Bergamote, Mandarine, Pamplemousse, Genièvre', 'Romarin, Poivre de Sichuan, Bois de Rose', 'Encens, Mousse de Chêne, Musc'],
  ['dg-the-one-men', 'dolce-gabbana', 'The One for Men Eau de Parfum', 'ذا وان أو دو بارفان', 'men', 'Oriental Épicé', EDP, 'amber', 'Pamplemousse, Coriandre, Basilic', 'Cardamome, Gingembre, Fleur d’Oranger', 'Ambre, Cèdre, Tabac'],
  ['givenchy-gentleman-reserve-privee', 'givenchy', 'Gentleman Réserve Privée', 'جنتلمان ريزيرف بريفيه', 'men', 'Boisé Ambré', EDP, 'amber', 'Bergamote, Whisky', 'Châtaigne, Iris, Benjoin', 'Cèdre, Vétiver'],
  ['givenchy-gentleman-boisee', 'givenchy', 'Gentleman Boisée', 'جنتلمان بوازيه', 'men', 'Boisé Épicé', EDP, 'noir', 'Poivre Noir, Coriandre, Géranium', 'Iris, Cèdre, Cacao', 'Santal, Notes Boisées, Patchouli'],
  ['givenchy-gentleman-intense', 'givenchy', 'Gentleman Eau de Toilette Intense', 'جنتلمان أو دو تواليت إنتنس', 'men', 'Boisé Aromatique', EDT, 'midnight', 'Bergamote, Cardamome, Basilic', 'Cyprès, Iris', 'Cèdre, Coumarine'],
  ['azzaro-most-wanted', 'azzaro', 'The Most Wanted', 'ذا موست وانتد', 'men', 'Oriental Gourmand', EDP, 'noir', 'Cardamome', 'Caramel', 'Bois Ambré'],
  ['prada-paradoxe', 'prada', 'Paradoxe', 'بارادوكس', 'women', 'Floral', EDP, 'rose', 'Bergamote, Mandarine, Poire', 'Néroli, Fleur d’Oranger, Jasmin Sambac', 'Ambre, Benjoin, Vanille Bourbon, Musc Blanc'],
  ['valentino-born-in-roma-donna', 'valentino', 'Donna Born in Roma', 'دونا بورن إن روما', 'women', 'Floral Gourmand', EDP, 'rose', 'Bergamote, Cassis, Poivre Rose', 'Jasmin, Thé', 'Vanille Bourbon, Cachemire, Gaïac'],
  ['montblanc-explorer', 'montblanc', 'Explorer', 'إكسبلورر', 'men', 'Boisé Aromatique', EDP, 'noir', 'Bergamote, Poivre Rose, Sauge', 'Vétiver, Cuir', 'Patchouli, Ambrofix, Cèdre'],
  ['boss-bottled-night', 'boss', 'Boss Bottled Night', 'بوس بوتلد نايت', 'men', 'Boisé Aromatique', EDT, 'midnight', 'Bouleau, Lavande', 'Cardamome, Violette', 'Notes Boisées, Musc'],
  ['hugo-man', 'boss', 'Hugo Man', 'هوغو مان', 'men', 'Aromatique Frais', EDT, 'water', 'Pomme, Menthe, Pamplemousse, Basilic', 'Sauge, Géranium, Jasmin', 'Sapin Baumier, Cèdre, Patchouli'],
  ['ck-one', 'calvin-klein', 'CK One', '\u2066CK One\u2069', 'unisex', 'Hespéridé Aromatique', EDT, 'sand', 'Thé Vert, Bergamote, Papaye', 'Violette, Rose, Cardamome, Muscade', 'Musc, Ambre'],
  ['ck-defy', 'calvin-klein', 'CK Defy', '\u2066CK\u2069 ديفاي', 'men', 'Boisé Aromatique', PARFUM, 'midnight', 'Mandarine, Poivre Noir', 'Cuir, Daim', 'Vétiver'],
  ['ck-in2u-him', 'calvin-klein', 'CK IN2U Him', '\u2066CK IN2U\u2069 للرجال', 'men', 'Hespéridé Boisé', EDT, 'water', 'Agrumes', 'Piment, Shiso, Cacao', 'Cèdre, Vétiver, Musc'],
  ['davidoff-cool-water', 'davidoff', 'Cool Water', 'كول ووتر', 'men', 'Frais Aquatique', EDT, 'water', 'Menthe, Lavande, Coriandre, Romarin', 'Géranium, Néroli, Jasmin, Santal', 'Cèdre, Musc, Ambre, Tabac'],
  ['jaguar-classic-black', 'jaguar', 'Classic Black', 'كلاسيك بلاك', 'men', 'Boisé Épicé', EDT, 'noir', 'Pomme, Mandarine, Orange Amère', 'Cardamome, Muscade, Thé', 'Santal, Cèdre, Musc, Vétiver'],
  // New perfumes go at the end: a perfume's id is its place in this list, and saved carts remember it.
  ['lattafa-maahir', 'lattafa', 'Maahir', 'ماهر', 'unisex', 'Floral Fruité', EDP, 'amber', 'Fruits Rouges, Pêche, Bergamote', 'Jasmin, Pivoine', 'Santal, Vanille, Musc'],
  ['rayhaan-vantage', 'rayhaan', 'Rayhaan Vantage', 'ريحان فانتج', 'unisex', 'Boisé Épicé', EDP, 'amber', 'Cardamome, Genièvre, Bergamote', 'Encens, Myrrhe', 'Cèdre, Patchouli, Vanille'],
];

/** French names of the few products whose English name is a description. */
const FRENCH: Record<string, string> = { 'dg-light-blue-set': 'Coffret Light Blue' };

const split = (s: string) => (s ? s.split(', ') : []);

/** A perfume as the storefront shows it. Price and stock are null until the shop sets them. */
export type StoreItem = Omit<Product, 'price' | 'stock'> & { price: number | null; stock: number | null; offers: Offer[] };

export const BRAND_PERFUMES: StoreItem[] = ROWS.flatMap((row, i) => {
  if (!row) return [];
  const [slug, brand, name, nameAr, categorySlug, family, concentration, hue, top, heart, base] = row;
  const notes: FragranceNotes = { top: split(top), heart: split(heart), base: split(base) };
  const offers = PRICES[slug] ?? [];
  return [{
    id: 101 + i, slug, sku: `BR-${String(101 + i)}`, brand, image: `/cut/${fileOf(slug)}.webp`, categorySlug,
    nameFr: FRENCH[slug] ?? name, nameAr, nameEn: name, tagline: '', description: '', family, concentration, size: offers[0]?.[0] ?? '',
    longevity: '', sillage: '', seasons: [], occasions: [], notes, hue, accent: '',
    price: offers[0]?.[1] ?? null, stock: offers.length ? STOCK : null, offers,
  }];
});

const isPriced = (p: StoreItem): p is StoreItem & Product => p.price !== null && p.stock !== null;

/** Priced brand perfumes join PRODUCTS, so the cart and checkout can use them. */
export const PRICED_BRAND_PERFUMES: Product[] = BRAND_PERFUMES.filter(isPriced);
