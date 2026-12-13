import { asset } from './basePath'
import { projectCategories, type Project } from './types'

export function projectSlug(project: Pick<Project, 'title'>): string {
  return project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function projectPagePath(project: Pick<Project, 'title'>): string {
  return `/projects/${projectSlug(project)}`
}

export function projectPageHref(project: Pick<Project, 'title'>): string {
  return asset(projectPagePath(project))
}

/** The portfolio URL that opens this project's detail panel. */
export function projectPanelHref(project: Pick<Project, 'name'>): string {
  return asset(`/?tab=projects&p=${encodeURIComponent(project.name)}`)
}

export function relatedProjects(project: Project, all: readonly Project[], count = 3): Project[] {
  const topics = new Set(project.topics)
  const closeness = (p: Project) =>
    p.topics.filter((topic) => topics.has(topic)).length +
    (project.language && p.language === project.language ? 1 : 0)
  const own = projectCategories(project)
  return all
    .filter((p) => p.name !== project.name && projectCategories(p).some((category) => own.includes(category)))
    .sort((a, b) => closeness(b) - closeness(a) || b.stargazers_count - a.stargazers_count)
    .slice(0, count)
}
