import type { CategorySlug, FragranceNotes, Hue, Product } from '@/lib/data';

export type BrandSlug = 'rasasi' | 'afnan' | 'creed' | 'xerjoff' | 'sospiro' | 'kosmala';

export const BRANDS: { slug: BrandSlug; name: string; ar: string; cover: string }[] = [
  { slug: 'rasasi', name: 'Rasasi Hawas', ar: 'الرصاصي هوس', cover: 'hawas-ice' },
  { slug: 'afnan', name: 'Afnan', ar: 'أفنان', cover: 'afnan-turathi-blue' },
  { slug: 'creed', name: 'Creed', ar: 'كريد', cover: 'creed-aventus' },
  { slug: 'xerjoff', name: 'Xerjoff', ar: 'زيرجوف', cover: 'xerjoff-naxos' },
  { slug: 'sospiro', name: 'Sospiro', ar: 'سوسبيرو', cover: 'sospiro-vibrato' },
  { slug: 'kosmala', name: 'Thomas Kosmala', ar: 'توماس كوسمالا', cover: 'kosmala-no4-neon' },
];

/**
 * PRICES AND STOCK
 * TRIAL VALUES: every price (in MRU) and stock number below is a placeholder until the owner sends
 * the real ones. Change them here and the whole shop follows.
 * A perfume missing from this list shows "ask for the price" with a WhatsApp button.
 */
export const BRAND_PRICES: Record<string, { price: number; stock: number }> = {
  'hawas-for-him': { price: 1900, stock: 10 },
  'hawas-ice': { price: 2100, stock: 10 },
  'hawas-black': { price: 2200, stock: 10 },
  'hawas-kobra': { price: 2300, stock: 10 },
  'hawas-tropical': { price: 2200, stock: 10 },
  'hawas-chrome': { price: 2300, stock: 10 },
  'hawas-elixir': { price: 2500, stock: 10 },
  'afnan-9pm': { price: 1500, stock: 10 },
  'afnan-9pm-rebel': { price: 1800, stock: 10 },
  'afnan-9pm-elixir': { price: 1900, stock: 10 },
  'afnan-9pm-night-out': { price: 2000, stock: 10 },
  'afnan-9pm-pour-femme': { price: 1400, stock: 10 },
  'afnan-turathi-blue': { price: 1600, stock: 10 },
  'afnan-turathi-brown': { price: 1700, stock: 10 },
  'afnan-turathi-electric': { price: 1800, stock: 10 },
  'afnan-supremacy-collectors': { price: 2200, stock: 10 },
  'afnan-lynked-freedom': { price: 2100, stock: 10 },
  'creed-aventus': { price: 13500, stock: 10 },
  'xerjoff-naxos': { price: 9800, stock: 10 },
  'sospiro-vibrato': { price: 9200, stock: 10 },
  'kosmala-no4-neon': { price: 5800, stock: 10 },
  'kosmala-no4-apres-lamour': { price: 5800, stock: 10 },
};

type Row = [
  slug: string, brand: BrandSlug, name: string, nameAr: string, category: CategorySlug, family: string,
  concentration: string, size: string, hue: Hue, top: string, heart: string, base: string,
];

const EDP = 'Eau de Parfum';
const EXTRAIT = 'Extrait de Parfum';

// \u2066 and \u2069 keep "9 PM" in the right order inside Arabic text.
const ROWS: Row[] = [
  ['hawas-for-him', 'rasasi', 'Hawas for Him', 'هوس للرجال', 'men', 'Frais Aquatique', EDP, '100ml', 'midnight', 'Pomme, Bergamote, Citron, Cannelle', 'Fleur d’Oranger, Cardamome, Prune', 'Ambre Gris, Musc, Patchouli, Bois Flotté'],
  ['hawas-ice', 'rasasi', 'Hawas Ice', 'هوس آيس', 'men', 'Frais Aquatique', EDP, '100ml', 'water', 'Pomme Glacée, Bergamote, Citron, Badiane', 'Fleur d’Oranger, Prune, Cardamome', 'Mousse de Chêne, Bois Flotté, Ambre, Musc'],
  ['hawas-black', 'rasasi', 'Hawas Black', 'هوس بلاك', 'men', 'Boisé Fruité', EDP, '100ml', 'noir', 'Bergamote, Ananas, Pamplemousse', 'Patchouli, Cèdre, Jasmin', 'Mousse de Chêne, Notes Boisées, Ambre'],
  ['hawas-kobra', 'rasasi', 'Hawas Kobra', 'هوس كوبرا', 'men', 'Boisé Épicé', EDP, '100ml', 'noir', 'Gingembre, Bergamote, Mandarine', 'Cannelle, Néroli, Thé Vert', 'Musc, Notes Boisées, Ambre'],
  ['hawas-tropical', 'rasasi', 'Hawas Tropical', 'هوس تروبيكال', 'men', 'Frais Fruité', EDP, '100ml', 'water', 'Eau de Coco, Gingembre, Feuille de Figuier', 'Noix de Coco, Figue, Menthe', 'Fève Tonka, Santal, Musc'],
  ['hawas-chrome', 'rasasi', 'Hawas Chrome', 'هوس كروم', 'men', 'Frais Fruité', EDP, '100ml', 'noir', 'Pêche, Orange, Fruits Jaunes', 'Fruit de la Passion, Mangue, Notes Marines', 'Musc, Ambre, Vanille'],
  ['hawas-elixir', 'rasasi', 'Hawas Elixir', 'هوس إليكسير', 'unisex', 'Oriental Gourmand', EDP, '100ml', 'amber', 'Menthe, Bergamote, Armoise', 'Chocolat Noir, Lavande, Benjoin', 'Vanille, Fève Tonka, Musc Blanc'],
  ['afnan-9pm', 'afnan', '9 PM', '\u20669 PM\u2069', 'unisex', 'Oriental Gourmand', EDP, '100ml', 'noir', 'Pomme, Cannelle, Lavandin, Bergamote', 'Fleur d’Oranger, Muguet', 'Vanille, Fève Tonka, Ambre, Patchouli'],
  ['afnan-9pm-rebel', 'afnan', '9 PM Rebel', '\u20669 PM\u2069 ريبل', 'unisex', 'Boisé Fruité', EDP, '100ml', 'rose', 'Mandarine, Ananas, Pomme', 'Cèdre, Mousse de Chêne, Vanille', 'Caramel, Bois Sec, Ambre Gris, Musc'],
  ['afnan-9pm-elixir', 'afnan', '9 PM Elixir', '\u20669 PM\u2069 إليكسير', 'unisex', 'Oriental Épicé', EXTRAIT, '100ml', 'oud', 'Muscade, Élémi, Cardamome', 'Piment, Lavandin, Cuir', 'Ciste, Labdanum, Patchouli, Vanille'],
  ['afnan-9pm-night-out', 'afnan', '9 PM Night Out', '\u20669 PM\u2069 نايت آوت', 'unisex', 'Oriental Fruité', EXTRAIT, '100ml', 'noir', 'Fruit du Dragon, Bergamote, Cognac, Lavande, Pomme', 'Cardamome, Daim, Caramel, Cèdre', 'Fève Tonka, Akigalawood, Ambrofix, Patchouli'],
  ['afnan-9pm-pour-femme', 'afnan', '9 PM Pour Femme', '\u20669 PM\u2069 للنساء', 'women', 'Floral Fruité', EDP, '100ml', 'midnight', 'Framboise, Pomme, Violette, Orange', 'Rose, Pivoine, Iris, Jasmin', 'Cèdre, Cyprès, Pin, Ambre'],
  ['afnan-turathi-blue', 'afnan', 'Turathi Blue', 'تراثي بلو', 'men', 'Hespéridé Boisé', EDP, '90ml', 'midnight', 'Bergamote, Mandarine', 'Ambre, Notes Boisées', 'Musc, Patchouli, Épices'],
  ['afnan-turathi-brown', 'afnan', 'Turathi Brown', 'تراثي براون', 'men', 'Boisé Épicé', EDP, '', 'oud', 'Patchouli, Ambre, Notes Boisées', 'Épices, Vanille', 'Notes Balsamiques, Rose, Notes Marines'],
  ['afnan-turathi-electric', 'afnan', 'Turathi Electric', 'تراثي إلكتريك', 'unisex', 'Frais Fruité', EDP, '90ml', 'water', 'Bergamote, Pamplemousse, Poire, Mandarine', 'Pomme, Cèdre, Fleur d’Oranger', 'Vanille, Ambre, Musc, Ambroxan'],
  ['afnan-supremacy-collectors', 'afnan', 'Supremacy Collector’s Edition', 'سوبريماسي كوليكتر إديشن', 'men', 'Boisé Fruité', EDP, '100ml', 'cedar', 'Ananas, Bergamote, Pomme, Fleurs Blanches', 'Fleur d’Oranger, Bouleau, Ambre', 'Mousse de Chêne, Musc, Ambre Gris'],
  ['afnan-lynked-freedom', 'afnan', 'Lynked Freedom', 'لينكد فريدم', 'men', 'Aromatique Frais', EDP, '100ml', 'cedar', 'Bergamote, Pamplemousse, Sauge', 'Lavande, Cardamome, Genièvre', 'Vétiver, Notes Orientales, Caramel'],
  ['creed-aventus', 'creed', 'Aventus', 'كريد أفينتوس', 'men', 'Boisé Fruité', EDP, '100ml', 'noir', 'Bergamote, Ananas', 'Bouleau', ''],
  ['xerjoff-naxos', 'xerjoff', 'Naxos', 'زيرجوف ناكسوس', 'unisex', 'Oriental Gourmand', EDP, '100ml', 'sun', 'Lavande, Bergamote, Citron', 'Miel, Cannelle, Cachemire, Jasmin Sambac', 'Tabac, Fève Tonka, Vanille'],
  ['sospiro-vibrato', 'sospiro', 'Vibrato', 'سوسبيرو فيبراتو', 'unisex', 'Hespéridé Boisé', EDP, '100ml', 'cedar', 'Pamplemousse, Bergamote, Mandarine, Gingembre, Romarin', 'Magnolia, Rose de Damas, Bois Blond', 'Vétiver, Patchouli, Santal, Musc, Ambre, Fève Tonka'],
  ['kosmala-no4-neon', 'kosmala', 'No.4 Neon', 'كوسمالا نيون', 'unisex', 'Hespéridé Fruité', EDP, '100ml', 'sun', 'Pomelo, Yuzu, Mandarine', 'Melon, Galbanum, Mangue', 'Notes Ozoniques, Aldéhydes, Notes Solaires'],
  ['kosmala-no4-apres-lamour', 'kosmala', 'No.4 Après l’Amour', 'كوسمالا أبري لامور', 'unisex', 'Boisé Musqué', EDP, '100ml', 'sand', 'Orange Amère, Citron', 'Notes Aromatiques, Épices', 'Bois Sec, Ambre, Musc'],
];

const split = (s: string) => (s ? s.split(', ') : []);

/** A perfume as the storefront shows it. Price and stock are null until the shop sets them. */
export type StoreItem = Omit<Product, 'price' | 'stock'> & { price: number | null; stock: number | null };

export const BRAND_PERFUMES: StoreItem[] = ROWS.map(
  ([slug, brand, name, nameAr, categorySlug, family, concentration, size, hue, top, heart, base], i) => {
    const notes: FragranceNotes = { top: split(top), heart: split(heart), base: split(base) };
    const set = BRAND_PRICES[slug];
    return {
      id: 101 + i, slug, sku: `BR-${String(101 + i)}`, brand, image: `/cut/${slug}.webp`, categorySlug,
      nameFr: name, nameAr, nameEn: name, tagline: '', description: '', family, concentration, size,
      longevity: '', sillage: '', seasons: [], occasions: [], notes, hue, accent: '',
      price: set?.price ?? null, stock: set?.stock ?? null,
    };
  },
);

const isPriced = (p: StoreItem): p is Product => p.price !== null && p.stock !== null;

/** Priced brand perfumes join PRODUCTS, so the cart and checkout can use them. */
export const PRICED_BRAND_PERFUMES: Product[] = BRAND_PERFUMES.filter(isPriced);
