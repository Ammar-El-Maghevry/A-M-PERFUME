'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import { findItemBySlug } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { ChevronIcon } from './Icons';
import { StoreCard } from './StoreCard';

interface ShelfProps {
  slugs: string[];
  locale: Locale;
  dict: Dict;
  title: string;
  lead: string;
  /** The catalogue page with all of them. */
  all?: string;
}

/** A row of perfumes that slides sideways. Its cards are only made when the shopper comes near, so a long page stays light. */
export function Shelf({ slugs, locale, dict, title, lead, all }: ShelfProps) {
  const c = getCopy(locale);
  const rail = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      watch.disconnect();
    }, { rootMargin: '900px 0px' });
    watch.observe(rail.current!);
    return () => watch.disconnect();
  }, []);

  // In Arabic the shelf scrolls to negative positions.
  const measure = () => {
    const r = rail.current!;
    const at = Math.abs(r.scrollLeft);
    setEdge({ start: at < 8, end: at + r.clientWidth > r.scrollWidth - 8 });
  };
  useEffect(() => {
    if (!near) return;
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [near]);

  const step = (way: 1 | -1) => {
    const r = rail.current!;
    r.scrollBy({ left: way * (locale === 'ar' ? -1 : 1) * r.clientWidth * 0.7, behavior: 'smooth' });
  };

  return (
    <>
      <div className="st-wrap st-shelf-head">
        <div>
          <h2 className="st-h2">{title}</h2>
          <p className="st-lead">{lead}</p>
        </div>
        <div>
          {all && <Link href={all} className="st-shelf-all" aria-label={`${c.seeAll}: ${title}`}>{c.seeAll}</Link>}
          {!(edge.start && edge.end) && (
            <>
              <button type="button" className="st-shelf-step" aria-label={`${c.prev}: ${title}`} disabled={edge.start} onClick={() => step(-1)}><ChevronIcon /></button>
              <button type="button" className="st-shelf-step" aria-label={`${c.next}: ${title}`} disabled={edge.end} onClick={() => step(1)}><ChevronIcon /></button>
            </>
          )}
        </div>
      </div>
      <div ref={rail} className="st-shelf" data-waiting={!near || undefined} onScroll={measure}>
        {near && <div>{slugs.map((s) => <StoreCard key={s} product={findItemBySlug(s)!} locale={locale} dict={dict} />)}</div>}
      </div>
    </>
  );
}
