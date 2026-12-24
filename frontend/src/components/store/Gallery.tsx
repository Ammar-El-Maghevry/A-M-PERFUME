'use client';

import Image from 'next/image';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { bottleOf, openingOf } from '@/lib/store/bottles';
import { boxOf, turnOf } from '@/lib/store/boxes';
import { labelled, type Locale } from '@/lib/i18n';
import type { getCopy } from '@/lib/store/copy';
import { LogoLetters } from './BrandLogo';
import { TurnBox } from './TurnBox';

interface GalleryProps {
  slug: string;
  name: string;
  c: ReturnType<typeof getCopy>;
  locale: Locale;
  /** The living bottle, always the first picture. */
  children: ReactNode;
}

/** The pictures of one perfume, swiped sideways: its bottle, then its box. */
export function Gallery({ slug, name, c, locale, children }: GalleryProps) {
  const rail = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const { src, width, height, mist } = bottleOf(slug);
  const box = boxOf(slug);
  const turn = turnOf(slug);
  const second = turn ? turn.front : box?.src;
  const views = [
    { label: turn ? c.theSet : c.theBottle, src },
    ...(second ? [{ label: c.theBox, src: second }] : []),
  ];

  const show = (i: number) => {
    const el = rail.current;
    const to = el?.children[i] as HTMLElement | undefined;
    if (el && to) el.scrollTo({ left: to.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <div className="st-gallery" role="group" aria-label={c.photos}>
      <div className="st-stand" style={{ '--glow': mist, '--ratio': width / height, '--span': openingOf(slug)?.span ?? 1 } as CSSProperties}>
        <LogoLetters />
        <div ref={rail} className="st-slides" onScroll={(e) => setAt(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}>
          <div className="st-slide st-slide-bottle" inert={at === 0 ? undefined : ('' as unknown as boolean)}>{children}</div>
          {turn ? (
            <div className="st-slide st-slide-turn">
              <TurnBox {...turn} label={`${labelled(c.theBox, name, locale)}. ${c.turnBox}`} active={at === 1} />
              <p>{c.turnBox}</p>
            </div>
          ) : box && (
            <div className="st-slide st-slide-box">
              <Image src={box.src} alt={labelled(c.theBox, name, locale)} width={box.width} height={box.height} sizes="(min-width: 900px) 520px, 90vw" draggable={false} />
            </div>
          )}
        </div>
      </div>
      {views.length > 1 && (
        <div className="st-thumbs">
          {views.map((v, i) => (
            <button key={v.label} type="button" aria-pressed={at === i} onClick={() => show(i)}>
              <Image src={v.src} alt="" width={96} height={96} sizes="48px" />
              <span>{v.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
