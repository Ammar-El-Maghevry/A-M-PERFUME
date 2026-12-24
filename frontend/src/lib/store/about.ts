import type { Locale } from '@/lib/i18n';
import { BRANDS } from './brands';
import { STORE_ITEMS } from './content';
import { perfumeCount } from './copy';

/**
 * The words of the page about the shop, and the line under the first screen of the home page.
 * Only what the shop has confirmed: a real shop in Nouakchott, at the address below, that also takes orders online.
 * Not confirmed, so not said: opening hours, pickup, other branches, founder, year, delivery times or claims about other shops.
 * The steps follow the real checkout, so change them together with CheckoutFlow.tsx.
 */
/** The shop on Google Maps, as its owner sent it. The address in words is in each language below. */
export const SHOP_PLACE = { map: 'https://maps.app.goo.gl/TXtcaqAjB6jtkD6n9', latitude: 18.1366238, longitude: -15.9392163 };

const brands = BRANDS.length;
const count = (locale: Locale) => perfumeCount(STORE_ITEMS.length, locale);

const ar = {
  nav: 'من نحن',
  hello: 'أهلاً بك في A&M Perfume، محل عطور في نواكشوط، ويمكن الطلب من هذا الموقع أيضاً.',
  title: 'محل عطور في نواكشوط',
  lead: `A&M Perfume (AM Perfume) محل عطور في نواكشوط، موريتانيا، وهذا موقعه على الإنترنت، لطلب عطرك من حيث أنت. نقدم لك ${count('ar')} من ${brands} شركة: عطور النيش، وعطور دور الأزياء، والعطور العربية. ولمعظمها حجم صغير أيضاً، لتجربة العطر أولاً.`,
  visitTitle: 'زيارة محلنا',
  visitStreet: 'المشروع، قرب مسجد بداه',
  visitCity: 'نواكشوط، موريتانيا',
  visitText: 'يسعدنا استقبالك. وقبل المجيء، تكفي رسالة على واتساب للسؤال عن الوقت المناسب.',
  visitMap: 'فتح الموقع في خرائط جوجل',
  visitAsk: 'للسؤال على واتساب',
  newTab: '(في صفحة جديدة)',
  stepsTitle: 'طريقة الطلب',
  steps: [
    ['اختيار العطر والحجم', 'ثم إضافته إلى السلة، من دون حساب.'],
    ['رقم هاتفك ومكانك', 'رقم الهاتف والمدينة، ومعهما الحي أو الموقع على الخريطة لمن أراد.'],
    ['تحويل المبلغ', 'بعد اختيار تطبيق الدفع، يظهر لك الرقم والمبلغ، ونسخهما بلمسة.'],
    ['إرسال الطلب على واتساب', 'مع صورة التحويل، في الموقع أو في المحادثة. نتحقق من التحويل ثم نؤكد لك الطلب.'],
  ] as [string, string][],
  payTitle: 'الدفع من هاتفك',
  payText: 'بالتطبيق الموجود على هاتفك. يظهر لك رقم التحويل عند إتمام الطلب.',
  deliveryTitle: 'التوصيل في نواكشوط',
  deliveryText: 'نوصل طلبك داخل نواكشوط، ونخبرك برسوم التوصيل عند تأكيد الطلب. وللمدن الأخرى، يرجى سؤالنا أولاً.',
  contactTitle: 'للتواصل معنا',
  contactText: 'لأي سؤال عن عطر أو عن طلبك، نحن على واتساب.',
};
type AboutCopy = typeof ar;

const fr: AboutCopy = {
  nav: 'Qui sommes-nous',
  hello: 'Bienvenue chez A&M Perfume, votre parfumerie à Nouakchott, en boutique et en ligne.',
  title: 'Votre parfumerie à Nouakchott',
  lead: `A&M Perfume (AM Perfume) est une parfumerie de Nouakchott, en Mauritanie, où vous pouvez aussi commander en ligne. Nous vous proposons ${count('fr')} de ${brands} marques\u00a0: la niche, les grandes maisons de mode et les parfums arabes. La plupart existent aussi en petit format, pour essayer d’abord.`,
  visitTitle: 'Notre boutique',
  visitStreet: 'El Mechrou, près de la mosquée Bouddah',
  visitCity: 'Nouakchott, Mauritanie',
  visitText: 'Nous serons heureux de vous accueillir. Avant de venir, écrivez-nous sur WhatsApp pour convenir du bon moment.',
  visitMap: 'Ouvrir dans Google Maps',
  visitAsk: 'Nous écrire sur WhatsApp',
  newTab: '(dans un nouvel onglet)',
  stepsTitle: 'Comment commander',
  steps: [
    ['Choisissez le parfum et le format', 'Ajoutez-le au panier. Aucun compte n’est nécessaire.'],
    ['Indiquez où livrer', 'Votre téléphone et votre ville, puis le quartier ou votre position si vous le souhaitez.'],
    ['Transférez le montant', 'Choisissez votre application de paiement\u00a0: le numéro et le montant s’affichent, et se copient d’un geste.'],
    ['Envoyez la commande sur WhatsApp', 'Ajoutez la capture d’écran du transfert sur le site ou dans la conversation. Nous vérifions le transfert, puis nous confirmons la commande.'],
  ],
  payTitle: 'Vous payez depuis votre téléphone',
  payText: 'Prenez l’application que vous utilisez déjà. Le numéro du transfert s’affiche au moment de la commande.',
  deliveryTitle: 'Livraison à Nouakchott',
  deliveryText: 'Nous livrons à Nouakchott et vous indiquons les frais de livraison en confirmant la commande. Vous êtes dans une autre ville\u00a0? Écrivez-nous d’abord.',
  contactTitle: 'Parlons-en',
  contactText: 'Une question sur un parfum ou sur votre commande\u00a0? Écrivez-nous sur WhatsApp.',
};

const en: AboutCopy = {
  nav: 'About us',
  hello: 'Welcome to A&M Perfume, your perfume shop in Nouakchott, in person and online.',
  title: 'Your perfume shop in Nouakchott',
  lead: `A&M Perfume (AM Perfume) is a perfume shop in Nouakchott, Mauritania, where you can also order online. We offer ${count('en')} from ${brands} brands: niche houses, fashion houses and Arabian perfumes. Most also come in a small size, so you can try them first.`,
  visitTitle: 'Visit our shop',
  visitStreet: 'El Mechrou, near the Bouddah mosque',
  visitCity: 'Nouakchott, Mauritania',
  visitText: 'We will be happy to welcome you. Before you come, send us a WhatsApp message to ask about a good time.',
  visitMap: 'Open in Google Maps',
  visitAsk: 'Ask us on WhatsApp',
  newTab: '(in a new tab)',
  stepsTitle: 'How to order',
  steps: [
    ['Choose your perfume and size', 'Add it to your cart. You don’t need an account.'],
    ['Tell us where you are', 'Your phone number and city, plus your area or location if you like.'],
    ['Transfer the amount', 'Pick your payment app. The number and the amount appear, ready to copy.'],
    ['Send the order on WhatsApp', 'Add the transfer screenshot on the site or in the chat. We check the transfer, then confirm your order.'],
  ],
  payTitle: 'You pay from your phone',
  payText: 'Use the app you already have. The transfer number appears at checkout.',
  deliveryTitle: 'Delivery in Nouakchott',
  deliveryText: 'We deliver in Nouakchott and tell you the delivery fee when we confirm the order. In another city? Ask us first.',
  contactTitle: 'Talk to us',
  contactText: 'A question about a perfume or your order? Write to us on WhatsApp.',
};

export const getAbout = (locale: Locale): AboutCopy => ({ ar, fr, en })[locale];
