'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Dict } from '@/lib/dict';
import { categoryName, dir, labelled, locales, type Locale } from '@/lib/i18n';
import { getCopy } from '@/lib/store/copy';
import { BrandLogo } from '@/components/store/BrandLogo';
import { Bottle } from '@/components/store/Bottle';
import { CartDrawer } from '@/components/store/CartDrawer';
import { BagIcon, CheckIcon, ChevronIcon, CloseIcon, GlobeIcon, HeartIcon, HomeIcon, MenuIcon, PerfumeIcon, PinIcon, SearchIcon, TikTokIcon, WhatsAppIcon } from '@/components/store/Icons';
import { SHOP_MAP, STORE_CATEGORIES, TIKTOK_PAGE, WHATSAPP_CHAT, cartLines } from '@/lib/store/content';
import { useCart } from '@/store/cartStore';
import { useCartUi } from '@/store/cartUi';
import { useWishlist } from '@/store/wishlistStore';

interface NavbarProps {
  locale: Locale;
  dict: Dict;
}

const LANGUAGE: Record<Locale, string> = { ar: 'العربية', fr: 'Français', en: 'English' };

/** The bottle that stands for each category in the menu. */
const FACE: Record<string, string> = { women: 'lattafa-yara', men: 'hawas-ice', unisex: 'xerjoff-naxos' };

const SHORT: Record<Locale, string> = { ar: 'ع', fr: 'Fr', en: 'En' };

/** The same page in another language, with its filters and its place on the page. */
function useSwitch(locale: Locale) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();
  const to = (l: Locale) => pathname.replace(/^\/[^/]*/, `/${l}`);
  return { to, go: (l: Locale) => router.push(to(l) + window.location.search + window.location.hash, { scroll: false }) };
}

function LanguageLink({ to, go, l, locale, children }: ReturnType<typeof useSwitch> & { l: Locale; locale: Locale; children: ReactNode }) {
  return (
    <Link
      href={to(l)} lang={l} dir={dir(l)} aria-current={l === locale ? 'true' : undefined}
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (l !== locale) go(l); }}
    >
      {children}
    </Link>
  );
}

/** In the header at every size, so a visitor who cannot read the page finds their language at once. */
function LanguagePick({ locale }: { locale: Locale }) {
  const way = useSwitch(locale);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div ref={box} className="st-lang">
      <button ref={button} type="button" className="st-lang-btn" aria-label={labelled(getCopy(locale).language, LANGUAGE[locale], locale)} aria-expanded={open} onClick={() => setOpen(!open)}>
        <GlobeIcon /><span className="st-lang-short">{SHORT[locale]}</span><span className="st-lang-full">{LANGUAGE[locale]}</span><ChevronIcon />
      </button>
      <ul className="st-lang-list" hidden={!open} onClick={() => setOpen(false)}>
        {locales.map((l) => (
          <li key={l}>
            <LanguageLink {...way} l={l} locale={locale}><i aria-hidden>{SHORT[l]}</i><span>{LANGUAGE[l]}</span>{l === locale && <CheckIcon />}</LanguageLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Languages({ locale }: { locale: Locale }) {
  const way = useSwitch(locale);
  return (
    <div className="st-langs" role="group" aria-label={getCopy(locale).language}>
      {locales.map((l) => <LanguageLink key={l} {...way} l={l} locale={locale}>{LANGUAGE[l]}</LanguageLink>)}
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

  const cartCount = mounted ? cartLines(cartItems).reduce((a, i) => a + i.quantity, 0) : 0;
  const wishCount = mounted ? wishIds.length : 0;
  const home = `/${locale}`;
  const closeMenu = () => menu.current?.close();

  return (
    <>
      <header className="st st-nav">
        <div className="st-wrap st-nav-row">
          <div className="st-nav-start">
            <button type="button" className="st-icon" aria-label={c.menu} onClick={() => menu.current?.showModal()}><MenuIcon /></button>
            <LanguagePick locale={locale} />
          </div>
          <nav className="st-nav-links" aria-label={c.menu}>
            <Link href={`${home}/catalog`}>{dict.nav.catalog}</Link>
            <Link href={`/${locale}/brands`}>{c.brands}</Link>
            <Link href={`${home}/catalog?category=women`}>{c.women}</Link>
            <Link href={`${home}/catalog?category=men`}>{c.men}</Link>
            <Link href={`${home}/about`}>{c.aboutNav}</Link>
          </nav>
          <Link href={home} className="st-nav-logo" aria-label="A&M Perfume"><BrandLogo /></Link>
          <div className="st-nav-tools">
            <div className="st-nav-langs"><LanguagePick locale={locale} /></div>
            <Link href={`${home}/catalog?search=1`} className="st-icon" aria-label={c.search}><SearchIcon /></Link>
            <Link href={`${home}/account`} className="st-icon st-wide-only" aria-label={c.mine}>
              <HeartIcon />{wishCount > 0 && <b>{wishCount}</b>}
            </Link>
            <button type="button" className="st-icon st-nav-cart" aria-label={dict.nav.cart} onClick={() => openCart(true)}>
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
          <nav className="st-drawer-scroll st-menu" aria-label={c.menu}>
            <ul className="st-menu-faces">
              {STORE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link href={`${home}/catalog?category=${cat.slug}`} onClick={closeMenu}>
                    <span>{FACE[cat.slug] ? <Bottle slug={FACE[cat.slug]} sizes="60px" /> : <PerfumeIcon />}</span>{categoryName(cat, locale)}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="st-menu-pages">
              {([[`${home}/catalog`, dict.nav.catalog], [`${home}/brands`, c.brands], [`${home}#finder`, c.finderNav], [`${home}/about`, c.aboutNav]]).map(([href, label]) => (
                <li key={href}><Link href={href} aria-current={pathname === href ? 'page' : undefined} onClick={closeMenu}>{label}<ChevronIcon /></Link></li>
              ))}
            </ul>
            <ul className="st-menu-quick">
              <li><Link href={`${home}/account`} onClick={closeMenu}><i><HeartIcon />{wishCount > 0 && <b>{wishCount}</b>}</i>{c.mine}</Link></li>
              <li><a href={WHATSAPP_CHAT} target="_blank" rel="noopener noreferrer" aria-label={c.askUs}><i><WhatsAppIcon /></i>{c.waShort}</a></li>
              <li><a href={TIKTOK_PAGE} target="_blank" rel="noopener noreferrer" aria-label={c.tiktok}><i><TikTokIcon /></i>{c.ttShort}</a></li>
              <li><a href={SHOP_MAP} target="_blank" rel="noopener noreferrer"><i><PinIcon /></i>{c.shopAt}</a></li>
            </ul>
          </nav>
          <footer className="st-drawer-foot"><Languages locale={locale} /></footer>
        </div>
      </dialog>

      {/* The product and checkout pages end in their own buy bar, so the tabs step aside there. */}
      {!/\/(products|checkout)(\/|$)/.test(pathname ?? '') && (
        <nav className="st st-dock" aria-label={c.menu}>
          <Link href={home} aria-current={pathname === home ? 'page' : undefined}><HomeIcon />{c.home}</Link>
          <Link href={`${home}/catalog`} aria-current={pathname === `${home}/catalog` ? 'page' : undefined}><PerfumeIcon />{c.perfumes}</Link>
          <Link href={`${home}/account`} aria-current={pathname === `${home}/account` ? 'page' : undefined}><i><HeartIcon />{wishCount > 0 && <b key={wishCount}>{wishCount}</b>}</i>{c.mine}</Link>
          <button type="button" onClick={() => openCart(true)}><i><BagIcon />{cartCount > 0 && <b key={cartCount}>{cartCount}</b>}</i>{dict.nav.cart}</button>
        </nav>
      )}

      <CartDrawer locale={locale} dict={dict} />
    </>
  );
}
