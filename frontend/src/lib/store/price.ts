import type { Locale } from '@/lib/i18n';

/** Prices use the same digits as the payment numbers and the banking apps, in every language. */
export const formatPrice = (n: number, locale: Locale) => n.toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-US');

/** The currency's everyday short name. */
export const currency = (locale: Locale) => (locale === 'ar' ? 'أوقية' : 'MRU');
