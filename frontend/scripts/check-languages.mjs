/**
 * Checks that the shop says everything in Arabic, French and English.
 *   node scripts/check-languages.mjs
 * It fails when a key is missing in one language, when a French or English text holds Arabic letters,
 * or when a shop text breaks the typography rules at the bottom. Needs only TypeScript, which the project already has.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const require = createRequire(import.meta.url);
const ts = require('typescript');

/** Loads a TypeScript file of the project, and the project files it imports. */
const loaded = new Map();
function load(path) {
  const file = [`${path}.ts`, `${path}.tsx`, path].find((f) => existsSync(f) && /\.tsx?$/.test(f));
  if (!file) throw new Error(`Cannot find ${path}`);
  if (loaded.has(file)) return loaded.get(file).exports;
  const module = { exports: {} };
  loaded.set(file, module);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const get = (id) => (id.startsWith('@/') ? load(join(src, id.slice(2))) : id.startsWith('.') ? load(join(dirname(file), id)) : require(id));
  new Function('exports', 'require', 'module', outputText)(module.exports, get, module);
  return module.exports;
}

const LANGS = ['ar', 'fr', 'en'];
const problems = [];
const ARABIC = /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/;

/** Every text of a dictionary by its path. Texts that take values are called with a sample. */
function texts(value, path = '', out = new Map()) {
  if (typeof value === 'function') out.set(path, String(value(...Array(value.length).fill('5'))));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) texts(v, path ? `${path}.${k}` : k, out);
  else out.set(path, String(value ?? ''));
  return out;
}

/** `strict` texts are the ones customers read, so they also follow the typography rules. */
function check(name, byLang, strict = () => true) {
  const all = Object.fromEntries(LANGS.map((l) => [l, texts(byLang[l])]));
  const keys = new Set(LANGS.flatMap((l) => [...all[l].keys()]));
  for (const key of keys) {
    for (const l of LANGS) {
      const text = all[l].get(key);
      const where = `${name} ${l} ${key}`;
      if (text === undefined) { problems.push(`${where}: missing`); continue; }
      if (!text.trim()) problems.push(`${where}: empty`);
      if (l === 'ar') continue;
      if (ARABIC.test(text)) problems.push(`${where}: Arabic letters in "${text}"`);
      if (strict(key)) typography(where, l, text);
    }
  }
}

function typography(where, lang, text) {
  const say = (rule) => problems.push(`${where}: ${rule} in "${text}"`);
  if (/\p{L}'\p{L}/u.test(text)) say('straight apostrophe, use ’');
  if (/ [–—-] |[•·→←]/.test(text)) say('spaced dash, dot or arrow');
  if (lang === 'fr' && /[^\u00a0\u202f][:;!?](\s|$)/.test(text)) say('no no-break space before : ; ! ?');
  if (lang === 'en' && /\s[:;!?]/.test(text)) say('space before : ; ! ?');
}

const { getDict } = load(join(src, 'lib/dict'));
const { getCopy } = load(join(src, 'lib/store/copy'));
const { checkoutCopy, payApps } = load(join(src, 'lib/store/checkout'));
const { getAbout } = load(join(src, 'lib/store/about'));
const { CATEGORIES } = load(join(src, 'lib/data'));
const { BRANDS } = load(join(src, 'lib/store/brands'));
const { houseOf } = load(join(src, 'lib/store/houses'));
const { BUNDLES, bundleCopy } = load(join(src, 'lib/store/bundles'));
const { cityOptions } = load(join(src, 'lib/store/cities'));
const { STORE_ITEMS, allNotes, productText, sizeLabel, term } = load(join(src, 'lib/store/content'));

const { ERROR_COPY } = load(join(src, 'lib/store/errors'));
const { aboutWords, brandWords, brandsWords, catalogueWords, homeWords, offerWords, perfumeWords, shareLine } = load(join(src, 'lib/store/search'));

const each = (make) => Object.fromEntries(LANGS.map((l) => [l, make(l)]));
const from = (list) => Object.fromEntries(list);

check('errors', ERROR_COPY);
check('dict', each(getDict), (key) => /^(nav|catalog|product)\./.test(key));
check('copy', each(getCopy));
check('checkout', each(checkoutCopy));
check('about', each(getAbout));
check('offers', each((l) => ({ ...bundleCopy(l), names: from(BUNDLES.map((b) => [b.slug, { ar: b.nameAr, fr: b.nameFr, en: b.nameEn }[l]])) })));
check('payment apps', each((l) => from(payApps(l).map((a) => [a.key, a.name]))));
check('cities', each((l) => from(cityOptions(l).map((c) => [c.value, c.label]))));
check('categories', each((l) => from(CATEGORIES.map((c) => [c.slug, c[l]]))));
check('brands', each((l) => from(BRANDS.map((b) => [b.slug, l === 'ar' ? b.ar : b.name]))));
check('houses', each((l) => from(BRANDS.map(({ slug }) => { const h = houseOf(slug, l); return [slug, { place: h.place, about: h.about }]; }))));
check('perfumes', each((l) => from(STORE_ITEMS.map((p) => [p.slug, {
  name: { ar: p.nameAr, fr: p.nameFr, en: p.nameEn }[l],
  ...(allNotes(p).length ? { description: productText(p, l).description } : {}),
  sizes: p.offers.map(([s]) => sizeLabel(s, l)),
}]))));

// Titles and descriptions for search results and link previews.
const latinOnly = ({ title, description }) => ({ title: title.replace(/ \| /g, ', '), description });
check('search', each((l) => ({
  home: latinOnly(homeWords(l)), brands: latinOnly(brandsWords(l)), about: latinOnly(aboutWords(l)), line: shareLine(l),
  catalogue: from(['all', ...CATEGORIES.map((c) => c.slug)].filter((c) => c === 'all' || STORE_ITEMS.some((p) => p.categorySlug === c)).map((c) => [c, latinOnly(catalogueWords(l, c))])),
  brand: from(BRANDS.map((b) => [b.slug, latinOnly(brandWords(b, l))])),
  offer: from(BUNDLES.map((b) => [b.slug, latinOnly(offerWords(b, l))])),
  perfume: from(STORE_ITEMS.map((p) => [p.slug, latinOnly(perfumeWords(p, l))])),
})));

// A family, note or concentration without a translation silently stays in French.
for (const word of new Set(STORE_ITEMS.flatMap((p) => [p.family, p.concentration, ...allNotes(p)]).filter(Boolean))) {
  if (!ARABIC.test(term(word, 'ar'))) problems.push(`term "${word}": no Arabic and English translation`);
}

// Pages and components take their words from the files above, so they hold no Arabic of their own.
const DELIBERATE = /const (LANGUAGE|SHORT): /; // the languages' own names in the switcher
const files = ['app', 'components'].flatMap((d) => readdirSync(join(src, d), { recursive: true }).map((f) => join(src, d, f)));
for (const file of files) {
  if (!/\.tsx?$/.test(file) || /[\\/]admin[\\/]/.test(file)) continue;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (ARABIC.test(line.replace(/[،؛؟]/g, '')) && !DELIBERATE.test(line)) problems.push(`${relative(root, file)}:${i + 1}: Arabic text written in the page`);
  });
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} language problem(s).`);
  process.exit(1);
}
console.log('Arabic, French and English are complete.');
