import type { NextConfig } from 'next';
import { buildCustomRoute } from 'next/dist/lib/build-custom-route';
import { describe, expect, it } from 'vitest';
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
