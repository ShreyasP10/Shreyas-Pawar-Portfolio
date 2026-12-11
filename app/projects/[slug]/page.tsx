import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProjectPage from '@/components/site/ProjectPage'
import { SITE_URL } from '@/lib/site/basePath'
import { contributionProjects, snapshotProjects } from '@/lib/site/github'
import { projectPagePath, projectSlug } from '@/lib/site/projectPages'

export const dynamicParams = false

function allProjects() {
  const byName = new Map<string, ReturnType<typeof snapshotProjects>[number]>()
  for (const project of [...snapshotProjects(), ...contributionProjects()]) byName.set(project.name, project)
  return [...byName.values()]
}

export function generateStaticParams() {
  return allProjects().map((project) => ({ slug: projectSlug(project) }))
}

function find(slug: string) {
  return allProjects().find((project) => projectSlug(project) === slug)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const project = find((await params).slug)
  if (!project) return {}

  const title = `${project.title} — Shreyas Pawar`
  const description =
    project.description ?? `${project.title}, a project by Shreyas Pawar.`
  const url = `${SITE_URL}${projectPagePath(project)}`
  const image = { url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: project.title }

  return {
    title,
    description,
    alternates: { canonical: projectPagePath(project) },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Shreyas Pawar',
      type: 'website',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const project = find((await params).slug)
  if (!project) notFound()
  return <ProjectPage name={project.name} />
}
