import commitDaysData from '@/data/commit-days.json'
import type { TimelineEntry, TimelineStatus } from '@/timeline.config'

export const STATUS_ORDER: TimelineStatus[] = ['planned', 'now', 'done']

export const STATUS_LABEL: Record<TimelineStatus, string> = {
  planned: 'Planned',
  now: 'In progress',
  done: 'Done',
}

export interface CommitDayRepo {
  days: Record<string, number>
  total: number
  first: string | null
  last: string | null
  mode: 'owner' | 'contributor'
}

interface CommitDaysFile {
  generatedAt: string
  source: string
  latest: string
  authors: string[]
  repos: Record<string, CommitDayRepo>
}

const COMMIT_DAYS = commitDaysData as CommitDaysFile

export const TIMELINE_AS_OF = COMMIT_DAYS.latest
export const PLANNED_DAYS = 7
export const IN_PROGRESS_DAYS = 5

const DAY_MS = 86_400_000

function calendarDays(date: string, reference: string): number {
  const from = Date.parse(`${date}T00:00:00Z`)
  const to = Date.parse(`${reference}T00:00:00Z`)
  if (Number.isNaN(from) || Number.isNaN(to)) return Number.POSITIVE_INFINITY
  return Math.round((to - from) / DAY_MS)
}

export interface EntryStatus {
  statuses: TimelineStatus[]
  first: string | null
  last: string | null
}

// Manual status pins from the project owner. These win over the
// commit-recency derivation so a project can be marked done/in-progress
// deliberately (e.g. portfolio shipped, new Dec 2026 starts still under way).
export const PINNED_STATUSES: Record<string, TimelineStatus> = {
  // Completed
  'Shreyas-Pawar-Portfolio': 'done',
  'LifeLensIQ-Web': 'done',
  'LifeLensIQ-App': 'done',
  stryva: 'done',
  cropiq: 'done',
  'CropIQ-Web-Portal': 'done',
  // In progress
  'Real-time-PCB-defect-detection-with-cited-IPC-A-610-and-BOM-rework-guidance-by-traceable-evidence': 'now',
  Public: 'now',
  'Asynchronous-Camera-Reprojection': 'now',
  'DWT-UNet-Based-Automated-Skull-Stripping-and-GM-WM-CSF-Segmentation-of-Brain-MRI': 'now',
  'charger-watch': 'now',
}

/** New projects are planned for 7 days after their first commit; anything
 *  with a commit in the last 5 days is also in progress. Everything without a
 *  recent commit is done. A planned project can therefore also be in progress
 *  or done. Pinned statuses (above) always win. */
export function statusesForEntry(
  entry: TimelineEntry,
  asOf = TIMELINE_AS_OF,
  repos: Record<string, CommitDayRepo> = COMMIT_DAYS.repos,
): EntryStatus {
  if (!entry.project) {
    return { statuses: [entry.status], first: null, last: null }
  }

  const pinned = PINNED_STATUSES[entry.project]
  if (pinned) {
    const repo = repos[entry.project]
    return { statuses: [pinned], first: repo?.first ?? null, last: repo?.last ?? null }
  }

  const repo = repos[entry.project]
  if (!repo || repo.total === 0 || !repo.last) {
    return { statuses: [entry.status], first: null, last: null }
  }

  const statuses: TimelineStatus[] = []
  if (repo.first) {
    const age = calendarDays(repo.first, asOf)
    if (age >= 0 && age <= PLANNED_DAYS) statuses.push('planned')
  }

  const lastAge = calendarDays(repo.last, asOf)
  if (lastAge >= 0 && lastAge <= IN_PROGRESS_DAYS) statuses.push('now')
  else statuses.push('done')

  return { statuses, first: repo.first, last: repo.last }
}

export interface TimelineDisplayEntry extends TimelineEntry {
  status: TimelineStatus
  first: string | null
  last: string | null
}

/** Project statuses come from the committed per-repository commit dates, so a
 *  project can appear in both Planned and In progress. */
export function timelineDisplayEntries(
  entries: readonly TimelineEntry[],
  asOf = TIMELINE_AS_OF,
  repos: Record<string, CommitDayRepo> = COMMIT_DAYS.repos,
): TimelineDisplayEntry[] {
  const derived: TimelineDisplayEntry[] = []

  for (const entry of entries) {
    const result = statusesForEntry(entry, asOf, repos)
    for (const status of result.statuses) {
      const planned = status === 'planned'
      derived.push({
        ...entry,
        id: planned ? `${entry.id}--planned` : entry.id,
        status,
        date: planned ? result.first ?? entry.date : result.last ?? entry.date,
        first: result.first,
        last: result.last,
      })
    }
  }

  return sortTimeline(derived)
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
export function sortTimeline<T extends TimelineEntry>(entries: readonly T[]): T[] {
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
