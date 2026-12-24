'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { productName, type Locale } from '@/lib/i18n';
import { bottleOf, openingOf } from '@/lib/store/bottles';
import { turnOf } from '@/lib/store/boxes';
import { bundleCopy, type Bundle } from '@/lib/store/bundles';
import { currency, formatPrice } from '@/lib/store/price';
import { Bottle } from './Bottle';
import { LogoLetters } from './BrandLogo';
import { NameMark } from './NameMark';
import { CAP_OFF, OpenBottle, type OpenBottleHandle } from './OpenBottle';
import { BoxFaces } from './TurnBox';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Plays scenes one after the other, `lengths` milliseconds each, then rests on the last one.
 * A film made of the shop's own pictures weighs nothing more than the page, so it starts at once on a slow phone.
 */
function useScenes(lengths: number[]) {
  const [take, setTake] = useState(0);
  const [scene, setScene] = useState(0);
  const last = lengths.length;
  const key = lengths.join();
  useEffect(() => {
    if (still()) return setScene(last);
    setScene(0);
    let at = 0;
    const timers = key.split(',').map((ms, i) => setTimeout(() => setScene((s) => (s === last ? s : i + 1)), (at += Number(ms))));
    return () => timers.forEach(clearTimeout);
  }, [take, key, last]);
  return { take, scene, done: scene === last, skip: () => setScene(last), replay: () => setTake((t) => t + 1) };
}

function FilmButton({ done, skip, replay, locale }: { done: boolean; skip: () => void; replay: () => void; locale: Locale }) {
  const b = bundleCopy(locale);
  return <button type="button" className="st-film-button" onClick={done ? replay : skip}>{done ? b.replay : b.skip}</button>;
}

function EndTitle({ name, price, note, locale }: { name: string; price: number | null; note?: string; locale: Locale }) {
  return (
    <p className="st-film-end" aria-hidden>
      <b>{name}</b>
      {price !== null && <span>{formatPrice(price, locale)} {currency(locale)}{note && <small>{note}</small>}</span>}
    </p>
  );
}

const SOLO = 2850;

/** One perfume of an offer: it comes in, opens and sprays, then takes its place beside the others. */
function Actor({ slug, state, place, count, locale, name }: { slug: string; state: 'wait' | 'solo' | 'rest'; place: number; count: number; locale: Locale; name: string }) {
  const bottle = useRef<OpenBottleHandle>(null);
  const [open, setOpen] = useState(false);
  const { width, height } = bottleOf(slug);
  const span = openingOf(slug)?.span ?? 1;
  useEffect(() => {
    if (state !== 'solo') return setOpen(false);
    if (still()) return;
    const a = setTimeout(() => setOpen(true), 420);
    const b = setTimeout(() => bottle.current?.spray(), 480 + CAP_OFF);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [state]);
  return (
    <>
      <div className="st-film-bottle" data-state={state} style={{ '--ratio': width / height, '--span': span, '--place': place - (count - 1) / 2 } as CSSProperties}>
        <OpenBottle ref={bottle} slug={slug} sizes="(min-width: 900px) 300px, 45vw" open={open} live={state === 'solo'} priority />
      </div>
      <p className="st-film-name" data-on={state === 'solo' || undefined} aria-hidden><span>{name}</span><NameMark slug={slug} locale={locale} /></p>
    </>
  );
}

/** The short film at the top of an offer's page. */
export function BundleFilm({ bundle, locale }: { bundle: Bundle; locale: Locale }) {
  const { scene, done, skip, replay } = useScenes(bundle.parts.map(() => SOLO));
  const count = bundle.parts.length;
  const name = productName(bundle, locale);
  return (
    <div className="st-stand st-film" data-count={count} data-done={done || undefined} role="group" aria-label={name}>
      {bundle.parts.map((p, i) => <i key={p.id} className="st-film-wash" data-on={scene === i || undefined} style={{ '--glow': bottleOf(p.slug).mist } as CSSProperties} />)}
      <LogoLetters />
      {bundle.parts.map((p, i) => (
        <Actor key={p.id} slug={p.slug} name={productName(p, locale)} place={i} count={count} locale={locale} state={scene === i ? 'solo' : scene > i ? 'rest' : 'wait'} />
      ))}
      <EndTitle name={name} price={bundle.price} note={bundleCopy(locale).freeDelivery} locale={locale} />
      <FilmButton {...{ done, skip, replay, locale }} />
    </div>
  );
}

/** The short film of a gift box: the closed box turns, the view travels over its picture, and it stands open. */
export function SetFilm({ slug, name, alt, price, locale }: { slug: string; name: string; alt: string; price: number | null; locale: Locale }): ReactNode {
  const { take, scene, done, skip, replay } = useScenes([2700, 3700]);
  const turn = turnOf(slug)!;
  return (
    <div className="st-film st-film-set" data-scene={scene} data-done={done || undefined} style={{ '--lid': turn.lid } as CSSProperties}>
      <div key={take} className="st-film-spin" aria-hidden><div className="st-turn-box"><BoxFaces front={turn.front} side={turn.side} eager /></div></div>
      {/* eslint-disable-next-line @next/next/no-img-element -- already the right size, and shown by the box as well */}
      <img key={`pan-${take}`} className="st-film-pan" src={turn.front} alt="" draggable={false} />
      <div className="st-film-open"><Bottle slug={slug} alt={alt} sizes="(min-width: 900px) 560px, 86vw" priority /></div>
      <EndTitle name={name} price={price} locale={locale} />
      <FilmButton {...{ done, skip, replay, locale }} />
    </div>
  );
}
