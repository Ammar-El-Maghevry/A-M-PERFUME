/**
 * Checks what search engines and link previews read, on a running copy of the shop:
 *   node scripts/check-search.mjs http://localhost:3000
 * Every address in the sitemap must answer, describe itself once and in its own words, point to its other languages
 * and back, and have a picture WhatsApp accepts. Private pages must stay out of search results. Needs no packages.
 */
const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const problems = [];
const say = (where, what) => problems.push(`${where}: ${what}`);

const text = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, k, v]) => [k.toLowerCase(), text(v)]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map(([t]) => attrs(t));
const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) });

async function all(list, work, lanes = 12) {
  const queue = [...list];
  await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) { const x = queue.shift(); await work(x).catch((e) => say(x, e.message)); } }));
}

/** Width and height from a JPEG's own header. */
function jpegSize(b) {
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) return null;
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

const robots = await (await get(`${base}/robots.txt`)).text();
const site = robots.match(/^Sitemap: (https?:\/\/[^/]+)\/sitemap\.xml$/m)?.[1];
if (!site) { console.error('robots.txt does not name the sitemap.'); process.exit(1); }
if (/admin/i.test(robots)) say('robots.txt', 'tells everybody where the admin is');
if (/cart|checkout|account/.test(robots)) say('robots.txt', 'hides pages whose noindex must stay readable');
const local = (url) => base + url.slice(site.length);

const xml = await (await get(`${base}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => text(u));
if (new Set(urls).size !== urls.length) say('sitemap', 'lists an address twice');

const pages = new Map();
const images = new Map();
let offered = 0;
await all(urls, async (url) => {
  if (!url.startsWith(`${site}/`)) return say(url, 'is on another site');
  const res = await get(local(url));
  if (res.status !== 200) return say(url, `answers ${res.status}`);
  const html = await res.text();
  const head = html.slice(0, html.indexOf('</head>'));
  const metas = tags(head, 'meta');
  const links = tags(head, 'link');
  const meta = (name) => metas.filter((m) => m.name === name || m.property === name).map((m) => m.content);
  const one = (name) => { const v = meta(name); if (v.length !== 1 || !v[0]) say(url, `has ${v.length} ${name}`); return v[0] ?? ''; };

  const titles = [...head.matchAll(/<title>([^<]*)<\/title>/g)].map(([, t]) => text(t));
  if (titles.length !== 1) say(url, `has ${titles.length} titles`);
  const title = titles[0] ?? '';
  const description = one('description');
  if (title.length < 20 || title.length > 85) say(url, `title of ${title.length} characters: ${title}`);
  if (description.length < 70 || description.length > 200) say(url, `description of ${description.length} characters: ${description}`);
  if (/undefined|null|NaN|Infinity/.test(title + description)) say(url, `a missing value in: ${title} / ${description}`);

  if (meta('keywords').length) say(url, 'has a keywords tag');

  const canonical = links.filter((l) => l.rel === 'canonical').map((l) => l.href);
  if (canonical.length !== 1 || canonical[0] !== url) say(url, `canonical is ${canonical.join(', ') || 'missing'}`);
  const languages = Object.fromEntries(links.filter((l) => l.rel === 'alternate' && l.hreflang).map((l) => [l.hreflang, l.href]));
  if ([...meta('robots'), ...meta('googlebot'), res.headers.get('x-robots-tag') ?? ''].some((v) => /noindex/.test(v))) say(url, 'is in the sitemap but says noindex');

  const lang = url.slice(site.length + 1, site.length + 3);
  if (attrs(html.match(/<html[^>]*>/)[0]).lang !== lang) say(url, 'has the wrong page language');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) say(url, 'does not have exactly one main heading');

  for (const name of ['og:title', 'og:description', 'og:site_name', 'og:type', 'og:locale', 'og:image:alt', 'twitter:card', 'twitter:image']) one(name);
  if (one('og:url') !== url) say(url, 'og:url is another address');
  if (one('og:image:width') !== '1200' || one('og:image:height') !== '630') say(url, 'og:image is not announced as 1200 by 630');
  const image = one('og:image');
  if (!image.startsWith(`${site}/`)) say(url, `og:image is not a full address: ${image}`);
  else images.set(image, url);

  const facts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, j]) => JSON.parse(j)).flatMap((j) => j['@graph'] ?? [j]);
  const kind = (t) => facts.find((f) => f['@type'] === t);
  const path = url.slice(site.length + 3);
  if (path === '') { if (!kind('OnlineStore') || !kind('WebSite')) say(url, 'lacks the shop’s structured data'); }
  else if (!(kind('BreadcrumbList')?.itemListElement.length > 1)) say(url, 'lacks its breadcrumbs');
  if (path === '/about' && kind('AboutPage')?.mainEntity?.['@id'] !== `${site}/#store`) say(url, 'does not say which shop it is about');
  if (path.startsWith('/products/')) {
    if (!/Nouakchott|نواكشوط/.test(title)) say(url, `title without the city: ${title}`);
    const p = kind('Product');
    if (!p?.name || !p.image?.length || !p.brand?.name) say(url, 'lacks its Product data');
    for (const img of p?.image ?? []) images.set(img, images.get(img) ?? url);
    if (p?.offers) offered += 1;
    else if (!/WhatsApp|واتساب/.test(description)) say(url, 'has no offer and does not say to ask for the price');
    for (const o of p?.offers ?? []) {
      if (o.priceCurrency !== 'MRU' || !(o.price > 0)) say(url, `offer ${o.name} is not a price in MRU`);
      // The price must be one the visitor can read on the page.
      const shown = html.replace(/[\s\u00a0\u202f,]/g, '');
      if (!shown.includes(`>${o.price}<`)) say(url, `offer ${o.name} at ${o.price} is not on the page`);
    }
    if (p && ('aggregateRating' in p || 'review' in p)) say(url, 'claims reviews');
  }
  pages.set(url, { title, description, languages });
});

// The same words on two pages make them compete with each other.
for (const field of ['title', 'description']) {
  const seen = new Map();
  for (const [url, p] of pages) { if (seen.has(p[field])) say(url, `same ${field} as ${seen.get(p[field])}`); seen.set(p[field], url); }
}
for (const [url, { languages }] of pages) {
  if (Object.keys(languages).sort().join() !== 'ar,en,fr,x-default') say(url, `languages are ${Object.keys(languages)}`);
  if (!Object.values(languages).includes(url)) say(url, 'does not name itself among its languages');
  for (const other of Object.values(languages)) {
    if (JSON.stringify(pages.get(other)?.languages) !== JSON.stringify(languages)) say(url, `${other} does not point back`);
  }
}

let heaviest = 0;
await all(images.keys(), async (image) => {
  const res = await get(local(image));
  const body = Buffer.from(await res.arrayBuffer());
  if (res.status !== 200 || !/^image\//.test(res.headers.get('content-type') ?? '')) return say(image, `answers ${res.status}`);
  if (!image.endsWith('.jpg')) return;
  heaviest = Math.max(heaviest, body.length);
  if (body.length > 300_000) say(image, `weighs ${body.length} bytes`);
  if (String(jpegSize(body)) !== '1200,630') say(image, `measures ${jpegSize(body)}`);
});

const hidden = ['ar', 'fr', 'en'].flatMap((l) => ['cart', 'checkout', 'account', 'admin', 'admin/login'].map((p) => `/${l}/${p}`));
await all(hidden, async (path) => {
  const html = await (await get(base + path)).text();
  if (!tags(html, 'meta').some((m) => m.name === 'robots' && /noindex/.test(m.content))) say(path, 'may appear in search results');
  if (urls.includes(site + path)) say(path, 'is in the sitemap');
});
// The bare address is the Arabic home, for good.
const root = await get(`${base}/`);
const home = new URL(root.headers.get('location') ?? '/', base).pathname;
if (root.status !== 308 || home !== '/ar') say('/', `answers ${root.status} to ${home} instead of 308 to /ar`);
// Filtered lists point to the page that really holds them.
const filters = { '?brand=afnan': '/brands/afnan', '?search=1': '/catalog', '?category=men&brand=afnan': '/catalog', '?category=nothing': '/catalog', '?utm_source=whatsapp': '/catalog' };
await all(Object.keys(filters), async (q) => {
  const html = await (await get(`${base}/fr/catalog${q}`)).text();
  const got = tags(html, 'link').filter((l) => l.rel === 'canonical').map((l) => l.href).join();
  if (got !== `${site}/fr${filters[q]}`) say(`/fr/catalog${q}`, `canonical is ${got}`);
});
for (const path of ['/ar/products/no-such-perfume', '/fr/no-such-page']) if ((await get(base + path)).status !== 404) say(path, 'should answer 404');
for (const path of ['/favicon.ico', '/apple-icon.png', '/icon.svg', '/manifest.webmanifest']) if ((await get(base + path)).status !== 200) say(path, 'is missing');

console.log(`${offered} perfume pages give search engines a price.`);
console.log(`${pages.size} of ${urls.length} pages and ${images.size} pictures read, heaviest preview ${Math.round(heaviest / 1000)} kB.`);
if (problems.length || pages.size === 0) {
  console.error(problems.slice(0, 80).join('\n'));
  console.error(`\n${problems.length} search problem(s).`);
  process.exit(1);
}
console.log('Search and link previews are in order.');
