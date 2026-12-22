import dailyCommitsData from '@/data/commit-days.json'
import monthlyCommitsData from '@/data/commit-months.json'
import { languageHue } from './format'
import type { Project } from './types'

/**
 * Aggregations behind the Stack pane. Public projects come from repository
 * metadata and the commit history committed to `data/commit-months.json`.
 * Private projects have no public commit history, so their timeline work
 * periods are carried as manual activity markers (not commit counts).
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface RepoMonths {
  months: Record<string, number>
  total: number
  first: string | null
  last: string | null
  mode: 'owner' | 'contributor'
}

interface MonthlyCommitFile {
  generatedAt: string
  repos: Record<string, RepoMonths>
}

interface DailyCommitFile {
  latest: string
  repos: Record<string, { last: string | null }>
}

const MONTHLY = monthlyCommitsData as MonthlyCommitFile
const DAILY = dailyCommitsData as DailyCommitFile

export interface LanguageSlice {
  name: string
  count: number
  /** Fraction of the repositories that name a language. */
  share: number
  hue: number
}

export interface MonthPoint {
  /** 'YYYY-MM'. */
  month: string
  /** First instant of the month, UTC. Also the x position of its grid line. */
  at: number
  /** 'Jan' … 'Dec'. */
  label: string
  year: number
  /** Projects whose first and latest commits bracket this month. */
  running: number
  /** Projects whose first commit landed in this month. */
  started: number
}

export interface ActivityPeriod {
  start: string
  end: string
}

export interface ProjectActivity {
  name: string
  title: string
  language: string | null
  hue: number
  months: Record<string, number>
  total: number
  first: string | null
  last: string | null
  lastDate?: string | null
  manual?: boolean
  periods?: ActivityPeriod[]
}

export interface ProjectRun {
  /** Month index in the year, 0 = January. */
  start: number
  /** Inclusive end month index, 0 = January. */
  end: number
  commits: number
}

export function languageShare(projects: Project[]): LanguageSlice[] {
  const counts = new Map<string, number>()
  for (const p of projects) {
    if (p.language) counts.set(p.language, (counts.get(p.language) ?? 0) + 1)
  }

  const total = [...counts.values()].reduce((sum, n) => sum + n, 0)

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({
      name,
      count,
      share: total === 0 ? 0 : count / total,
      hue: languageHue(name),
    }))
}

/** A stable index across years, so month distance is simple arithmetic. */
export function monthIndex(month: string): number {
  const [year, value] = month.split('-').map(Number)
  return year * 12 + (value - 1)
}

function monthAt(month: string): number {
  const [year, value] = month.split('-').map(Number)
  return Date.UTC(year, value - 1, 1)
}

function monthKey(index: number): string {
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

const MANUAL_PERIODS: Record<string, ActivityPeriod[]> = {
  stryva: [
    { start: '2026-01', end: '2026-03' },
    { start: '2026-06', end: '2026-07' },
    { start: '2026-12', end: '2026-12' },
  ],
  'samp-chat-in': [
    { start: '2026-01', end: '2026-04' },
    { start: '2026-06', end: '2026-10' },
    { start: '2026-12', end: '2026-12' },
  ],
  cropiq: [
    { start: '2026-04', end: '2026-05' },
    { start: '2026-10', end: '2026-12' },
  ],
}

function manualMonths(periods: ActivityPeriod[]): Record<string, number> {
  const months: Record<string, number> = {}
  for (const period of periods) {
    for (let index = monthIndex(period.start); index <= monthIndex(period.end); index++) {
      months[monthKey(index)] = 1
    }
  }
  return months
}

function dateValue(value: string | null | undefined): number {
  if (!value) return Number.NEGATIVE_INFINITY
  const [year, month, day = 1] = value.split('-').map(Number)
  if (!year || !month) return Number.NEGATIVE_INFINITY
  return Date.UTC(year, month - 1, day || 1)
}

/** Newest exact commit date in the activity set (manual periods use their month start). */
export function latestActivityTime(activity: readonly ProjectActivity[]): number {
  return Math.max(
    ...activity.map((project) => dateValue(project.lastDate ?? project.last)),
    Number.NEGATIVE_INFINITY,
  )
}

/** A run is recent when it contains the project's latest commit and that commit
 * landed within 30 days of the newest commit in the whole activity set. */
export function isRecentRun(
  project: ProjectActivity,
  year: number,
  run: ProjectRun,
  latestTime: number,
): boolean {
  const last = dateValue(project.lastDate ?? project.last)
  if (!Number.isFinite(last) || !Number.isFinite(latestTime)) return false
  if (latestTime - last > 30 * 86_400_000) return false
  const start = Date.UTC(year, run.start, 1)
  const end = Date.UTC(year, run.end + 1, 1)
  return last >= start && last < end
}

/** One row per repository with real commits in the committed history, plus
 * manual timeline periods for private projects without public commit data. */
export function projectActivity(projects: Project[]): ProjectActivity[] {
  return projects
    .map((p): ProjectActivity | null => {
      const record = MONTHLY.repos[p.name]
      const periods = MANUAL_PERIODS[p.name]
      const hasNoMonths = !record || Object.keys(record.months).length === 0
      if (((!record || record.total === 0) && !periods) || (hasNoMonths && !periods && (p.created_at || p.pushed_at))) {
        // New live repos may have no commit-search history yet; their
        // created/pushed span still counts for Activity and the timeline.
        const first = (p.created_at || p.pushed_at || '').slice(0, 7)
        const last = (p.pushed_at || p.created_at || '').slice(0, 7)
        if (!first || !last) return null
        const months: Record<string, number> = {}
        for (let index = monthIndex(first); index <= monthIndex(last); index++) {
          months[monthKey(index)] = months[monthKey(index)] ?? 1
        }
        return {
          name: p.name,
          title: p.title,
          language: p.language,
          hue: languageHue(p.language),
          months,
          total: record?.total ?? 0,
          first,
          last,
          lastDate: p.pushed_at ? p.pushed_at.slice(0, 10) : null,
        }
      }

      if (periods && (!record || record.total === 0)) {
        const months = manualMonths(periods)
        const keys = Object.keys(months).sort()
        return {
          name: p.name,
          title: p.title,
          language: p.language,
          hue: languageHue(p.language),
          months,
          total: keys.length,
          first: keys[0] ?? null,
          last: keys[keys.length - 1] ?? null,
          lastDate: keys.length ? `${keys[keys.length - 1]}-01` : null,
          manual: true,
          periods,
        }
      }

      const months = { ...record!.months }
      const liveDate = p.pushed_at ? p.pushed_at.slice(0, 10) : null
      const liveMonth = liveDate ? liveDate.slice(0, 7) : null
      if (liveMonth && !months[liveMonth]) months[liveMonth] = 1
      const last = [record!.last, liveMonth].filter(Boolean).sort().at(-1) ?? null

      return {
        name: p.name,
        title: p.title,
        language: p.language,
        hue: languageHue(p.language),
        months,
        total: record!.total,
        first: record!.first,
        last,
        lastDate: liveDate ?? DAILY.repos[p.name]?.last ?? (record!.last ? `${record!.last}-01` : null),
        periods,
      }
    })
    .filter((item): item is ProjectActivity => item !== null)
    .sort((a, b) => a.title.localeCompare(b.title))
}

/** Month-by-month project counts, with quiet gaps included. */
export function activityMonths(activity: ProjectActivity[]): MonthPoint[] {
  const indexes = activity.flatMap((p) => Object.keys(p.months).map(monthIndex))
  if (indexes.length === 0) return []

  const spans = activity
    .filter((p) => p.first && p.last)
    .map((p) => ({
      first: monthIndex(p.first!),
      last: monthIndex(p.last!),
      periods: p.periods?.map((period) => [monthIndex(period.start), monthIndex(period.end)] as const),
    }))
  const starts = activity
    .filter((p) => p.first)
    .map((p) => monthIndex(p.first!))
  const counts = new Map(starts.map((index) => [index, 0]))
  for (const index of starts) counts.set(index, (counts.get(index) ?? 0) + 1)

  const first = Math.min(...indexes)
  const last = Math.max(...indexes)
  const points: MonthPoint[] = []

  for (let index = first; index <= last; index++) {
    const month = monthKey(index)
    points.push({
      month,
      at: monthAt(month),
      label: MONTHS[index % 12],
      year: Math.floor(index / 12),
      running: spans.filter((span) =>
        span.periods
          ? span.periods.some(([start, end]) => start <= index && index <= end)
          : span.first <= index && index <= span.last,
      ).length,
      started: counts.get(index) ?? 0,
    })
  }

  return points
}

/** Contiguous months inside `year` that actually have commits. */
export function runsForYear(activity: ProjectActivity, year: number): ProjectRun[] {
  const runs: ProjectRun[] = []
  let open: ProjectRun | null = null

  for (let month = 0; month < 12; month++) {
    const commits = activity.months[`${year}-${String(month + 1).padStart(2, '0')}`] ?? 0
    if (commits > 0) {
      if (open && open.end === month - 1) {
        open.end = month
        open.commits += commits
      } else {
        open = { start: month, end: month, commits }
        runs.push(open)
      }
    } else {
      open = null
    }
  }

  return runs
}

export function yearsWithActivity(activity: ProjectActivity[]): number[] {
  const years = new Set<number>()
  for (const project of activity) {
    for (const month of Object.keys(project.months)) years.add(Number(month.slice(0, 4)))
  }
  return [...years].sort((a, b) => a - b)
}

export function totalCommits(activity: ProjectActivity[]): number {
  return activity.filter((project) => !project.manual).reduce((sum, project) => sum + project.total, 0)
}

export function formatRun(run: ProjectRun): string {
  const start = MONTHS[run.start]
  const end = MONTHS[run.end]
  return start === end ? start : `${start}–${end}`
}
