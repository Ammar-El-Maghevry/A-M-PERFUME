import type { Locale } from '@/lib/i18n';
const ar = {
  heroTitle: 'عطرك على بُعد رشّة', heroSub: 'عطور النيش من زيرجوف وكريد ونيشاني، ومختارات أفنان وجان بول غوتييه، بأحجام تبدأ من 5 مل. ادفع من هاتفك ويصلك عطرك في نواكشوط.',
  press: 'المس القارورة لترش', pressLabel: 'رشّة من', mine: 'مفضلتي', perfumes: 'العطور', price: 'السعر', pause: 'إيقاف الحركة', play: 'تشغيل الحركة', prev: 'العطر السابق', next: 'العطر التالي',
  buyNow: 'اشترِ الآن', allPerfumes: 'الكل', seeAllShop: 'كل العطور', showMore: 'اعرض المزيد', sizeFor: (size: string, price: string) => `${size} بـ ${price}`,
  payTitle: 'تختار، تحوّل، ويصلك', p1: 'اختر عطرك', p1d: 'اختر الحجم وأضفه إلى السلة، ثم اكتب رقمك. لا تحتاج إلى حساب.',
  p2: 'حوّل المبلغ', p2d: 'من بنكيلي أو مصرفي أو سداد إلى الرقم الذي يظهر لك.', p3: 'أرسل صورة التحويل', p3d: 'ارفعها في الموقع أو أرسلها على واتساب، ونؤكد طلبك.',
  women: 'نسائي', men: 'رجالي', limited: 'إصدار محدود', home: 'الرئيسية', menu: 'القائمة', close: 'إغلاق', search: 'بحث', language: 'اللغة',
  brands: 'الشركات', brandsTitle: 'الشركات', brandsSub: 'اختر شركة لترى عطورها وأسعارها.', picksTitle: 'مختاراتنا', nicheTitle: 'عطور النيش', nicheSub: 'زيرجوف وكريد وسوسبيرو ونيشاني وغولدفيلد وكوسمالا.',
  offersTitle: 'العروض', offersSub: (price: string) => `مجموعات جاهزة للإهداء، وأحجام صغيرة تبدأ من ${price}.`, luxuryTitle: 'أفخم العطور', luxurySub: 'كريد في المقدمة، ومعه أرقى ما على رفوفنا.', bestTitle: 'الأفضل مبيعاً', bestSub: 'العطور التي يطلبها زبائننا أكثر من غيرها.', familySub: (count: string, price: string) => `${count}، بأحجام تبدأ من ${price}.`, seeAll: 'عرض الكل', before: 'السعر السابق', photos: 'صور العطر', theBottle: 'القارورة', theSet: 'المجموعة', theBox: 'العلبة', turnBox: 'أدر العلبة بإصبعك', askPrice: 'السعر عند الطلب', brand: 'الشركة',
  waAsk: (name: string) => `السلام عليكم، كم سعر ${name}؟ وهل هو متوفر؟`, askWa: 'اسأل عن السعر',
  finderNav: 'أي عطر يشبهك؟',
  details: 'تفاصيل العطر', choose: 'اختر عطراً',
  finderTitle: 'أي عطر يشبهك؟', finderSub: 'أجب عن ثلاثة أسئلة وسترى العطور الأقرب إلى ذوقك.',
  q1: 'لمن العطر؟', q2: 'أي رائحة تحب؟', q3: 'كم تريد أن تدفع؟',
  forHim: 'لرجل', forHer: 'لامرأة', forBoth: 'للجنسين',
  floral: 'زهور', wood: 'خشب وعود', fresh: 'انتعاش وحمضيات', sweet: 'فانيليا وحلاوة',
  low: 'حتى 20,000', mid: 'من 20,000 إلى 60,000', high: 'أكثر من 60,000',
  favTitle: 'مفضلتي وطلباتي', favEmpty: 'لا يوجد عطر في مفضلتك بعد. المس القلب بجانب أي عطر لتحفظه هنا.', ordersTitle: 'طلباتك من هذا الهاتف', track: 'اسأل عن هذا الطلب', trackMsg: (n: string) => `السلام عليكم، أسأل عن طلبي رقم ${n}.`,
  best: 'الأقرب إلى ذوقك', also: 'قد يناسبك أيضاً', finderEmpty: 'اختر إجابة لتظهر العطور المناسبة لك.', restart: 'ابدأ من جديد',
  
  faqTitle: 'أسئلة متكررة', askUs: 'اسألنا على واتساب',
  faq: [
    ['هل أحتاج إلى حساب لأطلب؟', 'لا. يكفي رقم الهاتف والمدينة.'],
    ['كيف أدفع؟', 'عبر بنكيلي أو سداد أو مصرفي، أو بمساعدة فريقنا على واتساب. ترسل المبلغ ثم ترفع لقطة شاشة للتحويل.'],
    ['متى يصل طلبي؟', 'خلال 48 ساعة داخل نواكشوط بعد التحقق من الدفع. تُحدَّد رسوم التوصيل عند تأكيد الطلب.'],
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
  recent: 'شاهدته مؤخراً', delivery: 'التوصيل', payment: 'الدفع', contact: 'تواصل معنا', admin: 'دخول الإدارة', rights: 'نواكشوط، موريتانيا',
};
export type StoreCopy = typeof ar;
const fr: StoreCopy = {
  heroTitle: 'Votre parfum, à une pression près', heroSub: 'La niche de Xerjoff, Creed et Nishane, et une sélection Afnan et Jean Paul Gaultier, dès 5 ml. Payez depuis votre téléphone, recevez à Nouakchott.',
  press: 'Touchez le flacon pour vaporiser', pressLabel: 'Vaporiser', mine: 'Mes favoris', perfumes: 'Parfums', price: 'Prix', pause: 'Arrêter le mouvement', play: 'Reprendre le mouvement', prev: 'Parfum précédent', next: 'Parfum suivant',
  buyNow: 'Acheter', allPerfumes: 'Tous', seeAllShop: 'Tous les parfums', showMore: 'Afficher plus', sizeFor: (size, price) => `${size} à ${price}`,
  payTitle: 'Choisissez, transférez, recevez', p1: 'Choisissez votre parfum', p1d: 'Choisissez la taille, ajoutez-le au panier, puis votre numéro. Aucun compte requis.',
  p2: 'Transférez le montant', p2d: 'Depuis Bankily, Masrvi ou Sedad, vers le numéro affiché.', p3: 'Envoyez la capture', p3d: 'Sur le site ou sur WhatsApp, et nous confirmons la commande.',
  women: 'Femme', men: 'Homme', limited: 'Édition limitée', home: 'Accueil', menu: 'Menu', close: 'Fermer', search: 'Rechercher', language: 'Langue',
  brands: 'Marques', brandsTitle: 'Les marques', brandsSub: 'Choisissez une marque pour voir ses parfums et ses prix.', picksTitle: 'Notre sélection', nicheTitle: 'Parfums de niche', nicheSub: 'Xerjoff, Creed, Sospiro, Nishane, Goldfield & Banks et Thomas Kosmala.',
  offersTitle: 'Offres', offersSub: (price) => `Des coffrets prêts à offrir, et de petits formats dès ${price}.`, luxuryTitle: 'Les plus luxueux', luxurySub: 'Creed en tête, et les plus raffinés de nos rayons.', bestTitle: 'Meilleures ventes', bestSub: 'Les parfums que nos clients demandent le plus.', familySub: (count, price) => `${count}, formats dès ${price}.`, seeAll: 'Tout voir', before: 'Ancien prix', photos: 'Photos du parfum', theBottle: 'Le flacon', theSet: 'Le coffret ouvert', theBox: 'La boîte', turnBox: 'Tournez la boîte du doigt', askPrice: 'Prix sur demande', brand: 'Marque',
  waAsk: (name) => `Bonjour, quel est le prix de ${name} ? Est-il disponible ?`, askWa: 'Demander le prix',
  finderNav: 'Trouver mon parfum', 
  details: 'Voir le parfum', choose: 'Choisir un parfum',
  finderTitle: 'Quel parfum vous ressemble ?', finderSub: 'Répondez à trois questions pour voir les parfums les plus proches de vos goûts.',
  q1: 'Pour qui ?', q2: 'Quelle odeur aimez-vous ?', q3: 'Quel budget ?',
  forHim: 'Un homme', forHer: 'Une femme', forBoth: 'Mixte',
  floral: 'Fleurs', wood: 'Bois et oud', fresh: 'Fraîcheur et agrumes', sweet: 'Vanille et douceur',
  low: "Jusqu'à 20 000", mid: 'De 20 000 à 60 000', high: 'Plus de 60 000',
  favTitle: 'Mes favoris et commandes', favEmpty: 'Aucun favori pour le moment. Touchez le cœur près d’un parfum pour le garder ici.', ordersTitle: 'Commandes passées sur cet appareil', track: 'Suivre cette commande', trackMsg: (n) => `Bonjour, je souhaite des nouvelles de ma commande ${n}.`,
  best: 'Le plus proche de vos goûts', also: 'Peut aussi vous plaire', finderEmpty: 'Choisissez une réponse pour voir vos parfums.', restart: 'Recommencer',
  
  faqTitle: 'Questions fréquentes', askUs: 'Nous écrire sur WhatsApp',
  faq: [
    ['Faut-il un compte pour commander ?', 'Non. Un téléphone et une ville suffisent.'],
    ['Comment payer ?', "Par Bankily, Sedad ou Masrvi, ou avec l'aide de notre équipe sur WhatsApp. Envoyez le montant puis joignez une capture du transfert."],
    ['Quand vais-je recevoir ma commande ?', 'Sous 48 heures à Nouakchott après vérification du paiement. Les frais de livraison sont confirmés avec la commande.'],
    ['Quelle différence entre les concentrations ?', "L'extrait est le plus concentré et le plus tenace, puis l'eau de parfum, puis l'eau de toilette, la plus légère."],
  ],
  searchPlaceholder: 'Nom ou note : oud, rose…',
  all: 'Toutes les catégories', allBrands: 'Toutes les marques', catalogLead: 'Flacon entier ou petit format pour essayer, chaque parfum avec son prix.', upTo: "Jusqu'à", show: 'Voir', noMatch: 'Aucun parfum ne correspond. Essayez de retirer un filtre.',
  add: 'Ajouter au panier', added: 'Ajouté au panier', cartTitle: 'Votre panier', cartEmpty: 'Votre panier est vide. Choisissez un parfum pour commencer.', viewCart: 'Voir le panier', checkout: 'Commander', remove: 'Retirer',
  less: 'Diminuer', more: 'Augmenter', qty: 'Quantité',
  left: (n) => `Plus que ${n} flacons`,
  evolves: 'Son évolution sur la peau', evolvesSub: 'Déplacez le curseur pour voir ce que vous sentirez au fil des heures.', now: 'À la vaporisation', after: 'Après', hour: 'h', min: 'min',
  idealFor: 'Idéal pour', season: 'Saisons', whatsapp: 'Commander sur WhatsApp',
  waMsg: (name, qty) => `Bonjour, je souhaite commander ${name} (quantité : ${qty}).`,
  recent: 'Vus récemment', delivery: 'Livraison', payment: 'Paiement', contact: 'Contact', admin: 'Accès administration', rights: 'Nouakchott, Mauritanie',
};
const en: StoreCopy = {
  heroTitle: 'One press from your perfume', heroSub: 'Niche perfumes by Xerjoff, Creed and Nishane, with picks from Afnan and Jean Paul Gaultier, from 5 ml. Pay from your phone and receive it in Nouakchott.',
  press: 'Touch the bottle to spray', pressLabel: 'Spray', mine: 'Favourites', perfumes: 'Perfumes', price: 'Price', pause: 'Pause motion', play: 'Resume motion', prev: 'Previous perfume', next: 'Next perfume',
  buyNow: 'Buy now', allPerfumes: 'All', seeAllShop: 'All perfumes', showMore: 'Show more', sizeFor: (size, price) => `${size} for ${price}`,
  payTitle: 'Choose, transfer, receive', p1: 'Choose your perfume', p1d: 'Pick a size, add it to your cart, then give your number. No account needed.',
  p2: 'Transfer the amount', p2d: 'From Bankily, Masrvi or Sedad, to the number shown.', p3: 'Send the screenshot', p3d: 'Upload it here or send it on WhatsApp, and we confirm your order.',
  women: 'Women', men: 'Men', limited: 'Limited edition', home: 'Home', menu: 'Menu', close: 'Close', search: 'Search', language: 'Language',
  brands: 'Brands', brandsTitle: 'Brands', brandsSub: 'Choose a brand to see its perfumes and prices.', picksTitle: 'Our selection', nicheTitle: 'Niche perfumes', nicheSub: 'Xerjoff, Creed, Sospiro, Nishane, Goldfield & Banks and Thomas Kosmala.',
  offersTitle: 'Offers', offersSub: (price) => `Boxes ready to give, and small sizes from ${price}.`, luxuryTitle: 'The most luxurious', luxurySub: 'Creed first, with the finest on our shelves.', bestTitle: 'Best sellers', bestSub: 'The perfumes our customers ask for most.', familySub: (count, price) => `${count}, in sizes from ${price}.`, seeAll: 'See all', before: 'Previous price', photos: 'Photos of the perfume', theBottle: 'The bottle', theSet: 'The set', theBox: 'The box', turnBox: 'Turn the box with your finger', askPrice: 'Price on request', brand: 'Brand',
  waAsk: (name) => `Hello, how much is ${name}? Is it available?`, askWa: 'Ask for the price',
  finderNav: 'Find my perfume', 
  details: 'See the perfume', choose: 'Choose a perfume',
  finderTitle: 'Which perfume is you?', finderSub: 'Answer three questions to see the perfumes closest to your taste.',
  q1: 'Who is it for?', q2: 'What do you like to smell?', q3: 'What is your budget?',
  forHim: 'A man', forHer: 'A woman', forBoth: 'Either',
  floral: 'Flowers', wood: 'Wood and oud', fresh: 'Fresh and citrus', sweet: 'Vanilla and sweetness',
  low: 'Up to 20,000', mid: '20,000 to 60,000', high: 'Over 60,000',
  favTitle: 'Favourites and orders', favEmpty: 'No favourites yet. Touch the heart beside a perfume to keep it here.', ordersTitle: 'Orders from this device', track: 'Ask about this order', trackMsg: (n) => `Hello, I am asking about my order ${n}.`,
  best: 'Closest to your taste', also: 'You may also like', finderEmpty: 'Pick an answer to see your perfumes.', restart: 'Start again',
  
  faqTitle: 'Common questions', askUs: 'Ask us on WhatsApp',
  faq: [
    ['Do I need an account to order?', 'No. A phone number and city are enough.'],
    ['How do I pay?', 'With Bankily, Sedad or Masrvi, or with help from our team on WhatsApp. Send the amount, then upload a screenshot of the transfer.'],
    ['When will my order arrive?', 'Within 48 hours in Nouakchott once payment is verified. The delivery fee is confirmed with your order.'],
    ['What do the concentrations mean?', 'Extrait is the most concentrated and longest lasting, then eau de parfum, then eau de toilette, the lightest.'],
  ],
  searchPlaceholder: 'Name or note: oud, rose…',
  all: 'All categories', allBrands: 'All brands', catalogLead: 'Full bottles or small sizes to try, every perfume with its price.', upTo: 'Up to', show: 'Show', noMatch: 'No perfume matches. Try removing a filter.',
  add: 'Add to cart', added: 'Added to your cart', cartTitle: 'Your cart', cartEmpty: 'Your cart is empty. Choose a perfume to begin.', viewCart: 'View cart', checkout: 'Checkout', remove: 'Remove',
  less: 'Decrease', more: 'Increase', qty: 'Quantity',
  left: (n) => `Only ${n} left`,
  evolves: 'How it changes on your skin', evolvesSub: 'Move the slider to see what you will smell as time passes.', now: 'On spraying', after: 'After', hour: 'h', min: 'min',
  idealFor: 'Ideal for', season: 'Best seasons', whatsapp: 'Order on WhatsApp',
  waMsg: (name, qty) => `Hello, I would like to order ${name} (quantity: ${qty}).`,
  recent: 'Recently viewed', delivery: 'Delivery', payment: 'Payment', contact: 'Contact', admin: 'Admin sign-in', rights: 'Nouakchott, Mauritania',
};
const COPY: Record<Locale, StoreCopy> = { ar, fr, en };
export const getCopy = (l: Locale): StoreCopy => COPY[l];

/** "3 perfumes", with the form Arabic needs for each number. */
export function perfumeCount(n: number, locale: Locale) {
  if (locale !== 'ar') return `${n} ${locale === 'fr' ? 'parfum' : 'perfume'}${n === 1 ? '' : 's'}`;
  if (n === 1) return 'عطر واحد';
  if (n === 2) return 'عطران';
  return `${n} ${n % 100 >= 3 && n % 100 <= 10 ? 'عطور' : n % 100 >= 11 ? 'عطراً' : 'عطر'}`;
}
