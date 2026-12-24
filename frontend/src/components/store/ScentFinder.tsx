'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Dict } from '@/lib/dict';
import { labelled, productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { STORE_ITEMS, allNotes, isOnSale, productText, term } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { Bottle } from './Bottle';
import { LogoMark } from './BrandLogo';
import { BagIcon } from './Icons';
import { CAP_OFF, OpenBottle, type OpenBottleHandle } from './OpenBottle';
import { SizePicker, shortSize, useSize } from './SizePicker';
import { useAddToCart } from './useAddToCart';
import { useBuyNow } from './useBuyNow';

type Who = 'forHim' | 'forHer' | 'forBoth';
type Smell = 'floral' | 'wood' | 'fresh' | 'sweet';
type Budget = 'low' | 'mid' | 'high';
interface Answers { who?: Who; smell?: Smell; budget?: Budget }

const WHO: Record<Who, string[]> = { forHim: ['men', 'unisex'], forHer: ['women', 'unisex'], forBoth: ['unisex'] };
const BUDGET: Record<Budget, [from: number, to: number]> = { low: [0, 20000], mid: [20000, 60000], high: [60000, Infinity] };
const FAMILY: Record<Smell, RegExp> = {
  floral: /Floral/, wood: /Boisé|Oriental|Épicé/, fresh: /Frais|Aquatique|Hespéridé/, sweet: /Gourmand/,
};
const NOTES: Record<Smell, RegExp> = {
  floral: /Rose|Jasmin|Pivoine|Iris|Frangipanier|Magnolia|Tubéreuse|Muguet|Néroli/,
  wood: /Oud|Cèdre|Santal|Patchouli|Vétiver|Gaïac|Bois/,
  fresh: /Citron|Pomelo|Yuzu|Pomme|Bergamote|Mandarine|Pamplemousse|Menthe|Marines|Thé/,
  sweet: /Vanille|Caramel|Miel|Chocolat|Tonka|Cannelle|Benjoin|Poire/,
};
/** Gift sets have no smell of their own to match. */
const PERFUMES = STORE_ITEMS.filter((p) => p.family !== 'Coffret');

/** Who and budget rule perfumes in or out before smell orders the rest, so they weigh the most. */
function score(p: StoreItem, a: Answers): number {
  let s = 0;
  if (a.who) {
    const fits = WHO[a.who].indexOf(p.categorySlug);
    s += fits < 0 ? -20 : 1 - fits * 0.5;
  }
  if (a.budget && p.price !== null) {
    const [from, to] = BUDGET[a.budget];
    if (p.price < from || p.price > to) s -= 12;
  }
  if (a.smell) {
    if (FAMILY[a.smell].test(p.family)) s += 4;
    s += allNotes(p).filter((n) => NOTES[a.smell!].test(n)).length * 0.6;
  }
  return s;
}

export function ScentFinder({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const add = useAddToCart();
  const buy = useBuyNow(locale);
  const [answers, setAnswers] = useState<Answers>({});
  const [open, setOpen] = useState(false);
  const out = useRef<HTMLDivElement>(null);
  const bottle = useRef<OpenBottleHandle>(null);
  const started = Object.keys(answers).length > 0;
  const results = useMemo(
    () => PERFUMES.map((p) => ({ p, s: score(p, answers) })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.p),
    [answers],
  );
  const best = results[0];
  const { offers, size, pick } = useSize(best);

  // The answer introduces itself: its cap comes off and it sprays once.
  useEffect(() => {
    if (!started) return;
    setOpen(false);
    const a = setTimeout(() => setOpen(true), 500);
    const b = setTimeout(() => bottle.current?.spray(), 560 + CAP_OFF);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [best.id, started]);

  /** On a phone the result sits under the questions, so go to it after the last one. */
  const answer = (key: keyof Answers, value: string) => {
    const next = { ...answers, [key]: value } as Answers;
    setAnswers(next);
    if (next.who && next.smell && next.budget && innerWidth < 1000) out.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const questions = [
    { key: 'who', title: c.q1, options: ['forHim', 'forHer', 'forBoth'] },
    { key: 'smell', title: c.q2, options: ['floral', 'wood', 'fresh', 'sweet'] },
    { key: 'budget', title: c.q3, options: ['low', 'mid', 'high'] },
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
                      onChange={() => answer(q.key, o)}
                    />
                    <span>{c[o]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {started && <button type="button" className="st-link" onClick={() => setAnswers({})}>{c.restart}</button>}
        </div>
        <div ref={out} className="st-finder-out" aria-live="polite">
          {!started ? (
            <div className="st-finder-empty"><LogoMark level={0.12} /><p>{c.finderEmpty}</p></div>
          ) : (
            <>
              <div key={best.id} className="st-match st-swap">
                <Link href={`/${locale}/products/${best.slug}`} aria-label={productName(best, locale)}><OpenBottle ref={bottle} slug={best.slug} sizes="200px" open={open} /></Link>
                <div className="st-match-text">
                  <small>{c.best}</small>
                  <strong><Link href={`/${locale}/products/${best.slug}`}>{productName(best, locale)}</Link></strong>
                  <span>{productText(best, locale).tagline}</span>
                  {isOnSale(best) && (
                    <>
                      <SizePicker product={best} offers={offers} size={size} onPick={pick} locale={locale} dict={dict} />
                      <div className="st-card-foot">
                        <button type="button" className="st-card-buy" onClick={() => buy(best, undefined, size)}>{c.buyNow}{size && <small>{shortSize(size, locale)}</small>}</button>
                        <button type="button" className="st-card-add" aria-label={labelled(c.add, productName(best, locale), locale)} onClick={() => add(best, 1, size)}><BagIcon /></button>
                      </div>
                    </>
                  )}
                </div>
              </div>
              <p className="st-muted">{c.also}</p>
              <ul className="st-also">
                {results.slice(1).map((p) => (
                  <li key={p.id}>
                    <Link href={`/${locale}/products/${p.slug}`}>
                      <span className="st-thumb"><Bottle slug={p.slug} sizes="60px" /></span>
                      <span><strong>{productName(p, locale)}</strong><small>{term(p.family, locale)}</small><small>{isOnSale(p) ? `${formatPrice(p.price, locale)} ${currency(locale)}` : c.askPrice}</small></span>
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
