import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as React from 'react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const jar = new Map<string, string>();
const limiter = vi.hoisted(() => ({ result: { ok: true, retryAfter: 0 } }));

vi.mock('next/headers', () => ({ cookies: () => ({ get: (n: string) => (jar.has(n) ? { value: jar.get(n) } : undefined) }) }));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => { throw new Error(`redirect ${to}`); },
  notFound: () => { throw new Error('not found'); },
}));
vi.mock('@/lib/server/rate-limit', () => ({
  rateLimit: async () => limiter.result,
  tooMany: () => Response.json({ error: 'rate' }, { status: 429 }),
}));
vi.mock('@/lib/server/security-log', () => ({ securityLog: () => undefined }));
vi.mock('../src/app/[locale]/admin/AdminApp', () => ({ AdminApp: () => null }));
vi.mock('../src/app/[locale]/admin/login/AdminLogin', () => ({ AdminLogin: () => null }));

import { POST as login } from '@/app/api/admin/login/route';
import { POST as logout } from '@/app/api/admin/logout/route';
import AdminLoginPage from '@/app/[locale]/admin/login/page';
import AdminPage from '@/app/[locale]/admin/page';
import { SESSION_COOKIE, SESSION_SECONDS, checkCredentials, createSession, sameOrigin, sessionValid } from '@/lib/server/session';

const root = join(__dirname, '..');
const script = join(root, 'scripts/admin-password.mjs');
const EMAIL = 'owner@example.test';
const PASSWORD = 'invented phrase for tests';
let hash = '';
let otherHash = '';

const params = Promise.resolve({ locale: 'fr' });

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/admin/login', {
    method: 'POST',
    headers: { host: 'localhost', origin: 'http://localhost', 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeAll(async () => {
  // Vitest turns the JSX of the pages into React.createElement calls.
  vi.stubGlobal('React', React);
  const { hashPassword } = await import(/* @vite-ignore */ pathToFileURL(script).href);
  hash = hashPassword(PASSWORD);
  otherHash = hashPassword('another invented phrase');
});

beforeEach(() => {
  jar.clear();
  limiter.result = { ok: true, retryAfter: 0 };
  vi.stubEnv('ADMIN_EMAIL', EMAIL);
  vi.stubEnv('ADMIN_PASSWORD_HASH', hash);
  vi.stubEnv('ADMIN_SESSION_SECRET', 'invented-secret-used-only-by-tests-0001');
});

describe('admin credentials', () => {
  it('accepts the right pair only', async () => {
    expect(await checkCredentials(` ${EMAIL.toUpperCase()} `, PASSWORD)).toBe(true);
    expect(await checkCredentials(EMAIL, `${PASSWORD} `)).toBe(false);
    expect(await checkCredentials('someone@example.test', PASSWORD)).toBe(false);
  });

  it.each(['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'ADMIN_SESSION_SECRET'])('stays closed without %s', async (name) => {
    const token = createSession();
    vi.stubEnv(name, '');
    expect(await checkCredentials(EMAIL, PASSWORD)).toBe(false);
    expect(sessionValid(token)).toBe(false);
    expect(() => createSession()).toThrow();
    expect((await login(request({ email: EMAIL, password: PASSWORD }))).status).toBe(503);
  });

  it('stays closed with a short signing secret or a malformed hash', async () => {
    vi.stubEnv('ADMIN_SESSION_SECRET', 'short');
    expect(await checkCredentials(EMAIL, PASSWORD)).toBe(false);
    vi.stubEnv('ADMIN_SESSION_SECRET', 'invented-secret-used-only-by-tests-0001');
    vi.stubEnv('ADMIN_PASSWORD_HASH', PASSWORD);
    expect(await checkCredentials(EMAIL, PASSWORD)).toBe(false);
  });

  it('has no credential in the sign-in or panel source', () => {
    const dir = join(root, 'src/app/[locale]/admin');
    for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'))) {
      const source = readFileSync(join(dir, file), 'utf8');
      expect(source).not.toMatch(/ADMIN_(EMAIL|PASSWORD)|sessionStorage/);
    }
  });
});

describe('admin session', () => {
  it('expires', () => {
    const now = Date.now();
    const token = createSession(now);
    expect(sessionValid(token, now + (SESSION_SECONDS - 1) * 1000)).toBe(true);
    expect(sessionValid(token, now + (SESSION_SECONDS + 1) * 1000)).toBe(false);
  });

  it('refuses a changed or unsigned token', () => {
    const [payload, signature] = createSession().split('.');
    const longer = JSON.parse(Buffer.from(payload, 'base64url').toString());
    longer.iat += 30;
    longer.exp += 30;
    const forged = Buffer.from(JSON.stringify(longer)).toString('base64url');
    for (const bad of [undefined, '', 'true', payload, `${payload}.`, `${forged}.${signature}`, `${payload}.${signature}.x`]) {
      expect(sessionValid(bad)).toBe(false);
    }
  });

  it('ends when the password or the signing secret changes', () => {
    const token = createSession();
    vi.stubEnv('ADMIN_PASSWORD_HASH', otherHash);
    expect(sessionValid(token)).toBe(false);
    vi.stubEnv('ADMIN_PASSWORD_HASH', hash);
    expect(sessionValid(token)).toBe(true);
    vi.stubEnv('ADMIN_SESSION_SECRET', 'invented-secret-used-only-by-tests-0002');
    expect(sessionValid(token)).toBe(false);
  });
});

describe('sign-in route', () => {
  it('sets a strict cookie on success', async () => {
    const res = await login(request({ email: EMAIL, password: PASSWORD }));
    const cookie = res.headers.get('set-cookie') ?? '';
    expect(res.status).toBe(200);
    for (const part of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/', `Max-Age=${SESSION_SECONDS}`]) expect(cookie).toContain(part);
    expect(sessionValid(cookie.split(';')[0].slice(SESSION_COOKIE.length + 1))).toBe(true);
  });

  it('gives the same answer for a wrong e-mail, a wrong password and a malformed body', async () => {
    const answers = await Promise.all([
      login(request({ email: 'someone@example.test', password: PASSWORD })),
      login(request({ email: EMAIL, password: 'wrong' })),
      login(request({ email: [EMAIL], password: { a: 1 } })),
      login(request('null')),
    ].map(async (r) => { const res = await r; return [res.status, await res.text(), res.headers.get('set-cookie')]; }));
    for (const a of answers) expect(a).toEqual([401, '{"error":"credentials"}', null]);
  });

  it('refuses other origins, other content types, large bodies and too many tries', async () => {
    const good = { email: EMAIL, password: PASSWORD };
    expect((await login(request(good, { origin: 'http://other.test' }))).status).toBe(403);
    expect((await login(request(good, { origin: 'null' }))).status).toBe(403);
    expect((await login(request(good, { 'content-type': 'text/plain' }))).status).toBe(415);
    expect((await login(request({ ...good, password: 'x'.repeat(5000) }))).status).toBe(413);
    limiter.result = { ok: false, retryAfter: 60 };
    expect((await login(request(good))).status).toBe(429);
  });

  it('refuses a request without an Origin', () => {
    expect(sameOrigin(new Request('http://localhost/', { method: 'POST', headers: { host: 'localhost' } }))).toBe(false);
  });

  it('signs out by clearing the cookie, from this site only', async () => {
    expect((await logout(request({}, { origin: 'http://other.test' }))).status).toBe(403);
    const cookie = (await logout(request({}))).headers.get('set-cookie');
    expect(cookie).toContain(`${SESSION_COOKIE}=;`);
    expect(cookie).toContain('Max-Age=0');
  });
});

describe('admin pages', () => {
  it('sends a visitor without a valid session to the sign-in page', async () => {
    await expect(AdminPage({ params })).rejects.toThrow('redirect /fr/admin/login');
    jar.set(SESSION_COOKIE, 'true');
    await expect(AdminPage({ params })).rejects.toThrow('redirect /fr/admin/login');
  });

  it('opens with a valid session, and skips the sign-in page', async () => {
    jar.set(SESSION_COOKIE, createSession());
    await expect(AdminPage({ params })).resolves.toBeTruthy();
    await expect(AdminLoginPage({ params })).rejects.toThrow('redirect /fr/admin');
  });
});

describe('password script', () => {
  it('refuses a password that is piped in', () => {
    const run = spawnSync(process.execPath, [script], { input: `${PASSWORD}\n`, encoding: 'utf8' });
    expect(run.status).toBe(1);
    expect(run.stdout).toBe('');
  });
});
