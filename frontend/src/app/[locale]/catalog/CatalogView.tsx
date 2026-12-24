'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { FAMILIES } from '@/lib/data';
import type { Dict } from '@/lib/dict';
import { categoryName, type Locale } from '@/lib/i18n';
import { BRANDS } from '@/lib/store/brands';
import { STORE_CATEGORIES, STORE_ITEMS, matchesSearch, term } from '@/lib/store/content';
import { getCopy, perfumeCount } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { LogoMark } from '@/components/store/BrandLogo';
import { BrandMark } from '@/components/store/BrandMark';
import { SearchIcon } from '@/components/store/Icons';
import { StoreCard } from '@/components/store/StoreCard';

type Sort = 'newest' | 'price_asc' | 'price_desc';

const MIN_PRICE = 1000;
const MAX_PRICE = 16000;
/** The "in stock only" choice appears once a perfume really is sold out. */
const SOLD_OUT = STORE_ITEMS.some((p) => p.stock !== null && p.stock < 1);
/** Cards drawn at once, to stay light on a phone. */
const PAGE = 24;
const USED_FAMILIES = [...FAMILIES, 'Fruité'].filter((f) => STORE_ITEMS.some((p) => p.family.includes(f)));

interface CatalogViewProps {
  locale: Locale;
  dict: Dict;
  /** The page title for each category. */
  titles: Record<string, string>;
  initialCategory: string;
  initialBrand: string;
  focusSearch: boolean;
}

export function CatalogView({ locale, dict, titles, initialCategory, initialBrand, focusSearch }: CatalogViewProps) {
  const c = getCopy(locale);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [families, setFamilies] = useState<string[]>([]);
  const [priceMax, setPriceMax] = useState(MAX_PRICE);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<Sort>('newest');
  const [count, setCount] = useState(PAGE);

  useEffect(() => {
    if (focusSearch) search.current?.focus();
  }, [focusSearch]);

  const shown = useMemo(() => {
    const list = STORE_ITEMS.filter(
      (p) =>
        (category === 'all' || p.categorySlug === category) &&
        (!families.length || families.some((f) => p.family.includes(f))) &&
        (brand === 'all' || p.brand === brand) &&
        // A perfume with no price yet stays visible until the shopper narrows by price or stock.
        (priceMax === MAX_PRICE || (p.price !== null && p.price <= priceMax)) &&
        (!inStock || (p.stock ?? 0) > 0) &&
        matchesSearch(p, query),
    );
    if (sort === 'price_asc') list.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
    if (sort === 'price_desc') list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    return list;
  }, [query, category, brand, families, priceMax, inStock, sort]);

  useEffect(() => setCount(PAGE), [shown]);

  const dirty = query || category !== 'all' || brand !== 'all' || families.length || priceMax < MAX_PRICE || inStock;
  const reset = () => {
    setQuery('');
    setCategory('all');
    setBrand('all');
    setFamilies([]);
    setPriceMax(MAX_PRICE);
    setInStock(false);
  };

  return (
    <>
      <section className="st-cat-head">
        <div className="st-wrap">
          <h1>{titles[category] ?? dict.catalog.title}</h1>
          <p>{c.catalogLead}</p>
          <label className="st-search">
            <SearchIcon />
            <span className="st-sr">{c.search}</span>
            <input ref={search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.searchPlaceholder} />
          </label>
        </div>
      </section>

      <div className="st-filters">
        <div className="st-wrap">
          <fieldset className="st-arches">
            <legend className="st-sr">{c.brand}</legend>
            {[{ slug: 'all', label: c.allBrands, mark: false }, ...BRANDS.map((b) => ({ slug: b.slug as string, label: locale === 'ar' ? b.ar : b.name, mark: true }))].map((b) => (
              <label key={b.slug}>
                <input type="radio" name="brand" checked={brand === b.slug} onChange={() => setBrand(b.slug)} />
                <i>{b.mark ? <BrandMark slug={b.slug} /> : <LogoMark />}</i>
                <span>{b.label}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className="st-chips st-chips-scroll">
            <legend className="st-sr">{dict.catalog.category}</legend>
            {[{ slug: 'all', label: c.all }, ...STORE_CATEGORIES.map((k) => ({ slug: k.slug as string, label: categoryName(k, locale) }))].map((k) => (
              <label key={k.slug} className="st-chip">
                <input type="radio" name="category" checked={category === k.slug} onChange={() => setCategory(k.slug)} />
                <span>{k.label}</span>
              </label>
            ))}
          </fieldset>
          <details className="st-more">
            <summary>{dict.catalog.filters}</summary>
            <div className="st-more-panel">
              <fieldset className="st-question">
                <legend>{dict.catalog.family}</legend>
                <div className="st-chips">
                  {USED_FAMILIES.map((f) => (
                    <label key={f} className="st-chip">
                      <input
                        type="checkbox"
                        checked={families.includes(f)}
                        onChange={() => setFamilies((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))}
                      />
                      <span>{term(f, locale)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="st-more-side">
                <label className="st-price-filter">
                  <span>{c.upTo} {formatPrice(priceMax, locale)} {currency(locale)}</span>
                  <input
                    className="st-range" type="range" min={MIN_PRICE} max={MAX_PRICE} step={500} value={priceMax}
                    onChange={(e) => setPriceMax(+e.target.value)}
                    style={{ '--fill': `${((priceMax - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100}%` } as React.CSSProperties}
                  />
                </label>
                {SOLD_OUT && (
                  <label className="st-check">
                    <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
                    <span>{dict.catalog.inStock}</span>
                  </label>
                )}
              </div>
            </div>
          </details>
        </div>
      </div>

      <section className="st-results">
        <div className="st-wrap">
          <div className="st-results-bar">
            <p role="status">{perfumeCount(shown.length, locale)}</p>
            {dirty ? <button type="button" className="st-link" onClick={reset}>{dict.catalog.clearAll}</button> : null}
            <label className="st-sort">
              <span>{dict.catalog.sort}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="newest">{dict.catalog.sortNewest}</option>
                <option value="price_asc">{dict.catalog.sortPriceAsc}</option>
                <option value="price_desc">{dict.catalog.sortPriceDesc}</option>
              </select>
            </label>
          </div>
          {shown.length === 0 ? (
            <p className="st-none">{c.noMatch}</p>
          ) : (
            <div className="st-grid">{shown.slice(0, count).map((p) => <StoreCard key={p.id} product={p} locale={locale} dict={dict} />)}</div>
          )}
          {shown.length > count && <p className="st-more-link"><button type="button" className="st-btn st-btn-line" onClick={() => setCount(count + PAGE)}>{c.showMore}</button></p>}
        </div>
      </section>
    </>
  );
}
