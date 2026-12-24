'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { Dict } from '@/lib/dict';
import type { Locale } from '@/lib/i18n';
import { bundleCopy, deliversFree } from '@/lib/store/bundles';
import { checkoutCopy } from '@/lib/store/checkout';
import { cartLines } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
import { currency, formatPrice } from '@/lib/store/price';
import { useCart } from '@/store/cartStore';
import { useCartUi } from '@/store/cartUi';
import { LineBottles, LineName } from './Bundle';
import { CloseIcon } from './Icons';
import { Quantity } from './Quantity';

export function CartDrawer({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = getCopy(locale);
  const ref = useRef<HTMLDialogElement>(null);
  const { open, setOpen } = useCartUi();
  const { items, updateQty, remove } = useCart();
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname, setOpen]);
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);

  const lines = cartLines(items);
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  return (
    <dialog
      ref={ref}
      className="st st-drawer st-drawer-end"
      aria-label={c.cartTitle}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      {open && (
        <div className="st-drawer-body">
          <header className="st-drawer-head">
            <h2>{c.cartTitle}</h2>
            <button type="button" className="st-icon" aria-label={c.close} onClick={() => setOpen(false)}><CloseIcon /></button>
          </header>
          {lines.length === 0 ? (
            <p className="st-muted st-drawer-scroll">{c.cartEmpty}</p>
          ) : (
            <ul className="st-lines st-drawer-scroll">
              {lines.map(({ key, product, size, price, quantity }) => (
                <li key={key}>
                  <span className="st-thumb"><LineBottles product={product} sizes="60px" /></span>
                  <div>
                    <LineName product={product} size={size} locale={locale} />
                    <p className="st-price">{formatPrice(price * quantity, locale)} <span>{currency(locale)}</span></p>
                    <div className="st-line-actions">
                      <Quantity value={quantity} max={product.stock} onChange={(n) => updateQty(product.id, size, n)} locale={locale} />
                      <button type="button" className="st-link" onClick={() => remove(product.id, size)}>{c.remove}</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {lines.length > 0 && (
            <footer className="st-drawer-foot">
              {deliversFree(lines) && <p className="st-drawer-free"><span>{checkoutCopy(locale).delivery}</span><span>{bundleCopy(locale).free}</span></p>}
              <p><span>{dict.cart.total}</span><strong>{formatPrice(total, locale)} {currency(locale)}</strong></p>
              <Link href={`/${locale}/checkout`} className="st-btn st-btn-solid">{c.checkout}</Link>
              <Link href={`/${locale}/cart`} className="st-link">{c.viewCart}</Link>
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
}
