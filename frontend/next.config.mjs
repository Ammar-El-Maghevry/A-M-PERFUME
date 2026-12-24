const dev = process.env.NODE_ENV === 'development';
const LOCALES = '(fr|ar|en)';
const PHOTOS = ['cut', 'box', 'open'];

/**
 * Every page except the catalogue is built once and served from Vercel's cache, so a nonce, which must change
 * on each request, is not possible without rendering every visit. 'unsafe-inline' for scripts is what Next's
 * own inline scripts need here; everything else is closed.
 */
const csp = Object.entries({
  'default-src': ["'self'"],
  // The dev server compiles with eval and reloads over a web socket. The live site does neither.
  'script-src': ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : [])],
  'script-src-attr': ["'none'"],
  'connect-src': ["'self'", ...(dev ? ['ws:'] : [])],
  // React writes style attributes. Google serves the fonts of the account and admin pages (LegacyFonts).
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  'font-src': ["'self'", 'https://fonts.gstatic.com'],
  // The checkout shows the payment screenshot back to the customer from Vercel Blob.
  'img-src': ["'self'", 'data:', 'blob:', 'https://*.public.blob.vercel-storage.com'],
  'object-src': ["'none'"],
  'frame-src': ["'none'"],
  'worker-src': ["'none'"],
  'base-uri': ["'none'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
}).map(([name, values]) => `${name} ${values.join(' ')}`).join('; ');

/** The checkout asks for the location and copies the payment number. The gift sets' silent films start by themselves. Nothing else is used. */
const permissions = [
  'geolocation=(self)', 'clipboard-write=(self)', 'autoplay=(self)',
  ...['accelerometer', 'camera', 'display-capture', 'encrypted-media', 'fullscreen', 'gyroscope', 'hid',
    'magnetometer', 'microphone', 'midi', 'payment', 'picture-in-picture', 'publickey-credentials-get',
    'screen-wake-lock', 'serial', 'usb', 'xr-spatial-tracking'].map((name) => `${name}=()`),
].join(', ');

const everywhere = {
  'Content-Security-Policy': csp,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': permissions,
  // No "preload" and no "includeSubDomains": both bind the whole domain for years, so the owner decides.
  'Strict-Transport-Security': 'max-age=63072000',
  // allow-popups keeps the WhatsApp window the checkout opens working.
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
const uncached = { 'Cache-Control': 'private, no-store' };
const hidden = { 'X-Robots-Tag': 'noindex, nofollow' };

const rule = (source, headers) => ({ source, headers: Object.entries(headers).map(([key, value]) => ({ key, value })) });

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // The catalogue is built on each visit. Without this, its title and link preview would arrive after the page's head.
  htmlLimitedBots: /.*/,
  images: {
    // Only the site's own photos are resized, to no more widths and qualities than its layouts use. Every other
    // spelling of an address would be a new paid conversion on Vercel, and past the plan's limit photos stop.
    localPatterns: PHOTOS.map((folder) => ({ pathname: `/${folder}/**`, search: '' })),
    qualities: [75],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    formats: ['image/webp'],
    dangerouslyAllowSVG: false,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'none'; sandbox",
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  headers: async () => [
    rule('/:path*', everywhere),
    // Image search and link previews show the photos on other sites.
    ...[`/:folder(${PHOTOS.join('|')}|logo|share)/:path*`, '/_next/image'].map((source) => rule(source, { 'Cross-Origin-Resource-Policy': 'cross-origin' })),
    rule('/api/:path*', { ...uncached, ...hidden }),
    rule(`/:locale${LOCALES}/admin/:path*`, { ...uncached, ...hidden }),
  ],
  // This perfume was replaced by the one the shop really sells.
  redirects: async () => [{ source: `/:locale${LOCALES}/products/rayhaan-elixir`, destination: '/:locale/products/rayhaan-vantage', permanent: false }],
};

export default nextConfig;
