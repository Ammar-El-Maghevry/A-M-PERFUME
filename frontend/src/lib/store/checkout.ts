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
  you: 'أين نوصل طلبك؟', name: 'الاسم الكامل', phone: 'رقم الهاتف', city: 'المدينة', cityDefault: 'نواكشوط', area: 'الحي وأقرب معلم', areaHint: 'مثال: تفرغ زينة، قرب المسجد',
  locate: 'أضف موقعي على الخريطة', locating: 'جارٍ تحديد موقعك', located: 'أُضيف موقعك إلى الطلب', locateFail: 'لم نتمكن من تحديد موقعك. اكتب الحي وأقرب معلم.',
  pay: 'حوّل المبلغ', payHint: 'افتح تطبيقك البنكي وحوّل المبلغ إلى هذا الرقم.', app: 'تطبيق الدفع', amount: 'المبلغ', to: (app: string) => `رقم ${app}`, copy: 'نسخ', copied: 'نُسخ',
  proof: 'أرسل صورة التحويل', upload: 'أرفعها هنا', uploadHint: 'التقط صورة للشاشة بعد التحويل ثم اخترها.', choose: 'اختر الصورة', change: 'تغيير الصورة', uploading: 'جارٍ رفع الصورة', uploaded: 'وصلت الصورة',
  uploadFail: 'لم تُرفع الصورة. جرّب مرة أخرى، أو اختر إرسالها على واتساب.', notImage: 'هذا الملف ليس صورة. اختر صورة الشاشة.', proofUse: 'نستعمل الصورة للتحقق من الدفع فقط.',
  viaWa: 'أرسلها على واتساب', viaWaHint: 'نفتح لك المحادثة وفيها تفاصيل طلبك، ثم ترفق الصورة.',
  submit: 'أرسل الطلب على واتساب', submitHint: 'تُفتح محادثة واتساب وطلبك مكتوب فيها. اضغط إرسال ليصلنا.',
  needName: 'اكتب اسمك', needPhone: 'اكتب رقم هاتف من 8 أرقام', needArea: 'اكتب الحي', needProof: 'اختر صورة التحويل، أو اختر إرسالها على واتساب.',
  delivery: 'التوصيل', later: 'يُحدد عند التأكيد', total: 'المجموع', yours: 'طلبك',
  doneTitle: 'بقيت خطوة واحدة', doneText: 'اضغط إرسال في واتساب ليصلنا طلبك. نتحقق من التحويل ثم نؤكد لك.', order: 'رقم الطلب', open: 'افتح واتساب', attach: 'لا تنسَ إرفاق صورة التحويل في المحادثة.', home: 'العودة إلى المتجر',
  msg: { head: 'السلام عليكم، طلب جديد', total: 'المجموع', name: 'الاسم', phone: 'الهاتف', place: 'العنوان', map: 'الموقع', paid: 'الدفع', proof: 'صورة التحويل', later: 'سأرسل صورة التحويل هنا.' },
};
export type CheckoutCopy = typeof ar;

const fr: CheckoutCopy = {
  title: 'Commander', empty: 'Votre panier est vide. Choisissez un parfum pour commencer.', shop: 'Choisir un parfum',
  you: 'Où livrer ?', name: 'Nom complet', phone: 'Téléphone', city: 'Ville', cityDefault: 'Nouakchott', area: 'Quartier et repère', areaHint: 'Ex. : Tevragh-Zeina, près de la mosquée',
  locate: 'Ajouter ma position', locating: 'Localisation en cours', located: 'Position ajoutée à la commande', locateFail: 'Position introuvable. Indiquez votre quartier et un repère.',
  pay: 'Transférez le montant', payHint: 'Ouvrez votre application bancaire et transférez vers ce numéro.', app: 'Application de paiement', amount: 'Montant', to: (app) => `Numéro ${app}`, copy: 'Copier', copied: 'Copié',
  proof: 'Envoyez la capture du transfert', upload: 'La joindre ici', uploadHint: "Faites une capture d'écran après le transfert, puis choisissez-la.", choose: "Choisir l'image", change: "Changer l'image", uploading: "Envoi de l'image", uploaded: 'Image reçue',
  uploadFail: "L'image n'est pas passée. Réessayez, ou choisissez l'envoi sur WhatsApp.", notImage: "Ce fichier n'est pas une image. Choisissez la capture d'écran.", proofUse: "L'image sert uniquement à vérifier le paiement.",
  viaWa: "L'envoyer sur WhatsApp", viaWaHint: "La conversation s'ouvre avec votre commande, vous y joignez l'image.",
  submit: 'Envoyer la commande sur WhatsApp', submitHint: "WhatsApp s'ouvre avec votre commande déjà écrite. Appuyez sur envoyer pour nous la transmettre.",
  needName: 'Indiquez votre nom', needPhone: 'Indiquez un numéro à 8 chiffres', needArea: 'Indiquez votre quartier', needProof: "Choisissez l'image du transfert, ou l'envoi sur WhatsApp.",
  delivery: 'Livraison', later: 'fixée à la confirmation', total: 'Total', yours: 'Votre commande',
  doneTitle: 'Plus qu’une étape', doneText: 'Appuyez sur envoyer dans WhatsApp pour nous transmettre la commande. Nous vérifions le transfert puis nous confirmons.', order: 'Commande', open: 'Ouvrir WhatsApp', attach: "N'oubliez pas de joindre la capture dans la conversation.", home: 'Retour à la boutique',
  msg: { head: 'Bonjour, nouvelle commande', total: 'Total', name: 'Nom', phone: 'Téléphone', place: 'Adresse', map: 'Position', paid: 'Paiement', proof: 'Capture du transfert', later: "J'envoie la capture du transfert ici." },
};

const en: CheckoutCopy = {
  title: 'Checkout', empty: 'Your cart is empty. Choose a perfume to begin.', shop: 'Choose a perfume',
  you: 'Where do we deliver?', name: 'Full name', phone: 'Phone number', city: 'City', cityDefault: 'Nouakchott', area: 'Area and nearest landmark', areaHint: 'E.g. Tevragh-Zeina, near the mosque',
  locate: 'Add my location', locating: 'Finding your location', located: 'Location added to your order', locateFail: 'We could not find your location. Write your area and a landmark.',
  pay: 'Transfer the amount', payHint: 'Open your banking app and transfer to this number.', app: 'Payment app', amount: 'Amount', to: (app) => `${app} number`, copy: 'Copy', copied: 'Copied',
  proof: 'Send the transfer screenshot', upload: 'Upload it here', uploadHint: 'Take a screenshot after the transfer, then choose it.', choose: 'Choose the image', change: 'Change the image', uploading: 'Uploading the image', uploaded: 'Image received',
  uploadFail: 'The image did not upload. Try again, or choose to send it on WhatsApp.', notImage: 'That file is not an image. Choose the screenshot.', proofUse: 'We only use the image to check the payment.',
  viaWa: 'Send it on WhatsApp', viaWaHint: 'The chat opens with your order in it, and you attach the image.',
  submit: 'Send the order on WhatsApp', submitHint: 'WhatsApp opens with your order already written. Press send so it reaches us.',
  needName: 'Enter your name', needPhone: 'Enter an 8-digit phone number', needArea: 'Enter your area', needProof: 'Choose the transfer image, or choose to send it on WhatsApp.',
  delivery: 'Delivery', later: 'set on confirmation', total: 'Total', yours: 'Your order',
  doneTitle: 'One step left', doneText: 'Press send in WhatsApp so your order reaches us. We check the transfer, then confirm.', order: 'Order', open: 'Open WhatsApp', attach: 'Remember to attach the transfer screenshot in the chat.', home: 'Back to the shop',
  msg: { head: 'Hello, new order', total: 'Total', name: 'Name', phone: 'Phone', place: 'Address', map: 'Location', paid: 'Payment', proof: 'Transfer screenshot', later: 'I will send the transfer screenshot here.' },
};

export const checkoutCopy = (l: Locale): CheckoutCopy => ({ ar, fr, en })[l];

/** AM-261223-K7Q2: the date, then four characters that are hard to confuse when read aloud. */
export function newOrderNumber(now = new Date()) {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const tail = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => letters[n % letters.length]).join('');
  return `AM-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${tail}`;
}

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
