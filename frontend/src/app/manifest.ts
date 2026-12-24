import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/site';

/** Name and icons for a phone's home screen. The shop still opens in the browser. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME, short_name: SITE_NAME, start_url: '/', display: 'browser', background_color: '#fef5f0', theme_color: '#fef5f0',
    icons: [
      { src: '/share/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/share/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/share/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
