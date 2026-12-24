/** Returned when nothing trustworthy says who the visitor is. */
export const UNKNOWN_VISITOR = 'unknown';

/** The first four groups of an IPv6 address: one home or phone line owns at least all of these. */
function network64(ip: string): string | null {
  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves[1] ? halves[1].split(':') : [];
  const gap = 8 - head.length - tail.length;
  if (halves.length === 2 ? gap < 1 : gap !== 0) return null;
  const groups = [...head, ...Array<string>(gap).fill('0'), ...tail];
  if (!groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return null;
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':')}::/64`;
}

/** Puts every spelling of one address under one key, or returns null when it is not an address. */
export function normaliseIp(raw: string): string | null {
  const ip = raw.trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/, '');
  if (ip.length > 45) return null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
    const parts = ip.split('.').map(Number);
    return parts.every((n) => n <= 255) ? parts.join('.') : null;
  }
  return ip.includes(':') ? network64(ip) : null;
}

/**
 * The visitor's address, read only from headers that Vercel sets itself on every request.
 * Outside Vercel a visitor could write those headers, so there they are ignored.
 * The first value of a list is used: Vercel sends a single address.
 */
export function clientIp(req: Request): string {
  if (process.env.VERCEL !== '1') return UNKNOWN_VISITOR;
  const raw = req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-real-ip') ?? '';
  return normaliseIp(raw.split(',')[0]) ?? UNKNOWN_VISITOR;
}
