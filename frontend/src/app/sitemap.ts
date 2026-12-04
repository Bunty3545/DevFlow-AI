import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://devflow-ai.example.com';
  const lastModified = new Date();

  const routes = ['/login', '/register', '/privacy', '/terms', '/security'];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified,
    changeFrequency: route === '/login' ? 'weekly' : 'monthly',
    priority: route === '/login' ? 0.9 : 0.6,
  }));
}
