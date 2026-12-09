import type { TimelineEntry, TimelineStatus } from '@/timeline.config'

export const STATUS_ORDER: TimelineStatus[] = ['planned', 'now', 'done']

export const STATUS_LABEL: Record<TimelineStatus, string> = {
  planned: 'Planned',
  now: 'In progress',
  done: 'Done',
}

/** 'YYYY-MM' → "Oct 2026"; 'YYYY-MM-DD' → "11 Oct 2026". */
export function formatTimelineDate(date: string): string {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number)
  if (!year || !month) return date
  const value = new Date(Date.UTC(year, month - 1, day || 1))
  return value.toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    ...(day ? { day: 'numeric' } : {}),
    month: 'short',
    year: 'numeric',
  })
}

/** Planned first, then in progress, then done; newest first inside each. */
export function sortTimeline(entries: readonly TimelineEntry[]): TimelineEntry[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const status = STATUS_ORDER.indexOf(a.entry.status) - STATUS_ORDER.indexOf(b.entry.status)
      if (status !== 0) return status
      const dateA = a.entry.date ?? ''
      const dateB = b.entry.date ?? ''
      if (dateA !== dateB) return dateA < dateB ? 1 : -1
      return a.index - b.index
    })
    .map(({ entry }) => entry)
}

/** Years that actually appear, newest first. */
export function timelineYears(entries: readonly TimelineEntry[]): string[] {
  return [...new Set(entries.map((entry) => entry.date?.slice(0, 4)).filter((year): year is string => !!year))].sort(
    (a, b) => b.localeCompare(a),
  )
}

/** Tags used at least `min` times, most used first, then alphabetically. */
export function timelineTags(entries: readonly TimelineEntry[], min = 2): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const entry of entries) {
    for (const tag of new Set(entry.tags ?? [])) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts]
    .filter(([, count]) => count >= min)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

/** Done and in-progress entries, newest first. */
export function recentTimeline(entries: readonly TimelineEntry[], count: number): TimelineEntry[] {
  return entries
    .filter((entry) => entry.status !== 'planned' && entry.date)
    .sort((a, b) => (a.date! < b.date! ? 1 : a.date! > b.date! ? -1 : 0))
    .slice(0, count)
}
