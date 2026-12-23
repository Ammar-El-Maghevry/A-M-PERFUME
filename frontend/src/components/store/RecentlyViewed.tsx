'use client';

import { useEffect, useState } from 'react';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { findItem } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { useRecent } from '@/store/recentStore';
import { StoreCard } from './StoreCard';

export function RecentlyViewed({ current, locale, dict }: { current: number; locale: Locale; dict: Dict }) {
  const see = useRecent((s) => s.see);
  const [seen, setSeen] = useState<StoreItem[]>([]);
  useEffect(() => {
    const earlier = useRecent.getState().ids.filter((id) => id !== current).slice(0, 4);
    setSeen(earlier.flatMap((id) => findItem(id) ?? []));
    see(current);
  }, [current, see]);
  if (!seen.length) return null;
  return (
    <section className="st-section">
      <div className="st-wrap">
        <h2 className="st-h2">{getCopy(locale).recent}</h2>
        <div className="st-grid st-grid-4">{seen.map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
      </div>
    </section>
  );
}
