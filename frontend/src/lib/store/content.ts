import { CATEGORIES, WHATSAPP_NUMBER, type Product } from '@/lib/data';
import { BRANDS, BRAND_PERFUMES, type Offer, type Size, type StoreItem } from './brands';
import { labelled, productName, type Locale } from '@/lib/i18n';
import { BUNDLES, bundleCopy, contentsOf, findBundle } from './bundles';
import { kindOf } from './houses';
import type { CartItem } from '@/store/cartStore';

/** Arabic and English for the product fields that data.ts only stores in French. */
type Pair = [ar: string, en: string];

const TERMS: Record<string, Pair> = {
  // families
  'Oriental Boisé': ['شرقي خشبي', 'Woody oriental'], 'Floral': ['زهري', 'Floral'],
  'Boisé Musqué': ['خشبي مسكي', 'Musky woods'], 'Oriental': ['شرقي', 'Oriental'],
  'Frais Aquatique': ['منعش بحري', 'Fresh aquatic'], 'Oriental Gourmand': ['شرقي حلو', 'Gourmand oriental'],
  'Boisé': ['خشبي', 'Woody'], 'Floral Frais': ['زهري منعش', 'Fresh floral'],
  'Oriental Épicé': ['شرقي متبّل', 'Spicy oriental'], 'Hespéridé Aromatique': ['حمضي عشبي', 'Aromatic citrus'],
  'Gourmand': ['حلو', 'Gourmand'], 'Hespéridé': ['حمضي', 'Citrus'], 'Frais': ['منعش', 'Fresh'],
  'Épicé': ['متبّل', 'Spicy'], 'Aquatique': ['بحري', 'Aquatic'], 'Musqué': ['مسكي', 'Musky'], 'Aromatique': ['عشبي', 'Aromatic'],
  // concentration
  'Eau de Parfum': ['أو دو بارفان', 'Eau de parfum'], 'Eau de Toilette': ['أو دو تواليت', 'Eau de toilette'],
  'Extrait de Parfum': ['خلاصة عطر', 'Extrait de parfum'],
  // longevity
  '4–6 heures': ['4–6 ساعات', '4–6 hours'], '6–8 heures': ['6–8 ساعات', '6–8 hours'], '8–10 heures': ['8–10 ساعات', '8–10 hours'],
  '10–12 heures': ['10–12 ساعة', '10–12 hours'], '12+ heures': ['أكثر من 12 ساعة', 'Over 12 hours'],
  // sillage
  'Modéré à fort': ['متوسط إلى قوي', 'Moderate to strong'], 'Modéré': ['متوسط', 'Moderate'], 'Discret': ['هادئ', 'Soft'],
  'Fort': ['قوي', 'Strong'], 'Léger': ['خفيف', 'Light'], 'Très fort': ['قوي جداً', 'Very strong'],
  // seasons and occasions
  'Automne': ['الخريف', 'Autumn'], 'Hiver': ['الشتاء', 'Winter'], 'Printemps': ['الربيع', 'Spring'], 'Été': ['الصيف', 'Summer'],
  'Toutes saisons': ['كل الفصول', 'All seasons'], 'Soirée': ['السهرات', 'Evenings'], 'Événement spécial': ['المناسبات الخاصة', 'Special events'],
  'Quotidien': ['كل يوم', 'Every day'], 'Romance': ['لقاء خاص', 'Romance'], 'Bureau': ['العمل', 'Office'], 'Sport': ['الرياضة', 'Sport'],
  'Cocktail': ['الاستقبالات', 'Receptions'], 'Cérémonie': ['الأعراس والاحتفالات', 'Ceremonies'], 'Collection': ['الاقتناء', 'Collecting'],
  // notes
  'Bergamote': ['برغموت', 'Bergamot'], 'Poivre Noir': ['فلفل أسود', 'Black pepper'], 'Cardamome': ['هيل', 'Cardamom'],
  'Rose de Damas': ['ورد دمشقي', 'Damask rose'], 'Cèdre': ['خشب الأرز', 'Cedar'], 'Cuir': ['جلد', 'Leather'], 'Ambre': ['عنبر', 'Amber'],
  'Musc Blanc': ['مسك أبيض', 'White musk'], 'Vanille': ['فانيليا', 'Vanilla'], 'Mandarine': ['يوسفي', 'Mandarin'], 'Rose': ['ورد', 'Rose'],
  'Jasmin': ['ياسمين', 'Jasmine'], 'Muguet': ['زنبق الوادي', 'Lily of the valley'], 'Pivoine': ['فاوانيا', 'Peony'], 'Iris': ['سوسن', 'Iris'],
  'Aldéhydes': ['ألدهيدات', 'Aldehydes'], 'Citron': ['ليمون', 'Lemon'], 'Coton': ['قطن', 'Cotton'], 'Lavande': ['خزامى', 'Lavender'],
  'Bois de Cachemire': ['خشب الكشمير', 'Cashmere wood'], 'Ambrette': ['حب المسك', 'Ambrette'], 'Safran': ['زعفران', 'Saffron'],
  'Poivre Rose': ['فلفل وردي', 'Pink pepper'], 'Rose de Taïf': ['ورد طائفي', 'Taif rose'], 'Patchouli': ['باتشولي', 'Patchouli'],
  'Oud': ['عود', 'Oud'], 'Ambre Gris': ['عنبر رمادي', 'Ambergris'], 'Santal': ['صندل', 'Sandalwood'], 'Citron Vert': ['ليمون أخضر', 'Lime'],
  'Pamplemousse': ['غريب فروت', 'Grapefruit'], 'Menthe': ['نعناع', 'Mint'], 'Notes Marines': ['نسيم البحر', 'Marine notes'], 'Sel': ['ملح', 'Salt'],
  'Thé Vert': ['شاي أخضر', 'Green tea'], 'Vétiver': ['فيتيفر', 'Vetiver'], 'Bois Clair': ['خشب فاتح', 'Light wood'], 'Poire': ['كمثرى', 'Pear'],
  'Cassis': ['كشمش أسود', 'Blackcurrant'], 'Jasmin Sambac': ['ياسمين سمباك', 'Sambac jasmine'], 'Tubéreuse': ['مسك الروم', 'Tuberose'],
  'Cannelle': ['قرفة', 'Cinnamon'], 'Vanille de Madagascar': ['فانيليا مدغشقر', 'Madagascar vanilla'], 'Benjoin': ['جاوي', 'Benzoin'],
  'Élémi': ['إيليمي', 'Elemi'], 'Genièvre': ['عرعر', 'Juniper'], 'Encens': ['بخور', 'Frankincense'], 'Néroli': ['زهر النارنج', 'Neroli'],
  'Frangipanier': ['ياسمين هندي', 'Frangipani'], 'Magnolia': ['مغنوليا', 'Magnolia'], 'Musc': ['مسك', 'Musk'], 'Bois Blanc': ['خشب أبيض', 'White wood'],
  'Tabac': ['تبغ', 'Tobacco'], 'Ambre Noir': ['عنبر أسود', 'Black amber'], 'Petitgrain': ['بتي غران', 'Petitgrain'], 'Romarin': ['إكليل الجبل', 'Rosemary'],
  'Bois Blond': ['خشب أشقر', 'Blond wood'], 'Mousse de Chêne': ['طحلب البلوط', 'Oakmoss'], 'Myrrhe': ['مُرّ', 'Myrrh'], 'Rose Noire': ['ورد أسود', 'Black rose'],
  'Oud Cambodgien': ['عود كمبودي', 'Cambodian oud'], 'Or liquide': ['ذهب سائل', 'Liquid gold'], 'Fève Tonka': ['تونكا', 'Tonka bean'],
  'Coumarine': ['كومارين', 'Coumarin'], 'Vanille Bourbon': ['فانيليا بوربون', 'Bourbon vanilla'], 'Gaïac': ['خشب الغاياك', 'Guaiac wood'],
  // brand perfumes
  'Akigalawood': ['أكيغالاوود', 'Akigalawood'], 'Ambrofix': ['أمبروفيكس', 'Ambrofix'],
  'Boisé Fruité': ['خشبي فاكهي', 'Fruity woods'], 'Boisé Épicé': ['خشبي متبّل', 'Spicy woods'], 'Frais Fruité': ['منعش فاكهي', 'Fresh fruity'],
  'Oriental Fruité': ['شرقي فاكهي', 'Fruity oriental'], 'Floral Fruité': ['زهري فاكهي', 'Fruity floral'], 'Hespéridé Boisé': ['حمضي خشبي', 'Woody citrus'],
  'Hespéridé Fruité': ['حمضي فاكهي', 'Fruity citrus'], 'Aromatique Frais': ['عشبي منعش', 'Fresh aromatic'], 'Fruité': ['فاكهي', 'Fruity'],
  'Pomme': ['تفاح', 'Apple'], 'Pomme Glacée': ['تفاح مثلج', 'Iced apple'], 'Prune': ['برقوق', 'Plum'], 'Fleur d’Oranger': ['زهر البرتقال', 'Orange blossom'],
  'Bois Flotté': ['خشب البحر', 'Driftwood'], 'Badiane': ['يانسون نجمي', 'Star anise'], 'Ananas': ['أناناس', 'Pineapple'], 'Notes Boisées': ['نوتات خشبية', 'Woody notes'],
  'Gingembre': ['زنجبيل', 'Ginger'], 'Eau de Coco': ['ماء جوز الهند', 'Coconut water'], 'Feuille de Figuier': ['ورق التين', 'Fig leaf'], 'Noix de Coco': ['جوز الهند', 'Coconut'],
  'Figue': ['تين', 'Fig'], 'Pêche': ['خوخ', 'Peach'], 'Orange': ['برتقال', 'Orange'], 'Fruits Jaunes': ['فواكه صفراء', 'Yellow fruits'], 'Fruit de la Passion': ['باشن فروت', 'Passion fruit'],
  'Mangue': ['مانجو', 'Mango'], 'Armoise': ['شيح', 'Artemisia'], 'Chocolat Noir': ['شوكولاتة داكنة', 'Dark chocolate'], 'Lavandin': ['لافندين', 'Lavandin'], 'Caramel': ['كراميل', 'Caramel'],
  'Bois Sec': ['خشب جاف', 'Dry wood'], 'Muscade': ['جوزة الطيب', 'Nutmeg'], 'Piment': ['فلفل حلو', 'Pimento'], 'Ciste': ['سيستوس', 'Cistus'], 'Labdanum': ['لابدانوم', 'Labdanum'],
  'Fruit du Dragon': ['فاكهة التنين', 'Dragon fruit'], 'Cognac': ['كونياك', 'Cognac'], 'Daim': ['جلد سويدي', 'Suede'], 'Framboise': ['توت العليق', 'Raspberry'], 'Violette': ['بنفسج', 'Violet'],
  'Cyprès': ['سرو', 'Cypress'], 'Pin': ['صنوبر', 'Pine'], 'Épices': ['توابل', 'Spices'], 'Notes Balsamiques': ['نوتات بلسمية', 'Balsamic notes'], 'Ambroxan': ['أمبروكسان', 'Ambroxan'],
  'Fleurs Blanches': ['زهور بيضاء', 'White flowers'], 'Bouleau': ['بتولا', 'Birch'], 'Sauge': ['مريمية', 'Sage'], 'Notes Orientales': ['نوتات شرقية', 'Oriental notes'], 'Miel': ['عسل', 'Honey'],
  'Cachemire': ['كشمير', 'Cashmeran'], 'Pomelo': ['بوملي', 'Pomelo'], 'Yuzu': ['يوزو', 'Yuzu'], 'Melon': ['شمام', 'Melon'], 'Galbanum': ['غالبانوم', 'Galbanum'],
  'Notes Ozoniques': ['نوتات هوائية', 'Ozonic notes'], 'Notes Solaires': ['نوتات شمسية', 'Solar notes'], 'Orange Amère': ['برتقال مر', 'Bitter orange'], 'Notes Aromatiques': ['نوتات عشبية', 'Aromatic notes'],
  'Abricot': ['مشمش', 'Apricot'], 'Accord Glacé': ['نفحة ثلجية', 'Icy accord'], 'Accord Gourmand': ['نوتات حلوة', 'Gourmand accord'], 'Agrumes': ['حمضيات', 'Citrus fruits'],
  'Basilic': ['ريحان', 'Basil'], 'Bois Ambré': ['خشب العنبر', 'Amberwood'], 'Bois de Rose': ['خشب الورد', 'Rosewood'], 'Bois d’Érable': ['خشب القيقب', 'Maple wood'],
  'Boisé Ambré': ['خشبي عنبري', 'Amber woods'], 'Boisé Aromatique': ['خشبي عشبي', 'Aromatic woods'], 'Cacao': ['كاكاو', 'Cocoa'], 'Café': ['قهوة', 'Coffee'],
  'Caramel Salé': ['كراميل مملح', 'Salted caramel'], 'Cerise Noire': ['كرز أسود', 'Black cherry'], 'Châtaigne': ['كستناء', 'Chestnut'], 'Clou de Girofle': ['قرنفل', 'Clove'],
  'Coffret': ['مجموعة', 'Gift set'], 'Coriandre': ['كزبرة', 'Coriander'], 'Cumin': ['كمون', 'Cumin'], 'Dattes': ['تمر', 'Dates'],
  'Davana': ['دافانا', 'Davana'], 'Feuille de Violette': ['ورق البنفسج', 'Violet leaf'], 'Fleur de Tilleul': ['زهر الزيزفون', 'Linden blossom'], 'Fleurs': ['زهور', 'Flowers'],
  'Floral Boisé': ['زهري خشبي', 'Woody floral'], 'Floral Gourmand': ['زهري حلو', 'Gourmand floral'], 'Fruits': ['فواكه', 'Fruits'], 'Fruits Rouges': ['فواكه حمراء', 'Red berries'], 'Fruits Confits': ['فواكه مسكّرة', 'Candied fruits'],
  'Fruits Tropicaux': ['فواكه استوائية', 'Tropical fruits'], 'Genêt': ['رتم', 'Broom'], 'Géranium': ['إبرة الراعي', 'Geranium'], 'Hespéridé Épicé': ['حمضي متبّل', 'Spicy citrus'],
  'Hibiscus': ['كركديه', 'Hibiscus'], 'Héliotrope': ['هيليوتروب', 'Heliotrope'], 'Litchi': ['ليتشي', 'Lychee'], 'Mirabelle': ['برقوق ميرابيل', 'Mirabelle plum'],
  'Notes Aquatiques': ['نوتات مائية', 'Aquatic notes'], 'Notes Poudrées': ['نوتات بودرية', 'Powdery notes'], 'Orchidée': ['أوركيد', 'Orchid'], 'Papaye': ['بابايا', 'Papaya'],
  'Parfum': ['بارفان', 'Parfum'], 'Poivre de Sichuan': ['فلفل سيتشوان', 'Sichuan pepper'], 'Poivre de Timut': ['فلفل تيموت', 'Timut pepper'], 'Praliné': ['برالين', 'Praline'],
  'Rhubarbe': ['راوند', 'Rhubarb'], 'Rhum': ['روم', 'Rum'], 'Sapin Baumier': ['تنوب بلسمي', 'Balsam fir'], 'Shiso': ['شيسو', 'Shiso'],
  'Thym': ['زعتر', 'Thyme'], 'Thé': ['شاي', 'Tea'], 'Thé Rooibos': ['شاي رويبوس', 'Rooibos tea'], 'Verveine': ['لويزة', 'Verbena'],
  'Whisky': ['ويسكي', 'Whisky'],
};

/** Places and trade names keep their capital inside a sentence. */
const NAMES = /^(Akigalawood|Ambrofix|Ambroxan|Bourbon|Cambodian|Damas|Damask|Madagascar|Sichuan|Taif|Taïf|Timut)\b/;
const inSentence = (word: string) => (NAMES.test(word) ? word : word[0].toLowerCase() + word.slice(1));

export function term(fr: string, locale: Locale): string {
  if (locale === 'fr') return fr.replace(/([ ’])(\p{Lu}\p{L}*)/gu, (all, gap: string, word: string) => (NAMES.test(word) ? all : gap + word.toLowerCase()));
  const t = TERMS[fr];
  return t ? t[locale === 'ar' ? 0 : 1] : fr;
}

const join = (items: string[], locale: Locale) => {
  const w = items.slice(0, 3).map((n) => term(n, locale)).map((n) => (locale === 'ar' ? n : inSentence(n)));
  if (w.length < 2) return w.join('');
  if (locale === 'ar') return w.join(' و');
  return `${w.slice(0, -1).join(', ')} ${locale === 'fr' ? 'et' : 'and'} ${w[w.length - 1]}`;
};

/** Brand perfumes are described only by their published notes. */
/** What each gift box holds, as printed on the box itself. */
const SET_TEXT: Record<string, Record<Locale, string>> = {
  'afnan-9-collection': {
    ar: 'خمس قوارير، كل واحدة 20 مل، في علبة هدية تُفتح من الأمام. فيها \u20669 PM\u2069 و\u20669 PM\u2069 ريبل و\u20669 PM\u2069 نايت آوت و\u20669 PM\u2069 إليكسير و\u20669 AM\u2069 دايف.',
    fr: 'Cinq flacons de 20\u00a0ml dans un coffret qui s’ouvre par l’avant. On y trouve 9 PM, 9 PM Rebel, 9 PM Night Out, 9 PM Elixir et 9 AM Dive.',
    en: 'Five 20\u00a0ml bottles in a gift box that opens at the front. Inside are 9 PM, 9 PM Rebel, 9 PM Night Out, 9 PM Elixir and 9 AM Dive.',
  },
  'afnan-summer-collection': {
    ar: 'خمس قوارير، كل واحدة 20 مل، في علبة هدية تُفتح من الأمام. فيها تراثي بلو وتراثي إلكتريك ولينكد فريدم وريير ريف وهيستوريك أولميدا.',
    fr: 'Cinq flacons de 20\u00a0ml dans un coffret qui s’ouvre par l’avant. On y trouve Turathi Blue, Turathi Electric, Lynked Freedom, Rare Reef et Historic Olmeda.',
    en: 'Five 20\u00a0ml bottles in a gift box that opens at the front. Inside are Turathi Blue, Turathi Electric, Lynked Freedom, Rare Reef and Historic Olmeda.',
  },
};

export function productText(p: StoreItem, locale: Locale): { tagline: string; description: string } {
  const { top, heart, base } = p.notes;
  const lines = {
    ar: ['يفتتح ب', 'في القلب', 'وعلى البشرة يبقى'], fr: ['En tête :', 'Au cœur :', 'En fond :'], en: ['It opens with', 'At its heart:', 'It dries down to'],
  }[locale];
  const parts = [top, heart, base].flatMap((n, i) => (n.length ? [`${lines[i]}${locale === 'ar' && i === 0 ? '' : ' '}${join(n, locale)}.`] : []));
  const brand = brandOf(p)!;
  return { tagline: locale === 'ar' ? brand.ar : brand.name, description: SET_TEXT[p.slug]?.[locale] ?? parts.join(' ') };
}

export const brandOf = (p: StoreItem) => BRANDS.find((b) => b.slug === p.brand);

/** "Rasasi Hawas Ice": the name with its company, unless the name already says it. */
export function fullName(p: StoreItem, locale: Locale) {
  const name = productName(p, locale);
  const { ar, name: latin } = brandOf(p)!;
  const brand = locale === 'ar' ? ar : latin;
  return brand.split(' ').some((w) => w.length > 2 && name.includes(w)) ? name : locale === 'ar' ? `${name} من ${brand}` : `${brand} ${name}`;
}

const pick = (slug: string) => BRAND_PERFUMES.find((p) => p.slug === slug)!;

/** Everything the shop shows. The house's first perfumes stay in data.ts only for the admin's sample orders. */
export const STORE_ITEMS: StoreItem[] = BRAND_PERFUMES;
/** Only categories with something in them. */
export const STORE_CATEGORIES = CATEGORIES.filter((k) => STORE_ITEMS.some((p) => p.categorySlug === k.slug));
/** The niche houses' perfumes, and the other perfumes the owner wants first. They open the home page. */
export const NICHE = ['goldfield-ingenious-ginger', 'xerjoff-naxos', 'creed-green-irish-tweed', 'sospiro-vibrato', 'xerjoff-erba-pura', 'nishane-hacivat', 'kosmala-no4-apres-lamour'].map(pick);
export const PICKS = ['ysl-myslf-le-parfum', 'jpg-le-male-elixir', 'afnan-turathi-blue', 'afnan-supremacy-collectors', 'afnan-lynked-freedom', 'goldfield-ingenious-ginger', 'bleu-de-chanel', 'hawas-ice'].map(pick);
/** The owner's own list of what sells most. */
export const BEST = [
  'sospiro-vibrato', 'hawas-ice', 'afnan-supremacy-collectors', 'afnan-lynked-freedom', 'afnan-9pm-rebel', 'lattafa-musamam-black-intense',
  'ysl-myslf-le-parfum', 'ysl-y-edp', 'armani-stronger-with-you-intensely', 'armani-stronger-with-you-parfum', 'afnan-rare-reef', 'dg-light-blue-pour-homme',
].map(pick);
/** The most luxurious ones, chosen by the owner, with Creed first. */
export const LUXURY = [
  'creed-green-irish-tweed', 'sospiro-vibrato', 'nishane-hacivat', 'xerjoff-naxos', 'goldfield-ingenious-ginger', 'xerjoff-erba-pura', 'kosmala-no4-apres-lamour', 'ysl-myslf-le-parfum',
  'armani-stronger-with-you-parfum', 'bleu-de-chanel', 'arabiyat-marwa', 'hersh-55', 'khadlaj-island-dreams', 'rue-broca-hooked-intensely', 'armaf-cdn-intense-man', 'armaf-cdn-urban-elixir',
].map(pick);

/** The owner's offers with free delivery, prices that came down, what the owner put on offer, then the gift boxes. */
export const OFFERS: StoreItem[] = [...new Set([
  ...BUNDLES,
  ...STORE_ITEMS.filter((p) => p.offers.some(([, , was]) => was)), pick('rayhaan-vantage'), ...STORE_ITEMS.filter((p) => p.offers[0]?.[0] === 'set'),
])];
export const lowestPrice = (items: StoreItem[]) => Math.min(...items.flatMap((p) => p.offers.map(([, price]) => price)));

export const NINE = STORE_ITEMS.filter((p) => /^afnan-9/.test(p.slug));
export const ofBrand = (slug: string) => STORE_ITEMS.filter((p) => p.brand === slug);

/** One perfume from each company in turn, so the same company never fills a list. */
function mixed(items: StoreItem[]): StoreItem[] {
  const byBrand = BRANDS.map((b) => items.filter((p) => p.brand === b.slug));
  return Array.from({ length: Math.max(...byBrand.map((l) => l.length)) }, (_, i) => byBrand.flatMap((l) => l[i] ?? [])).flat();
}
export const EVERYTHING = mixed(STORE_ITEMS);
export const DESIGNER = EVERYTHING.filter((p) => kindOf(p.brand!) === 'designer').slice(0, 16);
export const ARAB = EVERYTHING.filter((p) => kindOf(p.brand!) === 'arab').slice(0, 16);
/** The cover perfume of every company. */
export const COLLECTION = BRANDS.map((b) => pick(b.cover));
export const findItem = (id: number) => STORE_ITEMS.find((p) => p.id === id);
export const findItemBySlug = (slug: string) => STORE_ITEMS.find((p) => p.slug === slug);
export type SaleItem = StoreItem & Product;
export const isOnSale = (p: StoreItem): p is SaleItem => p.price !== null && p.stock !== null;

/** The sizes to buy outside a perfume's page: the 100 ml (or the only full) bottle first, then 10 ml and 5 ml. */
export function quickOffers(p: StoreItem): Offer[] {
  const main = p.offers.find(([s]) => s === '100ml') ?? p.offers[0];
  return p.offers.length ? [main, ...p.offers.filter((o) => o !== main && (o[0] === '10ml' || o[0] === '5ml'))] : [];
}

/** "100 ml", or "full bottle" while its volume is not confirmed. */
export function sizeLabel(size: string, locale: Locale): string {
  if (size === 'full') return { ar: 'القارورة كاملة', fr: 'Flacon entier', en: 'Full bottle' }[locale];
  if (size === 'set') return { ar: 'المجموعة كاملة', fr: 'Coffret complet', en: 'Whole set' }[locale];
  return size.replace('ml', locale === 'ar' ? ' مل' : '\u00a0ml');
}

export interface CartLine { key: string; product: SaleItem; size: Size; price: number; quantity: number }

/** Cart lines for what the shop still sells. A line saved before sizes existed counts as the first size. */
export const cartLines = (items: CartItem[]): CartLine[] =>
  items.flatMap((i) => {
    const product = findItem(i.productId) ?? findBundle(i.productId);
    if (!product || !isOnSale(product)) return [];
    const offer = i.size ? product.offers.find(([s]) => s === i.size) : product.offers[0];
    return offer ? [{ key: `${product.id}-${offer[0]}`, product, size: offer[0], price: offer[1], quantity: i.quantity }] : [];
  });

/** "10 ml", or what an offer holds. */
export function lineDetail(product: StoreItem, size: Size, locale: Locale): string {
  const bundle = findBundle(product.id);
  return bundle ? labelled(bundleCopy(locale).each, contentsOf(bundle, locale), locale) : sizeLabel(size, locale);
}

export function allNotes(p: StoreItem): string[] {
  return [...p.notes.top, ...p.notes.heart, ...p.notes.base];
}

const fold = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();

/** Matches a query against names, families and notes in all three languages. */
export function matchesSearch(p: StoreItem, query: string): boolean {
  const q = fold(query);
  if (!q) return true;
  const words = [p.family, ...allNotes(p)].flatMap((w) => [w, term(w, 'ar'), term(w, 'en')]);
  const b = brandOf(p);
  return fold([p.nameFr, p.nameAr, p.nameEn, p.sku, b?.name, b?.ar, ...words].join(' ')).includes(q);
}

/** Same category first, then products sharing the most notes. */
export function relatedProducts(p: StoreItem, all: StoreItem[], n = 4): StoreItem[] {
  const mine = new Set(allNotes(p));
  const score = (o: StoreItem) =>
    (o.brand === p.brand ? 4 : 0) +
    (o.categorySlug === p.categorySlug ? 3 : 0) +
    (o.family.split(' ')[0] === p.family.split(' ')[0] ? 2 : 0) +
    allNotes(o).filter((x) => mine.has(x)).length;
  return all.filter((o) => o.id !== p.id).sort((a, b) => score(b) - score(a)).slice(0, n);
}

export const WHATSAPP_CHAT = `https://wa.me/${WHATSAPP_NUMBER}`;
/** The shop's TikTok page, given by the owner. */
export const TIKTOK_NAME = '@a_m.perfume';
export const TIKTOK_PAGE = `https://www.tiktok.com/${TIKTOK_NAME}`;
/** The shop on Google Maps, given by the owner. */
export const SHOP_MAP = 'https://maps.app.goo.gl/TXtcaqAjB6jtkD6n9';
export const whatsappOrder = (message: string) => `${WHATSAPP_CHAT}?text=${encodeURIComponent(message)}`;
