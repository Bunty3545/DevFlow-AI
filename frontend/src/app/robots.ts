import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://devflow-ai.example.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/login', '/register', '/privacy', '/terms', '/security'],
        disallow: ['/api/', '/settings', '/users', '/profile'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
