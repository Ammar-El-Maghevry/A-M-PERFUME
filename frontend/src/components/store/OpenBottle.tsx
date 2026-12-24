'use client';

import Image from 'next/image';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { PIN_FLAT, bottleOf, openingOf } from '@/lib/store/bottles';
import { createMist } from './mist';

export interface OpenBottleHandle {
  /** Presses the sprayer. The bottle must be open. */
  spray: () => void;
}

interface OpenBottleProps {
  slug: string;
  alt?: string;
  sizes: string;
  /** Cap off, or back on. */
  open: boolean;
  /** Leave out the hidden sprayer while the bottle is far from its turn. */
  live?: boolean;
  priority?: boolean;
}

/** Milliseconds for the cap to come off and stand beside the bottle. */
export const CAP_OFF = 1150;
const at = (x: number, y: number, turn = 0, wide = 1, tall = wide) => `translate3d(${x.toFixed(1)}%, ${y.toFixed(1)}%, 0) rotate(${turn}deg) scale(${wide}, ${tall})`;

type Opening = NonNullable<ReturnType<typeof openingOf>>;

function capPath({ rise, across, down }: NonNullable<Opening['cover']>): Keyframe[] {
  return [
    { transform: at(0, 0), easing: 'cubic-bezier(.6,0,.7,.4)' },
    // It holds for a moment, then slides straight up off the sprayer.
    { transform: at(0, -4), offset: 0.12, easing: 'cubic-bezier(.2,.6,.3,1)' },
    { transform: at(0, -rise), offset: 0.42, easing: 'cubic-bezier(.45,0,.5,1)' },
    { transform: at(across * 0.66, -rise * 0.72, 9), offset: 0.63, easing: 'cubic-bezier(.45,.1,.8,.7)' },
    { transform: at(across, down), offset: 0.9, easing: 'ease-out' },
    { transform: at(across, down - 2.4, -1.6), offset: 0.95, easing: 'ease-in' },
    { transform: at(across, down) },
  ];
}

function pinPath({ across, down }: NonNullable<Opening['pin']>): Keyframe[] {
  return [
    { transform: at(0, 0), easing: 'cubic-bezier(.4,0,.5,1)' },
    // The ring swings up on its hinge until it points at the shopper, holds, and is pulled straight out.
    { transform: at(0, 0, 0, 1, 0.36), offset: 0.24, easing: 'linear' },
    { transform: at(0, 0, 0, 1.01, 0.36), offset: 0.32, easing: 'cubic-bezier(.3,0,.3,1)' },
    { transform: at(0, 7, 0, 1.2, 0.46), offset: 0.48, easing: 'cubic-bezier(.45,0,.6,1)' },
    { transform: at(across * 0.72, down * 0.34, 10, 1.12, 0.8), offset: 0.7, easing: 'cubic-bezier(.45,.1,.8,.7)' },
    { transform: at(across, down, 0, 1, PIN_FLAT), offset: 0.92, easing: 'ease-out' },
    { transform: at(across, down - 3, -2, 1, PIN_FLAT * 1.15), offset: 0.96, easing: 'ease-in' },
    { transform: at(across, down, 0, 1, PIN_FLAT) },
  ];
}

const FRAME = { width: 384, height: 326 };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A bottle whose own cap lifts off, or whose own pin is pulled out, the way the real one does. */
export const OpenBottle = forwardRef<OpenBottleHandle, OpenBottleProps>(function OpenBottle({ slug, alt = '', sizes, open, live = true, priority }, ref) {
  const { width, height } = bottleOf(slug);
  const o = useMemo(() => openingOf(slug), [slug]);
  const root = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mist = useRef<ReturnType<typeof createMist> | undefined>(undefined);
  const moves = useRef<Animation[]>([]);
  const isOpen = useRef(false);
  const press = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fade = useRef<Animation | undefined>(undefined);

  useEffect(() => {
    if (open === isOpen.current) return;
    isOpen.current = open;
    if (!open) {
      clearTimeout(press.current);
      const m = mist.current;
      if (m && canvas.current) {
        fade.current = canvas.current.animate([{ opacity: 1 }, { opacity: 0 }], 240);
        fade.current.onfinish = m.stop;
      }
    }
    const moved = o?.cover ? cap.current : pin.current;
    const path = o?.cover ? capPath(o.cover) : o?.pin && pinPath(o.pin);
    if (!path || !moved || !shade.current) return;
    if (!moves.current.length) {
      const time = { duration: CAP_OFF, fill: 'both' as const };
      moves.current = [
        moved.animate(path, time),
        shade.current.animate([{ opacity: 0 }, { opacity: 0, offset: 0.66 }, { opacity: 1, offset: 0.9 }, { opacity: 1 }], time),
      ];
    }
    for (const m of moves.current) {
      m.playbackRate = open ? 1 : -1.9;
      if (still()) m.finish();
      else m.play();
    }
  }, [open, o]);

  useEffect(() => () => {
    clearTimeout(press.current);
    mist.current?.close();
  }, []);

  // The mist canvas only exists while the bottle is live, so forget the old one with it.
  useEffect(() => {
    if (live) return;
    clearTimeout(press.current);
    mist.current?.close();
    mist.current = undefined;
  }, [live]);

  useImperativeHandle(ref, () => {
    const spray = () => {
      if (!o || !isOpen.current || still() || !canvas.current || !root.current) return;
      // Nothing can be pressed before the cap is off, so an early tap waits for it.
      const [move] = moves.current;
      if (move?.playState === 'running') return void move.finished.then(spray, () => {});
      fade.current?.cancel();
      // On a bottle without a cap the sprayer in the photo is the button.
      (o.cover ? button : cap).current?.animate(
        [{ transform: 'none' }, { transform: 'translateY(8.4%)', offset: 0.24 }, { transform: 'translateY(8.4%)', offset: 0.62 }, { transform: 'none' }],
        { duration: 560, easing: 'ease-out' },
      );
      const w = root.current.offsetWidth;
      const h = root.current.offsetHeight;
      const air = canvas.current;
      const m = (mist.current ??= createMist(air));
      const x = w * o.nozzle.x - air.offsetLeft;
      const y = h * o.nozzle.y - air.offsetTop;
      clearTimeout(press.current);
      press.current = setTimeout(() => m.spray(x, y, h * 0.56, o.juice), 110);
    };
    return { spray };
  }, [o]);

  if (!o) {
    const { src } = bottleOf(slug);
    return (
      <div className="st-ob" style={{ aspectRatio: `${width} / ${height}` }}>
        <Image className="st-ob-set" src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} draggable={false} />
      </div>
    );
  }

  return (
    <div ref={root} className="st-ob" data-lines={o.lines} data-on={(o.lines && open) || undefined} style={{ aspectRatio: `${width} / ${height}` }}>
      {live && o.lines && <span className="st-jpg" aria-hidden>{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</span>}
      {(o.cover ?? o.pin) && <span ref={shade} className="st-ob-shade" style={(o.cover ?? o.pin)!.shade} />}
      <Image className="st-ob-body" src={o.body.src} alt={alt} width={o.body.width} height={o.body.height} style={{ top: o.body.top }} sizes={sizes} priority={priority} draggable={false} />
      {live && o.cover && (
        <span className="st-ob-head" style={o.cover.headBox} aria-hidden>
          {/* eslint-disable @next/next/no-img-element -- a few KB each and already the right size */}
          <span><img ref={button} src={`/open/${o.cover.head}-top.webp`} alt="" {...FRAME} draggable={false} /></span>
          <img src={`/open/${o.cover.head}-base.webp`} alt="" {...FRAME} draggable={false} />
          {/* eslint-enable @next/next/no-img-element */}
        </span>
      )}
      <div ref={cap} className="st-ob-cap" style={o.cap.box}>
        <Image src={o.cap.src} alt="" width={o.cap.width} height={o.cap.height} sizes={sizes} priority={priority} draggable={false} />
      </div>
      {o.pin && (
        <div ref={pin} className="st-ob-cap st-ob-pin" style={o.pin.box}>
          <Image src={o.pin.src} alt="" width={o.pin.width} height={o.pin.height} sizes={sizes} priority={priority} draggable={false} />
        </div>
      )}
      {live && <canvas ref={canvas} aria-hidden />}
    </div>
  );
});
