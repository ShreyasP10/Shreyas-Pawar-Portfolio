import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site/basePath'
import { snapshotProjects } from '@/lib/site/github'
import { projectPagePath } from '@/lib/site/projectPages'

const siteUrl = SITE_URL.replace(/\/$/, '')
const buildDate = new Date()

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: buildDate,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${siteUrl}/3d`,
      lastModified: buildDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ]

  const projects: MetadataRoute.Sitemap = snapshotProjects().map((project) => ({
    url: `${siteUrl}${projectPagePath(project)}`,
    lastModified: project.pushed_at ? new Date(project.pushed_at) : buildDate,
    changeFrequency: 'monthly',
    priority: project.featured ? 0.7 : 0.6,
  }))

  return [...pages, ...projects]
}
