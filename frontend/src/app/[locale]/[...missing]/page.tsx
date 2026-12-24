import { notFound } from 'next/navigation';

/** Any address the shop does not know, so the visitor gets not-found.tsx in their own language. */
export default function MissingPage() {
  notFound();
}
