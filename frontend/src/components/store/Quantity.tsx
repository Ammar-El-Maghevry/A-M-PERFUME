'use client';

import type { Locale } from '@/lib/i18n';
import { getCopy } from '@/lib/store/copy';

interface QuantityProps {
  value: number;
  max: number;
  onChange: (n: number) => void;
  locale: Locale;
}

export function Quantity({ value, max, onChange, locale }: QuantityProps) {
  const c = getCopy(locale);
  return (
    <div className="st-qty" role="group" aria-label={c.qty}>
      <button type="button" aria-label={c.less} disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <output>{value}</output>
      <button type="button" aria-label={c.more} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
