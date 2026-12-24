import type { Locale } from '@/lib/i18n';
const ar = {
  heroTitle: 'عطرك على بُعد رشّة', heroSub: 'عطور النيش من زيرجوف وكريد ونيشاني، ومختارات أفنان وجان بول غوتييه، بأحجام تبدأ من 5 مل. ادفع من هاتفك ويصلك عطرك في نواكشوط.',
  press: 'المس القارورة لترش', capBack: 'أعد الغطاء', ringBack: 'أعد الحلقة', sprayStop: 'أوقف الرش', pressLabel: 'رشّة من', mine: 'مفضلتي', perfumes: 'العطور', price: 'السعر', pause: 'إيقاف الحركة', play: 'تشغيل الحركة', prev: 'العطر السابق', next: 'العطر التالي',
  buyNow: 'اشترِ الآن', allPerfumes: 'الكل', seeAllShop: 'كل العطور', showMore: 'اعرض المزيد', sizeFor: (size: string, price: string) => `${size} بـ ${price}`,
  payTitle: 'تختار، تحوّل، ويصلك', p1: 'اختر عطرك', p1d: 'اختر الحجم وأضفه إلى السلة، ثم اكتب رقمك. لا تحتاج إلى حساب.',
  p2: 'حوّل المبلغ', p2d: 'من بنكيلي أو مصرفي أو سداد إلى الرقم الذي يظهر لك.', p3: 'أرسل صورة التحويل', p3d: 'ارفعها في الموقع أو أرسلها على واتساب، ونؤكد طلبك.',
  women: 'نسائي', men: 'رجالي', limited: 'إصدار محدود', home: 'الرئيسية', menu: 'القائمة', close: 'إغلاق', search: 'بحث', language: 'اللغة',
  notFound: 'هذه الصفحة غير موجودة',
  designerTitle: 'عطور الديزاينر', designerSub: 'من دور الأزياء العالمية: سان لوران وشانيل وأرماني وغوتييه وغيرها.', arabTitle: 'العطور العربية', arabSub: 'أفنان ولطافة والرصاصي وريحان، وأشهر دور الخليج.', oursTitle: 'تشكيلتنا', oursSub: 'عطر من كل شركة عندنا.', nineTitle: 'مجموعة \u20669 PM\u2069 كاملة', nineSub: 'من عطر السهرة الأول إلى ريبيل وإليكسير.',
  allBrandsPage: 'كل الشركات', brandsLead: 'المس شعار الشركة لترى قصتها وكل عطورها.', aboutBrand: 'عن الشركة', origin: 'من', since: 'منذ', ourPerfumes: 'عندنا منها', from: 'تبدأ من', brandAll: (name: string) => `كل عطور ${name}`, otherBrands: 'شركات أخرى قد تعجبك',
  brands: 'الشركات', brandsTitle: 'الشركات', brandsSub: 'اختر شركة لترى عطورها وأسعارها.', picksTitle: 'مختاراتنا', nicheTitle: 'عطور النيش', nicheSub: 'زيرجوف وكريد وسوسبيرو ونيشاني وغولدفيلد وكوسمالا.',
  offersTitle: 'العروض', offersSub: (price: string) => `مجموعات جاهزة للإهداء، وأحجام صغيرة تبدأ من ${price}.`, luxuryTitle: 'أفخم العطور', luxurySub: 'كريد في المقدمة، ومعه أرقى ما على رفوفنا.', bestTitle: 'الأفضل مبيعاً', bestSub: 'من أكثر العطور مبيعاً في متجرنا.', seeAll: 'عرض الكل', before: 'السعر السابق', photos: 'صور العطر', theBottle: 'القارورة', theSet: 'المجموعة', theBox: 'العلبة', turnBox: 'أدر العلبة بإصبعك', askPrice: 'السعر عند الطلب', brand: 'الشركة',
  waAsk: (name: string) => `السلام عليكم، كم سعر ${name}؟ وهل هو متوفر؟`, askWa: 'اسأل عن السعر',
  finderNav: 'أي عطر يشبهك؟', aboutNav: 'من نحن', waShort: 'واتساب', ttShort: 'تيك توك',
  details: 'تفاصيل العطر', choose: 'اختر عطراً',
  finderTitle: 'أي عطر يشبهك؟', finderSub: 'أجب عن ثلاثة أسئلة وسترى العطور الأقرب إلى ذوقك.',
  q1: 'لمن العطر؟', q2: 'أي رائحة تحب؟', q3: 'كم تريد أن تدفع؟',
  forHim: 'لرجل', forHer: 'لامرأة', forBoth: 'للجنسين',
  floral: 'زهور', wood: 'خشب وعود', fresh: 'انتعاش وحمضيات', sweet: 'فانيليا وحلاوة',
  low: 'حتى 2,000', mid: 'من 2,000 إلى 6,000', high: 'أكثر من 6,000',
  favTitle: 'مفضلتي وطلباتي', favEmpty: 'لا يوجد عطر في مفضلتك بعد. المس القلب بجانب أي عطر لتحفظه هنا.', ordersTitle: 'طلباتك من هذا الهاتف', track: 'اسأل عن هذا الطلب', trackMsg: (n: string) => `السلام عليكم، أسأل عن طلبي رقم ${n}.`,
  best: 'الأقرب إلى ذوقك', also: 'قد يناسبك أيضاً', finderEmpty: 'اختر إجابة لتظهر العطور المناسبة لك.', restart: 'ابدأ من جديد',
  
  faqTitle: 'أسئلة متكررة', askUs: 'اسألنا على واتساب', tiktok: 'تابعنا على تيك توك', shopAt: 'موقع المحل', shopPlace: 'المشروع قرب مسجد بداه، نواكشوط',
  faq: [
    ['هل أحتاج إلى حساب لأطلب؟', 'لا. يكفي رقم الهاتف والمدينة.'],
    ['كيف أدفع؟', 'عبر بنكيلي أو سداد أو مصرفي، أو بمساعدة فريقنا على واتساب. ترسل المبلغ ثم ترفع لقطة شاشة للتحويل.'],
    ['متى يصل طلبي؟', 'خلال 48 ساعة داخل نواكشوط بعد التحقق من الدفع. تُحدَّد رسوم التوصيل عند تأكيد الطلب، إلا مع العروض التي كُتب عليها «التوصيل مجاني».'],
    ['ما الفرق بين التركيزات؟', 'خلاصة العطر هي الأكثر تركيزاً وثباتاً، ثم أو دو بارفان، ثم أو دو تواليت وهو الأخف.'],
  ] as [string, string][],
  searchPlaceholder: 'ابحث باسم العطر أو بنوتة مثل: عود، ورد',
  all: 'كل الفئات', allBrands: 'كل الشركات', catalogLead: 'القارورة كاملة أو حجم صغير للتجربة، وكل عطر بسعره.', upTo: 'حتى', show: 'عرض', noMatch: 'لا يوجد عطر بهذه المواصفات. جرّب إزالة بعض الخيارات.',
  add: 'أضف إلى السلة', added: 'أُضيف إلى سلتك', cartTitle: 'سلتك', cartEmpty: 'سلتك فارغة. اختر عطراً لتبدأ.', viewCart: 'عرض السلة', checkout: 'إتمام الطلب', remove: 'إزالة',
  less: 'إنقاص', more: 'زيادة', qty: 'الكمية',
  left: (n: number) => `بقيت ${n} قطع فقط`,
  evolves: 'كيف يتغير على بشرتك', evolvesSub: 'حرّك المؤشر لترى ما الذي ستشمّه مع مرور الوقت.', now: 'عند الرش', after: 'بعد', hour: 'ساعة', min: 'دقيقة',
  idealFor: 'مثالي لـ', season: 'أفضل الفصول', whatsapp: 'اطلب عبر واتساب',
  waMsg: (name: string, qty: number) => `السلام عليكم، أريد طلب ${name} (الكمية: ${qty}).`,
  by: (brand: string) => `من ${brand}`, inCommon: 'يشتركان في:',
  recent: 'شاهدته مؤخراً', delivery: 'التوصيل', payment: 'الدفع', contact: 'تواصل معنا', admin: 'دخول الإدارة', rights: 'نواكشوط، موريتانيا',
};
export type StoreCopy = typeof ar;
const fr: StoreCopy = {
  heroTitle: 'À un geste de votre parfum', heroSub: 'Les parfums de niche Xerjoff, Creed et Nishane, et notre sélection Afnan et Jean Paul Gaultier, dès 5 ml. Payez depuis votre téléphone, nous livrons à Nouakchott.',
  press: 'Touchez le flacon pour vaporiser', capBack: 'Remettre le bouchon', ringBack: 'Remettre l’anneau', sprayStop: 'Arrêter le spray', pressLabel: 'Vaporiser', mine: 'Favoris', perfumes: 'Parfums', price: 'Prix', pause: 'Arrêter l’animation', play: 'Reprendre l’animation', prev: 'Parfum précédent', next: 'Parfum suivant',
  buyNow: 'Acheter', allPerfumes: 'Tous', seeAllShop: 'Tous les parfums', showMore: 'Afficher plus de parfums', sizeFor: (size, price) => `${size} à ${price}`,
  payTitle: 'Vous choisissez, vous transférez, nous livrons', p1: 'Choisissez votre parfum', p1d: 'Choisissez la contenance, ajoutez le parfum au panier, puis laissez votre numéro. Aucun compte n’est nécessaire.',
  p2: 'Transférez le montant', p2d: 'Depuis Bankily, Masrvi ou Sedad, au numéro qui s’affiche.', p3: 'Envoyez la capture d’écran', p3d: 'Déposez-la sur le site ou envoyez-la sur WhatsApp, et nous confirmons votre commande.',
  women: 'Femme', men: 'Homme', limited: 'Édition limitée', home: 'Accueil', menu: 'Menu', close: 'Fermer', search: 'Rechercher', language: 'Langue',
  notFound: 'Cette page n’existe pas',
  designerTitle: 'Parfums de créateurs', designerSub: 'Les grandes maisons de mode : Saint Laurent, Chanel, Armani, Gaultier et d’autres encore.', arabTitle: 'Parfums arabes', arabSub: 'Afnan, Lattafa, Rasasi, Rayhaan et les noms les plus connus du Golfe.', oursTitle: 'Notre collection', oursSub: 'Un parfum de chacune de nos marques.', nineTitle: 'La collection 9 PM au complet', nineSub: 'Du premier parfum du soir à Rebel et Elixir.',
  allBrandsPage: 'Toutes les marques', brandsLead: 'Touchez un logo pour découvrir l’histoire de la marque et tous ses parfums.', aboutBrand: 'À propos de la marque', origin: 'Origine', since: 'Depuis', ourPerfumes: 'En boutique', from: 'À partir de', brandAll: (name) => `Tous les parfums ${name}`, otherBrands: 'D’autres marques à découvrir',
  brands: 'Marques', brandsTitle: 'Nos marques', brandsSub: 'Choisissez une marque pour voir ses parfums et ses prix.', picksTitle: 'Notre sélection', nicheTitle: 'Parfums de niche', nicheSub: 'Xerjoff, Creed, Sospiro, Nishane, Goldfield & Banks et Thomas Kosmala.',
  offersTitle: 'Offres', offersSub: (price) => `Des coffrets prêts à offrir et de petits formats dès ${price}.`, luxuryTitle: 'Parfums de luxe', luxurySub: 'Creed en tête, puis les plus raffinés de la boutique.', bestTitle: 'Meilleures ventes', bestSub: 'Parmi les parfums les plus vendus de la boutique.', seeAll: 'Tout voir', before: 'Ancien prix', photos: 'Photos du parfum', theBottle: 'Flacon', theSet: 'Coffret', theBox: 'Boîte', turnBox: 'Faites tourner la boîte du doigt', askPrice: 'Prix sur demande', brand: 'Marque',
  waAsk: (name) => `Bonjour, quel est le prix de ${name} ? Est-il disponible ?`, askWa: 'Demander le prix',
  finderNav: 'Trouver mon parfum', aboutNav: 'Qui sommes-nous', waShort: 'WhatsApp', ttShort: 'TikTok',
  details: 'Voir le parfum', choose: 'Choisir un parfum',
  finderTitle: 'Quel parfum vous ressemble ?', finderSub: 'Répondez à trois questions pour voir les parfums les plus proches de vos goûts.',
  q1: 'Pour qui ?', q2: 'Quelles senteurs aimez-vous ?', q3: 'Quel est votre budget ?',
  forHim: 'Un homme', forHer: 'Une femme', forBoth: 'Mixte',
  floral: 'Fleurs', wood: 'Bois et oud', fresh: 'Fraîcheur et agrumes', sweet: 'Vanille et notes sucrées',
  low: 'Jusqu’à 2 000 MRU', mid: 'De 2 000 à 6 000 MRU', high: 'Plus de 6 000 MRU',
  favTitle: 'Mes favoris et mes commandes', favEmpty: 'Vous n’avez pas encore de favori. Touchez le cœur à côté d’un parfum pour le garder ici.', ordersTitle: 'Vos commandes depuis cet appareil', track: 'Où en est ma commande ?', trackMsg: (n) => `Bonjour, je voudrais savoir où en est ma commande ${n}.`,
  best: 'Le plus proche de vos goûts', also: 'Ils pourraient aussi vous plaire', finderEmpty: 'Choisissez une réponse pour voir les parfums qui vous correspondent.', restart: 'Recommencer',

  faqTitle: 'Questions fréquentes', askUs: 'Écrivez-nous sur WhatsApp', tiktok: 'Suivez-nous sur TikTok', shopAt: 'Notre adresse', shopPlace: 'Près de la mosquée Bouddah, Nouakchott',
  faq: [
    ['Faut-il un compte pour commander ?', 'Non. Un numéro de téléphone et une ville suffisent.'],
    ['Comment payer ?', 'Avec Bankily, Masrvi ou Sedad, ou avec l’aide de notre équipe sur WhatsApp. Transférez le montant, puis envoyez-nous la capture d’écran.'],
    ['Quand vais-je recevoir ma commande ?', 'Sous 48 heures à Nouakchott, une fois le paiement vérifié. Les frais de livraison vous sont indiqués à la confirmation de la commande, sauf avec les offres marquées «\u00a0Livraison gratuite\u00a0».'],
    ['Quelle est la différence entre les concentrations ?', 'L’extrait de parfum est le plus concentré et le plus tenace. Viennent ensuite l’eau de parfum, puis l’eau de toilette, la plus légère.'],
  ],
  searchPlaceholder: 'Un nom ou une note : oud, rose…',
  all: 'Toutes les catégories', allBrands: 'Toutes les marques', catalogLead: 'Le flacon entier ou un petit format pour essayer.', upTo: 'Jusqu’à', show: 'Voir', noMatch: 'Aucun parfum ne correspond à ces critères. Essayez de retirer un filtre.',
  add: 'Ajouter au panier', added: 'Ajouté à votre panier', cartTitle: 'Votre panier', cartEmpty: 'Votre panier est vide. Choisissez un parfum pour commencer.', viewCart: 'Voir le panier', checkout: 'Commander', remove: 'Retirer',
  less: 'Diminuer la quantité', more: 'Augmenter la quantité', qty: 'Quantité',
  left: (n) => `Il n’en reste que ${n}`,
  evolves: 'Son évolution sur votre peau', evolvesSub: 'Déplacez le curseur pour découvrir ce que vous sentirez au fil des heures.', now: 'Dès la vaporisation', after: 'Après', hour: 'h', min: 'min',
  idealFor: 'Idéal pour', season: 'Saisons idéales', whatsapp: 'Commander sur WhatsApp',
  waMsg: (name, qty) => `Bonjour, je voudrais commander ${name} (quantité : ${qty}).`,
  by: (brand) => `par ${brand}`, inCommon: 'En commun\u00a0:',
  recent: 'Vus récemment', delivery: 'Livraison', payment: 'Paiement', contact: 'Contact', admin: 'Espace administration', rights: 'Nouakchott, Mauritanie',
};
const en: StoreCopy = {
  heroTitle: 'Your perfume, one spray away', heroSub: 'Niche perfumes from Xerjoff, Creed and Nishane, with our picks from Afnan and Jean Paul Gaultier, in sizes from 5 ml. Pay from your phone and we deliver in Nouakchott.',
  press: 'Tap the bottle to spray', capBack: 'Put the cap back', ringBack: 'Put the ring back', sprayStop: 'Stop the spray', pressLabel: 'Spray', mine: 'Favourites', perfumes: 'Perfumes', price: 'Price', pause: 'Pause the animation', play: 'Resume the animation', prev: 'Previous perfume', next: 'Next perfume',
  buyNow: 'Buy now', allPerfumes: 'All', seeAllShop: 'All perfumes', showMore: 'Show more perfumes', sizeFor: (size, price) => `${size} for ${price}`,
  payTitle: 'You choose, you transfer, we deliver', p1: 'Choose your perfume', p1d: 'Pick a size, add it to your cart, then leave your phone number. You don’t need an account.',
  p2: 'Transfer the amount', p2d: 'From Bankily, Masrvi or Sedad, to the number we show you.', p3: 'Send the screenshot', p3d: 'Upload it here or send it on WhatsApp, and we’ll confirm your order.',
  women: 'Women', men: 'Men', limited: 'Limited edition', home: 'Home', menu: 'Menu', close: 'Close', search: 'Search', language: 'Language',
  notFound: 'This page doesn’t exist',
  designerTitle: 'Designer perfumes', designerSub: 'From the great fashion houses: Saint Laurent, Chanel, Armani, Gaultier and more.', arabTitle: 'Arabian perfumes', arabSub: 'Afnan, Lattafa, Rasasi, Rayhaan and the best-known names in the Gulf.', oursTitle: 'Our collection', oursSub: 'One perfume from every brand we carry.', nineTitle: 'The complete 9 PM collection', nineSub: 'From the original evening scent to Rebel and Elixir.',
  allBrandsPage: 'All brands', brandsLead: 'Tap a logo to read the brand’s story and see all its perfumes.', aboutBrand: 'About the brand', origin: 'Origin', since: 'Since', ourPerfumes: 'In our shop', from: 'From', brandAll: (name) => `All ${name} perfumes`, otherBrands: 'Other brands you may like',
  brands: 'Brands', brandsTitle: 'Our brands', brandsSub: 'Choose a brand to see its perfumes and prices.', picksTitle: 'Our picks', nicheTitle: 'Niche perfumes', nicheSub: 'Xerjoff, Creed, Sospiro, Nishane, Goldfield & Banks and Thomas Kosmala.',
  offersTitle: 'Offers', offersSub: (price) => `Gift sets ready to give, and small sizes from ${price}.`, luxuryTitle: 'Luxury perfumes', luxurySub: 'Creed first, then the most refined on our shelves.', bestTitle: 'Best sellers', bestSub: 'Among the shop’s best-selling perfumes.', seeAll: 'See all', before: 'Previous price', photos: 'Photos of the perfume', theBottle: 'Bottle', theSet: 'Set', theBox: 'Box', turnBox: 'Turn the box with your finger', askPrice: 'Price on request', brand: 'Brand',
  waAsk: (name) => `Hello, how much is ${name}? Is it available?`, askWa: 'Ask for the price',
  finderNav: 'Find my perfume', aboutNav: 'About us', waShort: 'WhatsApp', ttShort: 'TikTok',
  details: 'See the perfume', choose: 'Choose a perfume',
  finderTitle: 'Which perfume suits you?', finderSub: 'Answer three questions to see the perfumes closest to your taste.',
  q1: 'Who is it for?', q2: 'Which scents do you like?', q3: 'What is your budget?',
  forHim: 'A man', forHer: 'A woman', forBoth: 'Unisex',
  floral: 'Flowers', wood: 'Woods and oud', fresh: 'Fresh and citrus', sweet: 'Vanilla and sweet notes',
  low: 'Up to 2,000 MRU', mid: '2,000 to 6,000 MRU', high: 'Over 6,000 MRU',
  favTitle: 'My favourites and orders', favEmpty: 'No favourites yet. Tap the heart next to a perfume to keep it here.', ordersTitle: 'Orders placed on this device', track: 'Ask about this order', trackMsg: (n) => `Hello, I’d like to ask about my order ${n}.`,
  best: 'Closest to your taste', also: 'You may also like', finderEmpty: 'Pick an answer to see the perfumes that suit you.', restart: 'Start again',

  faqTitle: 'Frequently asked questions', askUs: 'Message us on WhatsApp', tiktok: 'Follow us on TikTok', shopAt: 'Our address', shopPlace: 'Near Bouddah Mosque, Nouakchott',
  faq: [
    ['Do I need an account to order?', 'No. A phone number and a city are enough.'],
    ['How do I pay?', 'With Bankily, Masrvi or Sedad, or with help from our team on WhatsApp. Transfer the amount, then send us the screenshot.'],
    ['When will my order arrive?', 'Within 48 hours in Nouakchott, once we’ve checked your payment. We tell you the delivery fee when we confirm the order, except with offers marked “Free delivery”.'],
    ['What is the difference between the concentrations?', 'Extrait de parfum is the most concentrated and lasts longest. Next comes eau de parfum, then eau de toilette, the lightest.'],
  ],
  searchPlaceholder: 'A name or a note: oud, rose…',
  all: 'All categories', allBrands: 'All brands', catalogLead: 'The full bottle or a small size to try.', upTo: 'Up to', show: 'Show', noMatch: 'No perfume matches these filters. Try removing one.',
  add: 'Add to cart', added: 'Added to your cart', cartTitle: 'Your cart', cartEmpty: 'Your cart is empty. Choose a perfume to get started.', viewCart: 'View cart', checkout: 'Checkout', remove: 'Remove',
  less: 'Decrease quantity', more: 'Increase quantity', qty: 'Quantity',
  left: (n) => `Only ${n} left`,
  evolves: 'How it changes on your skin', evolvesSub: 'Move the slider to see what you will smell as the hours pass.', now: 'At first spray', after: 'After', hour: 'h', min: 'min',
  idealFor: 'Ideal for', season: 'Best seasons', whatsapp: 'Order on WhatsApp',
  waMsg: (name, qty) => `Hello, I’d like to order ${name} (quantity: ${qty}).`,
  by: (brand) => `by ${brand}`, inCommon: 'In common:',
  recent: 'Recently viewed', delivery: 'Delivery', payment: 'Payment', contact: 'Contact', admin: 'Admin sign-in', rights: 'Nouakchott, Mauritania',
};
const COPY: Record<Locale, StoreCopy> = { ar, fr, en };
export const getCopy = (l: Locale): StoreCopy => COPY[l];

/** "3 perfumes", with the form Arabic needs for each number. */
export function perfumeCount(n: number, locale: Locale) {
  if (locale !== 'ar') {
    // French keeps the singular for zero: "0 parfum".
    const one = locale === 'fr' ? n < 2 : n === 1;
    return `${n} ${locale === 'fr' ? 'parfum' : 'perfume'}${one ? '' : 's'}`;
  }
  if (n === 1) return 'عطر واحد';
  if (n === 2) return 'عطران';
  return `${n} ${n % 100 >= 3 && n % 100 <= 10 ? 'عطور' : n % 100 >= 11 ? 'عطراً' : 'عطر'}`;
}
