import { notFound, redirect } from 'next/navigation';
import { isLocale, type Locale } from '@/lib/i18n';
import { getDict } from '@/lib/dict';
import { isAdmin } from '@/lib/server/session';
import { AdminApp } from './AdminApp';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminPage({ params }: PageProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const dict = getDict(locale);
  return <AdminApp locale={locale} dict={dict} />;
}
