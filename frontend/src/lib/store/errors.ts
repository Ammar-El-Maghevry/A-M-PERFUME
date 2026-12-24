import type { Locale } from '@/lib/i18n';

/** Kept apart from the other texts, so the error page works even when one of them caused the error. */
export const ERROR_COPY: Record<Locale, { title: string; body: string; retry: string; home: string; ref: string }> = {
  ar: { title: 'حدث خطأ', body: 'تعذّر عرض هذه الصفحة. حاول مرة أخرى.', retry: 'إعادة المحاولة', home: 'العودة إلى الرئيسية', ref: 'رقم الخطأ' },
  fr: { title: 'Une erreur est survenue', body: 'Cette page n’a pas pu s’afficher. Réessayez.', retry: 'Réessayer', home: 'Retour à l’accueil', ref: 'Numéro de l’erreur' },
  en: { title: 'Something went wrong', body: 'We couldn’t show this page. Try again.', retry: 'Try again', home: 'Back to home', ref: 'Error number' },
};
