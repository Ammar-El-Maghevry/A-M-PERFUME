import { CATEGORIES, WHATSAPP_NUMBER, type Product } from '@/lib/data';
import { BRANDS, BRAND_PERFUMES, type Size, type StoreItem } from './brands';
import type { Locale } from '@/lib/i18n';
import type { CartItem } from '@/store/cartStore';

/** Arabic and English for the product fields that data.ts only stores in French. */
type Pair = [ar: string, en: string];

const TERMS: Record<string, Pair> = {
  // families
  'Oriental Boisé': ['شرقي خشبي', 'Woody oriental'], 'Floral': ['زهري', 'Floral'],
  'Boisé Musqué': ['خشبي مسكي', 'Musky wood'], 'Oriental': ['شرقي', 'Oriental'],
  'Frais Aquatique': ['منعش بحري', 'Fresh aquatic'], 'Oriental Gourmand': ['شرقي حلو', 'Sweet oriental'],
  'Boisé': ['خشبي', 'Woody'], 'Floral Frais': ['زهري منعش', 'Fresh floral'],
  'Oriental Épicé': ['شرقي متبّل', 'Spicy oriental'], 'Hespéridé Aromatique': ['حمضي عشبي', 'Aromatic citrus'],
  'Gourmand': ['حلو', 'Gourmand'], 'Hespéridé': ['حمضي', 'Citrus'], 'Frais': ['منعش', 'Fresh'],
  'Épicé': ['متبّل', 'Spicy'], 'Aquatique': ['بحري', 'Aquatic'], 'Musqué': ['مسكي', 'Musky'], 'Aromatique': ['عشبي', 'Aromatic'],
  // concentration
  'Eau de Parfum': ['أو دو بارفان', 'Eau de Parfum'], 'Eau de Toilette': ['أو دو تواليت', 'Eau de Toilette'],
  'Extrait de Parfum': ['خلاصة عطر', 'Extrait de Parfum'],
  // longevity
  '4–6 heures': ['4–6 ساعات', '4–6 hours'], '6–8 heures': ['6–8 ساعات', '6–8 hours'], '8–10 heures': ['8–10 ساعات', '8–10 hours'],
  '10–12 heures': ['10–12 ساعة', '10–12 hours'], '12+ heures': ['أكثر من 12 ساعة', 'Over 12 hours'],
  // sillage
  'Modéré à fort': ['متوسط إلى قوي', 'Moderate to strong'], 'Modéré': ['متوسط', 'Moderate'], 'Discret': ['هادئ', 'Discreet'],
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
  'Pamplemousse': ['غريب فروت', 'Grapefruit'], 'Menthe': ['نعناع', 'Mint'], 'Notes Marines': ['نسيم البحر', 'Sea notes'], 'Sel': ['ملح', 'Salt'],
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
  'Boisé Fruité': ['خشبي فاكهي', 'Fruity wood'], 'Boisé Épicé': ['خشبي متبّل', 'Spicy wood'], 'Frais Fruité': ['منعش فاكهي', 'Fresh fruity'],
  'Oriental Fruité': ['شرقي فاكهي', 'Fruity oriental'], 'Floral Fruité': ['زهري فاكهي', 'Fruity floral'], 'Hespéridé Boisé': ['حمضي خشبي', 'Woody citrus'],
  'Hespéridé Fruité': ['حمضي فاكهي', 'Fruity citrus'], 'Aromatique Frais': ['عشبي منعش', 'Fresh aromatic'], 'Fruité': ['فاكهي', 'Fruity'],
  'Pomme': ['تفاح', 'Apple'], 'Pomme Glacée': ['تفاح مثلج', 'Frozen apple'], 'Prune': ['برقوق', 'Plum'], 'Fleur d’Oranger': ['زهر البرتقال', 'Orange blossom'],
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
  'Boisé Ambré': ['خشبي عنبري', 'Amber wood'], 'Boisé Aromatique': ['خشبي عشبي', 'Aromatic wood'], 'Cacao': ['كاكاو', 'Cocoa'], 'Café': ['قهوة', 'Coffee'],
  'Caramel Salé': ['كراميل مملح', 'Salted caramel'], 'Cerise Noire': ['كرز أسود', 'Black cherry'], 'Châtaigne': ['كستناء', 'Chestnut'], 'Clou de Girofle': ['قرنفل', 'Clove'],
  'Coffret': ['مجموعة', 'Gift set'], 'Coriandre': ['كزبرة', 'Coriander'], 'Cumin': ['كمون', 'Cumin'], 'Dattes': ['تمر', 'Dates'],
  'Davana': ['دافانا', 'Davana'], 'Feuille de Violette': ['ورق البنفسج', 'Violet leaf'], 'Fleur de Tilleul': ['زهر الزيزفون', 'Linden blossom'], 'Fleurs': ['زهور', 'Flowers'],
  'Floral Boisé': ['زهري خشبي', 'Woody floral'], 'Floral Gourmand': ['زهري حلو', 'Sweet floral'], 'Fruits': ['فواكه', 'Fruits'], 'Fruits Rouges': ['فواكه حمراء', 'Red berries'], 'Fruits Confits': ['فواكه مسكّرة', 'Candied fruits'],
  'Fruits Tropicaux': ['فواكه استوائية', 'Tropical fruits'], 'Genêt': ['رتم', 'Broom'], 'Géranium': ['إبرة الراعي', 'Geranium'], 'Hespéridé Épicé': ['حمضي متبّل', 'Spicy citrus'],
  'Hibiscus': ['كركديه', 'Hibiscus'], 'Héliotrope': ['هيليوتروب', 'Heliotrope'], 'Litchi': ['ليتشي', 'Lychee'], 'Mirabelle': ['برقوق ميرابيل', 'Mirabelle plum'],
  'Notes Aquatiques': ['نوتات مائية', 'Aquatic notes'], 'Notes Poudrées': ['نوتات بودرية', 'Powdery notes'], 'Orchidée': ['أوركيد', 'Orchid'], 'Papaye': ['بابايا', 'Papaya'],
  'Parfum': ['بارفان', 'Parfum'], 'Poivre de Sichuan': ['فلفل سيتشوان', 'Sichuan pepper'], 'Poivre de Timut': ['فلفل تيموت', 'Timut pepper'], 'Praliné': ['برالين', 'Praline'],
  'Rhubarbe': ['راوند', 'Rhubarb'], 'Rhum': ['روم', 'Rum'], 'Sapin Baumier': ['تنوب بلسمي', 'Balsam fir'], 'Shiso': ['شيسو', 'Shiso'],
  'Thym': ['زعتر', 'Thyme'], 'Thé': ['شاي', 'Tea'], 'Thé Rooibos': ['شاي رويبوس', 'Rooibos tea'], 'Verveine': ['لويزة', 'Verbena'],
  'Whisky': ['ويسكي', 'Whisky'],
};

export function term(fr: string, locale: Locale): string {
  if (locale === 'fr') return fr;
  const t = TERMS[fr];
  return t ? t[locale === 'ar' ? 0 : 1] : fr;
}

const join = (items: string[], locale: Locale) => {
  const w = items.slice(0, 3).map((n) => term(n, locale)).map((n) => (locale === 'ar' ? n : n.toLowerCase()));
  if (w.length < 2) return w.join('');
  if (locale === 'ar') return w.join(' و');
  return `${w.slice(0, -1).join(', ')} ${locale === 'fr' ? 'et' : 'and'} ${w[w.length - 1]}`;
};

/** Brand perfumes are described only by their published notes. */
export function productText(p: StoreItem, locale: Locale): { tagline: string; description: string } {
  const { top, heart, base } = p.notes;
  const lines = {
    ar: ['يفتتح بـ', 'في القلب', 'وعلى البشرة يبقى'], fr: ['Il s’ouvre sur', 'Au cœur :', 'Sur la peau restent'], en: ['Opens with', 'At the heart:', 'What stays on the skin:'],
  }[locale];
  const parts = [top, heart, base].flatMap((n, i) => (n.length ? [`${lines[i]}${locale === 'ar' && i === 0 ? '' : ' '}${join(n, locale)}.`] : []));
  const brand = brandOf(p)!;
  return { tagline: locale === 'ar' ? brand.ar : brand.name, description: parts.join(' ') };
}

export const brandOf = (p: StoreItem) => BRANDS.find((b) => b.slug === p.brand);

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

/** Prices that came down, then the gift boxes. */
export const OFFERS = [...STORE_ITEMS.filter((p) => p.offers.some(([, , was]) => was)), ...STORE_ITEMS.filter((p) => p.offers[0]?.[0] === 'set')];
export const lowestPrice = (items: StoreItem[]) => Math.min(...items.flatMap((p) => p.offers.map(([, price]) => price)));

const NICHE_HOUSES = new Set<string | undefined>(NICHE.map((p) => p.brand));
const NINE = STORE_ITEMS.filter((p) => /^afnan-9/.test(p.slug));
const ofBrand = (slug: string) => STORE_ITEMS.filter((p) => p.brand === slug && !NINE.includes(p));

export interface Family { id: string; title: string; brand?: string; items: StoreItem[] }

/** One list for each company. Houses with a single perfume share a list, and the niche houses have theirs above. */
export function families(locale: Locale): Family[] {
  const say = { ar: 0, fr: 1, en: 2 }[locale];
  const houses = BRANDS.filter((b) => !NICHE_HOUSES.has(b.slug)).map((b) => ({ ...b, items: ofBrand(b.slug) }));
  const own = houses.filter((h) => h.items.length > 1)
    .map((h) => ({ id: h.slug, brand: h.slug, title: h.slug === 'afnan' ? ['عطور أفنان الأخرى', 'Le reste d’Afnan', 'More from Afnan'][say] : [`عطور ${h.ar}`, h.name, h.name][say], items: h.items }));
  const single = houses.filter((h) => h.items.length === 1);
  const arab = new Set<string>(['rayhaan', 'alhambra', 'arabiyat', 'rue-broca', 'khadlaj', 'riiffs', 'rave', 'street-origins']);
  return [
    { id: 'nine', brand: 'afnan', title: ['مجموعة \u20669 PM\u2069 كاملة', 'Toute la collection 9 PM', 'The full 9 PM collection'][say], items: NINE },
    ...own,
    { id: 'world', title: ['شركات عالمية أخرى', 'Autres maisons internationales', 'More international houses'][say], items: single.filter((h) => !arab.has(h.slug)).flatMap((h) => h.items) },
    { id: 'arab', title: ['شركات عربية أخرى', 'Autres maisons orientales', 'More Arabian houses'][say], items: single.filter((h) => arab.has(h.slug)).flatMap((h) => h.items) },
  ];
}
/** Where a company's perfumes are on the home page. */
export const familyOf = (brand: string, list: Family[]) =>
  (NICHE_HOUSES.has(brand) ? 'niche' : (list.find((f) => f.id === brand) ?? list.find((f) => f.items.some((p) => p.brand === brand)))!.id);
export const findItem = (id: number) => STORE_ITEMS.find((p) => p.id === id);
export const findItemBySlug = (slug: string) => STORE_ITEMS.find((p) => p.slug === slug);
export type SaleItem = StoreItem & Product;
export const isOnSale = (p: StoreItem): p is SaleItem => p.price !== null && p.stock !== null;

/** "100 ml", or "full bottle" while its volume is not confirmed. */
export function sizeLabel(size: string, locale: Locale): string {
  if (size === 'full') return { ar: 'القارورة كاملة', fr: 'Flacon entier', en: 'Full bottle' }[locale];
  if (size === 'set') return { ar: 'المجموعة كاملة', fr: 'Coffret complet', en: 'Whole set' }[locale];
  return size.replace('ml', locale === 'ar' ? ' مل' : ' ml');
}

export interface CartLine { key: string; product: SaleItem; size: Size; price: number; quantity: number }

/** Cart lines for what the shop still sells. A line saved before sizes existed counts as the first size. */
export const cartLines = (items: CartItem[]): CartLine[] =>
  items.flatMap((i) => {
    const product = findItem(i.productId);
    if (!product || !isOnSale(product)) return [];
    const offer = i.size ? product.offers.find(([s]) => s === i.size) : product.offers[0];
    return offer ? [{ key: `${product.id}-${offer[0]}`, product, size: offer[0], price: offer[1], quantity: i.quantity }] : [];
  });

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
export const whatsappOrder = (message: string) => `${WHATSAPP_CHAT}?text=${encodeURIComponent(message)}`;
