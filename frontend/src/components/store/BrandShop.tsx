'use client';

import type { CSSProperties } from 'react';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import { bottleOf } from '@/lib/store/bottles';
import { BRANDS } from '@/lib/store/brands';
import { OFFERS, STORE_ITEMS, families, familyOf, lowestPrice } from '@/lib/store/content';
import { getCopy, perfumeCount } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { Bottle } from './Bottle';
import { Shelf } from './Shelf';

const LOOKS = ['st-night', '', 'st-offers', ''];

/** Every company, then the offers, then a shelf for each company. A company's door leads to its shelf. */
export function BrandShop({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const lists = families(locale);
  const money = (n: number) => `${formatPrice(n, locale)} ${currency(locale)}`;

  return (
    <>
      <section className="st-section st-doors-section" id="brands">
        <div className="st-wrap">
          <h2 className="st-h2">{c.brandsTitle}</h2>
          <p className="st-lead">{c.brandsSub}</p>
        </div>
        <ul className="st-doors">
          {BRANDS.map((b) => (
            <li key={b.slug}>
              <a href={`#${familyOf(b.slug, lists)}`} style={{ '--glow': bottleOf(b.cover).mist } as CSSProperties}>
                <i><Bottle slug={b.cover} sizes="(min-width: 900px) 110px, 24vw" /></i>
                <strong>{locale === 'ar' ? b.ar : b.name}</strong>
                <small>{perfumeCount(STORE_ITEMS.filter((p) => p.brand === b.slug).length, locale)}</small>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="st-section st-offers" id="offers">
        <Shelf slugs={OFFERS.map((p) => p.slug)} locale={locale} dict={dict} title={c.offersTitle} lead={c.offersSub(money(lowestPrice(STORE_ITEMS)))} />
      </section>

      <div className="st-families">
        {lists.map((f, i) => (
          <section key={f.id} id={f.id} className={LOOKS[i % LOOKS.length] || undefined}>
            <Shelf
              slugs={f.items.map((p) => p.slug)}
              locale={locale}
              dict={dict}
              title={f.title}
              lead={c.familySub(perfumeCount(f.items.length, locale), money(lowestPrice(f.items)))}
              all={f.brand && `/${locale}/catalog?brand=${f.brand}`}
            />
          </section>
        ))}
      </div>
    </>
  );
}
