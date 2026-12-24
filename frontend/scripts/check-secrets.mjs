#!/usr/bin/env node
/**
 * Fails when a password, key or token is about to enter the (public) repository
 * or the browser bundle. No dependencies. It never prints the value it found.
 *
 *   node scripts/check-secrets.mjs                    every file git tracks or would add
 *   node scripts/check-secrets.mjs --commits A..B     lines added by those commits, even if removed later
 *   node scripts/check-secrets.mjs --bundle .next/static   the files a browser downloads (run after a build)
 *
 * A harmless invented value can be kept by writing `secret-scan:allow` on its line.
 * Exit code: 0 clean, 1 something found, 2 the check could not run.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';

const ALLOW = 'secret-scan:allow';

/** Formats that are recognisable by themselves, whatever the variable is called. */
const TOKENS = [
  ['private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY(?: BLOCK)?-----/],
  ['Vercel Blob token', /\bvercel_blob_rw_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['Google API key', /\bAIza[\w-]{35}/],
  ['Stripe key', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/],
  ['AI service key', /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}/],
  ['Slack token', /\bxox[abeprs]-[A-Za-z0-9-]{10,}/],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['SendGrid key', /\bSG\.[\w-]{20,}\.[\w-]{20,}/],
  ['signed JWT', /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{20,}/],
  ['password hash', /\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}|\bscrypt:\d+:\d+:\d+:[\w-]{22,}:[\w-]{40,}/],
];

const WORD = '(?:password|passwd|pwd|secret|token|api[_-]?key|private[_-]?key|access[_-]?key|credentials?)';
const NAME = `([\\w.-]*${WORD}[\\w.-]*)`;
const QUOTED = '"([^"\\n]*)"|\'([^\'\\n]*)\'|`([^`\\n]*)`';
/** NAME = "…", "NAME": "…", NAME: string = '…', NAME === '…', and SQL PASSWORD '…'. */
const IN_QUOTES = new RegExp(`${NAME}(?:\\\\?["'])?\\s*(?::\\s*\\w+\\s*=|={1,3}|:|\\s(?='))\\s*(?:${QUOTED}|\\\\"([^"\\\\]*)\\\\")`, 'gi');
/** NAME=value and NAME: value without quotes. Only read in settings files; in code this is a type or a call. */
const BARE = new RegExp(`${NAME}["']?\\s*(?:=\\s*([^\\s"'\`#,;][^\\s"'\`,;]*)|:\\s+([^\\s"'\`#,;][^\\s"'\`,;]*)\\s*(?:#.*)?$)`, 'gi');
/** ${NAME:default} and ${NAME:-default}: a default is a value everyone can read. */
const DEFAULT = new RegExp(`\\$\\{${NAME}:-?([^}?+][^}]*)\\}`, 'gi');
/** An address that carries its own sign-in: scheme, user, password, host. "PASSWORD" and "pass" are examples. */
const CONNECTION = /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@"'<>`]+:([^\s@"'<>`]+)@[^\s"'<>`]+/gi;

const SETTINGS = new Set(['.yml', '.yaml', '.properties', '.toml', '.ini', '.conf', '.sh', '.md', '.env', '.tfvars']);
/** Names that talk about a secret (its lifetime, label, header...) without holding one. */
const ABOUT = /(?:ttl|length|min|max|minutes|hours|days|seconds|expir\w*|url|uri|header|name|label|title|placeholder|hint|help|error|invalid|type|param|cookie|prefix|path|file|field|pattern|regex|version|count|limit)s?$/i;

/** Invented sign-ins are normal in tests; a long random-looking value there is still reported. */
const TEST_FILE = /(?:^|\/)(?:tests?|__tests__)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/;

function isSample(name, value, { quoted = false, test = false } = {}) {
  const v = value.trim();
  if (v.length < 4 || /\s/.test(v) || /[^\x20-\x7e]/.test(v)) return true; // empty, or a sentence shown to people
  if (/^(?:\$|\{\{|<|%|@)/.test(v) || /^(?:process|import|System|os)\./.test(v)) return true; // read from elsewhere
  if (/^(?:true|false|null|none|undefined|string|\d{1,5}|\*+|x+|\.{3,}|…+)$/i.test(v)) return true;
  if (/^(?:your|my)[-_]|change[-_]?me|replace[-_]?me|placeholder|^example/i.test(v)) return true;
  if (test && (v.length < 16 || /test|example|invented|fake|dummy|sample|wrong/i.test(v))) return true;
  if (!quoted) return false; // in a settings file even "password" is a real, weak password
  const plain = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
  return !/\d/.test(v) && plain(name).endsWith(plain(v)); // token: 'token'
}

/** Kinds of secret on one line. Never returns the value. */
export function scanLine(line, path = '') {
  if (line.includes(ALLOW)) return [];
  const found = new Set();
  for (const [kind, re] of TOKENS) if (re.test(line)) found.add(kind);
  for (const m of line.matchAll(CONNECTION)) if (!/^(?:PASSWORD|pass)$/.test(m[1]) && !isSample('', m[1])) found.add('password in a connection string');
  for (const m of line.matchAll(DEFAULT)) if (!ABOUT.test(m[1]) && !isSample(m[1], m[2])) found.add('default value for a secret');
  const settings = SETTINGS.has(extname(path).toLowerCase()) || /^(?:\.env|Dockerfile)/.test(basename(path));
  const from = { quoted: !settings, test: TEST_FILE.test(path) };
  const check = (name, value) => {
    if (value !== undefined && !ABOUT.test(name) && !isSample(name, value, from)) found.add('hard-coded secret');
  };
  if (basename(path) === 'package-lock.json') return [...found]; // package names, not settings
  const quoted = path.endsWith('.sql') ? line.replace(/:'\w+'/g, '') : line; // psql writes a variable as :'name'
  for (const m of quoted.matchAll(IN_QUOTES)) check(m[1], m[2] ?? m[3] ?? m[4] ?? m[5]);
  if (settings) for (const m of line.matchAll(BARE)) check(m[1], m[2] ?? m[3]);
  return [...found];
}

/** Files that must never be in the repository, whatever they contain. */
export function forbiddenFile(path) {
  const name = basename(path).toLowerCase();
  if (/^\.env(?:\.|$)/.test(name)) return !/^\.env\.(?:example|sample|template)$/.test(name);
  return /\.(?:pem|key|p12|pfx|jks|keystore|dump)$/.test(name) || /^id_(?:rsa|dsa|ecdsa|ed25519)$/.test(name) || /(?:^|\/)\.vercel\//.test(path);
}

const isText = (buf) => !buf.subarray(0, 8000).includes(0);

function scanText(path, text, report) {
  text.split('\n').forEach((line, i) => scanLine(line, path).forEach((kind) => report(`${path}:${i + 1}`, kind)));
}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'pipe'] });
}

function scanTree(root, report) {
  const files = [...new Set(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], root).split('\0').filter(Boolean))];
  let read = 0;
  for (const path of files) {
    const full = join(root, path);
    if (forbiddenFile(path)) report(path, 'file that must stay out of git');
    if (!existsSync(full) || !lstatSync(full).isFile()) continue; // deleted, or a link
    const buf = readFileSync(full);
    if (isText(buf)) { scanText(path, buf.toString('utf8'), report); read++; }
  }
  return read;
}

function scanCommits(root, range, report) {
  if (range.startsWith('-')) throw new Error('--commits needs a range such as origin/main..HEAD');
  const log = git(['-c', 'core.quotePath=false', 'log', '-p', '-U0', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames',
    '--src-prefix=a/', '--dst-prefix=b/', '--format=%x00%h', range, '--'], root);
  let commits = 0;
  for (const part of log.split('\0').filter((p) => /^[0-9a-f]{7,}\n/.test(p))) {
    commits++;
    const [hash, ...lines] = part.split('\n');
    let path = '', line = 0, header = true;
    for (const l of lines) {
      const hunk = /^@@ -\S+ \+(\d+)/.exec(l);
      if (l.startsWith('diff --git ')) {
        header = true;
        path = l.slice(l.lastIndexOf(' b/') + 3).replace(/"$/, '');
      } else if (header && l.startsWith('new file mode')) {
        if (forbiddenFile(path)) report(`${hash} ${path}`, 'file that must stay out of git');
      } else if (hunk) {
        header = false;
        line = Number(hunk[1]);
      } else if (!header && l.startsWith('+')) {
        scanLine(l.slice(1), path).forEach((kind) => report(`${hash} ${path}:${line}`, kind));
        line++;
      }
    }
  }
  return commits;
}

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : e.isFile() ? [join(dir, e.name)] : []);

/** Read by a library or the host, so our own source may never mention them. */
const SERVER_NAMES = ['BLOB_READ_WRITE_TOKEN', 'VERCEL_OIDC_TOKEN', 'JWT_SECRET', 'DB_PASSWORD', 'DATABASE_URL', 'CLOUDINARY_API_SECRET'];
const PUBLIC_NAME = /^(?:NEXT_PUBLIC_\w*|NODE_ENV|NEXT_RUNTIME)$/;

function scanBundle(dir, report) {
  const files = walk(dir).filter((f) => /\.(?:js|mjs|css|map|json|html|txt)$/.test(f));
  if (!files.some((f) => f.endsWith('.js'))) throw new Error(`no built files in ${dir}; run the build first`);
  const names = new Set(SERVER_NAMES);
  const src = resolve(dir, '../../src');
  for (const f of existsSync(src) ? walk(src).filter((p) => /\.[cm]?[jt]sx?$/.test(p)) : []) {
    const code = readFileSync(f, 'utf8');
    for (const m of code.matchAll(/process\.env(?:\.|\[['"])(\w+)/g)) if (!PUBLIC_NAME.test(m[1])) names.add(m[1]);
    // const { A, B: b } = process.env
    for (const m of code.matchAll(/\{([^{}]*)\}\s*=\s*process\.env\b(?!\.|\[)/g)) {
      for (const [n] of m[1].matchAll(/\b[A-Z][A-Z0-9_]+\b/g)) if (!PUBLIC_NAME.test(n)) names.add(n);
    }
  }
  // The real values, when this run has them: the one proof that does not depend on names.
  const values = Object.entries(process.env).filter(([k, v]) => v && v.length >= 8
    && (names.has(k) || (new RegExp(WORD, 'i').test(k) && !ABOUT.test(k))));
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    const at = relative(process.cwd(), f);
    for (const [kind, re] of TOKENS) if (re.test(text)) report(at, kind);
    for (const n of names) if (new RegExp(`\\b${n}\\b`).test(text)) report(at, `server-only setting ${n} is used in browser code`);
    for (const [k, v] of values) if (text.includes(v)) report(at, `value of ${k}`);
  }
  return files.length;
}

function main(args) {
  const found = [];
  const report = (where, kind) => found.push(`${where}  ${kind}`);
  let done;
  if (args.length === 0) done = `${scanTree(git(['rev-parse', '--show-toplevel']).trim(), report)} files`;
  else if (args.length === 2 && args[0] === '--commits') done = `${scanCommits(git(['rev-parse', '--show-toplevel']).trim(), args[1], report)} commits`;
  else if (args.length === 2 && args[0] === '--bundle') done = `${scanBundle(resolve(args[1]), report)} browser files`;
  else throw new Error('usage: check-secrets.mjs [--commits A..B | --bundle DIR]');

  if (!found.length) return console.log(`No secrets found in ${done}.`);
  console.error(`${found.length} possible secret(s) in ${done} (values hidden):\n${found.map((f) => `  ${f}`).join('\n')}`);
  console.error('Move the value to an environment variable. If it was ever pushed, replace it at the service: see docs/security/secrets.md');
  process.exitCode = 1;
}

if (process.argv[1] && basename(process.argv[1]) === 'check-secrets.mjs') {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    // git's own message can quote file content, so keep to the first line of ours.
    console.error(`Secret check could not run: ${String(e.message).split('\n')[0]}`);
    process.exitCode = 2;
  }
}
