'use client';

import { usePathname } from 'next/navigation';

const HREF =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Inter+Tight:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Tajawal:wght@300;400;500;700&family=Amiri:wght@400;700&display=swap';

/** Fonts for the cart, checkout, account and admin pages. The storefront does not use them, so it does not wait for them. */
export function LegacyFonts() {
  const path = usePathname();
  if (!/^\/\w+\/(cart|checkout|account|admin)/.test(path)) return null;
  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href={HREF} rel="stylesheet" />
    </>
  );
}
