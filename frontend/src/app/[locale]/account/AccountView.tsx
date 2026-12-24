'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bottle } from '@/components/store/Bottle';
import { LogoMark } from '@/components/store/BrandLogo';
import { WhatsAppIcon } from '@/components/store/Icons';
import { StoreCard } from '@/components/store/StoreCard';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import { findBundle, picturesOf } from '@/lib/store/bundles';
import { findItem, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { sentOrders, type SentOrder } from '@/lib/store/orders';
import { currency, formatPrice } from '@/lib/store/price';
import { useWishlist } from '@/store/wishlistStore';

const DATES: Record<Locale, string> = { ar: 'ar-u-nu-latn', fr: 'fr-FR', en: 'en-GB' };

export function AccountView({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const ids = useWishlist((s) => s.ids);
  const [orders, setOrders] = useState<SentOrder[] | null>(null);
  useEffect(() => setOrders(sentOrders()), []);
  if (!orders) return <section className="st-page" />;
  const saved = ids.flatMap((id) => findItem(id) ?? []);

  return (
    <section className="st-page">
      <div className="st-wrap">
        <h1>{c.favTitle}</h1>
        {saved.length ? (
          <div className="st-grid">{saved.map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
        ) : (
          <div className="st-blank">
            <LogoMark level={0.12} />
            <p>{c.favEmpty}</p>
            <Link href={`/${locale}/catalog`} className="st-btn st-btn-solid">{c.choose}</Link>
          </div>
        )}
        {orders.length > 0 && (
          <>
            <h2 className="st-h2 st-orders-title">{c.ordersTitle}</h2>
            <ul className="st-orders">
              {orders.map((o) => (
                <li key={o.number}>
                  <div className="st-orders-bottles">
                    {o.items.flatMap((i) => findItem(i.id) ?? findBundle(i.id) ?? []).flatMap(picturesOf).slice(0, 4).map((slug, n) => <Bottle key={n} slug={slug} sizes="60px" />)}
                  </div>
                  <div>
                    <strong dir="ltr">{o.number}</strong>
                    <p className="st-muted">{new Date(o.at).toLocaleDateString(DATES[locale], { day: 'numeric', month: 'long' })}</p>
                  </div>
                  <p className="st-price">{formatPrice(o.total, locale)} <span>{currency(locale)}</span></p>
                  <a className="st-btn st-btn-line" href={whatsappOrder(c.trackMsg(o.number))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.track}</a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
