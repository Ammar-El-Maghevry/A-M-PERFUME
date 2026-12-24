import { PAYMENT_METHODS } from '@/lib/data';
import type { Locale } from '@/lib/i18n';

export type AppKey = 'BANKILY' | 'MASRVI' | 'SEDAD';

const NAMES: Record<AppKey, Record<Locale, string>> = {
  BANKILY: { ar: 'بنكيلي', fr: 'Bankily', en: 'Bankily' },
  MASRVI: { ar: 'مصرفي', fr: 'Masrvi', en: 'Masrvi' },
  SEDAD: { ar: 'سداد', fr: 'Sedad', en: 'Sedad' },
};

/** The banking apps a customer can pay with. The numbers live in PAYMENT_METHODS in data.ts. */
export const payApps = (locale: Locale) =>
  (Object.keys(NAMES) as AppKey[]).map((key) => ({ key, name: NAMES[key][locale], number: PAYMENT_METHODS.find((m) => m.key === key)!.number }));

const ar = {
  title: 'إتمام الطلب', empty: 'سلتك فارغة. اختر عطراً لتبدأ.', shop: 'اختر عطرك',
  you: 'أين نوصل طلبك؟', name: 'الاسم', phone: 'رقم الهاتف', optional: 'اختياري', city: 'المدينة', area: 'الحي وأقرب معلم', areaHint: 'تفرغ زينة، قرب المسجد',
  map: 'الموقع', locate: 'أضف موقعي', locating: 'جارٍ التحديد', located: 'أُضيف موقعك', locateFail: 'لم نتمكن من تحديد موقعك. اكتب الحي وأقرب معلم.',
  pay: 'حوّل المبلغ', app: 'تطبيق الدفع', amount: 'المبلغ', to: (app: string) => `رقم ${app}`, copy: 'نسخ', copied: 'نُسخ',
  proof: 'أرسل صورة التحويل', choose: 'اختر الصورة', change: 'تغيير الصورة', uploading: 'جارٍ الرفع', uploaded: 'وصلت الصورة',
  uploadFail: 'لم تُرفع الصورة. جرّب مرة أخرى، أو اختر إرسالها على واتساب.', notImage: 'هذا الملف ليس صورة. اختر صورة الشاشة.', proofUse: 'صورة الشاشة بعد التحويل، للتحقق من الدفع فقط.',
  viaWa: 'على واتساب', viaWaHint: 'ترفق الصورة في المحادثة بعد إرسال الطلب.',
  submit: 'أرسل الطلب على واتساب', submitHint: 'يُفتح واتساب وطلبك مكتوب فيه. اضغط إرسال ليصلنا.',
  needPhone: 'اكتب رقماً من 8 أرقام', needProof: 'اختر صورة التحويل، أو اختر إرسالها على واتساب.',
  sending: 'جارٍ تجهيز طلبك', sendFail: 'لم يُجهَّز الطلب. تحقق من الاتصال ثم حاول مرة أخرى.', tooFast: 'محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.',
  priceChanged: 'تغيّر سعر أحد العطور أو لم يعد متوفراً. حدّث الصفحة لترى المجموع الجديد.', tooMuch: (n: number) => `يمكن طلب ${n} قطعة كحد أقصى من كل حجم. عدّل الكمية في السلة.`, proofGone: 'تعذر التحقق من الصورة. اخترها مرة أخرى، أو أرسلها على واتساب.',
  delivery: 'التوصيل', later: 'يُحدد عند التأكيد', total: 'المجموع', yours: 'طلبك',
  doneTitle: 'بقيت خطوة واحدة', doneText: 'اضغط إرسال في واتساب ليصلنا طلبك. نتحقق من التحويل ثم نؤكد لك.', order: 'رقم الطلب', open: 'افتح واتساب', attach: 'لا تنسَ إرفاق صورة التحويل في المحادثة.', home: 'العودة إلى المتجر',
  msg: { head: 'السلام عليكم، طلب جديد', total: 'المجموع', name: 'الاسم', phone: 'الهاتف', place: 'العنوان', map: 'الموقع', paid: 'الدفع', proof: 'صورة التحويل', later: 'سأرسل صورة التحويل هنا.', code: 'رمز التأكد من الطلب' },
};
export type CheckoutCopy = typeof ar;

const fr: CheckoutCopy = {
  title: 'Finaliser la commande', empty: 'Votre panier est vide. Choisissez un parfum pour commencer.', shop: 'Choisir un parfum',
  you: 'Où devons-nous livrer ?', name: 'Nom', phone: 'Téléphone', optional: 'facultatif', city: 'Ville', area: 'Quartier et point de repère', areaHint: 'Tevragh-Zeina, près de la mosquée',
  map: 'Position', locate: 'Ajouter', locating: 'Recherche…', located: 'Ajoutée', locateFail: 'Nous n’avons pas trouvé votre position. Indiquez votre quartier et un point de repère.',
  pay: 'Transférez le montant', app: 'Application de paiement', amount: 'Montant', to: (app) => `Numéro ${app}`, copy: 'Copier', copied: 'Copié',
  proof: 'Envoyez la capture d’écran', choose: 'Choisir l’image', change: 'Changer l’image', uploading: 'Envoi en cours', uploaded: 'Image reçue',
  uploadFail: 'L’image n’a pas pu être envoyée. Réessayez, ou choisissez de l’envoyer sur WhatsApp.', notImage: 'Ce fichier n’est pas une image. Choisissez la capture d’écran.', proofUse: 'La capture d’écran du transfert nous sert uniquement à vérifier le paiement.',
  viaWa: 'Sur WhatsApp', viaWaHint: 'Vous joindrez l’image à la conversation après l’envoi de la commande.',
  submit: 'Commander sur WhatsApp', submitHint: 'WhatsApp s’ouvre avec votre commande déjà rédigée. Appuyez sur Envoyer pour nous la transmettre.',
  needPhone: 'Saisissez 8 chiffres', needProof: 'Choisissez la capture d’écran du transfert, ou envoyez-la sur WhatsApp.',
  sending: 'Préparation de votre commande', sendFail: 'La commande n’a pas pu être préparée. Vérifiez la connexion, puis réessayez.', tooFast: 'Trop de tentatives. Attendez quelques minutes, puis réessayez.',
  priceChanged: 'Un prix a changé ou un parfum n’est plus disponible. Actualisez la page pour voir le nouveau total.', tooMuch: (n) => `${n} pièces au maximum par format. Modifiez la quantité dans le panier.`, proofGone: 'L’image n’a pas pu être vérifiée. Choisissez-la à nouveau, ou envoyez-la sur WhatsApp.',
  delivery: 'Livraison', later: 'à confirmer', total: 'Total', yours: 'Votre commande',
  doneTitle: 'Plus qu’une étape', doneText: 'Appuyez sur Envoyer dans WhatsApp pour nous transmettre votre commande. Nous vérifions le transfert, puis nous vous la confirmons.', order: 'Numéro de commande', open: 'Ouvrir WhatsApp', attach: 'N’oubliez pas de joindre la capture d’écran du transfert à la conversation.', home: 'Retour à la boutique',
  msg: { head: 'Bonjour, nouvelle commande', total: 'Total', name: 'Nom', phone: 'Téléphone', place: 'Adresse', map: 'Position', paid: 'Paiement', proof: 'Capture d’écran du transfert', later: 'J’envoie la capture d’écran du transfert ici.', code: 'Code de contrôle' },
};

const en: CheckoutCopy = {
  title: 'Checkout', empty: 'Your cart is empty. Choose a perfume to get started.', shop: 'Choose a perfume',
  you: 'Where should we deliver?', name: 'Name', phone: 'Phone number', optional: 'optional', city: 'City', area: 'Area and nearest landmark', areaHint: 'Tevragh-Zeina, near the mosque',
  map: 'Location', locate: 'Add my location', locating: 'Finding you…', located: 'Location added', locateFail: 'We couldn’t find your location. Enter your area and a nearby landmark.',
  pay: 'Transfer the amount', app: 'Payment app', amount: 'Amount', to: (app) => `${app} number`, copy: 'Copy', copied: 'Copied',
  proof: 'Send the screenshot', choose: 'Choose image', change: 'Change image', uploading: 'Uploading', uploaded: 'Image received',
  uploadFail: 'The image didn’t upload. Try again, or choose to send it on WhatsApp.', notImage: 'This file isn’t an image. Choose the screenshot.', proofUse: 'We only use the transfer screenshot to check your payment.',
  viaWa: 'On WhatsApp', viaWaHint: 'You’ll attach the image in the chat after sending the order.',
  submit: 'Send the order on WhatsApp', submitHint: 'WhatsApp opens with your order already written. Press Send so it reaches us.',
  needPhone: 'Enter 8 digits', needProof: 'Choose the transfer screenshot, or send it on WhatsApp.',
  sending: 'Preparing your order', sendFail: 'Your order could not be prepared. Check your connection, then try again.', tooFast: 'Too many attempts. Wait a few minutes, then try again.',
  priceChanged: 'A price has changed or a perfume is no longer available. Refresh the page to see the new total.', tooMuch: (n) => `You can order up to ${n} of each size. Change the quantity in your cart.`, proofGone: 'The image could not be checked. Choose it again, or send it on WhatsApp.',
  delivery: 'Delivery', later: 'to be confirmed', total: 'Total', yours: 'Your order',
  doneTitle: 'One step left', doneText: 'Press Send in WhatsApp so your order reaches us. We check the transfer, then confirm your order.', order: 'Order number', open: 'Open WhatsApp', attach: 'Remember to attach the transfer screenshot in the chat.', home: 'Back to the shop',
  msg: { head: 'Hello, new order', total: 'Total', name: 'Name', phone: 'Phone', place: 'Address', map: 'Location', paid: 'Payment', proof: 'Transfer screenshot', later: 'I’ll send the transfer screenshot here.', code: 'Check code' },
};

export const checkoutCopy = (l: Locale): CheckoutCopy => ({ ar, fr, en })[l];

/** The most one order can hold. The server refuses more, and the form stops there. */
export const LIMITS = { lines: 60, quantity: 20, name: 80, area: 200 };

/** Shrinks a screenshot to a small JPEG so it uploads quickly on a phone connection. */
export async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('encode'))), 'image/jpeg', 0.84));
}
