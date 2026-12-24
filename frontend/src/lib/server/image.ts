/** Bytes of a request body, or why it was refused. Memory never grows past `max`, whatever length was declared. */
export async function readCapped(req: Request, max: number): Promise<Buffer | 'size' | 'body'> {
  if (Number(req.headers.get('content-length') ?? 0) > max) return 'size';
  if (!req.body) return 'body';
  const reader = req.body.getReader();
  let store = Buffer.alloc(Math.min(max, 64 * 1024));
  let used = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return store.subarray(0, used);
      if (used + value.length > max) {
        void reader.cancel().catch(() => undefined);
        return 'size';
      }
      if (used + value.length > store.length) {
        const bigger = Buffer.alloc(Math.min(max, Math.max(store.length * 2, used + value.length)));
        store.copy(bigger, 0, 0, used);
        store = bigger;
      }
      store.set(value, used);
      used += value.length;
    }
  } catch {
    return 'body';
  }
}

/** Checkout always sends a JPEG of at most 1800 pixels a side, so this leaves plenty of room. */
export const MAX_SIDE = 4096;

const SOI = 0xd8, EOI = 0xd9, SOS = 0xda, DQT = 0xdb, DHT = 0xc4, DRI = 0xdd, COM = 0xfe, APP14 = 0xee;
const isFrame = (m: number) => m >= 0xc0 && m <= 0xc2;
const isApp = (m: number) => m >= 0xe0 && m <= 0xef;

/** Quantisation tables: each is one id byte, then 64 values of one or two bytes. */
function validDqt(s: Buffer) {
  let i = 0;
  while (i < s.length) {
    if (s[i] >> 4 > 1 || (s[i] & 15) > 3) return false;
    i += 1 + 64 * ((s[i] >> 4) + 1);
  }
  return i === s.length && i > 0;
}

/** Huffman tables: one id byte, 16 counts, then as many symbols as the counts add up to. */
function validDht(s: Buffer) {
  let i = 0;
  while (i < s.length) {
    if (i + 17 > s.length || s[i] >> 4 > 1 || (s[i] & 15) > 3) return false;
    const symbols = s.subarray(i + 1, i + 17).reduce((a, n) => a + n, 0);
    if (symbols > 256) return false;
    i += 17 + symbols;
  }
  return i === s.length && i > 0;
}

/**
 * Checks a JPEG from its first byte to its last and returns a copy holding only what is needed to draw it.
 * Location, camera details, thumbnails and comments are left out. Returns null for anything that is not one whole
 * JPEG: another format, a cut-off file, bytes after the end, or a picture that is too large.
 */
export function cleanJpeg(b: Buffer): Buffer | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== SOI) return null;
  const keep: Buffer[] = [b.subarray(0, 2)];
  let i = 2;
  let blocks = 0;
  let components = 0;
  let drawn = 0;
  let tables = 0;

  while (i + 1 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === EOI) {
      // Every 8×8 block takes at least one bit, so less data than that means the picture was cut short.
      if (i + 2 !== b.length || !blocks || drawn * 8 < blocks) return null;
      keep.push(b.subarray(i));
      return Buffer.concat(keep);
    }
    if (i + 4 > b.length) return null;
    const end = i + 2 + b.readUInt16BE(i + 2);
    if (end < i + 4 || end > b.length) return null;
    const segment = b.subarray(i + 4, end);
    let next = end;

    if (isFrame(marker)) {
      if (blocks || segment.length < 6 || segment[0] !== 8) return null;
      const height = segment.readUInt16BE(1), width = segment.readUInt16BE(3);
      components = segment[5];
      if (!width || !height || width > MAX_SIDE || height > MAX_SIDE) return null;
      if ((components !== 1 && components !== 3) || segment.length !== 6 + 3 * components) return null;
      blocks = Math.ceil(width / 8) * Math.ceil(height / 8);
    } else if (marker === SOS) {
      const n = segment[0];
      if (!blocks || !tables || !n || n > components || segment.length !== 4 + 2 * n) return null;
      // Picture data runs until a marker that is neither an escaped 0xff nor a restart.
      while (next + 1 < b.length && !(b[next] === 0xff && b[next + 1] !== 0 && (b[next + 1] < 0xd0 || b[next + 1] > 0xd7))) next++;
      drawn += next - end;
    } else if (marker === DQT) {
      if (!validDqt(segment)) return null;
      tables++;
    } else if (marker === DHT) {
      if (!validDht(segment)) return null;
    } else if (marker === DRI) {
      if (segment.length !== 2) return null;
    } else if (!isApp(marker) && marker !== COM) {
      return null;
    }

    // Of the optional segments only Adobe's 12-byte colour note changes how the picture is drawn.
    const colourNote = marker === APP14 && segment.length === 12 && segment.toString('latin1', 0, 5) === 'Adobe';
    if ((!isApp(marker) && marker !== COM) || colourNote) keep.push(b.subarray(i, next));
    i = next;
  }
  return null;
}
