import { NextResponse } from 'next/server'
import { commitWeeks, latestPush, type CommitWeek } from '@/lib/site/commits'
export {}

const USER = 'ShreyasP10'
const headers = { 'User-Agent': 'shreyas-pawar-portfolio' }

function tooltipCount(html: string, id: string | undefined): number {
  if (!id) return 0
  const match = html.match(new RegExp(`<tool-tip[^>]*for="${id}"[^>]*>([^<]*)</tool-tip>`))
  const count = match?.[1].match(/^(\d+)/)
  return count ? Number(count[1]) : 0
}

function parseCalendar(html: string): { date: string; count: number }[] {
  const cells = [...html.matchAll(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g)].map((m) => m[0])
  return cells
    .map((cell) => {
      const date = cell.match(/data-date="([^"]+)"/)?.[1] ?? ''
      const id = cell.match(/id="([^"]+)"/)?.[1]
      return { date, count: tooltipCount(html, id) }
    })
    .filter((day) => day.date)
}

function toWeeks(days: { date: string; count: number }[]): CommitWeek[] {
  const weeks = new Map<string, number[]>()
  for (const { date, count } of days) {
    const day = new Date(`${date}T00:00:00Z`)
    if (Number.isNaN(day.getTime())) continue
    const sunday = new Date(day)
    sunday.setUTCDate(day.getUTCDate() - day.getUTCDay())
    const key = sunday.toISOString().slice(0, 10)
    const week = weeks.get(key) ?? [0, 0, 0, 0, 0, 0, 0]
    week[day.getUTCDay()] = count
    weeks.set(key, week)
  }
  return [...weeks.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([week, counts]) => ({ week, commits: counts.reduce((sum, n) => sum + n, 0), days: counts }))
}

async function newestPush(): Promise<string> {
  try {
    const res = await fetch(`https://api.github.com/users/${USER}/events/public?per_page=100`, {
      headers: { ...headers, Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return latestPush()
    const events = (await res.json()) as { type?: string; created_at?: string }[]
    const pushes = events
      .filter((event) => event.type === 'PushEvent' && event.created_at)
      .map((event) => event.created_at as string)
      .sort()
    return pushes.at(-1) ?? latestPush()
  } catch {
    return latestPush()
  }
}

export async function GET() {
  const fallback = { weeks: commitWeeks(), latestPush: latestPush(), fetchedAt: new Date().toISOString(), source: 'snapshot' }
  try {
    const res = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers,
      signal: AbortSignal.timeout(20_000),
    })
    if (!res.ok) return NextResponse.json(fallback)
    const days = parseCalendar(await res.text())
    if (days.length === 0) return NextResponse.json(fallback)
    const weeks = toWeeks(days)
    return NextResponse.json(
      { weeks, latestPush: await newestPush(), fetchedAt: new Date().toISOString(), source: 'live' },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
    )
  } catch {
    return NextResponse.json(fallback)
  }
}
