'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bottle } from '@/components/store/Bottle';
import { LogoMark } from '@/components/store/BrandLogo';
import { CheckIcon, CopyIcon, ImageIcon, PinIcon, WhatsAppIcon } from '@/components/store/Icons';
import type { Dict } from '@/lib/dict';
import { productName, type Locale } from '@/lib/i18n';
import { checkoutCopy, newOrderNumber, payApps, shrink, type AppKey } from '@/lib/store/checkout';
import { whatsappOrder, cartLines } from '@/lib/store/content';
import { rememberOrder } from '@/lib/store/orders';
import { currency, formatPrice } from '@/lib/store/price';
import { useCart } from '@/store/cartStore';

/** The account and admin pages import their text field from here. */
export { Field } from '@/components/ui/Field';

const DRAFT = 'am-checkout';

interface Draft {
  name: string;
  phone: string;
  city: string;
  area: string;
  map: string;
  app: AppKey;
  way: 'upload' | 'whatsapp';
  proof: string;
}

type Upload = 'idle' | 'busy' | 'failed' | 'not-image';
type Missing = Partial<Record<'name' | 'phone' | 'area' | 'proof', string>>;

/** A number typed with +222, 00222 or spaces still counts as its last 8 digits. */
const localNumber = (phone: string) => phone.replace(/\D/g, '').replace(/^(00)?222(?=\d{8}$)/, '');

export function CheckoutFlow({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = checkoutCopy(locale);
  const apps = payApps(locale);
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft>({ name: '', phone: '', city: c.cityDefault, area: '', map: '', app: 'BANKILY', way: 'upload', proof: '' });
  const [missing, setMissing] = useState<Missing>({});
  const [upload, setUpload] = useState<Upload>('idle');
  const [place, setPlace] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [copied, setCopied] = useState('');
  const [sent, setSent] = useState<{ number: string; link: string; attach: boolean } | null>(null);
  const form = useRef<HTMLFormElement>(null);

  // The phone may drop this page while the customer is in the banking app, so keep what they typed.
  useEffect(() => {
    try {
      const account = JSON.parse(localStorage.getItem('amAccount') ?? '{}');
      const saved = JSON.parse(localStorage.getItem(DRAFT) ?? '{}');
      setDraft((d) => ({ ...d, name: account.fullName ?? '', phone: account.phone ?? '', ...saved }));
    } catch { /* storage unavailable */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || sent) return;
    try { localStorage.setItem(DRAFT, JSON.stringify(draft)); } catch { /* storage unavailable */ }
  }, [draft, ready, sent]);

  const set = (change: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...change }));
    setMissing((m) => Object.fromEntries(Object.entries(m).filter(([k]) => !(k in change) && !(k === 'proof' && 'way' in change))));
  };

  const lines = cartLines(items);
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const money = (n: number) => `${formatPrice(n, locale)} ${currency(locale)}`;
  const app = apps.find((a) => a.key === draft.app)!;

  if (!ready) return <section className="st-page" />;

  if (sent) {
    return (
      <section className="st-page">
        <div className="st-wrap st-done">
          <LogoMark />
          <h1>{c.doneTitle}</h1>
          <p className="st-lead">{c.doneText}</p>
          {sent.attach && <p><strong>{c.attach}</strong></p>}
          <p>{c.order} <strong dir="ltr">{sent.number}</strong></p>
          <a className="st-btn st-btn-solid" href={sent.link} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />{c.open}</a>
          <Link href={`/${locale}`} className="st-link">{c.home}</Link>
        </div>
      </section>
    );
  }

  if (!lines.length) {
    return (
      <section className="st-page">
        <div className="st-wrap st-blank">
          <LogoMark level={0.08} />
          <p>{c.empty}</p>
          <Link href={`/${locale}/catalog`} className="st-btn st-btn-solid">{c.shop}</Link>
        </div>
      </section>
    );
  }

  const copy = async (what: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(what);
      setTimeout(() => setCopied(''), 1800);
    } catch { /* the value stays on screen to copy by hand */ }
  };

  const locate = () => {
    if (!navigator.geolocation) return setPlace('failed');
    setPlace('busy');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { set({ map: `https://www.google.com/maps?q=${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}` }); setPlace('idle'); },
      () => setPlace('failed'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const attach = async (file?: File) => {
    if (!file) return;
    setUpload('busy');
    set({ proof: '' });
    let body: Blob;
    try { body = await shrink(file); } catch { return setUpload('not-image'); }
    try {
      const res = await fetch('/api/proof', { method: 'POST', body });
      if (!res.ok) throw new Error(String(res.status));
      set({ proof: (await res.json()).url });
      setUpload('idle');
    } catch { setUpload('failed'); }
  };

  const submit = () => {
    const gaps: Missing = {};
    if (!draft.name.trim()) gaps.name = c.needName;
    if (!/^\d{8}$/.test(localNumber(draft.phone))) gaps.phone = c.needPhone;
    if (!draft.area.trim() && !draft.map) gaps.area = c.needArea;
    if (draft.way === 'upload' && !draft.proof) gaps.proof = c.needProof;
    setMissing(gaps);
    const first = Object.keys(gaps)[0];
    if (first) return form.current?.querySelector<HTMLElement>(`[data-field='${first}']`)?.focus();

    const number = newOrderNumber();
    const m = c.msg;
    const uploaded = draft.way === 'upload';
    const link = whatsappOrder([
      `${m.head} ${number}`, '',
      ...lines.map((l) => `• ${productName(l.product, locale)} × ${l.quantity}: ${money(l.product.price * l.quantity)}`),
      `${m.total}: ${money(total)}`, '',
      `${m.name}: ${draft.name.trim()}`, `${m.phone}: ${localNumber(draft.phone)}`,
      `${m.place}: ${[draft.city, draft.area].map((s) => s.trim()).filter(Boolean).join(', ')}`,
      ...(draft.map ? [`${m.map}: ${draft.map}`] : []), '',
      `${m.paid}: ${app.name} (${app.number.replace(/ /g, '')})`,
      uploaded ? `${m.proof}: ${draft.proof}` : m.later,
    ].join('\n'));
    window.open(link, '_blank', 'noopener');
    try { localStorage.removeItem(DRAFT); } catch { /* storage unavailable */ }
    rememberOrder({ number, at: Date.now(), total, items: lines.map((l) => ({ id: l.product.id, quantity: l.quantity })) });
    setSent({ number, link, attach: !uploaded });
    clear();
    window.scrollTo(0, 0);
  };

  const field = (key: 'name' | 'phone' | 'city' | 'area', label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const error = key === 'city' ? undefined : missing[key];
    return (
      <label className={key === 'area' ? 'st-field st-wide' : 'st-field'}>
        {label}
        <input data-field={key} value={draft[key]} onChange={(e) => set({ [key]: e.target.value })} aria-invalid={!!error} aria-describedby={error ? `${key}-error` : undefined} {...extra} />
        {error && <span id={`${key}-error`} className="st-error" role="alert">{error}</span>}
      </label>
    );
  };

  return (
    <section className="st-page">
      <div className="st-wrap">
        <h1>{c.title}</h1>
        <div className="st-split">
          <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <div className="st-block">
              <h2>{c.you}</h2>
              <div className="st-fields">
                {field('name', c.name, { autoComplete: 'name' })}
                {field('phone', c.phone, { type: 'tel', inputMode: 'tel', autoComplete: 'tel', dir: 'ltr' })}
                {field('city', c.city, { autoComplete: 'address-level2' })}
                {field('area', c.area, { placeholder: c.areaHint })}
                <div className="st-wide" aria-live="polite">
                  {draft.map ? <p className="st-locate" style={{ textDecoration: 'none' }}><CheckIcon />{c.located}</p> : (
                    <button type="button" className="st-locate" disabled={place === 'busy'} onClick={locate}><PinIcon />{place === 'busy' ? c.locating : c.locate}</button>
                  )}
                  {place === 'failed' && <p className="st-error">{c.locateFail}</p>}
                </div>
              </div>
            </div>

            <div className="st-block">
              <h2>{c.pay}</h2>
              <p className="st-muted">{c.payHint}</p>
              <fieldset className="st-apps">
                <legend className="st-sr">{c.app}</legend>
                {apps.map((a) => (
                  <label key={a.key}><input type="radio" name="app" checked={a.key === draft.app} onChange={() => set({ app: a.key })} /><span>{a.name}</span></label>
                ))}
              </fieldset>
              <div className="st-transfer">
                <div>
                  <p key={app.key} className="st-swap"><small>{c.to(app.name)}</small><strong dir="ltr">{app.number}</strong></p>
                  <button type="button" onClick={() => copy('number', app.number.replace(/ /g, ''))}>{copied === 'number' ? <CheckIcon /> : <CopyIcon />}{copied === 'number' ? c.copied : c.copy}</button>
                </div>
                <div>
                  <p><small>{c.amount}</small><strong>{money(total)}</strong></p>
                  <button type="button" onClick={() => copy('amount', String(total))}>{copied === 'amount' ? <CheckIcon /> : <CopyIcon />}{copied === 'amount' ? c.copied : c.copy}</button>
                </div>
              </div>
            </div>

            <div className="st-block">
              <h2>{c.proof}</h2>
              <div className="st-ways" role="radiogroup" aria-label={c.proof}>
                <div className="st-way" onClick={() => draft.way !== 'upload' && set({ way: 'upload' })}>
                  <input id="way-upload" type="radio" name="way" checked={draft.way === 'upload'} onChange={() => set({ way: 'upload' })} />
                  <label htmlFor="way-upload"><strong>{c.upload}</strong><p>{c.uploadHint}</p></label>
                  {draft.way === 'upload' && (
                    <div className="st-upload" aria-live="polite">
                      {draft.proof && <img src={draft.proof} alt={c.uploaded} />}
                      <span>{draft.proof ? <CheckIcon /> : <ImageIcon />}{upload === 'busy' ? c.uploading : draft.proof ? c.change : c.choose}</span>
                      <small className="st-muted">{c.proofUse}</small>
                      <input data-field="proof" type="file" accept="image/*" aria-label={c.choose} disabled={upload === 'busy'} onChange={(e) => { attach(e.target.files?.[0]); e.target.value = ''; }} />
                    </div>
                  )}
                  {draft.way === 'upload' && (upload === 'failed' || upload === 'not-image' || missing.proof) && (
                    <p className="st-error" role="alert" style={{ gridColumn: '1 / -1', color: '#9b2c17' }}>{upload === 'failed' ? c.uploadFail : upload === 'not-image' ? c.notImage : missing.proof}</p>
                  )}
                </div>
                <div className="st-way" onClick={() => draft.way !== 'whatsapp' && set({ way: 'whatsapp' })}>
                  <input id="way-whatsapp" type="radio" name="way" checked={draft.way === 'whatsapp'} onChange={() => set({ way: 'whatsapp' })} />
                  <label htmlFor="way-whatsapp"><strong>{c.viaWa}</strong><p>{c.viaWaHint}</p></label>
                </div>
              </div>
            </div>

            <button type="submit" className="st-btn st-btn-solid st-submit" disabled={upload === 'busy'}><WhatsAppIcon />{c.submit}</button>
            <p className="st-muted" style={{ textAlign: 'center', marginTop: 10 }}>{c.submitHint}</p>
          </form>

          <aside className="st-sum">
            <h2>{c.yours}</h2>
            <ul className="st-lines">
              {lines.map(({ product, quantity }) => (
                <li key={product.id}>
                  <span className="st-thumb"><Bottle slug={product.slug} sizes="60px" /></span>
                  <div><strong>{productName(product, locale)}</strong><p className="st-muted">{quantity} × {money(product.price)}</p></div>
                </li>
              ))}
            </ul>
            <p className="st-sum-row"><span>{c.delivery}</span><span>{c.later}</span></p>
            <p className="st-sum-row st-sum-total"><span>{c.total}</span><span>{money(total)}</span></p>
          </aside>
        </div>
      </div>
    </section>
  );
}
