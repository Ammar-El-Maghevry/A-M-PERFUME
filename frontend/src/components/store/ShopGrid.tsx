'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import { STORE_ITEMS, findItemBySlug } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { StoreCard } from './StoreCard';

/** One of each brand first, so the first screen shows the range. */
const FIRST = ['creed-green-irish-tweed', 'hawas-ice', 'afnan-9pm', 'xerjoff-naxos', 'lattafa-khamrah', 'ysl-libre', 'bleu-de-chanel', 'jpg-le-male-elixir'].map((s) => findItemBySlug(s)!);
type Tab = 'all' | 'men' | 'women' | 'unisex';

export function ShopGrid({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const [tab, setTab] = useState<Tab>('all');
  const tabs: [Tab, string][] = [['all', c.allPerfumes], ['men', c.men], ['women', c.women], ['unisex', c.unisex]];
  const shown = tab === 'all' ? FIRST : STORE_ITEMS.filter((p) => p.categorySlug === tab).slice(0, 8);

  return (
    <section className="st-section" id="shop">
      <div className="st-wrap">
        <div className="st-head">
          <h2 className="st-h2">{c.shopTitle}</h2>
          <fieldset className="st-tabs">
            <legend className="st-sr">{dict.catalog.category}</legend>
            {tabs.map(([key, label]) => (
              <label key={key}><input type="radio" name="shop-tab" checked={tab === key} onChange={() => setTab(key)} /><span>{label}</span></label>
            ))}
          </fieldset>
        </div>
        <div className="st-grid" key={tab}>{shown.map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
        <p className="st-more-link"><Link href={`/${locale}/catalog${tab === 'all' ? '' : `?category=${tab}`}`} className="st-btn st-btn-line">{c.seeAllShop}</Link></p>
      </div>
    </section>
  );
}
