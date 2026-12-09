export interface ProjectOverride {
  title?: string
  description?: string
  category?: string
  topics?: string[]
  links?: { label: string; href: string }[]
  hidden?: boolean
  show?: boolean
  status?: 'active' | 'research' | 'private' | 'preview' | 'archived'
  reviewed?: string
}

export interface SiteConfig {
  username: string
  featured: string[]
  contributions: string[]
  hidden: string[]
  showForks: boolean
  showArchived: boolean
  showAllByDefault: boolean
  overrides: Record<string, ProjectOverride>
  categories: { name: string; match: string[] }[]
  fallbackCategory: string
}

const config: SiteConfig = {
  username: 'ShreyasP10',

  featured: [
    'Resolvance',
    'AURA-AGI',
    'LifeLensIQ-Web',
    'Kepler-404',
    'GeoGuide',
    'Chatrix',
    'camptel-ai',
    'Notes-Application-using-JavaFX',
  ],

  contributions: ['Checkerboard-Rendering', 'Edge-Optimized-POS-Analytics', 'PayNow'],

  hidden: ['ShreyasP10', 'Shreyas-Pawar-Portfolio'],

  showForks: false,
  showArchived: false,
  showAllByDefault: true,

  overrides: {
    Resolvance: {
      title: 'Resolvance',
      description:
        'Sovereign super-resolution for Sentinel-2: AI-powered 10 m to 3.3 m (3×) enhancement with spectral fidelity and per-pixel uncertainty quantification.',
      category: 'AI & Data',
      topics: ['sentinel-2', 'super-resolution', 'remote-sensing', 'python'],
      status: 'active',
    },
    'AURA-AGI': {
      title: 'AURA-AGI',
      description:
        'Desktop voice assistant that combines speech recognition, LLM routing, vision, image generation and system control behind a single hotword.',
      category: 'AI & Data',
      topics: ['python', 'llm', 'voice-assistant', 'computer-vision'],
      status: 'active',
    },
    'LifeLensIQ-Web': {
      title: 'LifeLensIQ Web',
      description:
        'Chrome extension and React dashboard that collect personal activity data for the Life Intelligence Quotient ML model, with timelines, productivity score and CSV/JSON export.',
      category: 'Web Apps',
      topics: ['react', 'chrome-extension', 'firebase', 'analytics'],
      links: [{ label: 'Live demo', href: 'https://life-lens-iq-web.vercel.app' }],
      status: 'active',
    },
    'Kepler-404': {
      title: 'Kepler-404',
      description:
        'Full-stack prototype that super-resolves Landsat 9 thermal infrared imagery from 200 m to 100 m, colorizes thermal bands and exports GIS-ready GeoTIFFs.',
      category: 'AI & Data',
      topics: ['pytorch', 'remote-sensing', 'landsat', 'gis'],
      links: [{ label: 'Live demo', href: 'https://kepler-404.vercel.app' }],
      status: 'active',
    },
    GeoGuide: {
      title: 'GeoGuide',
      description:
        'Android compass app that points north and shows the user’s latitude, longitude and gravity readings in real time.',
      category: 'Mobile',
      topics: ['android', 'java', 'sensors', 'compass'],
      status: 'active',
    },
    Chatrix: {
      title: 'Chatrixz',
      description:
        'Zero-login, anonymous encrypted group chat PWA. Join rooms by 4-digit code and exchange AES-256-GCM messages in real time.',
      category: 'Web Apps',
      topics: ['encryption', 'pwa', 'webrtc', 'firebase'],
      links: [{ label: 'Live demo', href: 'https://chatrix-khaki.vercel.app' }],
      status: 'active',
    },
    'camptel-ai': {
      title: 'Camptel AI',
      description:
        'AI decision-intelligence platform that turns academic, attendance, placement and engagement data into dashboards and plain-English answers.',
      category: 'AI & Data',
      topics: ['nextjs', 'gemini', 'bigquery', 'analytics'],
      links: [{ label: 'Live demo', href: 'https://camptel-ai.vercel.app' }],
      status: 'active',
    },
    'Notes-Application-using-JavaFX': {
      title: 'Notes Application (JavaFX)',
      description:
        'Lightweight JavaFX desktop app for creating, organizing and managing notes through a clean, intuitive interface.',
      category: 'Desktop',
      topics: ['java', 'javafx', 'desktop', 'notes'],
      status: 'active',
    },
    'Checkerboard-Rendering': {
      title: 'Checkerboard Rendering',
      description:
        'Open-source contribution to a native Vulkan/DX12 graphics mod that reconstructs PS4 Pro-style checkerboard frames in Red Dead Redemption 2 on PC.',
      category: 'Desktop',
      topics: ['c++', 'vulkan', 'graphics', 'open-source'],
      status: 'active',
    },
    'Edge-Optimized-POS-Analytics': {
      title: 'Edge POS Analytics',
      description:
        'Open-source contribution to a hybrid edge-cloud POS analytics architecture with a KAN gate, circuit breakers, rate limiting and idempotency.',
      category: 'AI & Data',
      topics: ['python', 'edge-ai', 'analytics', 'open-source'],
      status: 'active',
    },
    PayNow: {
      title: 'PayNow',
      description:
        'Open-source contribution to a local-only Flutter digital-wallet demo covering payments, budgets, investments, loans and rewards.',
      category: 'Mobile',
      topics: ['flutter', 'dart', 'fintech', 'open-source'],
      status: 'active',
    },
  },

  categories: [
    { name: 'AI & Data', match: ['ai', 'ml', 'llm', 'python', 'rag', 'computer-vision', 'remote-sensing'] },
    { name: 'Web Apps', match: ['react', 'nextjs', 'pwa', 'firebase', 'TypeScript', 'JavaScript'] },
    { name: 'Mobile', match: ['android', 'kotlin', 'Java', 'flutter', 'mobile-app'] },
    { name: 'Desktop', match: ['javafx', 'desktop', 'C#'] },
  ],

  fallbackCategory: 'Tools',
}

export default config
