'use client';

import type { ChangeEvent } from 'react';

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  span?: 1 | 2;
  placeholder?: string;
  type?: string;
}

/** Text field of the account and admin pages. */
export function Field({ label, value, onChange, span = 1, placeholder, type = 'text' }: FieldProps) {
  return (
    <div className={`field ${span === 2 ? 'md:col-span-2' : ''}`}>
      <label>{label}</label>
      <input type={type} value={value} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}
