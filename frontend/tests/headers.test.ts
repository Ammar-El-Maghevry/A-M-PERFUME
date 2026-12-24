import type { NextConfig } from 'next';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildCustomRoute } from 'next/dist/lib/build-custom-route';
import { hasLocalMatch } from 'next/dist/shared/lib/match-local-pattern';
import { describe, expect, it } from 'vitest';
import { boxOf } from '@/lib/store/boxes';
import { STORE_ITEMS } from '@/lib/store/content';
import { bottleOf } from '@/lib/store/bottles';
// @ts-expect-error The config is plain JavaScript.
import untyped from '../next.config.mjs';

const config: NextConfig = untyped;
type Header = Awaited<ReturnType<NonNullable<NextConfig['headers']>>>[number];

const matches = (type: 'header' | 'redirect', rule: object, path: string) => new RegExp(buildCustomRoute(type as 'header', rule as Header).regex).test(path);

/** The headers a path receives, matched with the pattern Next builds: a later rule wins. */
async function headersFor(path: string) {
  const found: Record<string, string> = {};
  for (const rule of await config.headers!()) {
    if (matches('header', rule, path)) {
      for (const { key, value } of rule.headers) found[key] = value;
    }
  }
  return found;
}

const directive = (csp: string, name: string) => csp.split('; ').find((d) => d.startsWith(`${name} `))?.split(' ').slice(1);

describe('security headers', () => {
  it.each(['/', '/ar', '/fr/products/hawas-ice', '/en/checkout', '/fr/admin', '/api/proof'])('protects %s', async (path) => {
    const h = await headersFor(path);
    expect(h['X-Frame-Options']).toBe('DENY');
    expect(h['X-Content-Type-Options']).toBe('nosniff');
    expect(h['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(h['Cross-Origin-Opener-Policy']).toBe('same-origin-allow-popups');
    expect(h['Strict-Transport-Security']).toMatch(/^max-age=\d{8}$/);
    expect(h['Access-Control-Allow-Origin']).toBeUndefined();
  });

  it('limits what a page may load, run and send', async () => {
    const csp = (await headersFor('/fr'))['Content-Security-Policy'];
    expect(directive(csp, 'default-src')).toEqual(["'self'"]);
    expect(directive(csp, 'script-src')).toEqual(["'self'", "'unsafe-inline'"]);
    expect(directive(csp, 'connect-src')).toEqual(["'self'"]);
    for (const name of ['script-src-attr', 'object-src', 'frame-src', 'base-uri', 'frame-ancestors']) {
      expect(directive(csp, name), name).toEqual(["'none'"]);
    }
    expect(directive(csp, 'form-action')).toEqual(["'self'"]);
  });

  it('keeps the location for the checkout and turns the camera and microphone off', async () => {
    const policy = (await headersFor('/fr/checkout'))['Permissions-Policy'].split(', ');
    expect(policy).toEqual(expect.arrayContaining(['geolocation=(self)', 'camera=()', 'microphone=()', 'payment=()']));
    // The gift sets' silent films start by themselves, on this site only.
    expect(policy).toContain('autoplay=(self)');
  });

  it.each(['/fr/admin', '/ar/admin/login', '/api/proof'])('never caches or indexes %s', async (path) => {
    const h = await headersFor(path);
    expect(h['Cache-Control']).toBe('private, no-store');
    expect(h['X-Robots-Tag']).toContain('noindex');
  });

  it('leaves the shop pages cached and indexed', async () => {
    const h = await headersFor('/fr/products/hawas-ice');
    expect(h['Cache-Control']).toBeUndefined();
    expect(h['X-Robots-Tag']).toBeUndefined();
  });
});

describe('photos', () => {
  const resized = (url: string) => hasLocalMatch(config.images?.localPatterns, url);

  it('may be shown by image search and link previews, unlike pages and the API', async () => {
    for (const path of ['/cut/x.webp', '/box/x.webp', '/logo/x.webp', '/share/x.jpg', '/_next/image']) {
      expect((await headersFor(path))['Cross-Origin-Resource-Policy'], path).toBe('cross-origin');
    }
    for (const path of ['/fr', '/fr/admin', '/api/proof']) {
      expect((await headersFor(path))['Cross-Origin-Resource-Policy'], path).toBe('same-origin');
    }
  });

  it('are the only thing resized, in one spelling and one quality', () => {
    for (const bad of ['/cut/afnan-9pm.webp?a=1', '/fr', '/api/proof', '/icon.svg']) expect(resized(bad), bad).toBe(false);
    expect(config.images?.qualities).toEqual([75]);
  });

  it('are still resized for every perfume', () => {
    for (const { slug } of STORE_ITEMS) {
      expect(resized(bottleOf(slug).src), slug).toBe(true);
      const box = boxOf(slug);
      if (box) expect(resized(box.src), slug).toBe(true);
    }
    const files = readdirSync('src', { recursive: true }).map(String).filter((f) => f.endsWith('.tsx'));
    expect(files.filter((f) => /<Image[^>]*\squality=/.test(readFileSync(join('src', f), 'utf8')))).toEqual([]);
  });
});

describe('Next settings', () => {
  it('does not name the framework', () => expect(config.poweredByHeader).toBe(false));

  it('resizes only the site’s own images and never SVG', () => {
    expect(config.images?.remotePatterns ?? []).toEqual([]);
    expect(config.images?.domains ?? []).toEqual([]);
    expect(config.images?.dangerouslyAllowSVG).toBe(false);
  });

  it('redirects the old perfume only inside a real language', async () => {
    const [rule] = await config.redirects!();
    expect(matches('redirect', rule, '/fr/products/rayhaan-elixir')).toBe(true);
    expect(matches('redirect', rule, '/elsewhere.example/products/rayhaan-elixir')).toBe(false);
  });
});
