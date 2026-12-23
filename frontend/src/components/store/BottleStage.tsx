'use client';

import Image from 'next/image';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { StoreItem } from '@/lib/store/brands';
import { STAGE } from '@/lib/store/palette';
import type { Stage } from './stage';

export interface BottleStageHandle {
  spray: () => void;
  turnTo: (radians: number) => void;
}

interface BottleStageProps {
  product: StoreItem;
  label: string;
}

const labelOf = (p: StoreItem) => ({ name: p.nameFr, nameAr: p.nameAr, concentration: p.concentration });

/** Lets the page paint and become usable before the 3D code loads. */
const whenIdle = () =>
  new Promise<void>((done) => {
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 200));
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle, { once: true });
  });

/** Live 3D bottle. Falls back to the still photo when WebGL is unavailable. */
export const BottleStage = forwardRef<BottleStageHandle, BottleStageProps>(function BottleStage({ product, label }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const productRef = useRef(product);
  productRef.current = product;
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useImperativeHandle(ref, () => ({
    spray: () => stageRef.current?.spray(),
    turnTo: (r) => stageRef.current?.turnTo(r),
  }));

  useEffect(() => {
    let cancelled = false;
    const touch = matchMedia('(pointer: coarse)').matches;
    whenIdle()
      .then(() => import('./stage'))
      .then(({ createStage }) => {
        if (cancelled || !canvasRef.current) return;
        const p = productRef.current;
        stageRef.current = createStage(canvasRef.current, {
          colors: STAGE[p.hue],
          label: labelOf(p),
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          refraction: !touch,
          light: touch,
          onReady: () => !cancelled && setState('ready'),
        });
      })
      .catch(() => !cancelled && setState('failed'));
    return () => {
      cancelled = true;
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    stageRef.current?.setProduct(STAGE[product.hue], labelOf(product));
  }, [product]);

  return (
    <div className="st-stage" data-state={state}>
      {state === 'failed' ? (
        <Image src={`/bottles/${product.slug}.webp`} alt={label} fill sizes="100vw" style={{ objectFit: 'contain' }} />
      ) : (
        <canvas ref={canvasRef} role="img" aria-label={label} />
      )}
    </div>
  );
});
