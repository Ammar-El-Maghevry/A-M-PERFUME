/* eslint-disable @next/next/no-img-element */
interface BrandMarkProps {
  slug: string;
  /** The company's name, for screen readers. Leave it out where the name is written beside the logo. */
  name?: string;
  eager?: boolean;
}

/** A company's own logo in ink. On a dark ground `.st-mark-light` turns it cream. */
export function BrandMark({ slug, name = '', eager }: BrandMarkProps) {
  return <img className="st-mark" src={`/logo/${slug}.webp`} alt={name} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
