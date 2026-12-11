import type { Collaborator, ProjectAccess } from './lib/site/types'

export interface ProjectOverride {
  title?: string
  description?: string
  category?: string
  topics?: string[]
  links?: { label: string; href: string }[]
  collaborators?: Collaborator[]
  access?: ProjectAccess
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
        'A community-driven native ASI graphics modification implementing Checkerboard Rendering (CBR) in Red Dead Redemption 2 (PC), bringing PlayStation 4 Pro-style half-rate 2× MSAA temporal reconstruction to PC GPUs.',
      category: 'Desktop',
      topics: ['c++', 'vulkan', 'graphics', 'open-source'],
      collaborators: [
        {
          name: 'Atharva Mahajan',
          href: 'https://github.com/mahajanatharva1042',
          avatar: 'https://avatars.githubusercontent.com/u/293110789?v=4',
        },
      ],
      access: {
        title: 'Contribute assets',
        intro:
          'Sound, 3D models and textures are the parts I cannot do alone. Artists and sound designers work in private repositories on GitHub, one per area, and preview their work in Asset Lab and Sound Lab. Access is by invitation: pick the areas you would like to join and send a short request with something you made.',
        steps: [
          'Pick the areas you would like to work on.',
          'Send the request from this page, with your GitHub username.',
          'You get an invitation to those private repositories; two-factor authentication is required.',
        ],
        areas: [
          { id: 'weapons', title: 'Weapons', description: 'Firearms, melee weapons, bows and explosives' },
          { id: 'vehicles', title: 'Vehicles', description: 'Cars, trucks, boats and aircraft, with cockpits' },
          { id: 'buildings', title: 'Buildings', description: 'Architecture, building kits, furniture and props' },
          { id: 'clothes', title: 'Clothes', description: 'Garments, armour shells and helmets' },
          { id: 'tools', title: 'Tools', description: 'Hand and work tools' },
          { id: 'nature', title: 'Nature', description: 'Plants, trees, ground cover and livestock' },
          { id: 'characters', title: 'Characters', description: 'Bodies, faces and animation clips' },
          { id: 'sounds', title: 'Sounds', description: 'Synthesised sound designs, no recordings' },
          { id: 'textures', title: 'Textures', description: 'Texture sources and packs' },
        ],
        empty: 'No area picked yet',
        action: 'Request access',
      },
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
