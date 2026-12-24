/**
 * Draws the pictures that show above a link when somebody sends it (WhatsApp, Facebook, X), and the app icons.
 *   node scripts/make-previews.mjs [slug ...]
 * Run it after adding a perfume or a company, or after replacing a bottle photo, then commit public/share and
 * src/lib/store/previews.ts. Without a slug it draws everything. The site itself never runs it.
 *
 * It needs Google Chrome (CHROME=/path/to/chrome) and the package playwright-core, which the shop does not depend on:
 *   PLAYWRIGHT=/folder/that/has/node_modules node scripts/make-previews.mjs
 *
 * WhatsApp often crops a preview to its middle square, so everything that matters stays within the central 630 pixels.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const out = join(root, 'public/share');
const require = createRequire(import.meta.url);
const ts = require('typescript');
const { chromium } = createRequire(join(process.env.PLAYWRIGHT ?? root, 'x.js'))('playwright-core');

/** Loads a TypeScript file of the project, and the project files it imports. */
const loaded = new Map();
function load(path) {
  const file = [`${path}.ts`, `${path}.tsx`].find(existsSync);
  if (loaded.has(file)) return loaded.get(file).exports;
  const module = { exports: {} };
  loaded.set(file, module);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const get = (id) => (id.startsWith('@/') ? load(join(src, id.slice(2))) : id.startsWith('.') ? load(join(dirname(file), id)) : require(id));
  new Function('exports', 'require', 'module', outputText)(module.exports, get, module);
  return module.exports;
}

const { BRANDS } = load(join(src, 'lib/store/brands'));
const { STORE_ITEMS, ofBrand } = load(join(src, 'lib/store/content'));
const { BUNDLES } = load(join(src, 'lib/store/bundles'));
const { bottleOf } = load(join(src, 'lib/store/bottles'));
const { shareLine } = load(join(src, 'lib/store/search'));
const { LogoMark, LogoLetters, BrandLogo } = load(join(src, 'components/store/BrandLogo'));
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const svg = (part) => renderToStaticMarkup(createElement(part));
const data = (path, type = 'webp') => `data:image/${type};base64,${readFileSync(join(root, 'public', path)).toString('base64')}`;
const bottle = (slug, height, more = '') => {
  const b = bottleOf(slug);
  return `<img class="bottle" src="${data(b.src)}" style="height:${height}px;width:${((b.width / b.height) * height).toFixed(1)}px;${more}">`;
};
const clean = (s) => s.replace(/[\u2066\u2069]/g, '').replace(/&/g, '&amp;');

const FONTS = 'https://fonts.googleapis.com/css2?family=Amiri&family=IBM+Plex+Sans+Arabic:wght@400;500&display=block';
const page = (body, css) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;color:#0c0a09;font-family:'IBM Plex Sans Arabic',sans-serif}
svg{display:block}
.bottle{display:block;object-fit:contain}
.word{direction:ltr;display:grid;justify-items:center}
.word svg{width:100%;height:auto}
.st-logo{direction:ltr;display:flex;align-items:center;gap:12px}.st-logo-mark{height:62px;width:auto}
.st-logo-text{display:grid;gap:6px;width:92px}.st-logo-text svg{width:100%;height:auto}
${css}</style>${body}`;

const PAPER = 'background:radial-gradient(62% 90% at 50% 40%,#fffaf6 0%,#fef5f0 42%,#f4e0d3 100%)';

/** The shop: its logo between its bottles. */
function shop(locale) {
  const side = (slugs) => slugs.map(([slug, height]) => bottle(slug, height)).join('');
  return page(`
    <div class="row left">${side([['ysl-libre', 250], ['creed-green-irish-tweed', 236]])}</div>
    <div class="row right">${side([['afnan-turathi-blue', 236], ['xerjoff-naxos', 280]])}</div>
    <div class="mid"><div class="mark">${svg(LogoMark)}</div>
      <div class="word">${svg(LogoLetters)}</div>
      <div class="word name">${svg(BrandLogo).match(/<svg class="st-logo-word".*?<\/svg>/)[0]}</div>
      <p dir="${locale === 'ar' ? 'rtl' : 'ltr'}">${shareLine(locale)}</p></div>`, `
    body{${PAPER}}
    body:after{content:'';position:absolute;inset:auto 0 0;height:74px;background:linear-gradient(#ecd3c3,#f4e0d3);z-index:-1}
    .row{position:absolute;bottom:44px;display:flex;align-items:flex-end;gap:4px}
    .left{right:920px}.right{left:920px}
    .bottle{filter:drop-shadow(0 14px 12px rgb(74 45 28/.28))}
    .mid{position:absolute;inset:0 340px;display:grid;justify-items:center;align-content:center}
    .mark svg{height:196px;width:auto;margin-left:36px}
    .word{width:430px;margin-top:22px}.name{width:430px;margin-top:20px}
    p{margin-top:26px;font-size:${locale === 'ar' ? 31 : 27}px;line-height:1.4;color:#4a3a30;text-align:center;text-wrap:balance}`);
}

/** One perfume: its bottle, and its name in both scripts. */
function perfume(p) {
  const b = bottleOf(p.slug);
  const brand = BRANDS.find((x) => x.slug === p.brand);
  const height = Math.min(500, (300 * b.height) / b.width);
  const long = Math.max(...p.nameEn.split(' ').map((w) => w.length)) > 10 || p.nameEn.length > 20;
  return page(`
    <div class="logo">${svg(BrandLogo)}</div>
    <div class="stand"><div>${bottle(p.slug, height)}</div></div>
    <div class="text"><img class="house" src="${data(`logo/${brand.slug}.webp`)}">
      <h1>${clean(p.nameEn)}</h1><h2 dir="rtl">${clean(p.nameAr) === clean(p.nameEn) ? '' : p.nameAr}</h2></div>`, `
    body{${PAPER}}
    .stand{position:absolute;left:285px;width:320px;top:0;bottom:0;display:grid;place-items:center}
    .stand:before{content:'';position:absolute;left:-40px;right:-10px;top:42px;bottom:0;border-radius:185px 185px 0 0;background:radial-gradient(70% 60% at 50% 45%,${b.mist}30,transparent),linear-gradient(#f8e6da,#edd3c3)}
    .stand div{position:relative;align-self:end;margin-bottom:${height < 300 ? 130 : 34}px}
    .bottle{filter:drop-shadow(0 16px 14px rgb(74 45 28/.34))}
    .text{position:absolute;left:632px;width:285px;top:0;bottom:0;display:grid;align-content:center;justify-items:start}
    .house{max-width:170px;max-height:74px;object-fit:contain;object-position:left;margin-bottom:22px}
    h1{font:400 ${long ? 45 : 53}px/1.12 Amiri;text-wrap:balance;width:285px;overflow-wrap:break-word}
    h2{font:400 ${clean(p.nameAr).length > 17 ? 34 : long ? 36 : 42}px/1.5 Amiri;color:#5c483c;margin-top:12px;width:285px;text-align:left;text-wrap:balance}
    .logo{position:absolute;right:52px;bottom:44px}`);
}

/** One company: its logo over its bottles, on the dark ground of its own page. */
function house(brand) {
  const [a, b, d, e] = ofBrand(brand.slug).filter((p) => p.slug !== brand.cover && p.offers[0]?.[0] !== 'set').map((p) => p.slug);
  const front = [d, a, brand.cover, b, e].filter(Boolean);
  const row = front.map((s) => {
    const z = bottleOf(s);
    const main = s === brand.cover;
    return bottle(s, Math.min(main ? 330 : 236, ((main ? 300 : 190) * z.height) / z.width));
  }).join('');
  return page(`<div class="logo">${svg(BrandLogo)}</div><img class="mark" src="${data(`logo/${brand.slug}.webp`)}"><h2 dir="rtl">${brand.ar}</h2><div class="row">${row}</div>`, `
    body{background:radial-gradient(70% 75% at 50% 100%,#7a5540,#2c2019 55%,#0c0a09 100%);color:#fef5f0}
    .mark{position:absolute;left:50%;top:44px;width:400px;height:128px;object-fit:contain;transform:translateX(-50%);filter:brightness(0) invert(.96) sepia(.12)}
    h2{position:absolute;inset:180px 0 auto;text-align:center;font:400 38px/1.4 Amiri;color:#e4cfc1}
    .row{position:absolute;inset:auto 0 30px;display:flex;justify-content:center;align-items:flex-end;gap:26px}
    .bottle{filter:drop-shadow(0 0 26px rgb(255 214 184/.2)) drop-shadow(0 14px 12px rgb(0 0 0/.5))}
    .logo{position:absolute;left:48px;top:44px;opacity:.92}.st-logo-mark{height:54px}.st-logo-text{width:80px}`);
}

/** One offer: its bottles together, and its name in both scripts. */
function offer(b) {
  const row = b.parts.map((p, i) => bottle(p.slug, b.parts.length === 3 && i === 1 ? 330 : b.parts.length === 3 ? 262 : 340)).join('');
  return page(`<div class="logo">${svg(BrandLogo)}</div><h1 dir="rtl">${b.nameAr}</h1><h2>${clean(b.nameEn)}</h2><div class="row">${row}</div>`, `
    body{${PAPER}}
    body:after{content:'';position:absolute;inset:auto 0 0;height:74px;background:linear-gradient(#ecd3c3,#f4e0d3);z-index:-1}
    h1{position:absolute;inset:34px 0 auto;text-align:center;font:400 62px/1.4 Amiri}
    h2{position:absolute;inset:130px 0 auto;text-align:center;font:400 34px/1.4 Amiri;color:#5c483c}
    .row{position:absolute;inset:auto 0 36px;display:flex;justify-content:center;align-items:flex-end;gap:18px}
    .bottle{filter:drop-shadow(0 14px 12px rgb(74 45 28/.3))}
    .logo{position:absolute;right:52px;bottom:44px}`);
}

const icon = (size, pad) => `<!doctype html><style>*{margin:0}body{width:${size}px;height:${size}px;display:grid;place-items:center;background:#fef5f0;color:#0c0a09}svg{display:block;height:${size * (1 - 2 * pad)}px;width:auto}</style>${svg(LogoMark)}`;

const only = process.argv.slice(2);
const jobs = [
  ...['ar', 'fr', 'en'].map((l) => ({ id: `shop-${l}`, html: () => shop(l) })),
  ...STORE_ITEMS.map((p) => ({ id: p.slug, html: () => perfume(p) })),
  ...BUNDLES.map((b) => ({ id: b.slug, html: () => offer(b) })),
  ...BRANDS.map((b) => ({ id: `brand-${b.slug}`, html: () => house(b) })),
].filter((j) => !only.length || only.includes(j.id));

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' });
const files = new Map(readdirSync(out).flatMap((f) => (/^(.+)\.[0-9a-f]{6}\.jpg$/.test(f) ? [[f.replace(/\.[0-9a-f]{6}\.jpg$/, ''), f]] : [])));
const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (let job; (job = queue.shift());) {
    await tab.setContent(job.html(), { waitUntil: 'load' });
    await tab.evaluate(() => document.fonts.ready);
    if (!(await tab.evaluate(() => [...document.fonts].some((f) => f.status === 'loaded')))) throw new Error('The shop’s fonts did not load.');
    const jpg = await tab.screenshot({ type: 'jpeg', quality: 80 });
    // WhatsApp and Facebook remember a picture by its address, so a changed picture gets a new one.
    const name = `${job.id}.${createHash('sha256').update(jpg).digest('hex').slice(0, 6)}.jpg`;
    if (files.has(job.id)) rmSync(join(out, files.get(job.id)));
    writeFileSync(join(out, name), jpg);
    files.set(job.id, name);
  }
}));

if (!only.length) {
  // What the shop no longer sells keeps no picture.
  const known = new Set(jobs.map((j) => j.id));
  for (const [id, f] of files) if (!known.has(id)) { rmSync(join(out, f)); files.delete(id); }
  const shot = async (size, pad) => {
    const tab = await browser.newPage({ viewport: { width: size, height: size } });
    await tab.setContent(icon(size, pad));
    return tab.screenshot({ type: 'png' });
  };
  writeFileSync(join(src, 'app/apple-icon.png'), await shot(180, 0.17));
  writeFileSync(join(root, 'public/share/icon-192.png'), await shot(192, 0.13));
  writeFileSync(join(root, 'public/share/icon-512.png'), await shot(512, 0.13));
  writeFileSync(join(root, 'public/share/icon-maskable.png'), await shot(512, 0.24));
  // An .ico file is a short list of PNG pictures.
  const pngs = await Promise.all([48, 32, 16].map(async (s) => [s, await shot(s, 0.05)]));
  let at = 6 + 16 * pngs.length;
  const head = Buffer.alloc(at);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  pngs.forEach(([s, png], i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(s, o); head.writeUInt8(s, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(png.length, o + 8); head.writeUInt32LE(at, o + 12);
    at += png.length;
  });
  writeFileSync(join(src, 'app/favicon.ico'), Buffer.concat([head, ...pngs.map(([, png]) => png)]));
}
await browser.close();

writeFileSync(join(src, 'lib/store/previews.ts'), `/** Written by scripts/make-previews.mjs: the picture shown above a link to each page, in public/share. */
export const PREVIEWS: Record<string, string> = {
${[...files].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, f]) => `  '${id}': '${f}',`).join('\n')}
};
`);
console.log(`${jobs.length} previews drawn.`);
