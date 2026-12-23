'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '@/lib/data';
import type { Dict } from '@/lib/dict';
import { categoryName, locales, type Locale } from '@/lib/i18n';
import { getCopy } from '@/lib/store/copy';
import { BrandLogo } from '@/components/store/BrandLogo';
import { CartDrawer } from '@/components/store/CartDrawer';
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '@/components/store/Icons';
import { useCart } from '@/store/cartStore';
import { useCartUi } from '@/store/cartUi';
import { useWishlist } from '@/store/wishlistStore';

interface NavbarProps {
  locale: Locale;
  dict: Dict;
}

const LANGUAGE: Record<Locale, string> = { ar: 'العربية', fr: 'Français', en: 'English' };

function Languages({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  return (
    <div className="st-langs" role="group" aria-label={getCopy(locale).language}>
      {locales.map((l) => (
        <Link key={l} href={pathname.replace(`/${locale}`, `/${l}`)} lang={l} aria-current={l === locale ? 'true' : undefined}>
          {LANGUAGE[l]}
        </Link>
      ))}
    </div>
  );
}

export function Navbar({ locale, dict }: NavbarProps) {
  const c = getCopy(locale);
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const openCart = useCartUi((s) => s.setOpen);
  const cartItems = useCart((s) => s.items);
  const wishIds = useWishlist((s) => s.ids);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => menu.current?.close(), [pathname]);

  const cartCount = mounted ? cartItems.reduce((a, i) => a + i.quantity, 0) : 0;
  const wishCount = mounted ? wishIds.length : 0;
  const home = `/${locale}`;
  const closeMenu = () => menu.current?.close();

  return (
    <>
      <header className="st st-nav">
        <div className="st-wrap st-nav-row">
          <div className="st-nav-start">
            <button type="button" className="st-icon" aria-label={c.menu} onClick={() => menu.current?.showModal()}><MenuIcon /></button>
            <Link href={`${home}/catalog?search=1`} className="st-icon" aria-label={c.search}><SearchIcon /></Link>
          </div>
          <nav className="st-nav-links" aria-label={c.menu}>
            <Link href={`${home}/catalog`}>{dict.nav.catalog}</Link>
            <Link href={`${home}#brands`}>{c.brands}</Link>
            <Link href={`${home}/catalog?category=women`}>{c.women}</Link>
            <Link href={`${home}/catalog?category=men`}>{c.men}</Link>
          </nav>
          <Link href={home} className="st-nav-logo" aria-label="A&M Perfume"><BrandLogo /></Link>
          <div className="st-nav-tools">
            <div className="st-nav-langs"><Languages locale={locale} /></div>
            <Link href={`${home}/catalog?search=1`} className="st-icon st-wide-only" aria-label={c.search}><SearchIcon /></Link>
            <Link href={`${home}/account`} className="st-icon st-wide-only" aria-label={dict.nav.account}><UserIcon /></Link>
            <Link href={`${home}/account?tab=wishlist`} className="st-icon st-wide-only" aria-label={dict.nav.wishlist}>
              <HeartIcon />{wishCount > 0 && <b>{wishCount}</b>}
            </Link>
            <button type="button" className="st-icon" aria-label={dict.nav.cart} onClick={() => openCart(true)}>
              <BagIcon />{cartCount > 0 && <b key={cartCount}>{cartCount}</b>}
            </button>
          </div>
        </div>
      </header>

      <dialog ref={menu} className="st st-drawer st-drawer-start" aria-label={c.menu} onClick={(e) => e.target === e.currentTarget && closeMenu()}>
        <div className="st-drawer-body">
          <header className="st-drawer-head">
            <Link href={home} aria-label="A&M Perfume" onClick={closeMenu}><BrandLogo /></Link>
            <button type="button" className="st-icon" aria-label={c.close} onClick={closeMenu}><CloseIcon /></button>
          </header>
          <nav className="st-drawer-scroll st-menu">
            <Link href={`${home}/catalog`} onClick={closeMenu}>{dict.nav.catalog}</Link>
            <Link href={`${home}#brands`} onClick={closeMenu}>{c.brands}</Link>
            {CATEGORIES.map((cat) => (
              <Link key={cat.id} href={`${home}/catalog?category=${cat.slug}`} onClick={closeMenu}>{categoryName(cat, locale)}</Link>
            ))}
            <Link href={`${home}#finder`} onClick={closeMenu}>{c.finderNav}</Link>
            <hr />
            <Link href={`${home}/account`} onClick={closeMenu} className="st-menu-small">{dict.nav.account}</Link>
            <Link href={`${home}/account?tab=wishlist`} onClick={closeMenu} className="st-menu-small">{dict.nav.wishlist}{wishCount > 0 && ` (${wishCount})`}</Link>
          </nav>
          <footer className="st-drawer-foot"><Languages locale={locale} /></footer>
        </div>
      </dialog>

      <CartDrawer locale={locale} dict={dict} />
    </>
  );
}
