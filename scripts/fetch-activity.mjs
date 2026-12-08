/**
 * Reads the public GitHub contribution calendar for ShreyasP10 and writes it
 * into data/commit-activity.json.
 *
 *   node scripts/fetch-activity.mjs
 *
 * The calendar is the same one github.com/profile shows, so it counts every
 * public contribution — own repositories, open-source commits, pull requests,
 * reviews and issues — not just commits to the featured projects. It never
 * fails the build: without the page the committed file is left as it is.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const file = join(root, 'data', 'commit-activity.json')

const USERNAME = 'ShreyasP10'
const headers = { 'User-Agent': 'shreyas-pawar-portfolio' }

const stored = (() => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
})()

/** The newest public push, including repositories outside the featured set. */
async function newestPush() {
  try {
    const res = await fetch(
      `https://api.github.com/users/${USERNAME}/events/public?per_page=100`,
      {
        headers: { ...headers, Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(15_000),
      },
    )
    if (!res.ok) throw new Error(String(res.status))
    const events = await res.json()
    const pushes = events
      .filter((event) => event.type === 'PushEvent' && event.created_at)
      .map((event) => event.created_at)
      .sort()
    return pushes.at(-1) ?? stored.latestPush ?? ''
  } catch {
    return stored.latestPush ?? ''
  }
}

function tooltipCount(html, id) {
  if (!id) return 0
  const match = html.match(new RegExp(`<tool-tip[^>]*for="${id}"[^>]*>([^<]*)</tool-tip>`))
  const count = match?.[1].match(/^(\d+)/)
  return count ? Number(count[1]) : 0
}

function parseCalendar(html) {
  const cells = [...html.matchAll(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g)].map(
    (match) => match[0],
  )

  const days = []
  for (const cell of cells) {
    const date = cell.match(/data-date="([^"]+)"/)?.[1]
    if (!date) continue
    const id = cell.match(/id="([^"]+)"/)?.[1]
    days.push({ date, count: tooltipCount(html, id) })
  }
  return days
}

function toWeeks(days) {
  const weeks = new Map()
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
    .map(([week, counts]) => ({
      week,
      commits: counts.reduce((sum, n) => sum + n, 0),
      days: counts,
    }))
}

async function main() {
  const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
    headers,
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`)

  const days = parseCalendar(await res.text())
  if (days.length === 0) throw new Error('contribution calendar was empty')

  const weeks = toWeeks(days)
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const active = days.filter((day) => day.count > 0).length
  const latestPush = await newestPush()

  writeFileSync(
    file,
    `${JSON.stringify(
      {
        fetchedAt: new Date().toISOString(),
        ...(latestPush ? { latestPush } : {}),
        source: 'github-contributions',
        repos: stored.repos ?? 0,
        weeks,
      },
      null,
      2,
    )}\n`,
  )
  console.log(
    `activity: ${total} contributions on ${active} days across ${weeks.length} weeks`,
  )
}

main().catch((error) => console.warn(`activity: skipped - ${error.message}`))
