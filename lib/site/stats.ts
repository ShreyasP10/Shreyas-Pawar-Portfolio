import monthlyCommitsData from '@/data/commit-months.json'
import { languageHue } from './format'
import type { Project } from './types'

/**
 * Aggregations behind the Stack pane. Everything is derived from repository
 * metadata and the commit history committed to `data/commit-months.json`; no
 * hand-kept totals and no dependency on the visitor's clock.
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

const MONTHLY = monthlyCommitsData as MonthlyCommitFile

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

export interface ProjectActivity {
  name: string
  title: string
  language: string | null
  hue: number
  months: Record<string, number>
  total: number
  first: string | null
  last: string | null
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

/** One row per repository with real commits in the committed history. */
export function projectActivity(projects: Project[]): ProjectActivity[] {
  return projects
    .map((p) => {
      const record = MONTHLY.repos[p.name]
      if (!record || record.total === 0) return null
      return {
        name: p.name,
        title: p.title,
        language: p.language,
        hue: languageHue(p.language),
        months: record.months,
        total: record.total,
        first: record.first,
        last: record.last,
      }
    })
    .filter((item): item is ProjectActivity => item !== null)
    .sort((a, b) => (a.first ?? '').localeCompare(b.first ?? '') || a.title.localeCompare(b.title))
}

/** Month-by-month project counts, with quiet gaps included. */
export function activityMonths(activity: ProjectActivity[]): MonthPoint[] {
  const indexes = activity.flatMap((p) => Object.keys(p.months).map(monthIndex))
  if (indexes.length === 0) return []

  const spans = activity
    .filter((p) => p.first && p.last)
    .map((p) => ({ first: monthIndex(p.first!), last: monthIndex(p.last!) }))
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
      running: spans.filter((span) => span.first <= index && index <= span.last).length,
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
  return activity.reduce((sum, project) => sum + project.total, 0)
}

export function formatRun(run: ProjectRun): string {
  const start = MONTHS[run.start]
  const end = MONTHS[run.end]
  return start === end ? start : `${start}–${end}`
}
