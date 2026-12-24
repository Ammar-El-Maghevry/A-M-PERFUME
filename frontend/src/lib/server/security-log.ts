/**
 * Structured security events for the server logs.
 *
 * Nothing a visitor typed can reach the log: events, field names and text values must come from the lists below,
 * numbers must be small, and addresses are cut to their network part. Anything else becomes "other" or is left out.
 * To log a new reason, add its code here. Never pass a free text value and never widen the lists to a pattern.
 */
const EVENTS = new Set([
  'admin_login_ok', 'admin_login_failed', 'admin_login_origin_refused', 'admin_login_rate_limited',
  'admin_login_not_configured', 'admin_logout', 'admin_denied',
  'proof_refused', 'order_refused', 'rate_limited', 'rate_store_down', 'server_error',
]);

const CODES = new Set([
  // Where it happened
  'proof', 'order', 'admin', 'admin-login', 'admin-logout', '/api/proof', '/api/order',
  // Why
  'origin', 'size', 'body', 'type', 'storage', 'rate', 'method', 'credentials', 'session', 'expired', 'config', 'invalid',
  'price', 'quantity', 'stock', 'product', 'total', 'payment', 'validation',
  // Details
  'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'ar', 'fr', 'en',
]);

const TEXT_FIELDS = new Set(['route', 'name', 'limit', 'reason', 'method', 'type', 'locale']);
const NUMBER_FIELDS = new Set(['status', 'bytes', 'count', 'limit', 'retryAfter', 'windowMs']);
const FLAG_FIELDS = new Set(['blocked']);

/** Shorter than a phone number, so one passed by mistake can never appear. */
const MAX_NUMBER = 9_999_999;

/** Keeps the network part of an address: enough to see one source repeating, too little to identify a visitor. */
function maskIp(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/i.exec(ip);
  if (v4) {
    const parts = v4.slice(1, 4).map(Number);
    return parts.every((n) => n <= 255) ? `${parts.join('.')}.0/24` : 'other';
  }
  if (!/^[0-9a-f:]{2,39}$/i.test(ip) || !ip.includes(':')) return 'other';
  const [head, ...rest] = ip.split('::');
  const groups = head ? head.split(':') : [];
  if (rest.length > 1 || groups.length > 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/i.test(g))) return 'other';
  if (!rest.length && groups.length !== 8) return 'other';
  while (groups.length < 3) groups.push('0');
  return `${groups.slice(0, 3).join(':').toLowerCase()}::/48`;
}

function clean(key: string, value: unknown): string | number | boolean | undefined {
  if (key === 'ip') return typeof value === 'string' ? maskIp(value) : 'other';
  if (typeof value === 'number' && NUMBER_FIELDS.has(key)) {
    return Number.isInteger(value) && value >= 0 && value <= MAX_NUMBER ? value : 'other';
  }
  if (typeof value === 'string' && TEXT_FIELDS.has(key)) return CODES.has(value) ? value : 'other';
  if (typeof value === 'boolean' && FLAG_FIELDS.has(key)) return value;
  return undefined;
}

/** Records a security event without personal data or secrets. Always one line, and never throws. */
export function securityLog(event: string, fields: Record<string, string | number | boolean> = {}): void {
  const line: Record<string, string | number | boolean> = { kind: 'security', event: EVENTS.has(event) ? event : 'other' };
  let dropped = 0;
  for (const [key, value] of Object.entries(fields ?? {})) {
    const safe = clean(key, value);
    if (safe === undefined) dropped += 1;
    else line[key] = safe;
  }
  if (dropped) line.dropped = dropped;
  console.warn(JSON.stringify(line));
}
