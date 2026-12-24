import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, locales, isLocale } from './lib/i18n';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const [, first, second] = pathname.split('/');
  if (isLocale(first)) {
    const res = NextResponse.next();
    // The admin pages check the session themselves; this only keeps them out of caches and search engines.
    if (second === 'admin') {
      res.headers.set('Cache-Control', 'private, no-store');
      res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return res;
  }

  const url = req.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`;
  // The bare address always means the Arabic home, so that move is permanent. The others may still change.
  return NextResponse.redirect(url, pathname === '/' ? 308 : 307);
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};

export const supportedLocales = locales;
