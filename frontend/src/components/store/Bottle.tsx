import Image from 'next/image';
import { bottleOf } from '@/lib/store/bottles';

interface BottleProps {
  slug: string;
  alt?: string;
  sizes: string;
  priority?: boolean;
}

/** A perfume bottle without its background, so it can stand anywhere on the page. */
export function Bottle({ slug, alt = '', sizes, priority }: BottleProps) {
  const b = bottleOf(slug);
  return <Image className="st-bottle" src={b.src} alt={alt} width={b.width} height={b.height} sizes={sizes} priority={priority} draggable={false} />;
}
