import type { CSSProperties } from 'react';
import type { Locale } from '@/lib/i18n';
import { NAME_MARKS } from '@/lib/store/marks';

/** The original name beside the Arabic one, in letters close to those on the label. French and English pages already write it. */
export function NameMark({ slug, locale }: { slug: string; locale: Locale }) {
  const mark = NAME_MARKS[slug];
  if (locale !== 'ar' || !mark) return null;
  const [w, h, lines] = mark;
  return (
    <span className="st-mark" dir="ltr" lang="en" style={{ '--w': w, '--h': h } as CSSProperties}>
      <span>
        {lines.map(([letters, text, size, lead], i) => <span key={i} data-letters={letters} style={{ fontSize: `${size}em`, lineHeight: lead }}>{text} </span>)}
      </span>
    </span>
  );
}
