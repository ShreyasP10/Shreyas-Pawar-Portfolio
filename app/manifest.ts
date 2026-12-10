import type { MetadataRoute } from 'next'
import { asset } from '@/lib/site/basePath'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Shreyas Pawar | AI, Geospatial & Full-Stack Developer',
    short_name: 'Shreyas Pawar',
    description:
      'Portfolio of Shreyas Pawar - computer-vision, geospatial and full-stack engineer.',
    start_url: asset('/'),
    scope: asset('/'),
    display: 'standalone',
    background_color: '#0e0f11',
    theme_color: '#ffd700',
    lang: 'en',
    dir: 'ltr',
    icons: [
      {
        src: asset('/icon-192.png'),
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: asset('/icon-512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: asset('/icon-maskable-512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
