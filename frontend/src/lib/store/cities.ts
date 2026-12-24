import type { Locale } from '@/lib/i18n';

/** Delivery cities, Nouakchott and Nouadhibou first, then regional capitals, then smaller towns. The French name is the saved value. */
const CITIES: [fr: string, ar: string][] = [
  ['Nouakchott', 'نواكشوط'], ['Nouadhibou', 'نواذيبو'],
  ['Kiffa', 'كيفه'], ['Rosso', 'روصو'], ['Kaédi', 'كيهيدي'], ['Zouérate', 'ازويرات'], ['Néma', 'النعمة'], ['Aïoun', 'لعيون'], ['Sélibaby', 'سيلبابي'], ['Atar', 'أطار'], ['Aleg', 'ألاك'], ['Tidjikja', 'تجكجة'], ['Akjoujt', 'أكجوجت'],
  ['Boghé', 'بوكي'], ['Boutilimit', 'بوتلميت'], ['Guérou', 'كرو'], ['Tintane', 'الطينطان'], ['Timbédra', 'تمبدغة'], ['Bassikounou', 'باسكنو'], ['Kankossa', 'كنكوصة'], ['Magta-Lahjar', 'مقطع لحجار'], ['Mederdra', 'المذرذرة'], ["R'Kiz", 'اركيز'], ['Ouad Naga', 'واد الناقة'], ['Chinguetti', 'شنقيط'], ['Ouadane', 'وادان'], ['Oualata', 'ولاتة'], ['Tichit', 'تيشيت'],
];

export const OTHER_CITY = 'other';
const OTHER: Record<Locale, string> = { ar: 'مدينة أخرى', fr: 'Autre ville', en: 'Another city' };

export const cityOptions = (locale: Locale) => [
  ...CITIES.map(([fr, ar]) => ({ value: fr, label: locale === 'ar' ? ar : fr.replace("'", '’') })),
  { value: OTHER_CITY, label: OTHER[locale] },
];

/** A saved city that is no longer in the list goes back to Nouakchott. */
export const knownCity = (value?: string) => (value === OTHER_CITY || CITIES.some(([fr]) => fr === value) ? value! : CITIES[0][0]);
