import data from '@/data/commit-activity.json'

export interface CommitWeek {
  week: string
  commits: number
  days?: number[]
}

export interface CommitDay {
  date: string
  commits: number
}

export interface ActivityFeed {
  weeks: CommitWeek[]
  latestPush: string
  fetchedAt?: string
  source?: string
}

export function commitWeeks(): CommitWeek[] {
  return feedWeeks
}

let feedWeeks: CommitWeek[] = (data as { weeks: CommitWeek[] }).weeks
let feedLatestPush: string = (data as { latestPush?: string }).latestPush ?? ''

/** Replace the committed snapshot with the live feed (browser only). */
export function setLiveActivity(feed: Partial<ActivityFeed> | null | undefined): void {
  if (!feed) return
  if (Array.isArray(feed.weeks) && feed.weeks.length) feedWeeks = feed.weeks
  if (typeof feed.latestPush === 'string' && feed.latestPush) feedLatestPush = feed.latestPush
}

/** The weeks starting on or after `since` (epoch ms). */
export function weeksSince(weeks: readonly CommitWeek[], since: number): CommitWeek[] {
  return weeks.filter((w) => Date.parse(w.week) >= since)
}

export function commitSummary(weeks: readonly CommitWeek[]): {
  total: number
  perWeek: number
  peak: number
} {
  const total = weeks.reduce((sum, w) => sum + w.commits, 0)
  return {
    total,
    perWeek: weeks.length ? Math.round((total / weeks.length) * 10) / 10 : 0,
    peak: Math.max(0, ...weeks.map((w) => w.commits)),
  }
}

/** Latest push anywhere on the public profile, newer than any featured repo. */
export function latestPush(): string {
  return feedLatestPush
}

/** Fetch the live contribution calendar through the same-origin proxy. */
export async function loadLiveActivity(signal?: AbortSignal): Promise<ActivityFeed | null> {
  try {
    const { asset } = await import('./basePath')
    const res = await fetch(asset('/api/activity'), { signal, headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const feed = (await res.json()) as ActivityFeed
    if (!Array.isArray(feed.weeks) || !feed.weeks.length) return null
    setLiveActivity(feed)
    return feed
  } catch {
    return null
  }
}

export function commitDays(
  weeks: readonly CommitWeek[],
  today = new Date().toISOString().slice(0, 10),
): CommitDay[][] {
  if (!weeks.some((w) => w.days?.length === 7)) return []
  return weeks.map((w) => {
    const start = Date.parse(w.week)
    return (w.days ?? [0, 0, 0, 0, 0, 0, 0])
      .map((commits, i) => ({
        date: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
        commits,
      }))
      .filter((d) => d.date <= today)
  })
}

export function heatLevel(commits: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (commits <= 0 || max <= 0) return 0
  return Math.min(4, Math.max(1, Math.ceil((Math.sqrt(commits) / Math.sqrt(max)) * 4))) as
    | 1
    | 2
    | 3
    | 4
}
