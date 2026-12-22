/**
 * Rebuilds the committed GitHub datasets from the live public API:
 *   data/repos.json        — every public repo (with pushed_at/created_at)
 *   data/commit-months.json — per-repo monthly commit counts (from commit-days)
 *   data/commit-days.json   — per-repo daily commit counts for recent repos
 *
 * Run: OFFLINE=1 node scripts/refresh-data.mjs   (keep the committed files)
 *      node scripts/refresh-data.mjs              (rebuild from GitHub)
 *
 * Monthly counts for older repos fall back to the existing committed values;
 * recent repos (last 120 days) are rebuilt from the search API commit counts.
 * Never fails the build: failures keep the committed files.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const USERNAME = 'ShreyasP10'
const headers = { 'User-Agent': 'shreyas-pawar-portfolio', Accept: 'application/vnd.github+json' }

function readJson(path, fallback) {
  try {
    return JSON.parse(readFileSync(join(root, path), 'utf8'))
  } catch {
    return fallback
  }
}

function licenseId(repo) {
  return repo.license?.spdx_id ?? null
}

function toSnapshot(repo) {
  return {
    name: repo.name,
    full_name: repo.full_name,
    description: repo.description ?? null,
    html_url: repo.html_url,
    homepage: repo.homepage || null,
    language: repo.language ?? null,
    stargazers_count: repo.stargazers_count ?? 0,
    forks_count: repo.forks_count ?? 0,
    topics: repo.topics ?? [],
    fork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
    pushed_at: repo.pushed_at ?? '',
    created_at: repo.created_at ?? '',
    license: licenseId(repo),
  }
}

async function fetchJson(url) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.json()
}

/** Daily counts for one repo via the commit search API (author = ShreyasP10). */
async function commitDaysForRepo(name, from, to) {
  const days = {}
  let page = 1
  while (page <= 10) {
    const q = encodeURIComponent(`repo:${USERNAME}/${name} author:${USERNAME}`)
    const url = `https://api.github.com/search/commits?q=${q}&per_page=100&page=${page}&sort=author-date&order=asc`
    let data
    try {
      data = await fetchJson(url)
    } catch {
      break
    }
    const items = data.items ?? []
    if (!items.length) break
    for (const item of items) {
      const date = (item.commit?.author?.date ?? '').slice(0, 10)
      if (!date || date < from || date > to) continue
      days[date] = (days[date] ?? 0) + 1
    }
    if (items.length < 100) break
    page += 1
  }
  return days
}

function monthCounts(days, existingMonths, fullMonths) {
  const months = {}
  for (const [date, count] of Object.entries(days)) {
    const month = date.slice(0, 7)
    months[month] = (months[month] ?? 0) + (fullMonths?.[month] ?? 0) * 0 + count
  }
  if (!fullMonths) {
    for (const [month, count] of Object.entries(existingMonths ?? {})) {
      if (!(month in months)) months[month] = count
    }
  } else {
    for (const [month, count] of Object.entries(fullMonths)) {
      if (!(month in months)) months[month] = count
    }
  }
  return months
}

async function main() {
  if (process.env.OFFLINE === '1') {
    console.log('refresh-data: OFFLINE=1, keeping committed datasets')
    return
  }

  const repos = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=created&direction=asc`)
  if (!Array.isArray(repos) || !repos.length) throw new Error('empty repo list')

  const snapshot = repos.map(toSnapshot).sort((a, b) => a.name.localeCompare(b.name))
  writeFileSync(join(root, 'data', 'repos.json'), `${JSON.stringify(snapshot, null, 2)}\n`)

  const oldMonths = readJson('data/commit-months.json', { repos: {} })
  const oldDays = readJson('data/commit-days.json', { repos: {} })

  const now = new Date()
  const to = now.toISOString().slice(0, 10)
  const windowStart = new Date(now.getTime() - 120 * 86_400_000).toISOString().slice(0, 10)

  const monthRepos = {}
  const dayRepos = {}
  const sorted = [...repos].sort((a, b) => (a.pushed_at ?? '').localeCompare(b.pushed_at ?? ''))

  for (const repo of sorted) {
    const old = oldMonths.repos?.[repo.name]
    const pushed = (repo.pushed_at ?? '').slice(0, 10)
    const recent = pushed >= windowStart
    const owner = repo.fork ? 'contributor' : 'owner'

    if (recent) {
      const days = await commitDaysForRepo(repo.name, windowStart, to)
      const totalDays = Object.values(days).reduce((sum, n) => sum + n, 0)
      const dates = Object.keys(days).sort()
      const months = monthCounts(days, {}, null)
      // Preserve older history outside the refreshed window.
      for (const [month, count] of Object.entries(old?.months ?? {})) {
        if (month < windowStart.slice(0, 7) && !(month in months)) months[month] = count
      }
      const total = Object.values(months).reduce((sum, n) => sum + n, 0) || totalDays
      const first = [repo.created_at?.slice(0, 10), dates[0], old?.first].filter(Boolean).sort()[0] ?? null
      const last = [dates.at(-1), pushed, old?.last].filter(Boolean).sort().at(-1) ?? null
      monthRepos[repo.name] = { months, total, first, last, mode: owner }
      dayRepos[repo.name] = { days, total: totalDays, first: dates[0] ?? null, last: dates.at(-1) ?? pushed ?? null, mode: owner }
    } else if (old) {
      monthRepos[repo.name] = old
      if (oldDays.repos?.[repo.name]) dayRepos[repo.name] = oldDays.repos[repo.name]
    }
  }

  // Keep previously-known repos that disappeared from the first API page.
  for (const [name, value] of Object.entries(oldMonths.repos ?? {})) {
    if (!monthRepos[name]) monthRepos[name] = value
  }
  for (const [name, value] of Object.entries(oldDays.repos ?? {})) {
    if (!dayRepos[name]) dayRepos[name] = value
  }

  const allLast = Object.values(dayRepos).map((repo) => repo.last).filter(Boolean).sort()
  writeFileSync(
    join(root, 'data', 'commit-months.json'),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), repos: monthRepos }, null, 2)}\n`,
  )
  writeFileSync(
    join(root, 'data', 'commit-days.json'),
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: 'github-search-commits',
        latest: allLast.at(-1) ?? '',
        authors: [USERNAME],
        repos: dayRepos,
      },
      null,
      2,
    )}\n`,
  )
  console.log(`refresh-data: ${snapshot.length} repos, ${Object.keys(monthRepos).length} with monthly history`)
}

main().catch((error) => console.warn(`refresh-data: skipped - ${error.message}`))
