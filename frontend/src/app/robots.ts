import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/**
 * The cart, checkout and account pages say "noindex" themselves. They must stay open to crawlers here,
 * because a crawler that is kept out never reads that and may list the bare address.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] }, sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
