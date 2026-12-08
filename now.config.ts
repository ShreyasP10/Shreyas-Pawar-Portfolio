/**
 * "Currently building" is intentionally empty for now. Add items here when
 * there is something to show; the overview card stays blank until then.
 */
export interface NowItem {
  name: string
  href?: string
  about?: string
  overview?: 'web' | 'also'
}

export const now: { reviewed: string; items: NowItem[] } = {
  reviewed: '2026-12-08',
  items: [],
}

export default now
