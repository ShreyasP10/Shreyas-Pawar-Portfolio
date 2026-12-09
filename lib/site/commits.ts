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

export function commitWeeks(): CommitWeek[] {
  return (data as { weeks: CommitWeek[] }).weeks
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
  return (data as { latestPush?: string }).latestPush ?? ''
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
