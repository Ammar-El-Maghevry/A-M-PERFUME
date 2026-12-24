import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WHATSAPP_CHAT } from '@/lib/store/content';
import { securityLog } from '@/lib/server/security-log';

const lines: string[] = [];
beforeEach(() => {
  lines.length = 0;
  vi.spyOn(console, 'warn').mockImplementation((line: string) => { lines.push(line); });
});
afterEach(() => { vi.restoreAllMocks(); });

function logged(event: string, fields?: Record<string, string | number | boolean>) {
  securityLog(event, fields);
  expect(lines).toHaveLength(1);
  return JSON.parse(lines[0]);
}

describe('securityLog', () => {
  it('keeps the known events, codes and numbers', () => {
    expect(logged('proof_refused', { route: 'proof', reason: 'size', status: 413, bytes: 4194305 }))
      .toEqual({ kind: 'security', event: 'proof_refused', route: 'proof', reason: 'size', status: 413, bytes: 4194305 });
  });

  it.each([
    ['a phone number', '20000001'],
    ['an international phone number', '+222 20 00 00 01'],
    ['a one-word name', 'Mariem'],
    ['an address', 'Tevragh Zeina, rue 42'],
    ['a password', 'invented-Passw0rd'],
    ['a token', 'eyJhbGciOiJub25lIn0.e30.invented'],
    ['a proof link', 'https://store.example/proofs/2026-01-01/transfer-abc.jpg'],
  ])('never writes %s, whichever field it arrives in', (_what, value) => {
    for (const key of ['route', 'name', 'limit', 'reason', 'type', 'ip', 'status', 'password', 'phone', 'anything', value]) {
      lines.length = 0;
      securityLog('order_refused', { [key]: value });
      expect(lines[0]).not.toContain(value);
    }
    lines.length = 0;
    securityLog(value);
    expect(lines[0]).not.toContain(value);
  });

  it('never writes a phone number passed as a number', () => {
    expect(logged('order_refused', { count: 20000001 }).count).toBe('other');
  });

  it('cannot be split into a second, forged entry', () => {
    const forged = 'size\n{"kind":"security","event":"admin_login_ok"}\r\n\u2028';
    securityLog(forged, { reason: forged, [forged]: 'x' });
    expect(lines).toHaveLength(1);
    expect(lines[0]).not.toMatch(/[\r\n\u2028\u2029]/);
    expect(lines[0]).not.toContain('admin_login_ok');
  });

  it('cannot have its kind or event replaced by a field', () => {
    expect(logged('proof_refused', { kind: 'other', event: 'admin_login_ok' }))
      .toEqual({ kind: 'security', event: 'proof_refused', dropped: 2 });
  });

  it.each([
    ['203.0.113.77', '203.0.113.0/24'],
    ['::ffff:203.0.113.77', '203.0.113.0/24'],
    ['2001:db8:12:34:56:78:9a:bc', '2001:db8:12::/48'],
    ['2001:db8::bc', '2001:db8:0::/48'],
    ['::1', '0:0:0::/48'],
    ['203.0.113.77, 198.51.100.4', 'other'],
    ['999.0.113.77', 'other'],
  ])('cuts the address %s to %s', (ip, expected) => {
    expect(logged('rate_limited', { ip }).ip).toBe(expected);
  });
});

describe('the rest of the server code', () => {
  const root = new URL('../src/', import.meta.url);
  const source = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.tsx?$/.test(f) && !f.endsWith('security-log.ts'))
    .map((f) => readFileSync(new URL(f.split('/').map(encodeURIComponent).join('/'), root), 'utf8')).join('\n');
  const used = (call: RegExp) => [...new Set([...source.matchAll(call)].map((m) => m[1]))];

  it('only logs events and limit names that are on the lists', () => {
    const events = used(/securityLog\(\s*'([^']+)'/g);
    const limits = used(/rateLimit\(\s*\w+,\s*'([^']+)'/g);
    const routes = used(/securityLog\([^)]*route:\s*'([^']+)'/g);
    expect(events).toContain('proof_refused');
    expect(limits).toContain('proof');
    for (const event of events) { lines.length = 0; expect(logged(event).event).toBe(event); }
    for (const limit of limits) { lines.length = 0; expect(logged('rate_store_down', { limit }).limit).toBe(limit); }
    for (const route of routes) { lines.length = 0; expect(logged('server_error', { route }).route).toBe(route); }
  });

  it.each([
    'origin', 'size', 'body', 'type', 'storage', 'invalid', 'product', 'quantity', 'validation',
  ])('keeps the refusal reason %s of the proof and order routes', (reason) => {
    expect(logged('order_refused', { reason }).reason).toBe(reason);
  });
});

describe('security.txt', () => {
  const text = readFileSync(new URL('../public/.well-known/security.txt', import.meta.url), 'utf8');

  it('gives the WhatsApp link the site already publishes and no email', () => {
    expect(text).toContain(`Contact: ${WHATSAPP_CHAT}\n`);
    expect(text).not.toContain('@');
  });

  it('states an expiry date', () => {
    expect(Date.parse(/^Expires: (.+)$/m.exec(text)?.[1] ?? '')).not.toBeNaN();
  });
});

describe('error pages', () => {
  it.each(['error', 'global-error'])('%s never shows the error text', (file) => {
    const source = readFileSync(new URL(`../src/app/${file}.tsx`, import.meta.url), 'utf8');
    expect(source).not.toMatch(/error\.(message|stack|cause)/);
  });
});
