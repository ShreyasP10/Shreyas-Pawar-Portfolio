import config from '@/projects.config'
import snapshot from '@/data/repos.json'
import repoIcons from '@/data/repo-icons.json'
import { asset } from './basePath'
import { PRIVATE_PROJECTS } from './privateProjects'
import type { DataSource, GitHubRepo, Project, SortKey } from './types'

const API = 'https://api.github.com'

const ICONS = new Set(repoIcons as string[])

function iconFor(name: string): string | null {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '')
  return ICONS.has(key) ? asset(`/repo-icons/${key}.webp`) : null
}

function tidy(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim()
}

function inferCategory(repo: GitHubRepo): string {
  const signals = [...repo.topics, repo.language ?? '']
  for (const category of config.categories) {
    if (category.match.some((m) => signals.includes(m))) return category.name
  }
  return config.fallbackCategory
}

function toProject(repo: GitHubRepo): Project {
  const override = config.overrides[repo.name] ?? {}
  const featuredIndex = config.featured.indexOf(repo.name)
  return {
    ...repo,
    description: tidy(override.description ?? repo.description) || null,
    topics: override.topics ?? repo.topics,
    title: override.title ?? repo.name,
    category: override.category ?? inferCategory(repo),
    categories: override.categories,
    featured: featuredIndex !== -1,
    links: override.links ?? [],
    collaborators: override.collaborators,
    access: override.access,
    icon: iconFor(repo.name),
    status: override.status ?? (repo.archived ? 'archived' : 'active'),
    isPrivate: false,
  }
}

function isVisible(repo: GitHubRepo): boolean {
  if (config.hidden.includes(repo.name)) return false
  if (config.overrides[repo.name]?.hidden) return false
  if (config.overrides[repo.name]?.show) return true
  if (!config.showAllByDefault) return config.featured.includes(repo.name)
  if (repo.fork && !config.showForks) return false
  if (repo.archived && !config.showArchived) return false
  return true
}

function normalise(raw: Record<string, unknown>): GitHubRepo {
  const license = raw.license as { spdx_id?: string } | null
  return {
    name: String(raw.name),
    full_name: String(raw.full_name ?? ''),
    description: (raw.description as string) ?? null,
    html_url: String(raw.html_url ?? ''),
    homepage: (raw.homepage as string) || null,
    language: (raw.language as string) ?? null,
    stargazers_count: Number(raw.stargazers_count ?? 0),
    forks_count: Number(raw.forks_count ?? 0),
    topics: (raw.topics as string[]) ?? [],
    fork: Boolean(raw.fork),
    archived: Boolean(raw.archived),
    pushed_at: String(raw.pushed_at ?? ''),
    created_at: String(raw.created_at ?? ''),
    license: license?.spdx_id ?? null,
  }
}

export interface ProjectsResult {
  projects: Project[]
  contributions: Project[]
  latestPush: string
  source: DataSource
}

export function snapshotProjects(): Project[] {
  return build(snapshot as GitHubRepo[])
}

/**
 * Forked repositories Shreyas has actually committed to. They are part of the
 * Stack view but stay out of the projects tab, where every card means his own
 * project.
 */
export function contributionProjects(): Project[] {
  const names = new Set(config.contributions)
  return (snapshot as GitHubRepo[])
    .filter((repo) => names.has(repo.name))
    .map(toProject)
}

function latestPushedAt(repos: readonly GitHubRepo[]): string {
  return repos.reduce((latest, repo) => (repo.pushed_at > latest ? repo.pushed_at : latest), '')
}

async function fetchRepo(fullName: string, signal?: AbortSignal): Promise<GitHubRepo | null> {
  try {
    const res = await fetch(`${API}/repos/${fullName}`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) return null
    return normalise((await res.json()) as Record<string, unknown>)
  } catch {
    return null
  }
}

async function liveContributions(raw: GitHubRepo[], signal?: AbortSignal): Promise<Project[]> {
  const byName = new Map(raw.map((repo) => [repo.name, repo]))
  const projects: Project[] = []

  for (const name of config.contributions) {
    const live = byName.get(name)
    if (live) {
      projects.push(toProject(live))
      continue
    }
    const snap = (snapshot as GitHubRepo[]).find((repo) => repo.name === name)
    if (snap?.full_name) {
      const fetched = await fetchRepo(snap.full_name, signal)
      if (fetched) projects.push(toProject(fetched))
    }
  }
  return projects
}

async function loadFromApi(signal?: AbortSignal): Promise<ProjectsResult | null> {
  if (typeof window === 'undefined') return null
  try {
    const res = await fetch(asset('/api/github'), { signal, headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const data = (await res.json()) as Partial<ProjectsResult>
    if (!Array.isArray(data.projects)) return null
    return {
      projects: data.projects,
      contributions: Array.isArray(data.contributions) ? data.contributions : contributionProjects(),
      latestPush: typeof data.latestPush === 'string' ? data.latestPush : '',
      source: 'live',
    }
  } catch {
    return null
  }
}

export async function loadProjects(signal?: AbortSignal): Promise<ProjectsResult> {
  const fromApi = await loadFromApi(signal)
  if (fromApi) return fromApi

  try {
    const res = await fetch(
      `${API}/users/${config.username}/repos?per_page=100&sort=updated`,
      { signal, headers: { Accept: 'application/vnd.github+json' } },
    )
    if (!res.ok) throw new Error(`GitHub API responded ${res.status}`)
    const raw = (await res.json()) as Record<string, unknown>[]
    if (!Array.isArray(raw) || raw.length === 0) throw new Error('empty repo list')
    const repos = raw.map(normalise)
    return {
      projects: build(repos),
      contributions: await liveContributions(repos, signal),
      latestPush: latestPushedAt(repos),
      source: 'live',
    }
  } catch {
    const repos = snapshot as GitHubRepo[]
    return { projects: build(repos), contributions: contributionProjects(), latestPush: latestPushedAt(repos), source: 'snapshot' }
  }
}

function build(repos: GitHubRepo[]): Project[] {
  return [...repos.filter(isVisible).map(toProject), ...PRIVATE_PROJECTS]
}

export async function loadReadme(repo: string, signal?: AbortSignal): Promise<string | null> {
  try {
    const res = await fetch(`${API}/repos/${config.username}/${repo}/readme`, {
      signal,
      headers: { Accept: 'application/vnd.github.html+json' },
    })
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

export function sortProjects(projects: Project[], key: SortKey): Project[] {
  const order = [...projects]
  switch (key) {
    case 'featured':
      return order.sort((a, b) => {
        const ia = config.featured.indexOf(a.name)
        const ib = config.featured.indexOf(b.name)
        if (ia !== -1 && ib !== -1) return ia - ib
        if (ia !== -1) return -1
        if (ib !== -1) return 1
        return b.stargazers_count - a.stargazers_count
      })
    case 'stars':
      return order.sort((a, b) => b.stargazers_count - a.stargazers_count)
    case 'updated':
      return order.sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
    case 'name':
      return order.sort((a, b) => a.title.localeCompare(b.title))
  }
}

export function searchProjects(projects: Project[], query: string): Project[] {
  const q = query.trim().toLowerCase()
  if (!q) return projects
  return projects.filter((p) =>
    [p.title, p.name, p.description ?? '', p.language ?? '', p.category, ...(p.categories ?? []), ...p.topics]
      .join(' ')
      .toLowerCase()
      .includes(q),
  )
}
