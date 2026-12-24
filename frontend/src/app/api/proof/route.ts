import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';
import { NextResponse, type NextRequest } from 'next/server';
import { cleanJpeg, readCapped } from '@/lib/server/image';
import { rateLimit, tooMany } from '@/lib/server/rate-limit';
import { securityLog } from '@/lib/server/security-log';

export const runtime = 'nodejs';

/** Vercel refuses request bodies over 4.5 MB, so stop a little before that. */
const MAX_BYTES = 4 * 1024 * 1024;
/** Generous, because many customers of one phone company can share an address. */
const LIMIT = { limit: 20, windowMs: 10 * 60 * 1000 };

const STATUS = { origin: 403, size: 413, body: 400, type: 415, storage: 502 } as const;

function refuse(reason: keyof typeof STATUS) {
  securityLog('proof_refused', { reason });
  return NextResponse.json({ error: reason }, { status: STATUS[reason] });
}

function sameOrigin(req: NextRequest) {
  try {
    return new URL(req.headers.get('origin') ?? '').host === req.headers.get('host');
  } catch {
    return false;
  }
}

/** Stores a payment screenshot and returns its unguessable link, which goes into the WhatsApp order. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return refuse('origin');
  const { ok, retryAfter } = await rateLimit(req, 'proof', LIMIT);
  if (!ok) return tooMany(retryAfter);

  const body = await readCapped(req, MAX_BYTES);
  if (typeof body === 'string') return refuse(body);
  const image = cleanJpeg(body);
  if (!image) return refuse('type');

  try {
    const day = new Date().toISOString().slice(0, 10);
    const { url } = await put(`proofs/${day}/${randomUUID()}.jpg`, image, {
      access: 'public', addRandomSuffix: true, contentType: 'image/jpeg',
      // The shortest time allowed, so that a deleted screenshot soon stops opening.
      cacheControlMaxAge: 60,
    });
    return NextResponse.json({ url });
  } catch (e) {
    console.error('Could not store the payment screenshot', e instanceof Error ? e.name : 'unknown');
    return refuse('storage');
  }
}
