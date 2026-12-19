import type { MetadataRoute } from 'next';
import { ROUTES } from '@/constants/routes';
import { env } from '@/lib/env';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    ROUTES.home,
    ROUTES.partners,
    ROUTES.app,
    ROUTES.privacy,
    ROUTES.terms,
    ROUTES.refunds,
  ];
  return pages.map((path) => ({
    url: new URL(path, env.SITE_URL).toString(),
    changeFrequency: path === ROUTES.home ? 'weekly' : 'monthly',
    priority: path === ROUTES.home ? 1 : 0.6,
  }));
}
