export interface LatestEntry {
  id: string
  date: string
  status: 'done' | 'now' | 'planned'
  kind: 'Milestone' | 'In progress'
  title: string
  media?: string
  href?: string
}

/** The three most recent milestones shown on the overview. */
export const LATEST: LatestEntry[] = [
  {
    id: 'chatrixz-release',
    date: '2026-08-30',
    status: 'done',
    kind: 'Milestone',
    title: 'Chatrixz encrypted group chat released',
    media: '/projects/chatrixz.png',
    href: 'https://chatrix-khaki.vercel.app',
  },
  {
    id: 'camptel-google-cloud',
    date: '2026-08-04',
    status: 'done',
    kind: 'Milestone',
    title: 'Camptel AI shipped for the Google Cloud Gen AI Academy',
    media: '/projects/camptel-ai.png',
    href: 'https://camptel-ai.vercel.app',
  },
  {
    id: 'kepler-isro',
    date: '2026-07-26',
    status: 'done',
    kind: 'Milestone',
    title: 'Kepler-404 built for ISRO SAC BAH 2026',
    media: '/projects/kepler-404.png',
    href: 'https://kepler-404.vercel.app',
  },
]
