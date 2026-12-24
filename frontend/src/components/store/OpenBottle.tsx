'use client';

import Image from 'next/image';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { bottleOf, openingOf } from '@/lib/store/bottles';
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
const FRAME = { width: 384, height: 326 };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A bottle whose own cap lifts off to show its own sprayer, the way the real one does. */
export const OpenBottle = forwardRef<OpenBottleHandle, OpenBottleProps>(function OpenBottle({ slug, alt = '', sizes, open, live = true, priority }, ref) {
  const { width, height } = bottleOf(slug);
  const o = useMemo(() => openingOf(slug), [slug]);
  const root = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mist = useRef<ReturnType<typeof createMist> | undefined>(undefined);
  const moves = useRef<Animation[]>([]);
  const isOpen = useRef(false);
  const press = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (open === isOpen.current) return;
    isOpen.current = open;
    if (!o?.cover || !cap.current || !shade.current) return;
    if (!moves.current.length) {
      const { rise, across, down } = o.cover;
      const at = (x: number, y: number, turn = 0) => `translate3d(${x.toFixed(1)}%, ${y.toFixed(1)}%, 0) rotate(${turn}deg)`;
      const time = { duration: CAP_OFF, fill: 'both' as const };
      moves.current = [
        cap.current.animate([
          { transform: at(0, 0), easing: 'cubic-bezier(.6,0,.7,.4)' },
          // It holds for a moment, then slides straight up off the sprayer.
          { transform: at(0, -4), offset: 0.12, easing: 'cubic-bezier(.2,.6,.3,1)' },
          { transform: at(0, -rise), offset: 0.42, easing: 'cubic-bezier(.45,0,.5,1)' },
          { transform: at(across * 0.66, -rise * 0.72, 9), offset: 0.63, easing: 'cubic-bezier(.45,.1,.8,.7)' },
          { transform: at(across, down), offset: 0.9, easing: 'ease-out' },
          { transform: at(across, down - 2.4, -1.6), offset: 0.95, easing: 'ease-in' },
          { transform: at(across, down) },
        ], time),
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

  useImperativeHandle(ref, () => ({
    spray() {
      if (!o || !isOpen.current || still() || !canvas.current || !root.current) return;
      // A sprayer that never had a cap is itself the button.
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
    },
  }), [o]);

  if (!o) {
    const { src } = bottleOf(slug);
    return (
      <div className="st-ob" style={{ aspectRatio: `${width} / ${height}` }}>
        <Image className="st-ob-set" src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} draggable={false} />
      </div>
    );
  }

  return (
    <div ref={root} className="st-ob" style={{ aspectRatio: `${width} / ${height}` }}>
      {o.cover && <span ref={shade} className="st-ob-shade" style={o.cover.shade} />}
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
      {live && <canvas ref={canvas} aria-hidden />}
    </div>
  );
});
