import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/** The __Host- prefix makes browsers refuse the cookie unless it is Secure, host-only and on path "/". */
export const SESSION_COOKIE = '__Host-am_admin';
export const SESSION_SECONDS = 2 * 60 * 60;

interface AdminConfig { email: string; hash: ScryptHash; key: Buffer }
interface ScryptHash { N: number; r: number; p: number; salt: Buffer; key: Buffer }

/** Reads "scrypt:N:r:p:salt:key", the format printed by scripts/admin-password.mjs. */
function parseHash(value: string): ScryptHash | null {
  const m = /^scrypt:(\d{5,6}):(\d{1,2}):(\d{1,2}):([\w-]{22,64}):([\w-]{43})$/.exec(value);
  if (!m) return null;
  const [N, r, p] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (N < 2 ** 14 || N > 2 ** 17 || (N & (N - 1)) !== 0 || r !== 8 || p < 1 || p > 5) return null;
  return { N, r, p, salt: Buffer.from(m[4], 'base64url'), key: Buffer.from(m[5], 'base64url') };
}

/** Null when a variable is missing or malformed: every caller then refuses access. */
function adminConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? '';
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() ?? '';
  const hash = parseHash(passwordHash);
  if (!email || !hash || secret.length < 32) return null;
  // The signing key depends on all three values, so changing the password ends every open session.
  const key = createHmac('sha256', secret).update(`admin-session\n${email}\n${passwordHash}`).digest();
  return { email, hash, key };
}

export function adminConfigured(): boolean {
  return adminConfig() !== null;
}

function sameText(a: string, b: string): boolean {
  const digest = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

function derive(password: string, h: ScryptHash): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), h.salt, h.key.length, { N: h.N, r: h.r, p: h.p, maxmem: 256 * h.N * h.r }, (err, key) =>
      err ? reject(err) : resolve(key));
  });
}

/** Does the same work for a wrong e-mail as for a wrong password. */
export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const cfg = adminConfig();
  if (!cfg) return false;
  const emailOk = sameText(email.trim().toLowerCase(), cfg.email);
  const passwordOk = timingSafeEqual(await derive(password, cfg.hash), cfg.hash.key);
  return emailOk && passwordOk;
}

function sign(payload: string, key: Buffer): string {
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function createSession(now = Date.now()): string {
  const cfg = adminConfig();
  if (!cfg) throw new Error('Admin sign-in is not configured');
  const iat = Math.floor(now / 1000);
  const payload = Buffer.from(JSON.stringify({ iat, exp: iat + SESSION_SECONDS, id: randomBytes(16).toString('base64url') })).toString('base64url');
  return `${payload}.${sign(payload, cfg.key)}`;
}

export function sessionValid(token: string | undefined, now = Date.now()): boolean {
  const cfg = adminConfig();
  if (!cfg || !token || token.length > 512) return false;
  const [payload, signature, ...rest] = token.split('.');
  if (!payload || !signature || rest.length > 0 || !sameText(signature, sign(payload, cfg.key))) return false;
  try {
    const { iat, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    const t = now / 1000;
    return Number.isInteger(iat) && Number.isInteger(exp) && exp - iat === SESSION_SECONDS && iat <= t + 60 && t < exp;
  } catch {
    return false;
  }
}

/** For server components and API routes. Call it before any admin work, in every admin route. */
export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return sessionValid(jar.get(SESSION_COOKIE)?.value);
}

export function sessionCookie(token: string): string {
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${token ? SESSION_SECONDS : 0}; HttpOnly; Secure; SameSite=Strict`;
}

/** Only this site's own pages may post here. A missing or unreadable Origin is refused. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
