import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const put = vi.hoisted(() => vi.fn());
const rateLimit = vi.hoisted(() => vi.fn());
vi.mock('@vercel/blob', () => ({ put }));
vi.mock('@/lib/server/rate-limit', () => ({
  rateLimit,
  tooMany: (s: number) => Response.json({ error: 'rate' }, { status: 429, headers: { 'Retry-After': String(s) } }),
}));

import { POST } from '@/app/api/proof/route';
import { cleanJpeg, readCapped } from '@/lib/server/image';

// A real 24×16 JPEG written by an ordinary encoder.
const real = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAQABgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDDoooqqUsJ7K0173zParxzB170pLk07fPoFFFFeeesf//Z', 'base64');

const segment = (marker: number, data: Buffer) => {
  const head = Buffer.from([0xff, marker, 0, 0]);
  head.writeUInt16BE(data.length + 2, 2);
  return Buffer.concat([head, data]);
};
const withSegment = (marker: number, text: string) =>
  Buffer.concat([real.subarray(0, 2), segment(marker, Buffer.from(text)), real.subarray(2)]);
function resized(width: number, height: number) {
  const copy = Buffer.from(real);
  const at = [0xc0, 0xc1, 0xc2].map((m) => copy.indexOf(Buffer.from([0xff, m]))).find((n) => n > 0)!;
  copy.writeUInt16BE(height, at + 5);
  copy.writeUInt16BE(width, at + 7);
  return copy;
}

function send(body: BodyInit | null, headers: Record<string, string> = {}) {
  return POST(new NextRequest('http://localhost:3000/api/proof', {
    method: 'POST', body, duplex: 'half',
    headers: { host: 'localhost:3000', origin: 'http://localhost:3000', ...headers },
  } as ConstructorParameters<typeof NextRequest>[1]));
}

beforeEach(() => {
  put.mockReset().mockResolvedValue({ url: 'https://blob.test/proof.jpg' });
  rateLimit.mockReset().mockResolvedValue({ ok: true, retryAfter: 0 });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('proof upload', () => {
  it('stores a real JPEG under a random name chosen by the server', async () => {
    for (let n = 0; n < 2; n++) {
      const res = await send(real, { 'content-type': 'text/html', 'x-filename': '../../index.html' });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ url: 'https://blob.test/proof.jpg' });
    }
    const [first, second] = put.mock.calls;
    expect(first[0]).toMatch(/^proofs\/\d{4}-\d\d-\d\d\/[0-9a-f-]{36}\.jpg$/);
    expect(first[0]).not.toBe(second[0]);
    expect(first[2]).toMatchObject({ contentType: 'image/jpeg', addRandomSuffix: true });
    expect(first[2].allowOverwrite).toBeUndefined();
  });

  it('refuses a missing, malformed or foreign origin', async () => {
    for (const origin of ['', 'null', 'not a url', 'http://', 'https://other.test']) {
      expect((await send(real, { origin })).status).toBe(403);
    }
    expect(put).not.toHaveBeenCalled();
  });

  it('stops at the rate limit before reading the body', async () => {
    rateLimit.mockResolvedValue({ ok: false, retryAfter: 30 });
    const res = await send(real);
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBe('30');
    expect(put).not.toHaveBeenCalled();
  });

  it('refuses other content whatever type is claimed', async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), Buffer.alloc(64)]);
    for (const body of [Buffer.from('<html></html>'), Buffer.from('<svg/>'), png, Buffer.from([0xff, 0xd8, 0xff])]) {
      expect((await send(body, { 'content-type': 'image/jpeg' })).status).toBe(415);
    }
    expect((await send(null)).status).toBe(400);
    expect(put).not.toHaveBeenCalled();
  });

  it('refuses a body that declares too much', async () => {
    expect((await send(real, { 'content-length': '999999999' })).status).toBe(413);
  });

  it('stops reading an endless body that declares no length', async () => {
    let sent = 0;
    let cancelled = false;
    const endless = new ReadableStream<Uint8Array>({
      pull(c) { sent += 65536; c.enqueue(new Uint8Array(65536)); },
      cancel() { cancelled = true; },
    });
    expect((await send(endless)).status).toBe(413);
    expect(cancelled).toBe(true);
    expect(sent).toBeLessThan(5 * 1024 * 1024);
  });

  it('returns no storage error text', async () => {
    put.mockRejectedValue(new Error('internal detail'));
    const res = await send(real);
    expect(res.status).toBe(502);
    expect(await res.text()).toBe('{"error":"storage"}');
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('internal detail');
  });
});

describe('readCapped', () => {
  it('joins many small pieces exactly', async () => {
    const data = Buffer.from(Array.from({ length: 200_000 }, (_, n) => n % 251));
    let at = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(c) { if (at >= data.length) return c.close(); c.enqueue(new Uint8Array(data.subarray(at, at += 777))); },
    });
    const req = new Request('http://localhost', { method: 'POST', body, duplex: 'half' } as RequestInit);
    expect(data.equals(await readCapped(req, 200_000) as Buffer)).toBe(true);
  });

  it('reports a connection that breaks', async () => {
    const body = new ReadableStream<Uint8Array>({ pull(c) { c.error(new Error('gone')); } });
    const req = new Request('http://localhost', { method: 'POST', body, duplex: 'half' } as RequestInit);
    expect(await readCapped(req, 100)).toBe('body');
  });
});

describe('cleanJpeg', () => {
  it('removes metadata and keeps the picture data', () => {
    const plain = cleanJpeg(real)!;
    expect(plain).not.toBeNull();
    for (const marker of [0xe1, 0xe2, 0xed, 0xee, 0xfe]) {
      const cleaned = cleanJpeg(withSegment(marker, 'Exif GPS 18.07,-15.95'))!;
      expect(cleaned.equals(plain)).toBe(true);
    }
    expect(cleanJpeg(plain)!.equals(plain)).toBe(true);
  });

  it('refuses every cut-off copy', () => {
    for (let n = 0; n < real.length; n++) expect(cleanJpeg(real.subarray(0, n))).toBeNull();
  });

  it('refuses a cut-off picture that was closed again', () => {
    expect(cleanJpeg(resized(4096, 4096))).toBeNull();
  });

  it('refuses bytes after the end', () => {
    expect(cleanJpeg(Buffer.concat([real, Buffer.from('PK\u0003\u0004')]))).toBeNull();
    expect(cleanJpeg(Buffer.concat([real, real]))).toBeNull();
  });

  it('refuses empty and oversized dimensions', () => {
    for (const [w, h] of [[0, 16], [24, 0], [4097, 16], [24, 65535]]) expect(cleanJpeg(resized(w, h))).toBeNull();
  });

  it('refuses malformed segments', () => {
    expect(cleanJpeg(withSegment(0xdb, 'not a table'))).toBeNull();
    expect(cleanJpeg(withSegment(0xc4, 'not a table'))).toBeNull();
    expect(cleanJpeg(withSegment(0xf0, 'reserved'))).toBeNull();
    expect(cleanJpeg(Buffer.concat([real.subarray(0, 2), Buffer.from([0xff, 0xe1, 0, 0]), real.subarray(2)]))).toBeNull();
  });
});
