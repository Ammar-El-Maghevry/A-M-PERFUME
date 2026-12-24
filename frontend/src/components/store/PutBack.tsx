import type { MouseEvent } from 'react';
import type { Locale } from '@/lib/i18n';
import { openingOf } from '@/lib/store/bottles';
import { getCopy } from '@/lib/store/copy';

interface PutBackProps {
  slug: string;
  /** Whether the bottle is open. The button only shows then, once the cap has landed. */
  open: boolean;
  onPress: () => void;
  onFocus?: () => void;
  locale: Locale;
}

/** Closes an opened bottle by hand. It must stand next to the button that sprays, which takes the focus back. */
export function PutBack({ slug, open, onPress, onFocus, locale }: PutBackProps) {
  const o = openingOf(slug);
  if (!o) return null;
  const c = getCopy(locale);
  const press = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.parentElement?.querySelector<HTMLElement>('.st-ring-press, .st-stand-press')?.focus({ preventScroll: true });
    onPress();
  };
  return (
    <button type="button" className="st-back" data-on={open || undefined} onClick={press} onFocus={onFocus}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M8 3h8v5H8zM12 10.500v5M9.500 13.500l2.500 2.500 2.500-2.500M5 21v-1a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1" /></svg>
      {o.cover ? c.capBack : o.pin ? c.ringBack : c.sprayStop}
    </button>
  );
}
