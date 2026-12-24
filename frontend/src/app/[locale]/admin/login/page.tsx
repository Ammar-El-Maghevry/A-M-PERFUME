import { notFound, redirect } from 'next/navigation';
import { isLocale, type Locale } from '@/lib/i18n';
import { isAdmin } from '@/lib/server/session';
import { AdminLogin } from './AdminLogin';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminLoginPage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  if (await isAdmin()) redirect(`/${locale}/admin`);
  return <AdminLogin locale={locale} />;
}
