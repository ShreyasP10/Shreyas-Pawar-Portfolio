import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProjectPage from '@/components/site/ProjectPage'
import { SITE_URL } from '@/lib/site/basePath'
import { snapshotProjects } from '@/lib/site/github'
import { projectPagePath, projectSlug } from '@/lib/site/projectPages'

export const dynamicParams = false

export function generateStaticParams() {
  return snapshotProjects().map((project) => ({ slug: projectSlug(project) }))
}

function find(slug: string) {
  return snapshotProjects().find((project) => projectSlug(project) === slug)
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
  const image = { url: `${SITE_URL}/avatar-large.jpg`, width: 460, height: 460, alt: project.title }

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
    twitter: { card: 'summary', title, description, images: [image.url] },
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const project = find((await params).slug)
  if (!project) notFound()
  return <ProjectPage name={project.name} />
}
