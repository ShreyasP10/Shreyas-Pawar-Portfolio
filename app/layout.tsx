import type { Metadata, Viewport } from 'next'
import { SITE_URL, asset } from '@/lib/site/basePath'
import { fraunces, manrope } from '@/lib/fonts'
import { SOCIALS } from '@/lib/site/socials'
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/fraunces'
import './globals.css'

const DESCRIPTION =
  'Portfolio of Shreyas Pawar - computer-vision, geospatial and full-stack engineer building AI systems that make sense of the world.'

const SITE_TITLE = 'Shreyas Pawar | AI, Geospatial & Full-Stack Developer'

const OG_IMAGE = {
  url: asset('/og-image.png'),
  width: 1200,
  height: 630,
  alt: 'Shreyas Pawar - AI, geospatial and full-stack developer',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: DESCRIPTION,
  applicationName: 'Shreyas Pawar Portfolio',
  creator: 'Shreyas Pawar',
  authors: [{ name: 'Shreyas Pawar', url: 'https://github.com/ShreyasP10' }],
  keywords: [
    'Shreyas Pawar',
    'AI developer',
    'computer vision',
    'geospatial',
    'remote sensing',
    'full-stack developer',
    'Android developer',
  ],
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    title: SITE_TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: 'Shreyas Pawar',
    type: 'website',
    locale: 'en_US',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: DESCRIPTION,
    creator: '@ShreyasPawar_',
    images: [OG_IMAGE.url],
  },
  appleWebApp: {
    capable: true,
    title: 'Shreyas Pawar',
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0f11' },
  ],
  width: 'device-width',
  initialScale: 1,
}

const SCRIPT_SRC =
  process.env.NODE_ENV === 'development'
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : "'self' 'unsafe-inline'"

const CSP = [
  "default-src 'self'",
  "connect-src 'self' https://api.github.com",
  "img-src 'self' data: https://*.githubusercontent.com https://github.com",
  `script-src ${SCRIPT_SRC}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "media-src 'self'",
  "frame-src 'none'",
  "manifest-src 'self'",
  "form-action 'none'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ')

const themeBootstrap = `
try {
  var t = localStorage.getItem('theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {}
`

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Shreyas Pawar',
  alternateName: 'ShreyasP10',
  url: `${SITE_URL}/`,
  sameAs: SOCIALS.map((s) => s.href),
  jobTitle: 'AI and full-stack developer',
  description:
    'Builds computer-vision, geospatial and full-stack systems — from satellite super-resolution to encrypted messaging.',
  knowsAbout: [
    'Machine Learning',
    'Computer Vision',
    'Remote Sensing',
    'Full-stack Development',
    'Android Development',
  ],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Thane',
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
