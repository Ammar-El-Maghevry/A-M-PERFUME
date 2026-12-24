import type { Locale } from '@/lib/i18n';
import { BRANDS, type BrandSlug } from './brands';

/** Which list of the shop a company belongs to. */
export type HouseKind = 'niche' | 'designer' | 'arab';
type Words = readonly [ar: string, fr: string, en: string];

interface House { kind: HouseKind; since?: number; place: Words; about: Words }

const PARIS: Words = ['باريس، فرنسا', 'Paris, France', 'Paris, France'];
const MILAN: Words = ['ميلانو، إيطاليا', 'Milan, Italie', 'Milan, Italy'];
const DUBAI: Words = ['دبي، الإمارات', 'Dubaï, Émirats arabes unis', 'Dubai, UAE'];
const UAE: Words = ['الإمارات', 'Émirats arabes unis', 'United Arab Emirates'];

/** What the shop says about each company. A founding year is left out where sources disagree about it. */
const HOUSES: Record<BrandSlug, House> = {
  afnan: { kind: 'arab', since: 2007, place: UAE, about: [
    'أسسها عمران فضلاني، وتجمع بين الروائح الشرقية والتركيبات الحديثة. أشهر خطوطها 9 PM وسوبريماسي وتراثي.',
    'Fondée par Imran Fazlani, elle associe les senteurs orientales à des compositions modernes. Ses lignes les plus connues : 9 PM, Supremacy et Turathi.',
    'Founded by Imran Fazlani, it blends oriental scents with modern compositions. Its best-known lines are 9 PM, Supremacy and Turathi.'] },
  rasasi: { kind: 'arab', since: 1979, place: DUBAI, about: [
    'بدأت دكاناً في سوق ديرة على يد عبد الرزاق كلسيكر، وكبرت مع أبنائه. خط هوس هو أشهر ما تصنعه اليوم.',
    'Tout commence par une boutique du souk de Deira, ouverte par Abdul Razzak Kalsekar puis développée par ses fils. Hawas est aujourd’hui sa ligne la plus connue.',
    'It began as Abdul Razzak Kalsekar’s shop in the Deira souk and grew with his sons. Hawas is its best-known line today.'] },
  lattafa: { kind: 'arab', since: 1980, place: UAE, about: [
    'أسسها الشيخ شهيد أحمد. من أكثر دور العطور العربية انتشاراً في العالم، وأشهر عطورها خمرة ويارا وأسد.',
    'Fondée par Sheikh Shahid Ahmad, c’est l’une des maisons arabes les plus vendues dans le monde. Khamrah, Yara et Asad ont fait son succès.',
    'Founded by Sheikh Shahid Ahmad, it is one of the most widely sold Arabian houses in the world. Khamrah, Yara and Asad made its name.'] },
  ysl: { kind: 'designer', since: 1961, place: PARIS, about: [
    'أسسها المصمم إيف سان لوران وبيير بيرجيه. خرج عطرها الأول «واي» عام 1964، وتبعه أوبيوم وليبر وماي سيلف.',
    'Fondée par Yves Saint Laurent et Pierre Bergé. Son premier parfum, Y, date de 1964. Opium, Libre et MYSLF ont suivi.',
    'Founded by Yves Saint Laurent and Pierre Bergé. Its first perfume, Y, came out in 1964. Opium, Libre and MYSLF followed.'] },
  gaultier: { kind: 'designer', since: 1982, place: PARIS, about: [
    'دار المصمم الفرنسي جان بول غوتييه. تُعرف عطورها من قارورتها التي تأخذ شكل الجسم منذ «لو مال» عام 1995.',
    'La maison du couturier français Jean Paul Gaultier. Depuis Le Male, en 1995, on reconnaît ses parfums à leur flacon en forme de buste.',
    'The house of French designer Jean Paul Gaultier. Its perfumes have been known for their torso-shaped bottles since Le Male in 1995.'] },
  armani: { kind: 'designer', since: 1975, place: MILAN, about: [
    'أسسها جورجيو أرماني في ميلانو. من عطورها أكوا دي جيو، وخط سترونغر ويذ يو الدافئ.',
    'Fondée par Giorgio Armani à Milan. On lui doit Acqua di Giò et la ligne chaleureuse Stronger With You.',
    'Founded by Giorgio Armani in Milan. Its perfumes include Acqua di Giò and the warm Stronger With You line.'] },
  chanel: { kind: 'designer', since: 1910, place: PARIS, about: [
    'أسستها غابرييل شانيل، وقدمت عام 1921 عطر N°5، أحد أشهر العطور في التاريخ. بلو دي شانيل هو عطرها الرجالي الأشهر اليوم.',
    'Fondée par Gabrielle Chanel, qui lança en 1921 le N°5, l’un des parfums les plus célèbres de l’histoire. Bleu de Chanel est aujourd’hui son parfum pour homme le plus connu.',
    'Founded by Gabrielle Chanel, who launched N°5 in 1921, one of the most famous perfumes in history. Bleu de Chanel is its best-known men’s scent today.'] },
  creed: { kind: 'niche', place: PARIS, about: [
    'تقول الدار إن قصتها بدأت محل خياطة في لندن عام 1760. هي اليوم من أشهر دور النيش، وغرين آيرش تويد من كلاسيكياتها.',
    'La maison fait remonter son histoire à un atelier de tailleur ouvert à Londres en 1760. C’est l’un des grands noms de la parfumerie de niche, et Green Irish Tweed est l’un de ses classiques.',
    'The house traces its story back to a London tailor’s shop in 1760. It is one of the great names in niche perfume, and Green Irish Tweed is one of its classics.'] },
  xerjoff: { kind: 'niche', since: 2007, place: ['تورينو، إيطاليا', 'Turin, Italie', 'Turin, Italy'], about: [
    'أسسها سيرجيو مومو ودومينيك سالفو في تورينو. تُعرف بموادها الثمينة وقواريرها المشغولة، وأشهر عطورها ناكسوس وإربا بورا.',
    'Fondée à Turin par Sergio Momo et Dominique Salvo. Elle est connue pour ses matières précieuses et ses flacons ouvragés. Naxos et Erba Pura sont ses parfums les plus célèbres.',
    'Founded in Turin by Sergio Momo and Dominique Salvo. It is known for precious materials and finely crafted bottles. Naxos and Erba Pura are its best-known scents.'] },
  hersh: { kind: 'arab', place: ['السعودية', 'Arabie saoudite', 'Saudi Arabia'], about: [
    'دار عطور سعودية تُقدَّم عطورها لدى العز للعود، ويُكتب اسمها أيضاً «هيرش». تعرفها من غطاء القارورة الذي يأخذ شكل التاج.',
    'Maison saoudienne présentée par Al Ezz Oud. On la reconnaît à ses bouchons en forme de couronne.',
    'A Saudi house presented by Al Ezz Oud. You can recognise it by its crown-shaped caps.'] },
  armaf: { kind: 'arab', since: 2010, place: DUBAI, about: [
    'علامة من مجموعة ستيرلينغ للعطور في دبي. اشتهرت حول العالم بخط كلوب دي نوي.',
    'Une marque du groupe Sterling Parfums, à Dubaï. La ligne Club de Nuit l’a fait connaître dans le monde entier.',
    'A Sterling Parfums brand from Dubai. The Club de Nuit line made it known around the world.'] },
  versace: { kind: 'designer', since: 1978, place: MILAN, about: [
    'أسسها جياني فيرساتشي، ورمزها رأس ميدوسا الذي تراه على كل قارورة. من عطورها إيروس وديلان بلو.',
    'Fondée par Gianni Versace. Son emblème, la tête de Méduse, orne ses flacons. Parmi ses parfums : Eros et Dylan Blue.',
    'Founded by Gianni Versace. Its emblem, the head of Medusa, appears on its bottles. Its perfumes include Eros and Dylan Blue.'] },
  'dolce-gabbana': { kind: 'designer', since: 1985, place: MILAN, about: [
    'أسسها دومينيكو دولتشي وستيفانو غابانا، وتستلهم صقلية والبحر المتوسط. من عطورها لايت بلو وذا وان.',
    'Fondée par Domenico Dolce et Stefano Gabbana, inspirée par la Sicile et la Méditerranée. On lui doit Light Blue et The One.',
    'Founded by Domenico Dolce and Stefano Gabbana, and inspired by Sicily and the Mediterranean. Its perfumes include Light Blue and The One.'] },
  givenchy: { kind: 'designer', since: 1952, place: PARIS, about: [
    'أسسها أوبير دو جيفنشي، وصنعت عام 1957 عطر لانتردي للممثلة أودري هيبورن. جنتلمان هو خطها الرجالي.',
    'Fondée par Hubert de Givenchy, qui créa L’Interdit pour Audrey Hepburn en 1957. Gentleman est sa ligne pour homme.',
    'Founded by Hubert de Givenchy, who made L’Interdit for Audrey Hepburn in 1957. Gentleman is its line for men.'] },
  'calvin-klein': { kind: 'designer', since: 1968, place: ['نيويورك، أمريكا', 'New York, États-Unis', 'New York, USA'], about: [
    'علامة أمريكية ببساطة واضحة. قدمت عام 1994 عطر CK One، من أوائل العطور الشهيرة للجنسين.',
    'Une marque américaine au style épuré. En 1994, CK One a rendu célèbre le parfum mixte.',
    'An American brand with a clean style. In 1994 CK One made the unisex perfume famous.'] },
  boss: { kind: 'designer', since: 1924, place: ['ميتسينغن، ألمانيا', 'Metzingen, Allemagne', 'Metzingen, Germany'], about: [
    'دار ألمانية بدأت بالخياطة الرجالية. من أشهر عطورها هوغو مان وبوس بوتلد.',
    'Une maison allemande née du vêtement pour homme. Hugo Man et Boss Bottled sont ses parfums les plus connus.',
    'A German house that began in menswear. Hugo Man and Boss Bottled are its best-known scents.'] },
  'french-avenue': { kind: 'arab', place: UAE, about: [
    'الخط الراقي لشركة فراجرنس وورلد الإماراتية، ويستلهم أجواء باريس. من أشهر عطوره ليكويد برون.',
    'La ligne haut de gamme de la société émirienne Fragrance World, inspirée par Paris. Liquid Brun est l’un de ses succès.',
    'The premium line of UAE company Fragrance World, inspired by Paris. Liquid Brun is one of its hits.'] },
  golden: { kind: 'arab', place: UAE, about: [
    'علامة إماراتية تقدم عطوراً بحجم 50 مل تحمل أسماء روائح معروفة عالمياً، بسعر في المتناول.',
    'Une marque émirienne de parfums en 50 ml, qui portent le nom de senteurs connues dans le monde entier, à prix accessible.',
    'A UAE brand of 50 ml perfumes named after scents known around the world, at affordable prices.'] },
  sospiro: { kind: 'niche', place: ['إيطاليا', 'Italie', 'Italy'], about: [
    'دار إيطالية أطلقها سيرجيو مومو مؤسس زيرجوف. تؤلف عطورها كالموسيقى، ولذلك تحمل أسماء مثل فيبراتو.',
    'Une maison italienne lancée par Sergio Momo, le fondateur de Xerjoff. Elle compose ses parfums comme de la musique, d’où des noms comme Vibrato.',
    'An Italian house started by Sergio Momo, the founder of Xerjoff. It composes perfumes the way others compose music, hence names like Vibrato.'] },
  nishane: { kind: 'niche', since: 2012, place: ['إسطنبول، تركيا', 'Istanbul, Turquie', 'Istanbul, Türkiye'], about: [
    'أسسها مرت غوزيل ومراد قطران في إسطنبول. عطر هاجيفات يحمل اسم شخصية من مسرح خيال الظل التركي.',
    'Fondée à Istanbul par Mert Güzel et Murat Katran. Hacivat porte le nom d’un personnage du théâtre d’ombres turc.',
    'Founded in Istanbul by Mert Güzel and Murat Katran. Hacivat is named after a character in Turkish shadow theatre.'] },
  goldfield: { kind: 'niche', since: 2016, place: ['أستراليا', 'Australie', 'Australia'], about: [
    'أسسها ديمتري ويبر، وتبني عطورها على نباتات أستراليا وطبيعتها. إنجينيوس جينجر من أكثرها طلباً.',
    'Fondée par Dimitri Weber, elle compose ses parfums autour des plantes et de la nature australiennes. Ingenious Ginger est l’un des plus demandés.',
    'Founded by Dimitri Weber, it builds its perfumes around Australian plants and nature. Ingenious Ginger is one of its most requested.'] },
  kosmala: { kind: 'niche', place: ['أوروبا', 'Europe', 'Europe'], about: [
    'دار صانع العطور توماس كوسمالا، البولندي الأصل الذي تعلم في باريس. يسمّي عطوره بالأرقام، مثل رقم 4.',
    'La maison du parfumeur Thomas Kosmala, d’origine polonaise et formé à Paris. Ses parfums portent des numéros, comme le No.4.',
    'The house of perfumer Thomas Kosmala, Polish by birth and trained in Paris. His perfumes are numbered, like No.4.'] },
  prada: { kind: 'designer', since: 1913, place: MILAN, about: [
    'بدأت محل جلديات فاخرة أسسه ماريو برادا في ميلانو. بارادوكس هو عطرها النسائي الأبرز اليوم، وقارورته مثلث كشعارها.',
    'Tout commence à Milan par une maroquinerie de luxe ouverte par Mario Prada. Paradoxe est aujourd’hui son grand parfum pour femme, dans un flacon triangulaire comme son logo.',
    'It began as Mario Prada’s luxury leather goods shop in Milan. Paradoxe is its leading women’s scent today, in a triangular bottle like its logo.'] },
  valentino: { kind: 'designer', since: 1960, place: ['روما، إيطاليا', 'Rome, Italie', 'Rome, Italy'], about: [
    'أسسها فالنتينو غارافاني في روما. خط بورن إن روما يحمل اسم المدينة، وقارورته مرصعة بمسامير الدار الشهيرة.',
    'Fondée à Rome par Valentino Garavani. La ligne Born in Roma porte le nom de la ville, et son flacon est orné des célèbres clous de la maison.',
    'Founded in Rome by Valentino Garavani. The Born in Roma line is named after the city, and its bottle carries the house’s famous studs.'] },
  azzaro: { kind: 'designer', since: 1967, place: PARIS, about: [
    'أسسها المصمم لوريس أزارو في باريس. ذا موست وانتد من أشهر عطورها الرجالية، وقارورته على شكل أسطوانة مسدس.',
    'Fondée à Paris par le couturier Loris Azzaro. The Most Wanted est l’un de ses parfums pour homme les plus connus. Son flacon a la forme d’un barillet de revolver.',
    'Founded in Paris by designer Loris Azzaro. The Most Wanted is one of its best-known men’s scents, in a bottle shaped like the cylinder of a revolver.'] },
  montblanc: { kind: 'designer', since: 1906, place: ['هامبورغ، ألمانيا', 'Hambourg, Allemagne', 'Hamburg, Germany'], about: [
    'اشتهرت بأقلامها الفاخرة قبل العطور، ونجمتها البيضاء ترمز إلى قمة الجبل الأبيض. إكسبلورر من أشهر عطورها.',
    'La maison s’est fait connaître par ses stylos de luxe avant ses parfums. Son étoile blanche évoque le sommet du mont Blanc. Explorer est l’un de ses succès.',
    'It was known for its luxury pens before its perfumes. Its white star stands for the peak of Mont Blanc. Explorer is one of its hits.'] },
  davidoff: { kind: 'designer', place: ['جنيف، سويسرا', 'Genève, Suisse', 'Geneva, Switzerland'], about: [
    'علامة تحمل اسم زينو دافيدوف. عطرها كول ووتر، الصادر عام 1988، من أشهر العطور البحرية المنعشة.',
    'La marque porte le nom de Zino Davidoff. Cool Water, sorti en 1988, est l’un des parfums frais et marins les plus célèbres.',
    'The brand is named after Zino Davidoff. Cool Water, launched in 1988, is one of the most famous fresh marine scents.'] },
  jaguar: { kind: 'designer', place: ['بريطانيا', 'Royaume-Uni', 'United Kingdom'], about: [
    'عطور تحمل اسم صانع السيارات البريطاني جاغوار، بتصميم رجالي بسيط وسعر في المتناول.',
    'Des parfums qui portent le nom du constructeur automobile britannique, au style masculin et sobre, à prix accessible.',
    'Perfumes named after the British car maker, simple and masculine in style, at affordable prices.'] },
  rayhaan: { kind: 'arab', place: UAE, about: [
    'تعرف قواريرها من الشبك المعدني المزخرف بالنقوش الهندسية العربية. عندنا منها فانتج، برائحة الهيل والبخور والأخشاب.',
    'On reconnaît ses flacons à leur treillis de métal aux motifs géométriques arabes. Nous proposons Vantage, à la cardamome, à l’encens et aux bois.',
    'You can recognise its bottles by their metal lattice of Arabic geometric patterns. We carry Vantage, with cardamom, incense and woods.'] },
  alhambra: { kind: 'arab', place: UAE, about: [
    'علامة من مجموعة لطافة، تأخذ اسمها من قصر الحمراء، وشعارها غزال.',
    'Une marque du groupe Lattafa. Elle porte le nom du palais de l’Alhambra et son emblème est un cerf.',
    'A brand of the Lattafa group. It takes its name from the Alhambra palace, and its emblem is a stag.'] },
  arabiyat: { kind: 'arab', place: DUBAI, about: [
    'الخط الراقي من مجموعة ماي بيرفيومز التي تعمل في دبي منذ 1993. مروة من أكثر عطورها انتشاراً.',
    'La ligne prestige du groupe My Perfumes, à Dubaï depuis 1993. Marwa est l’un de ses parfums les plus demandés.',
    'The prestige line of the My Perfumes group, in Dubai since 1993. Marwa is one of its most popular scents.'] },
  'rue-broca': { kind: 'arab', place: UAE, about: [
    'علامة إماراتية باسم فرنسي، ظهرت عطورها الأولى عام 2015. هوكد من أشهر خطوطها.',
    'Une marque émirienne au nom français, dont les premiers parfums datent de 2015. Hooked est l’une de ses lignes les plus connues.',
    'A UAE brand with a French name, whose first perfumes date from 2015. Hooked is one of its best-known lines.'] },
  khadlaj: { kind: 'arab', since: 1997, place: UAE, about: [
    'دار عائلية أسسها محمد إقبال عبد الستار، وتبيع عطورها في عشرات الدول. آيلاند دريمز من أحدث ما اشتهرت به.',
    'Une maison familiale fondée par Mohamed Iqbal Abdul Sattar, dont les parfums se vendent dans des dizaines de pays. Island Dreams est l’un de ses succès récents.',
    'A family house founded by Mohamed Iqbal Abdul Sattar, whose perfumes are sold in dozens of countries. Island Dreams is one of its recent hits.'] },
  riiffs: { kind: 'arab', place: UAE, about: [
    'علامة إماراتية تقدم عطوراً حديثة بثبات جيد وسعر معتدل. فريز عطرها المنعش البارد.',
    'Une marque émirienne de parfums modernes, avec une bonne tenue et un prix raisonnable. Freeze est son parfum frais et glacé.',
    'A UAE brand of modern perfumes that last well, at a fair price. Freeze is its cool, fresh scent.'] },
  rave: { kind: 'arab', place: UAE, about: [
    'الخط الشبابي من مجموعة لطافة، بعطور جريئة وسهلة اللبس.',
    'La ligne jeune du groupe Lattafa, avec des parfums audacieux et faciles à porter.',
    'The young line of the Lattafa group, with bold perfumes that are easy to wear.'] },
  'street-origins': { kind: 'arab', since: 2025, place: UAE, about: [
    'علامة من فراجرنس وورلد، كل عطر فيها للجنسين ويحمل اسم مدينة، وقاروراتها مرسومة كجداريات الشوارع.',
    'Une marque de Fragrance World. Chaque parfum, mixte, porte le nom d’une ville, dans un flacon peint comme une fresque de rue.',
    'A Fragrance World brand. Every perfume is unisex and named after a city, in a bottle painted like a street mural.'] },
};

const AT: Record<Locale, 0 | 1 | 2> = { ar: 0, fr: 1, en: 2 };
export const KINDS: HouseKind[] = ['niche', 'designer', 'arab'];
export const kindOf = (brand: string) => HOUSES[brand as BrandSlug]?.kind;
export const housesOf = (kind: HouseKind) => BRANDS.filter((b) => HOUSES[b.slug].kind === kind);

export function houseOf(brand: BrandSlug, locale: Locale) {
  const h = HOUSES[brand];
  return { kind: h.kind, since: h.since, place: h.place[AT[locale]], about: h.about[AT[locale]] };
}
