'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import type { StoreItem } from '@/lib/store/brands';
import { bottleOf } from '@/lib/store/bottles';
import { brandOf, findItemBySlug, isOnSale, term, whatsappOrder } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { formatPrice } from '@/lib/store/price';
import { useCart } from '@/store/cartStore';
import { Bottle } from './Bottle';
import { LogoLetters } from './BrandLogo';
import { PauseIcon, PlayIcon, WhatsAppIcon } from './Icons';
import { createMist } from './mist';
import { useAddToCart } from './useAddToCart';

const PICKS = [
  'hawas-ice', 'afnan-9pm', 'xerjoff-naxos', 'afnan-turathi-blue', 'sospiro-vibrato', 'creed-aventus', 'hawas-elixir', 'afnan-9pm-rebel',
].map((slug) => findItemBySlug(slug)!);
const N = PICKS.length;
const EVERY = 6000;

/** Steps from the front of the ring to bottle i, the short way round. Positive is to the right. */
const stepsTo = (i: number, turn: number) => ((((i - turn + N / 2) % N) + N) % N) - N / 2;

function place(steps: number): CSSProperties {
  const angle = (steps / N) * Math.PI * 2;
  const far = Math.abs(steps);
  return {
    '--x': Math.sin(angle).toFixed(4), '--z': (Math.cos(angle) - 1).toFixed(4),
    opacity: [1, 0.38, 0.1][far] ?? 0, zIndex: N - far,
  } as CSSProperties;
}

export function Hero({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const router = useRouter();
  const add = useAddToCart();
  const [turn, setTurn] = useState(0);
  const [squeezed, setSqueezed] = useState(false);
  const [auto, setAuto] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mist = useRef<ReturnType<typeof createMist>>();
  const busy = useRef(false);
  const calm = useRef(false);
  const dragFrom = useRef<number | null>(null);
  const dragged = useRef(false);

  const active = ((turn % N) + N) % N;
  const product: StoreItem = PICKS[active];
  const name = productName(product, locale);
  const brand = brandOf(product)!;

  /** Squeeze the bulb, let the mist out, and bring the next perfume forward. */
  const spray = useCallback((then = 1) => {
    if (busy.current) return;
    if (calm.current) return setTurn((t) => t + then);
    busy.current = true;
    setSqueezed(true);
    const box = front.current?.getBoundingClientRect();
    const area = canvas.current?.getBoundingClientRect();
    if (box && area && canvas.current) {
      const b = bottleOf(front.current!.dataset.slug!);
      mist.current ??= createMist(canvas.current);
      mist.current.spray(box.left - area.left + box.width * b.capStart, box.top - area.top + box.height * 0.07, box.height * 0.62, b.mist);
    }
    setTimeout(() => setSqueezed(false), 190);
    setTimeout(() => then && setTurn((t) => t + then), 380);
    setTimeout(() => { busy.current = false; }, 1100);
  }, []);

  useEffect(() => {
    calm.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setAuto(!calm.current);
    return () => mist.current?.stop();
  }, []);

  useEffect(() => {
    if (!auto || !stage.current) return;
    let seen = true;
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 });
    watch.observe(stage.current);
    const timer = setInterval(() => { if (seen && !document.hidden) spray(); }, EVERY);
    return () => { clearInterval(timer); watch.disconnect(); };
  }, [auto, spray]);

  const go = (steps: number) => {
    setAuto(false);
    if (steps) setTurn((t) => t + steps);
  };
  const drop = (e: PointerEvent) => {
    if (dragFrom.current === null) return;
    const moved = e.clientX - dragFrom.current;
    dragFrom.current = null;
    dragged.current = Math.abs(moved) > 36;
    if (dragged.current) go(moved < 0 ? 1 : -1);
  };
  const buyNow = () => {
    if (!isOnSale(product)) return;
    if (!useCart.getState().items.some((i) => i.productId === product.id)) useCart.getState().add(product.id);
    router.push(`/${locale}/checkout`);
  };

  return (
    <section className="st-hero">
      <LogoLetters className="st-hero-letters" />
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
        {PICKS.map((p, i) => {
          const steps = stepsTo(i, turn);
          const b = bottleOf(p.slug);
          const isFront = steps === 0;
          return (
            <div
              key={p.id}
              ref={isFront ? front : undefined}
              data-slug={p.slug}
              data-front={isFront || undefined}
              className="st-ring-item"
              style={{ ...place(steps), '--ratio': b.width / b.height } as CSSProperties}
              onClick={isFront || Math.abs(steps) > 2 ? undefined : () => go(steps)}
            >
              <Bottle slug={p.slug} alt={isFront ? name : ''} sizes="(min-width: 900px) 340px, 60vw" priority={i === 0} />
              {isFront && (
                <button
                  type="button"
                  className="st-atomiser"
                  data-squeezed={squeezed || undefined}
                  style={{ insetInlineStart: 'auto', left: `${b.capEnd * 100}%` }}
                  aria-label={c.pressLabel}
                  onClick={() => { setAuto(false); spray(); }}
                >
                  <svg viewBox="-4 0 44 52" aria-hidden>
                    <rect x="-3.5" y="7" width="6.5" height="6" rx="1.4" />
                    <path className="st-hose" pathLength="1" d="M1 10C8 4.6 15 3.4 20.5 6 27.5 9.4 29.5 17 29.5 27" />
                    <g className="st-bulb"><rect x="27.6" y="24" width="3.8" height="5" rx="1" /><ellipse cx="29.5" cy="38" rx="7" ry="10.6" /></g>
                    <circle className="st-bulb-hit" cx="29.5" cy="37" r="14" />
                  </svg>
                </button>
              )}
            </div>
          );
        })}
        <canvas ref={canvas} aria-hidden />
      </div>

      <div className="st-hero-buy">
        <div key={product.id} className="st-swap" aria-live={auto ? 'off' : 'polite'}>
          <p className="st-kicker">{locale === 'ar' ? brand.ar : brand.name}</p>
          <h2><Link href={`/${locale}/products/${product.slug}`}>{name}</Link></h2>
          <p className="st-hero-notes">{product.notes.top.slice(0, 3).map((n) => term(n, locale)).join(locale === 'ar' ? '، ' : ', ')}</p>
          <p className="st-price">{isOnSale(product) ? <>{formatPrice(product.price, locale)} <span>{dict.common.currency}</span></> : c.askPrice}</p>
        </div>
        <div className="st-row">
          {isOnSale(product) ? (
            <>
              <button type="button" className="st-btn st-btn-solid" disabled={product.stock < 1} onClick={buyNow}>{c.buyNow}</button>
              <button type="button" className="st-btn st-btn-line" disabled={product.stock < 1} onClick={() => add(product)}>{c.add}</button>
            </>
          ) : (
            <a className="st-btn st-btn-solid" href={whatsappOrder(c.waAsk(name))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.askWa}</a>
          )}
        </div>
      </div>

      <div className="st-hero-shelf">
        <p className="st-hero-hint">
          {c.press}
          <button type="button" className="st-icon" aria-label={auto ? c.pause : c.play} onClick={() => setAuto((a) => !a)}>{auto ? <PauseIcon /> : <PlayIcon />}</button>
        </p>
        <ul>
          {PICKS.map((p, i) => (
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
