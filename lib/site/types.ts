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
  avatar?: string
}

export interface ProjectAccessArea {
  id: string
  title: string
  description: string
}

export interface ProjectAccess {
  title: string
  intro: string
  steps: string[]
  areas: ProjectAccessArea[]
  empty: string
  action: string
}

export interface ProjectReadmeSection {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
  code?: string
  table?: { headers: string[]; rows: string[][] }
}

export interface ProjectReadme {
  title: string
  tagline?: string
  sections: ProjectReadmeSection[]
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
  access?: ProjectAccess
  cover?: string
  readme?: ProjectReadme
  page?: string
  iconDark?: string
  noRequests?: boolean
}

export type SortKey = 'featured' | 'stars' | 'updated' | 'name'

export type DataSource = 'live' | 'snapshot'
