import { HOUSE_PRODUCTS, type Product } from '@/lib/data';
import { BRANDS, BRAND_PERFUMES, type StoreItem } from './brands';
import type { Locale } from '@/lib/i18n';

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
};

export function term(fr: string, locale: Locale): string {
  if (locale === 'fr') return fr;
  const t = TERMS[fr];
  return t ? t[locale === 'ar' ? 0 : 1] : fr;
}

const TEXT: Record<string, { tagline: Pair; description: Pair }> = {
  'nuit-datlas': {
    tagline: ['رحلة عطرية في الجبال الموريتانية', 'A journey through the Moorish mountains'],
    description: ['عطر جريء يلتقط سرّ ليل الصحراء. أرز وعنبر ولمسة مسك تترك أثراً لا يُنسى.', 'A bold scent that holds the mystery of the Saharan night. Cedar, amber and a touch of musk leave a trail to remember.'],
  },
  'rose-de-chinguetti': {
    tagline: ['رقّة الواحات العتيقة', 'The delicate glow of ancient oases'],
    description: ['باقة زهور مضيئة مستوحاة من حدائق شنقيط. تتفتح الوردة على قاعدة من المسك الناعم والأرز.', 'A luminous bouquet inspired by the gardens of Chinguetti. Centifolia rose opens over powdery musk and white cedar.'],
  },
  'sahara-blanc': {
    tagline: ['صفاء أفق بلا نهاية', 'The clarity of an endless horizon'],
    description: ['تركيبة صافية يلتقي فيها الخشب بالمسك الأبيض. ستار شفاف وجاف ومشمس، ككثيب عند الفجر.', 'A limpid composition where driftwood meets white musk. A sheer, dry, sunlit veil, like a dune at daybreak.'],
  },
  'oud-royal': {
    tagline: ['الذهب الأسود لغابات آسيا', 'The black gold of Asian forests'],
    description: ['العود، الجوهرة النفيسة، يزيده الزعفران والورد الطائفي بهاءً. حضن دافئ وعميق ومهيب.', 'Oud, the sacred jewel, lifted by saffron and Taif rose. A warm, deep and commanding embrace.'],
  },
  'brise-du-desert': {
    tagline: ['نَفَس البحر فوق الكثبان', 'A sea breath over the dunes'],
    description: ['هواء الأطلسي وهو يلامس الساحل الموريتاني. انتعاش مالح وحمضيات ونوتات خضراء لحضور مشرق.', 'Atlantic air brushing the Mauritanian coast. Salt freshness, citrus and green notes make a bright signature.'],
  },
  'ambre-mystique': {
    tagline: ['لمسة من حرير وعسل', 'A caress of silk and honey'],
    description: ['ينساب العنبر بين الفانيليا والجاوي ليكشف عطراً دافئاً يلفّك ويأسر من حولك.', 'Amber curls into vanilla and benzoin to reveal an enveloping, sensual, almost hypnotic scent.'],
  },
  'cedre-de-ladrar': {
    tagline: ['قوة هادئة من خشب عتيق', 'The quiet strength of old wood'],
    description: ['تحية لخشب الأرز وجبال آدرار. فيتيفر مدخّن وبخور وجلد ناعم لحضور أصيل.', 'An ode to cedar and the Adrar massif. Smoked vetiver, incense and soft leather draw a refined silhouette.'],
  },
  'fleur-de-nouakchott': {
    tagline: ['أناقة عاصمة من رمال', 'The elegance of a capital built on sand'],
    description: ['ياسمين هندي وياسمين تداعبهما نسمة الأطلسي. زهور خفيفة ومضيئة وعصرية.', 'Frangipani and jasmine stirred by the Atlantic breeze. An airy, luminous, contemporary floral.'],
  },
  'mystere-noir': {
    tagline: ['ظلّ كثيف لليلة بلا قمر', 'The dense shadow of a moonless night'],
    description: ['بخور أسود وعود خفيف وتبغ أشقر. عطر للمناسبات، غامض وجذّاب.', 'Black incense, light oud and blond tobacco. A scent for occasions, secret and magnetic.'],
  },
  'lumiere-du-sud': {
    tagline: ['شمس الظهيرة على البشرة', 'Midday sun on the skin'],
    description: ['ليمون صقلية وزهر النارنج والشاي الأخضر. عطر مشمس ومرح يناسب كل يوم.', 'Sicilian lemon, neroli and green tea. A sunny, cheerful scent, endlessly easy to wear.'],
  },
  'or-et-encens': {
    tagline: ['عطر الاحتفالات الكبرى', 'The fragrance of sacred ceremonies'],
    description: ['إصدار نادر ومرقّم. بخور عُمان والمرّ والزعفران حول قلب من العود الكمبودي.', 'A rare, numbered edition. Omani frankincense, myrrh and saffron around a heart of Cambodian oud.'],
  },
  'vanille-de-tichitt': {
    tagline: ['حلاوة في قلب الصحراء', 'Sweetness in the heart of the desert'],
    description: ['فانيليا بوربون تلطّف خشب الغاياك والصندل. توقيع دافئ بحلاوة رقيقة.', 'Bourbon vanilla softens guaiac and sandalwood. A warm, gently sweet signature.'],
  },
};

const join = (items: string[], locale: Locale) => {
  const w = items.slice(0, 3).map((n) => term(n, locale)).map((n) => (locale === 'ar' ? n : n.toLowerCase()));
  if (w.length < 2) return w.join('');
  if (locale === 'ar') return w.join(' و');
  return `${w.slice(0, -1).join(', ')} ${locale === 'fr' ? 'et' : 'and'} ${w[w.length - 1]}`;
};

/** Brand perfumes are described only by their published notes. */
function brandText(p: StoreItem, locale: Locale) {
  const { top, heart, base } = p.notes;
  const lines = {
    ar: ['يفتتح بـ', 'في القلب', 'وعلى البشرة يبقى'], fr: ['Il s’ouvre sur', 'Au cœur :', 'Sur la peau restent'], en: ['Opens with', 'At the heart:', 'What stays on the skin:'],
  }[locale];
  const parts = [top, heart, base].flatMap((n, i) => (n.length ? [`${lines[i]}${locale === 'ar' && i === 0 ? '' : ' '}${join(n, locale)}.`] : []));
  const brand = brandOf(p)!;
  return { tagline: locale === 'ar' ? brand.ar : brand.name, description: parts.join(' ') };
}

export const brandOf = (p: StoreItem) => BRANDS.find((b) => b.slug === p.brand);
export const photoOf = (p: StoreItem) => p.image ?? `/bottles/${p.slug}.webp`;

/** Everything the shop shows: brand perfumes first, then the house's own. */
export const STORE_ITEMS: StoreItem[] = [...BRAND_PERFUMES, ...HOUSE_PRODUCTS];
export const findItem = (id: number) => STORE_ITEMS.find((p) => p.id === id);
export const findItemBySlug = (slug: string) => STORE_ITEMS.find((p) => p.slug === slug);
export const isOnSale = (p: StoreItem): p is Product => p.price !== null && p.stock !== null;

export function productText(p: StoreItem, locale: Locale): { tagline: string; description: string } {
  if (p.brand) return brandText(p, locale);
  const t = TEXT[p.slug];
  if (locale === 'fr' || !t) return { tagline: p.tagline, description: p.description };
  const i = locale === 'ar' ? 0 : 1;
  return { tagline: t.tagline[i], description: t.description[i] };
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

export const WHATSAPP_CHAT = 'https://wa.me/message/RKG2ZIH3O7XHL1';
const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '+22238120404').replace(/\D/g, '');
export const whatsappOrder = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
