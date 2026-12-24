'use client';

import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

interface TurnBoxProps {
  front: string;
  side: string;
  lid: string;
  label: string;
  /** The box is the photo being looked at. */
  active: boolean;
}

/** The six sides and the shadow, for an element with the class st-turn-box. */
export function BoxFaces({ front, side, eager }: { front: string; side: string; eager?: boolean }) {
  const loading = eager ? 'eager' : 'lazy';
  return (
    <>
      <i data-face="floor" />
      {/* eslint-disable @next/next/no-img-element -- faces of a CSS box, already the right size */}
      <img data-face="front" src={front} alt="" loading={loading} draggable={false} />
      <img data-face="back" src={side} alt="" loading={loading} draggable={false} />
      <img data-face="left" src={side} alt="" loading={loading} draggable={false} />
      <img data-face="right" src={side} alt="" loading={loading} draggable={false} />
      {/* eslint-enable @next/next/no-img-element */}
      <i data-face="top" />
      <i data-face="bottom" />
    </>
  );
}

const TILT = 34;

/** A gift box built from its own photographed faces, turned by dragging. Plain CSS, so it costs a phone nothing while it stands still. */
export function TurnBox({ front, side, lid, label, active }: TurnBoxProps) {
  const box = useRef<HTMLDivElement>(null);
  const at = useRef({ x: -14, y: 32 });
  const speed = useRef(0);
  const from = useRef<{ id: number; x: number; y: number; t: number } | null>(null);
  const frame = useRef(0);
  const greeted = useRef(false);

  const draw = () => {
    const a = at.current;
    a.x = Math.max(-TILT, Math.min(TILT, a.x));
    if (box.current) box.current.style.transform = `rotateX(${a.x.toFixed(2)}deg) rotateY(${a.y.toFixed(2)}deg)`;
  };

  /** Keeps turning after the finger leaves, and slows to a stop. */
  const glide = () => {
    cancelAnimationFrame(frame.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      at.current.y += speed.current * dt;
      speed.current *= Math.exp(-dt / 420);
      draw();
      if (Math.abs(speed.current) > 0.004) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // The first time it comes into view it makes one full turn, to show that it can.
  useEffect(() => {
    if (!active || greeted.current) return;
    greeted.current = true;
    const t = setTimeout(() => { speed.current = 0.857; glide(); }, 350);
    return () => clearTimeout(t);
  }, [active]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(frame.current);
    speed.current = 0;
    from.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const f = from.current;
    if (!f || f.id !== e.pointerId) return;
    const dx = (e.clientX - f.x) * 0.55;
    at.current.y += dx;
    at.current.x -= (e.clientY - f.y) * 0.35;
    speed.current = speed.current * 0.5 + (dx / Math.max(6, e.timeStamp - f.t)) * 0.5;
    from.current = { id: f.id, x: e.clientX, y: e.clientY, t: e.timeStamp };
    draw();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const f = from.current;
    if (!f || f.id !== e.pointerId) return;
    from.current = null;
    // Held still before letting go: it stays where it was put.
    if (e.timeStamp - f.t < 90) glide();
  };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: [0, -20], ArrowRight: [0, 20], ArrowUp: [8, 0], ArrowDown: [-8, 0] }[e.key];
    if (!by) return;
    e.preventDefault();
    cancelAnimationFrame(frame.current);
    at.current.x += by[0];
    at.current.y += by[1];
    draw();
  };

  return (
    <div className="st-turn" style={{ '--lid': lid } as CSSProperties} role="img" aria-label={label} tabIndex={active ? 0 : -1} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
      <div ref={box} className="st-turn-box" style={{ transform: 'rotateX(-14deg) rotateY(32deg)' }}>
        <BoxFaces front={front} side={side} />
      </div>
    </div>
  );
}
