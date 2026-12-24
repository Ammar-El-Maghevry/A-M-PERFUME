import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = resolve(__dirname, '../scripts/check-secrets.mjs');
const REPO = resolve(__dirname, '../..');

// Invented values, joined here so that this file does not look like a leak itself.
const VALUE = ['Qw7', 'zRt', '91xLm', 'Pk4v'].join('');
const BLOB = ['vercel', 'blob', 'rw', 'AbCdEf12345678', 'Zz9Yy8Xx7Ww6Vv5Uu4Tt3'].join('_');
const KEY = ['-----BEGIN', 'PRIVATE', 'KEY-----'].join(' ');

let dir: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], { cwd: dir, stdio: 'pipe' });
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
};
function check(args: string[] = [], env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH!, NODE_ENV: 'test', ...env } });
  return { code: r.status, out: r.stdout + r.stderr };
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'secrets-'));
  git('init', '-q');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('scan of the working files', () => {
  it.each([
    ['src/a.ts', `const ADMIN_PASSWORD = '${VALUE}';`],
    ['src/b.ts', `if (password === "${VALUE}") open();`],
    ['src/c.ts', `const apiKey: string = '${VALUE}';`],
    ['src/D.java', `private static final String JWT_SECRET = "${VALUE}";`],
    ['compose.yml', `      POSTGRES_PASSWORD: ${VALUE}`],
    ['compose.yml', '      POSTGRES_PASSWORD: postgres'],
    ['app.yml', `    secret: \${JWT_SECRET:${VALUE}}`],
    ['compose.yml', `      API_SECRET: \${API_SECRET:-${VALUE}}`],
    ['README.md', `curl -d '{"email":"a@example.com","password":"${VALUE}"}'`],
    ['x.sql', `ALTER ROLE shop PASSWORD '${VALUE}';`],
    ['notes.md', `postgres://shop:${VALUE}@db.example.com/shop`],
    ['src/e.ts', `put(x, { t: '${BLOB}' })`],
    ['src/f.txt', KEY],
  ])('refuses a secret in %s (%#) and never prints it', (path, line) => {
    write(path, `first line\n${line}\n`);
    const { code, out } = check();
    expect(code).toBe(1);
    expect(out).toContain(`${path}:2`);
    for (const v of [VALUE, BLOB, KEY]) expect(out).not.toContain(v);
  });

  it('accepts settings that are read from the environment, labels and empty examples', () => {
    write('src/a.ts', "const secret = process.env.JWT_SECRET ?? '';\nconst t = { password: 'Mot de passe', token: 'token' };\nconst TOKEN_HEADER = 'x-order-token';\n");
    write('app.yml', 'password: ${DB_PASSWORD}\nsecret: ${JWT_SECRET:}\npassword: ${{ secrets.DB_PASSWORD }}\ntoken-ttl-minutes: 15\n');
    write('roles.sql', "CREATE ROLE shop PASSWORD :'owner_password';\n");
    write('compose.yml', 'POSTGRES_PASSWORD: ${DB_PASSWORD:?set it in .env}\n');
    write('.env.example', 'ADMIN_PASSWORD_HASH=\nJWT_SECRET=\n');
    expect(check()).toEqual({ code: 0, out: 'No secrets found in 5 files.\n' });
  });

  it('keeps a line that is marked as invented', () => {
    write('src/a.ts', `const password = '${VALUE}'; // secret-scan:allow\n`);
    expect(check().code).toBe(0);
  });

  it.each(['.env', '.env.local', 'frontend/.env.production', 'server.pem', 'keys/id_rsa'])('refuses the file %s even when it is empty', (path) => {
    write(path, '');
    expect(check()).toMatchObject({ code: 1, out: expect.stringContaining(path) });
  });

  it('fails instead of passing when it cannot run', () => {
    rmSync(join(dir, '.git'), { recursive: true });
    expect(check([], { GIT_CEILING_DIRECTORIES: tmpdir() }).code).toBe(2);
    expect(check(['--unknown']).code).toBe(2);
  });
});

it('finds a secret that one commit added and a later one removed', () => {
  write('a.md', 'start\n');
  git('add', '.'); git('commit', '-qm', 'one');
  write('a.md', `start\ntoken: ${VALUE}\n`);
  git('add', '.'); git('commit', '-qm', 'two');
  write('a.md', 'start\n');
  git('add', '.'); git('commit', '-qm', 'three');
  expect(check().code).toBe(0);
  const { code, out } = check(['--commits', 'HEAD~2..HEAD']);
  expect(code).toBe(1);
  expect(out).toMatch(/[0-9a-f]{7,} a\.md:2 {2}hard-coded secret/);
  expect(out).not.toContain(VALUE);
  expect(check(['--commits', 'HEAD~1..HEAD']).code).toBe(0);
  expect(check(['--commits', 'nowhere..HEAD']).code).toBe(2);
});

describe('scan of the browser bundle', () => {
  const chunk = 'frontend/.next/static/chunks/a.js';
  const bundle = (env = {}) => check(['--bundle', 'frontend/.next/static'], env);
  beforeEach(() => write('frontend/src/server.ts', 'export const s = process.env.SHOP_MAILBOX;'));

  it('accepts public settings only', () => {
    write(chunk, 'fetch("https://api.example.com");process.env.NODE_ENV');
    expect(bundle({ BLOB_READ_WRITE_TOKEN: BLOB }).code).toBe(0);
  });
  it('refuses a server-only name that our source reads', () => {
    write(chunk, 'x.env.SHOP_MAILBOX');
    expect(bundle()).toMatchObject({ code: 1, out: expect.stringContaining('SHOP_MAILBOX') });
  });
  it('refuses a server-only name that our source takes out of process.env in one go', () => {
    write('frontend/src/store.ts', 'const { STORE_REST_URL, STORE_REST_KEY: key } = process.env;');
    write(chunk, 'let{STORE_REST_KEY:e}=x.env');
    expect(bundle()).toMatchObject({ code: 1, out: expect.stringContaining('STORE_REST_KEY') });
  });
  it('refuses a server-only value, whatever it is called, without printing it', () => {
    write(chunk, `var a="${VALUE}"`);
    const { code, out } = bundle({ SHOP_MAILBOX: VALUE });
    expect(code).toBe(1);
    expect(out).toContain('value of SHOP_MAILBOX');
    expect(out).not.toContain(VALUE);
  });
  it('refuses a secret published through a NEXT_PUBLIC_ name', () => {
    write(chunk, `var a="${VALUE}"`);
    expect(bundle({ NEXT_PUBLIC_API_TOKEN: VALUE }).code).toBe(1);
  });
  it('fails when there is no build to look at', () => {
    expect(bundle().code).toBe(2);
  });
});

it('git ignores real settings and keys but keeps the empty example', () => {
  // check-ignore exits 1 when no rule matches; --no-index asks about the rules alone.
  const ignored = (p: string) => spawnSync('git', ['check-ignore', '-q', '--no-index', p], { cwd: REPO }).status === 0;
  for (const base of ['', 'frontend/', 'backend/']) {
    for (const f of ['.env', '.env.local', '.env.production', '.env.production.local', 'server.pem', 'app.jks']) expect(ignored(base + f), base + f).toBe(true);
    expect(ignored(`${base}.env.example`), `${base}.env.example`).toBe(false);
  }
});
