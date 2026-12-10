export interface GitHubRepo {
  name: string
  full_name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
  fork: boolean
  archived: boolean
  pushed_at: string
  created_at: string
  license: string | null
}

export interface Collaborator {
  name: string
  href?: string
}

export interface Project extends GitHubRepo {
  title: string
  category: string
  featured: boolean
  links: { label: string; href: string }[]
  icon: string | null
  status: 'active' | 'research' | 'private' | 'preview' | 'archived'
  isPrivate: boolean
  collaborators?: Collaborator[]
  page?: string
  iconDark?: string
  noRequests?: boolean
}

export type SortKey = 'featured' | 'stars' | 'updated' | 'name'

export type DataSource = 'live' | 'snapshot'
