import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site/basePath'

const siteUrl = SITE_URL.replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/demo'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
