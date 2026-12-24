import type { Locale } from '@/lib/i18n';
import { BRANDS } from './brands';
import { STORE_ITEMS } from './content';
import { perfumeCount } from './copy';

/**
 * The words of the page about the shop, and the line under the first screen of the home page.
 * Only what the shop has confirmed: no prices, delivery times, founder, year or claims about other shops.
 * The steps follow the real checkout, so change them together with CheckoutFlow.tsx.
 */
const brands = BRANDS.length;
const count = (locale: Locale) => perfumeCount(STORE_ITEMS.length, locale);

const ar = {
  nav: 'من نحن',
  hello: 'أهلاً بك في A&M Perfume، متجر عطور على الإنترنت في نواكشوط، موريتانيا.',
  title: 'متجر عطور من نواكشوط',
  lead: `A&M Perfume (AM Perfume) متجر عطور على الإنترنت في نواكشوط، موريتانيا. عندنا ${count('ar')} من ${brands} شركة: عطور النيش، وعطور دور الأزياء، والعطور العربية. ومعظمها له حجم صغير أيضاً، لتجرّب أولاً.`,
  stepsTitle: 'كيف تطلب',
  steps: [
    ['اختر عطرك وحجمه', 'أضفه إلى السلة. لا تحتاج إلى حساب.'],
    ['اكتب رقمك ومكانك', 'رقم الهاتف والمدينة، ومعهما الحي أو موقعك على الخريطة إن أردت.'],
    ['حوّل المبلغ', 'اختر تطبيق الدفع، فيظهر لك الرقم والمبلغ وتنسخهما بلمسة.'],
    ['أرسل الطلب على واتساب', 'ارفع صورة التحويل في الموقع أو أرفقها في المحادثة. نتحقق من التحويل ثم نؤكد لك الطلب.'],
  ] as [string, string][],
  payTitle: 'تدفع من هاتفك',
  payText: 'اختر التطبيق الذي تستعمله. يظهر لك رقم التحويل عند إتمام الطلب.',
  deliveryTitle: 'التوصيل في نواكشوط',
  deliveryText: 'نوصل طلبك داخل نواكشوط، ونخبرك برسوم التوصيل عند تأكيد الطلب. إن كنت في مدينة أخرى فاسألنا أولاً.',
  contactTitle: 'تحدث معنا',
  contactText: 'عندك سؤال عن عطر أو عن طلبك؟ راسلنا على واتساب.',
};
type AboutCopy = typeof ar;

const fr: AboutCopy = {
  nav: 'Qui sommes-nous',
  hello: 'Bienvenue chez A&M Perfume, parfumerie en ligne à Nouakchott, en Mauritanie.',
  title: 'Une parfumerie de Nouakchott',
  lead: `A&M Perfume (AM Perfume) est une parfumerie en ligne à Nouakchott, en Mauritanie. Nous proposons ${count('fr')} de ${brands} marques\u00a0: la niche, les grandes maisons de mode et les parfums arabes. La plupart existent aussi en petit format, pour essayer d’abord.`,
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
  hello: 'Welcome to A&M Perfume, an online perfume shop in Nouakchott, Mauritania.',
  title: 'A perfume shop from Nouakchott',
  lead: `A&M Perfume (AM Perfume) is an online perfume shop in Nouakchott, Mauritania. We carry ${count('en')} from ${brands} brands: niche houses, fashion houses and Arabian perfumes. Most also come in a small size, so you can try them first.`,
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
