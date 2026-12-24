import type { MetadataRoute } from 'next';

/** A polite request to crawlers, not a protection: anything private must be refused by the server. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/*/cart', '/*/checkout', '/*/account'] } };
}
