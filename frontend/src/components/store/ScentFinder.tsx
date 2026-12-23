'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { STORE_ITEMS, allNotes, isOnSale, productText, term } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { formatPrice } from '@/lib/store/price';
import { Bottle } from './Bottle';
import { LogoMark } from './BrandLogo';

type When = 'day' | 'evening' | 'ceremony';
type Smell = 'floral' | 'wood' | 'fresh' | 'sweet';
type Reach = 'light' | 'medium' | 'strong';
interface Answers { when?: When; smell?: Smell; reach?: Reach }

const WHEN: Record<When, string[]> = {
  day: ['Quotidien', 'Bureau', 'Sport'],
  evening: ['Soirée', 'Romance', 'Cocktail'],
  ceremony: ['Événement spécial', 'Cérémonie', 'Collection'],
};
const FAMILY: Record<Smell, RegExp> = {
  floral: /Floral/, wood: /Boisé|Oriental|Épicé/, fresh: /Frais|Aquatique|Hespéridé/, sweet: /Gourmand/,
};
const NOTES: Record<Smell, RegExp> = {
  floral: /Rose|Jasmin|Pivoine|Iris|Frangipanier|Magnolia|Tubéreuse|Muguet|Néroli/,
  wood: /Oud|Cèdre|Santal|Patchouli|Vétiver|Gaïac|Bois/,
  fresh: /Citron|Pomelo|Yuzu|Pomme|Bergamote|Mandarine|Pamplemousse|Menthe|Marines|Thé/,
  sweet: /Vanille|Caramel|Miel|Chocolat|Tonka|Cannelle|Benjoin|Poire/,
};
const REACH: Record<Reach, string[]> = {
  light: ['Léger', 'Discret'], medium: ['Modéré', 'Modéré à fort'], strong: ['Fort', 'Très fort', 'Modéré à fort'],
};

function score(p: StoreItem, a: Answers): number {
  let s = 0;
  if (a.when && p.occasions.some((o) => WHEN[a.when!].includes(o))) s += 3;
  if (a.smell) {
    if (FAMILY[a.smell].test(p.family)) s += 4;
    s += allNotes(p).filter((n) => NOTES[a.smell!].test(n)).length * 0.6;
  }
  if (a.reach && REACH[a.reach].includes(p.sillage)) s += 2.5;
  return s;
}

export function ScentFinder({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const [answers, setAnswers] = useState<Answers>({});
  const started = Object.keys(answers).length > 0;
  const results = useMemo(
    () => STORE_ITEMS.map((p) => ({ p, s: score(p, answers) })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.p),
    [answers],
  );
  const questions = [
    { key: 'when', title: c.q1, options: ['day', 'evening', 'ceremony'] },
    { key: 'smell', title: c.q2, options: ['floral', 'wood', 'fresh', 'sweet'] },
    { key: 'reach', title: c.q3, options: ['light', 'medium', 'strong'] },
  ] as const;

  return (
    <section className="st-finder" id="finder">
      <div className="st-wrap st-finder-grid">
        <div>
          <h2 className="st-h2">{c.finderTitle}</h2>
          <p className="st-lead">{c.finderSub}</p>
          {questions.map((q) => (
            <fieldset key={q.key} className="st-question">
              <legend>{q.title}</legend>
              <div className="st-chips">
                {q.options.map((o) => (
                  <label key={o} className="st-chip">
                    <input
                      type="radio"
                      name={`finder-${q.key}`}
                      checked={answers[q.key] === o}
                      onChange={() => setAnswers((a) => ({ ...a, [q.key]: o }))}
                    />
                    <span>{c[o]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {started && <button type="button" className="st-link" onClick={() => setAnswers({})}>{c.restart}</button>}
        </div>
        <div className="st-finder-out" aria-live="polite">
          {!started ? (
            <div className="st-finder-empty"><LogoMark level={0.12} /><p>{c.finderEmpty}</p></div>
          ) : (
            <>
              <Link key={results[0].id} href={`/${locale}/products/${results[0].slug}`} className="st-match st-swap">
                <Bottle slug={results[0].slug} sizes="260px" />
                <span className="st-match-text">
                  <small>{c.best}</small>
                  <strong>{productName(results[0], locale)}</strong>
                  <span>{productText(results[0], locale).tagline}</span>
                </span>
              </Link>
              <p className="st-muted">{c.also}</p>
              <ul className="st-also">
                {results.slice(1).map((p) => (
                  <li key={p.id}>
                    <Link href={`/${locale}/products/${p.slug}`}>
                      <span className="st-thumb"><Bottle slug={p.slug} sizes="60px" /></span>
                      <span><strong>{productName(p, locale)}</strong><small>{term(p.family, locale)}</small><small>{isOnSale(p) ? `${formatPrice(p.price, locale)} ${dict.common.currency}` : c.askPrice}</small></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
