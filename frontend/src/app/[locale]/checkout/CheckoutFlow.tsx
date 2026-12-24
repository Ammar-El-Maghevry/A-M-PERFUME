'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bottle } from '@/components/store/Bottle';
import { LogoMark } from '@/components/store/BrandLogo';
import { LineBottles } from '@/components/store/Bundle';
import { CheckIcon, ChevronIcon, CopyIcon, ImageIcon, PinIcon, TrashIcon, WhatsAppIcon } from '@/components/store/Icons';
import { Quantity } from '@/components/store/Quantity';
import type { Dict } from '@/lib/dict';
import { labelled, productName, type Locale } from '@/lib/i18n';
import { bundleCopy, deliversFree, findBundle, picturesOf } from '@/lib/store/bundles';
import { checkoutCopy, LIMITS, payApps, shrink, type AppKey } from '@/lib/store/checkout';
import { cityOptions, knownCity } from '@/lib/store/cities';
import { cartLines, lineDetail } from '@/lib/store/content';
import { getCopy } from '@/lib/store/copy';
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
type Missing = Partial<Record<'phone' | 'proof', string>>;

/** A number typed with +222, 00222 or spaces still counts as its last 8 digits. */
const localNumber = (phone: string) => phone.replace(/\D/g, '').replace(/^(00)?222(?=\d{8}$)/, '');

/** Opens the WhatsApp tab while the tap still allows it. The order's address comes a moment later. */
function openTab(text: string, dir: string): Window | null {
  const tab = window.open('', '_blank');
  // Browsers inside other apps may block the tab, or hand back this very page.
  if (!tab || tab === window) return null;
  try {
    tab.opener = null;
    tab.document.title = text;
    tab.document.body.dir = dir;
    tab.document.body.style.cssText = 'margin:40vh 24px 0;text-align:center;font:18px system-ui';
    tab.document.body.textContent = text;
  } catch { /* the tab stays blank until WhatsApp opens */ }
  return tab;
}

/** Asks the server to price the order. A slow connection gives up after 20 seconds. */
async function requestOrder(order: object): Promise<{ number: string; total: number; link: string } | { error: string }> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 20000);
  try {
    const res = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order), signal: stop.signal });
    const answer = await res.json();
    if (res.ok) return answer;
    return { error: typeof answer?.error === 'string' ? answer.error : 'server' };
  } catch {
    return { error: 'network' };
  } finally {
    clearTimeout(timer);
  }
}

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '');
const matching = (value: unknown, shape: RegExp) => (typeof value === 'string' && shape.test(value) ? value : '');

/** One saved entry, or null when it is missing or damaged, so that one bad entry does not lose the other. */
function savedEntry(key: string): Record<string, unknown> | null {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
}

/** Storage can hold an old or altered draft, so each field is checked before it is used. */
function restored(d: Draft, saved: Record<string, unknown> | null, account: Record<string, unknown> | null): Draft {
  return {
    name: text(saved?.name ?? account?.fullName, LIMITS.name), phone: text(saved?.phone ?? account?.phone, 20),
    city: knownCity(text(saved?.city, 60)), area: text(saved?.area, LIMITS.area),
    map: matching(saved?.map, /^https:\/\/www\.google\.com\/maps\?q=-?\d+\.\d{5},-?\d+\.\d{5}$/),
    app: payApps('ar').find((a) => a.key === saved?.app)?.key ?? d.app, way: saved?.way === 'whatsapp' ? 'whatsapp' : 'upload',
    proof: matching(saved?.proof, /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/proofs\/[\w/.-]+$/i),
  };
}

export function CheckoutFlow({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = checkoutCopy(locale);
  const shop = getCopy(locale);
  const apps = payApps(locale);
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const updateQty = useCart((s) => s.updateQty);
  const remove = useCart((s) => s.remove);
  const bar = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft>({ name: '', phone: '', city: knownCity(), area: '', map: '', app: 'BANKILY', way: 'upload', proof: '' });
  const [missing, setMissing] = useState<Missing>({});
  const [upload, setUpload] = useState<Upload>('idle');
  const [place, setPlace] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [copied, setCopied] = useState('');
  const [sent, setSent] = useState<{ number: string; link: string; attach: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [showItems, setShowItems] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // The phone may drop this page while the customer is in the banking app, so keep what they typed.
  useEffect(() => {
    const saved = savedEntry(DRAFT), account = savedEntry('amAccount');
    setDraft((d) => restored(d, saved, account));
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
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const offer = bundleCopy(locale);
  const free = deliversFree(lines);
  const money = (n: number) => `${formatPrice(n, locale)} ${currency(locale)}`;
  const app = apps.find((a) => a.key === draft.app)!;
  const cities = cityOptions(locale);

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
      set({ proof: (await res.json()).url, way: 'upload' });
      setUpload('idle');
    } catch { setUpload('failed'); }
  };

  const submit = async () => {
    if (busy) return;
    setProblem('');
    const gaps: Missing = {};
    if (!/^\d{8}$/.test(localNumber(draft.phone))) gaps.phone = c.needPhone;
    if (draft.way === 'upload' && !draft.proof) gaps.proof = c.needProof;
    setMissing(gaps);
    const first = Object.keys(gaps)[0];
    if (first) return form.current?.querySelector<HTMLElement>(`[data-field='${first}']`)?.focus();

    const uploaded = draft.way === 'upload';
    const tab = openTab(c.sending, locale === 'ar' ? 'rtl' : 'ltr');
    setBusy(true);
    // Only what was chosen is sent. The server takes the prices from the catalogue and writes the message.
    const answer = await requestOrder({
      locale, items: lines.map((l) => ({ id: l.product.id, size: l.size, quantity: l.quantity })),
      name: draft.name.slice(0, LIMITS.name), phone: localNumber(draft.phone), city: draft.city, area: draft.area.slice(0, LIMITS.area),
      map: draft.map, app: draft.app, proof: uploaded ? draft.proof : '',
    });
    setBusy(false);
    // The customer was shown one total and may have paid it, so an order with another total is not sent.
    const error = 'error' in answer ? answer.error : answer.total === total ? '' : 'product';
    if ('error' in answer || error) {
      tab?.close();
      if (error === 'phone') return setMissing({ phone: c.needPhone });
      if (error === 'proof') {
        set({ proof: '' });
        return setMissing({ proof: c.proofGone });
      }
      return setProblem({ product: c.priceChanged, quantity: c.tooMuch(LIMITS.quantity), rate: c.tooFast }[error] ?? c.sendFail);
    }
    const { number, link } = answer;
    if (tab && !tab.closed) tab.location.href = link;
    try { localStorage.removeItem(DRAFT); } catch { /* storage unavailable */ }
    rememberOrder({ number, at: Date.now(), total, items: lines.map((l) => ({ id: l.product.id, quantity: l.quantity })) });
    setSent({ number, link, attach: !uploaded });
    clear();
    window.scrollTo(0, 0);
  };

  const uploading = upload === 'busy';
  const proofError = upload === 'failed' ? c.uploadFail : upload === 'not-image' ? c.notImage : missing.proof;
  const optional = <small>({c.optional})</small>;

  return (
    <section className="st-page st-co">
      <h1>{c.title}</h1>
      <form ref={form} className="st-co-grid" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <section className="st-co-sum" aria-label={c.yours}>
          <button ref={bar} type="button" className="st-co-bar" aria-expanded={showItems} aria-controls="co-items" onClick={() => setShowItems(!showItems)}>
            <span className="st-co-minis">{lines.flatMap((l) => picturesOf(l.product).map((slug) => [l.key, slug])).slice(0, 3).map(([key, slug]) => <Bottle key={key + slug} slug={slug} sizes="40px" />)}</span>
            <span><b>{c.yours}</b><small>{free ? offer.freeDelivery : `${c.delivery} ${c.later}`}</small></span>
            <strong>{money(total)}</strong>
            <ChevronIcon />
          </button>
          <h2>{c.yours}</h2>
          <div id="co-items" className="st-co-items" data-open={showItems}>
            <ul>
              {lines.map((l) => (
                <li key={l.key}>
                  <LineBottles product={l.product} sizes="50px" />
                  <span><b>{productName(l.product, locale)}</b><small>{lineDetail(l.product, l.size, locale)}</small></span>
                  <div className="st-co-edit">
                    <Quantity value={l.quantity} max={l.product.stock} onChange={(n) => updateQty(l.product.id, l.size, n)} locale={locale} />
                    <strong>{money(l.price * l.quantity)}</strong>
                    <button type="button" className="st-co-del" aria-label={labelled(shop.remove, productName(l.product, locale), locale)} onClick={() => { remove(l.product.id, l.size); bar.current?.focus(); }}><TrashIcon /></button>
                  </div>
                </li>
              ))}
            </ul>
            <p><span>{c.delivery}</span><span>{free ? offer.free : c.later}</span></p>
            <p className="st-co-total"><span>{c.total}</span><span>{money(total)}</span></p>
          </div>
        </section>

        <div className="st-co-main">
          <section>
            <h2>{c.you}</h2>
            <div className="st-co-fields">
              <label data-bad={!!missing.phone}>
                <span>{c.phone}</span>
                <input data-field="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required value={draft.phone} onChange={(e) => set({ phone: e.target.value })} aria-invalid={!!missing.phone} aria-describedby={missing.phone ? 'phone-error' : undefined} />
                {missing.phone && <em id="phone-error" role="alert">{missing.phone}</em>}
              </label>
              <label>
                <span>{c.name} {optional}</span>
                <input data-field="name" autoComplete="name" maxLength={LIMITS.name} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
              </label>
              <label>
                <span>{c.city}</span>
                <select data-field="city" value={draft.city} onChange={(e) => set({ city: e.target.value })}>
                  {cities.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronIcon />
              </label>
              <button type="button" disabled={place === 'busy'} aria-pressed={!!draft.map} onClick={() => (draft.map ? set({ map: '' }) : locate())}>
                <span>{c.map} {optional}</span>
                <b aria-live="polite">{draft.map ? <CheckIcon /> : <PinIcon />}{place === 'busy' ? c.locating : draft.map ? c.located : c.locate}</b>
              </button>
              <label className="st-co-wide">
                <span>{c.area} {optional}</span>
                <input data-field="area" autoComplete="address-line1" maxLength={LIMITS.area} placeholder={c.areaHint} value={draft.area} onChange={(e) => set({ area: e.target.value })} />
              </label>
            </div>
            {place === 'failed' && <p className="st-co-note st-error" role="alert">{c.locateFail}</p>}
          </section>

          <section>
            <h2>{c.pay}</h2>
            <div className="st-co-pay">
              <fieldset>
                <legend className="st-sr">{c.app}</legend>
                {apps.map((a) => (
                  <label key={a.key}><input type="radio" name="app" checked={a.key === draft.app} onChange={() => set({ app: a.key })} /><span>{a.name}</span></label>
                ))}
              </fieldset>
              <div className="st-co-transfer">
                <button type="button" aria-label={labelled(c.copy, `${c.to(app.name)} ${app.number}`, locale)} onClick={() => copy('number', app.number.replace(/ /g, ''))}>
                  <span><small aria-live="polite">{copied === 'number' ? c.copied : c.to(app.name)}</small><strong dir="ltr" key={app.key} className="st-swap">{app.number}</strong></span>
                  {copied === 'number' ? <CheckIcon /> : <CopyIcon />}
                </button>
                <button type="button" aria-label={labelled(c.copy, `${c.amount} ${money(total)}`, locale)} onClick={() => copy('amount', String(total))}>
                  <span><small aria-live="polite">{copied === 'amount' ? c.copied : c.amount}</small><strong>{money(total)}</strong></span>
                  {copied === 'amount' ? <CheckIcon /> : <CopyIcon />}
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2>{c.proof}</h2>
            <div className="st-co-ways">
              <label data-on={draft.way === 'upload' && !!draft.proof} data-bad={!!proofError}>
                {draft.proof ? <img src={draft.proof} alt="" /> : <ImageIcon />}
                <span aria-live="polite">{uploading ? c.uploading : draft.proof ? c.uploaded : c.choose}</span>
                {/* With an image already uploaded, coming back from the WhatsApp option only selects it again. */}
                <input
                  data-field="proof" type="file" accept="image/*" aria-label={draft.proof ? c.change : c.choose} aria-describedby="proof-note" disabled={uploading}
                  onClick={(e) => { if (draft.proof && draft.way !== 'upload') { e.preventDefault(); set({ way: 'upload' }); } }}
                  onChange={(e) => { attach(e.target.files?.[0]); e.target.value = ''; }}
                />
              </label>
              <button type="button" aria-pressed={draft.way === 'whatsapp'} data-on={draft.way === 'whatsapp'} onClick={() => { setUpload((u) => (u === 'busy' ? u : 'idle')); set({ way: draft.way === 'whatsapp' ? 'upload' : 'whatsapp' }); }}>
                <WhatsAppIcon /><span>{c.viaWa}</span>
              </button>
            </div>
            <p id="proof-note" className={proofError ? 'st-co-note st-error' : 'st-co-note'} role={proofError ? 'alert' : undefined}>{proofError ?? (draft.way === 'whatsapp' ? c.viaWaHint : c.proofUse)}</p>
          </section>
        </div>

        <div className="st-co-go">
          <button type="submit" className="st-btn st-btn-solid" disabled={uploading || busy} aria-busy={busy}><WhatsAppIcon />{busy ? c.sending : c.submit}</button>
          <p className={problem ? 'st-co-note st-error' : 'st-co-note'} role={problem ? 'alert' : undefined}>{problem || c.submitHint}</p>
        </div>
      </form>
    </section>
  );
}
