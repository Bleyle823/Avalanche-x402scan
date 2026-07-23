import { env } from '@/env';

import type { MetadataRoute } from 'next';

const baseUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    '/transactions',
    '/resources',
    '/networks',
    '/ecosystem',
    '/facilitators',
    '/composer',
    '/developer',
  ] as const;

  return paths.map((path, index) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: index <= 1 ? 'hourly' : 'daily',
    priority: index === 0 ? 1 : index <= 1 ? 0.8 : index <= 2 ? 0.7 : 0.6,
  }));
}
