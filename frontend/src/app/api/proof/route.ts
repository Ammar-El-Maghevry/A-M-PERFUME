import { put } from '@vercel/blob';
import { NextResponse, type NextRequest } from 'next/server';

/** Vercel refuses request bodies over 4.5 MB, so stop a little before that. */
const MAX_BYTES = 4 * 1024 * 1024;

function imageType(b: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Stores a payment screenshot and returns its unguessable link, which goes into the WhatsApp order. */
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== req.headers.get('host')) return NextResponse.json({ error: 'origin' }, { status: 403 });
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return NextResponse.json({ error: 'size' }, { status: 413 });

  const body = Buffer.from(await req.arrayBuffer());
  if (body.length > MAX_BYTES) return NextResponse.json({ error: 'size' }, { status: 413 });
  const type = imageType(body);
  if (!type) return NextResponse.json({ error: 'type' }, { status: 415 });

  try {
    const day = new Date().toISOString().slice(0, 10);
    const { url } = await put(`proofs/${day}/transfer.${type}`, body, {
      access: 'public', addRandomSuffix: true, contentType: type === 'jpg' ? 'image/jpeg' : `image/${type}`,
    });
    return NextResponse.json({ url });
  } catch (e) {
    console.error('Could not store the payment screenshot', e);
    return NextResponse.json({ error: 'storage' }, { status: 502 });
  }
}
