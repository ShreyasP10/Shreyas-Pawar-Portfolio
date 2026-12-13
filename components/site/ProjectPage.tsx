'use client'

import { useEffect, useState } from 'react'
import { asset } from '@/lib/site/basePath'
import { formatMonth, languageHue } from '@/lib/site/format'
import { contributionProjects, loadProjects, snapshotProjects } from '@/lib/site/github'
import { projectPageHref, relatedProjects } from '@/lib/site/projectPages'
import { requestHref } from '@/lib/site/request'
import { useI18n } from '@/lib/site/i18n'
import { projectCategories, type Project } from '@/lib/site/types'
import Collaborators from './Collaborators'
import CopyProjectLink from './CopyProjectLink'
import Metric from './Metric'
import PrivateReadme, { ProjectCover } from './PrivateReadme'
import ProjectAccess from './ProjectAccess'
import ProjectIcon from './ProjectIcon'
import Readme from './Readme'
import RelativeTime from './RelativeTime'
import SocialLinks from './SocialLinks'
import ThemeToggle from './ThemeToggle'
import { ArrowIcon, ChevronIcon, GitHubIcon, LinkIcon, RequestIcon } from './Icons'

function projectCatalog(): Project[] {
  const byName = new Map<string, Project>()
  for (const project of [...snapshotProjects(), ...contributionProjects()]) byName.set(project.name, project)
  return [...byName.values()]
}

function projectStatus(project: Project, t: (text: string) => string) {
  if (project.isPrivate) {
    return <span className="card__flag card__flag--private">{t('private')}</span>
  }
  if (project.status === 'active') return null
  return <span className={`card__flag card__flag--${project.status}`}>{t(project.status)}</span>
}

export default function ProjectPage({ name }: { name: string }) {
  const { t } = useI18n()
  const [projects, setProjects] = useState<Project[]>(projectCatalog)

  useEffect(() => {
    const controller = new AbortController()
    loadProjects(controller.signal).then((result) => {
      if (controller.signal.aborted || result.source !== 'live') return
      const contributions = result.contributions ?? contributionProjects()
      setProjects([
        ...result.projects,
        ...contributions.filter((p) => !result.projects.some((live) => live.name === p.name)),
      ])
    })
    return () => controller.abort()
  }, [])

  const project = projects.find((p) => p.name === name) ?? projectCatalog().find((p) => p.name === name)

  if (!project) {
    return (
      <div className="shell">
        <main className="main">
          <section className="pane">
            <h1 className="band__title">{t('Project not found')}</h1>
            <p className="band__hint">
              <a className="pp-back" href={asset('/?tab=projects')}>
                <ChevronIcon dir="left" />
                {t('All projects')}
              </a>
            </p>
          </section>
        </main>
      </div>
    )
  }

  const home = asset('/')
  const related = relatedProjects(project, projects)
  const links = [
    ...(project.html_url && !project.hideRepository
      ? [{ label: t('Repository'), href: project.html_url, icon: <GitHubIcon size={14} /> }]
      : []),
    ...(project.homepage ? [{ label: t('Homepage'), href: project.homepage, icon: <LinkIcon /> }] : []),
    ...project.links.map((link) => ({ ...link, icon: <LinkIcon /> })),
  ]
  const readmeExcerpt =
    project.readme?.tagline ??
    project.readme?.sections[0]?.paragraphs?.[0] ??
    project.description ??
    t('Notes, setup and details for this project.')
  const displayCategories = projectCategories(project).filter(
    (category) => !(project.isPrivate && category === 'Private'),
  )

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar__row">
          <a className="brand" href={home}>
            <img className="brand__mark" src={asset('/avatar.jpg')} alt="" width={28} height={28} />
            <span className="brand__name">Shreyas Pawar</span>
          </a>
          <a className="pp-back" href={asset('/?tab=projects')}>
            <ChevronIcon dir="left" />
            {t('All projects')}
          </a>
          <span className="topbar__spacer" />
          {!project.noRequests && (
            <a
              className="btn btn--request btn--sm"
              href={requestHref(project.name)}
            >
              <RequestIcon />
              <span className="btn__label">{t('Ask about this')}</span>
            </a>
          )}
          <ThemeToggle />
        </div>
      </header>

      <main className="main">
        <article className="pane pp">
          <header className="pp-head">
            {project.icon ? (
              <ProjectIcon src={project.icon} dark={project.iconDark} className="pp-head__icon" size={56} />
            ) : (
              <span className="pp-head__icon pp-head__icon--mono" aria-hidden>
                {project.title.charAt(0)}
              </span>
            )}
            <div className="pp-head__text">
              <p className="pp-head__kicker">
                <a href={asset('/?tab=projects')}>{t('Projects')}</a>
                <span aria-hidden>/</span>
                {displayCategories.map((category) => t(category)).join(' · ')}
                {projectStatus(project, t)}
              </p>
              <h1 className="pp-head__title">{project.title}</h1>
              {project.description && <p className="pp-head__lede">{project.description}</p>}
            </div>
          </header>

          <div className="pp-actions">
            {links.map((link) => (
              <a
                key={link.href}
                className="btn"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.icon}
                {link.label}
              </a>
            ))}
            {!project.noRequests && project.access && (
              <>
                <a className="btn" href={requestHref(project.name, { type: 'access' })}>
                  <RequestIcon />
                  {t('Request a test version')}
                </a>
                <a className="btn" href="#contribute">
                  <LinkIcon />
                  {t(project.access.title)}
                </a>
                <a className="btn" href={requestHref(project.name, { type: 'other' })}>
                  <RequestIcon />
                  {t('Share an idea')}
                </a>
              </>
            )}
            <CopyProjectLink project={project} />
          </div>

          {!project.isPrivate && (
            <div className="metrics pp-metrics">
              <Metric value={project.stargazers_count} label={t('Stars')} />
              <Metric value={project.forks_count} label={t('Forks')} />
              <Metric value={formatMonth(project.created_at)} label={t('Created')} />
              <Metric value={<RelativeTime iso={project.pushed_at} />} label={t('Last push')} />
            </div>
          )}

          {project.access && <ProjectAccess project={project} access={project.access} />}

          <ProjectCover project={project} />

          <div className="pp-body">
            <section className="pp-readme" id="readme">
              <h2 className="pp-label">{t('Readme')}</h2>
              {project.readme ? (
                <PrivateReadme key={project.name} project={project} />
              ) : (
                <Readme key={project.name} project={project} />
              )}
            </section>

            <div className="pp-side">
              <section>
                <h2 className="pp-label">{t('Details')}</h2>
                <dl className="deflist">
                  {project.language && (
                    <>
                      <dt>{t('Language')}</dt>
                      <dd>
                        <span
                          className="lang"
                          style={{ '--hue': languageHue(project.language) } as React.CSSProperties}
                        >
                          <span className="lang__dot" />
                          {project.language}
                        </span>
                      </dd>
                    </>
                  )}
                  {project.isPrivate ? (
                    <>
                      <dt>{t('Access')}</dt>
                      <dd>{t('private repository')}</dd>
                    </>
                  ) : (
                    <>
                      <dt>{t('License')}</dt>
                      <dd>
                        {!project.license || project.license === 'NOASSERTION'
                          ? t('see repository')
                          : project.license}
                      </dd>
                    </>
                  )}
                  {project.topics.length > 0 && (
                    <>
                      <dt>{t('Topics')}</dt>
                      <dd>
                        <span className="tagrow">
                          {project.topics.map((topic) => (
                            <span key={topic} className="tag">
                              {topic}
                            </span>
                          ))}
                        </span>
                      </dd>
                    </>
                  )}
                  {project.collaborators?.length ? (
                    <>
                      <dt>{t('Collaborators')}</dt>
                      <dd>
                        <Collaborators collaborators={project.collaborators} />
                      </dd>
                    </>
                  ) : null}
                </dl>
              </section>

              <section>
                <h2 className="pp-label">{t('Readme')}</h2>
                <p className="pp-side__readme-text">{readmeExcerpt}</p>
                <a className="btn btn--sm" href="#readme">
                  <LinkIcon />
                  {t('Jump to readme')}
                </a>
              </section>

              {related.length > 0 && (
                <section>
                  <h2 className="pp-label">{t('Related projects')}</h2>
                  <ul className="pp-list">
                    {related.map((p) => (
                      <li key={p.name}>
                        <a className="pp-related" href={projectPageHref(p)}>
                          <span className="pp-related__title">{p.title}</span>
                          {p.description && <span className="pp-related__desc">{p.description}</span>}
                          <ArrowIcon />
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </article>
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <a href={home}>
              <img src={asset('/avatar.jpg')} alt="" width={22} height={22} />
            </a>
            <span>Shreyas Pawar</span>
            <span className="footer__sep" aria-hidden>
              ·
            </span>
            <span className="footer__muted">{t('AI, geospatial and full-stack engineering')}</span>
          </div>
          <div className="footer__row">
            <span>{t('No tracking, no cookies, no analytics.')}</span>
            <span className="footer__link">
              <SocialLinks variant="icons" />
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
