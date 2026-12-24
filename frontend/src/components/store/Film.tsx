'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { productName, type Locale } from '@/lib/i18n';
import { bottleOf, openingOf } from '@/lib/store/bottles';
import { bundleCopy, type Bundle } from '@/lib/store/bundles';
import { currency, formatPrice } from '@/lib/store/price';
import { insideOf } from '@/lib/store/sets';
import { LogoLetters } from './BrandLogo';
import { NameMark } from './NameMark';
import { CAP_OFF, OpenBottle, type OpenBottleHandle } from './OpenBottle';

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

/** The film's own times, in seconds, fixed when the films were rendered: when the first bottle has the stage, for how long each does, and when the box is back. */
const SHOW = 3.25;
const EACH = 0.98;
const BACK = 9.2;

/**
 * The short film of a gift box, made in 3D from Afnan's photos of the set: the box turns and opens, each bottle
 * comes forward, and all return to the open box. The names over it follow the film's clock. It is silent, and a
 * phone that refuses to start it (or a visitor who prefers no motion) sees its last picture.
 */
export function SetFilm({ slug, name, alt, price, locale }: { slug: string; name: string; alt: string; price: number | null; locale: Locale }) {
  const { film, bottles } = insideOf(slug, locale);
  const video = useRef<HTMLVideoElement>(null);
  const [front, setFront] = useState(-1);
  const [done, setDone] = useState(false);

  const skip = () => { video.current?.pause(); setFront(-1); setDone(true); };
  const play = () => {
    const v = video.current!;
    v.muted = true;
    v.currentTime = 0;
    setDone(false);
    v.play().catch(() => setDone(true));
  };
  useEffect(() => {
    if (still()) return setDone(true);
    play();
  }, []);
  useEffect(() => {
    if (done) return;
    let frame = 0;
    const follow = () => {
      const t = video.current!.currentTime;
      const i = Math.floor((t - SHOW + 0.12) / EACH);
      setFront(i >= 0 && i < bottles.length ? i : -1);
      if (t >= BACK) return setDone(true);
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [done, bottles.length]);

  return (
    <div className="st-film st-film-set" data-done={done || undefined}>
      <video ref={video} muted playsInline preload="auto" poster={`${film}.webp`} aria-label={alt} disablePictureInPicture onError={() => setDone(true)}>
        <source src={`${film}.webm`} type='video/webm; codecs="av01.0.04M.08"' />
        <source src={`${film}.mp4`} type="video/mp4" />
      </video>
      {/* eslint-disable-next-line @next/next/no-img-element -- the film's last picture, for when it did not play to the end */}
      <img className="st-film-last" src={`${film}-end.webp`} alt="" draggable={false} />
      {bottles.map((b, i) => (
        <p key={b.src} className="st-film-name" data-on={(!done && front === i) || undefined} aria-hidden><span>{b.name}</span>{b.slug && <NameMark slug={b.slug} locale={locale} />}</p>
      ))}
      <EndTitle name={name} price={price} locale={locale} />
      <FilmButton {...{ done, skip, replay: play, locale }} />
    </div>
  );
}

/** The bottles of a gift box side by side. Those the shop also sells full size lead to their page. */
export function SetInside({ slug, locale }: { slug: string; locale: Locale }) {
  return (
    <ul className="st-inside" aria-label={bundleCopy(locale).inBox}>
      {insideOf(slug, locale).bottles.map((b) => {
        // eslint-disable-next-line @next/next/no-img-element -- small cut-outs, already the right size
        const picture = <><span><img src={b.src} alt="" loading="lazy" /></span>{b.name}</>;
        return <li key={b.src}>{b.slug ? <Link href={`/${locale}/products/${b.slug}`}>{picture}</Link> : <div>{picture}</div>}</li>;
      })}
    </ul>
  );
}
