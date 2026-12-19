import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/app/checkout', '/app/orders', '/app/account', '/kit'],
    },
    sitemap: new URL('/sitemap.xml', env.SITE_URL).toString(),
  };
}
