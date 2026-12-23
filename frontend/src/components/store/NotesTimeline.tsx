'use client';

import { useState, type CSSProperties } from 'react';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { term } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { LogoMark } from './BrandLogo';

const bell = (t: number, centre: number, width: number) => Math.exp(-(((t - centre) / width) ** 2));

/** How strongly each layer is felt at a given hour, from 0 to 1. */
function presence(hours: number, total: number) {
  return {
    top: bell(hours, 0, 0.55),
    heart: bell(hours, 1.7, 1.5),
    base: Math.min(1, Math.max(0, (hours - 1) / 3)) * (1 - 0.45 * Math.max(0, hours / total - 0.6)),
  };
}

export function NotesTimeline({ product, locale, dict }: { product: StoreItem; locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const total = Math.max(...(product.longevity.match(/\d+/g) ?? ['8']).map(Number));
  const [step, setStep] = useState(0);
  // Square the slider so the fast first hour gets as much room as the slow dry-down.
  const hours = (step / 100) ** 2 * total;
  const p = presence(hours, total);
  const minutes = Math.round((hours * 60) / 5) * 5;
  const when = minutes < 5 ? c.now : hours < 1 ? `${c.after} ${minutes} ${c.min}` : `${c.after} ${Math.round(hours)} ${c.hour}`;
  const layers = [
    { key: 'top', label: dict.product.topNotes, notes: product.notes.top, level: p.top },
    { key: 'heart', label: dict.product.heartNotes, notes: product.notes.heart, level: p.heart },
    { key: 'base', label: dict.product.baseNotes, notes: product.notes.base, level: p.base },
  ].filter((l) => l.notes.length);

  return (
    <section className="st-evolve">
      <div className="st-wrap">
        <h2 className="st-h2">{c.evolves}</h2>
        <p className="st-lead">{c.evolvesSub}</p>
        <div className="st-layers">
          {layers.map((l) => (
            <div key={l.key} className="st-layer" style={{ '--level': l.level.toFixed(3) } as CSSProperties}>
              <LogoMark level={l.level} />
              <h3>{l.label}</h3>
              <ul>{l.notes.map((n) => <li key={n}>{term(n, locale)}</li>)}</ul>
            </div>
          ))}
        </div>
        <output className="st-evolve-when" htmlFor="evolve">{when}</output>
        <input
          id="evolve" className="st-range" type="range" min={0} max={100} value={step}
          aria-label={c.evolves} aria-valuetext={when}
          onChange={(e) => setStep(+e.target.value)}
          style={{ '--fill': `${step}%` } as CSSProperties}
        />
      </div>
    </section>
  );
}
