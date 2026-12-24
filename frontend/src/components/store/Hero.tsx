'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { Dict } from '@/lib/dict';
import { labelled, productName, type Locale } from '@/lib/i18n';
import { bottleOf } from '@/lib/store/bottles';
import { brandOf, findItemBySlug, isOnSale, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { Bottle } from './Bottle';
import { LogoLetters } from './BrandLogo';
import { BagIcon, PauseIcon, PlayIcon, WhatsAppIcon } from './Icons';
import { CAP_OFF, OpenBottle, type OpenBottleHandle } from './OpenBottle';
import { NameMark } from './NameMark';
import { PutBack } from './PutBack';
import { SizePicker, shortSize, useSize } from './SizePicker';
import { useAddToCart } from './useAddToCart';
import { useBuyNow } from './useBuyNow';

/** Creed opens in the middle, with the next one to its right and the last one, Naxos, to its left. */
const RING = [
  'creed-green-irish-tweed', 'goldfield-ingenious-ginger', 'ysl-myslf-le-parfum', 'sospiro-vibrato', 'jpg-le-male-elixir', 'jpg-le-beau-paradise-garden', 'nishane-hacivat',
  'afnan-turathi-blue', 'xerjoff-erba-pura', 'afnan-supremacy-collectors', 'kosmala-no4-apres-lamour', 'afnan-lynked-freedom', 'xerjoff-naxos',
].map((slug) => findItemBySlug(slug)!);
const N = RING.length;
/** How long an opened perfume stays before the next one comes, in milliseconds. */
const STAY = 3600;

/** Steps from the front of the ring to bottle i, the short way round. Positive is to the right. */
const stepsTo = (i: number, turn: number) => ((((i - turn + N / 2) % N) + N) % N) - N / 2;

function place(steps: number): CSSProperties {
  // An eighth of a turn apart however many there are. Past the back they are out of sight.
  const angle = (Math.max(-4, Math.min(4, steps)) * Math.PI) / 4;
  const far = Math.abs(steps);
  return {
    '--x': Math.sin(angle).toFixed(4), '--z': (Math.cos(angle) - 1).toFixed(4),
    opacity: [1, 0.34, 0.08][far] ?? 0, zIndex: N - far,
  } as CSSProperties;
}

export function Hero({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const add = useAddToCart();
  const buy = useBuyNow(locale);
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(false);
  const autoNow = useRef(false);
  const seen = useRef(true);
  const stage = useRef<HTMLDivElement>(null);
  const front = useRef<OpenBottleHandle>(null);
  const timers = useRef<number[]>([]);
  const dragFrom = useRef<number | null>(null);
  const dragged = useRef(false);

  const active = ((turn % N) + N) % N;
  const product = RING[active];
  const name = productName(product, locale);
  const brand = brandOf(product)!;
  const { offers, size, pick } = useSize(product);

  const later = useCallback((ms: number, run: () => void) => { timers.current.push(window.setTimeout(run, ms)); }, []);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  /** Cap back on, then the next perfume comes forward. Waits while the shopper is elsewhere on the page. */
  const moveOn = useCallback((wait: number) => later(wait, function next() {
    if (!autoNow.current) return;
    if (!seen.current || document.hidden) return later(1000, next);
    setOpen(false);
    later(680, () => { if (autoNow.current) setTurn((t) => t + 1); });
  }), [later]);

  const openAndSpray = useCallback((wait: number) => {
    later(wait, () => setOpen(true));
    later(wait + CAP_OFF + 60, () => front.current?.spray());
  }, [later]);

  // Every perfume that comes forward is opened and sprayed once.
  useEffect(() => {
    openAndSpray(turn === 0 ? 1200 : 820);
    moveOn(820 + CAP_OFF + STAY);
    return clear;
  }, [turn, openAndSpray, moveOn]);

  useEffect(() => {
    const on = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    autoNow.current = on;
    setAuto(on);
    const watch = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.4 });
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, []);

  const play = (on: boolean) => {
    autoNow.current = on;
    setAuto(on);
    if (on) moveOn(900);
  };
  const go = (steps: number) => {
    play(false);
    if (!steps) return;
    clear();
    setOpen(false);
    setTurn((t) => t + steps);
  };
  const press = () => {
    play(false);
    if (open) front.current?.spray();
    else { clear(); openAndSpray(0); }
  };
  /** The cap goes back on and stays on: the show waits until it is started again. */
  const putBack = () => { play(false); clear(); setOpen(false); };
  const drop = (e: PointerEvent) => {
    if (dragFrom.current === null) return;
    const moved = e.clientX - dragFrom.current;
    dragFrom.current = null;
    dragged.current = Math.abs(moved) > 36;
    if (dragged.current) go(moved < 0 ? 1 : -1);
  };

  return (
    <section className="st-hero">
      <LogoLetters className="st-hero-letters" />
      <span key={product.id} className="st-hero-glow" style={{ '--glow': bottleOf(product.slug).mist } as CSSProperties} />
      <div className="st-hero-title">
        <h1>{c.heroTitle}</h1>
        <p>{c.heroSub}</p>
      </div>

      <div
        ref={stage}
        className="st-ring"
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => { dragFrom.current = e.clientX; dragged.current = false; }}
        // A mouse drag also ends in a click, which would turn the ring straight back.
        onClickCapture={(e) => { if (dragged.current) e.stopPropagation(); }}
        onPointerUp={drop}
        onPointerCancel={() => { dragFrom.current = null; }}
      >
        {RING.map((p, i) => {
          const steps = stepsTo(i, turn);
          const { width, height } = bottleOf(p.slug);
          const isFront = steps === 0;
          return (
            <div
              key={p.id}
              data-front={isFront || undefined}
              className="st-ring-item"
              style={{ ...place(steps), '--ratio': width / height } as CSSProperties}
              onClick={isFront || Math.abs(steps) > 2 ? undefined : () => go(steps)}
            >
              <OpenBottle ref={isFront ? front : undefined} slug={p.slug} alt={isFront ? name : ''} sizes="(min-width: 900px) 340px, 56vw" open={isFront && open} live={Math.abs(steps) < 2} priority={i === 0} />
              {isFront && <button type="button" className="st-ring-press" aria-label={labelled(c.pressLabel, name, locale)} onClick={press} />}
            </div>
          );
        })}
        <PutBack slug={product.slug} open={open} onPress={putBack} onFocus={() => play(false)} locale={locale} />
      </div>

      <div className="st-hero-buy">
        <div key={product.id} className="st-swap st-hero-text" aria-live={auto ? 'off' : 'polite'}>
          <p className="st-kicker">{locale === 'ar' ? brand.ar : brand.name}</p>
          <h2><Link href={`/${locale}/products/${product.slug}`}>{name}</Link></h2>
          <NameMark slug={product.slug} locale={locale} />
          <p className="st-hero-notes">{product.notes.top.slice(0, 3).map((n) => term(n, locale)).join(locale === 'ar' ? '، ' : ', ')}</p>
        </div>
        {/* Choosing a size stops the show, so the perfume stays while the shopper decides. */}
        {isOnSale(product) ? <SizePicker product={product} offers={offers} size={size} onPick={(s) => { play(false); pick(s); }} locale={locale} dict={dict} /> : <p className="st-price">{c.askPrice}</p>}
        <div className="st-row">
          {isOnSale(product) ? (
            <>
              <button type="button" className="st-btn st-btn-solid" disabled={product.stock < 1} onClick={() => buy(product, undefined, size)}>{c.buyNow}{size && <small>{shortSize(size, locale)}</small>}</button>
              <button type="button" className="st-btn st-btn-line" disabled={product.stock < 1} onClick={() => add(product, 1, size)}><BagIcon />{c.add}</button>
            </>
          ) : (
            <a className="st-btn st-btn-solid" href={whatsappOrder(c.waAsk(name))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.askWa}</a>
          )}
        </div>
      </div>

      <div className="st-hero-shelf">
        <p className="st-hero-hint">
          {c.press}
          <button type="button" className="st-icon" aria-label={auto ? c.pause : c.play} onClick={() => play(!auto)}>{auto ? <PauseIcon /> : <PlayIcon />}</button>
        </p>
        <ul>
          {RING.map((p, i) => (
            <li key={p.id}>
              <button type="button" aria-label={productName(p, locale)} aria-current={i === active || undefined} onClick={() => go(stepsTo(i, turn))}>
                <Bottle slug={p.slug} sizes="48px" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
