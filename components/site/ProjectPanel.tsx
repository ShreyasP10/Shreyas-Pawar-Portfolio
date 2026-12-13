'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { formatMonth, languageHue } from '@/lib/site/format'
import RelativeTime from './RelativeTime'
import { useI18n } from '@/lib/site/i18n'
import { projectPageHref } from '@/lib/site/projectPages'
import { projectCategories, type Project } from '@/lib/site/types'
import { ChevronIcon, CloseIcon, GitHubIcon, LinkIcon, RequestIcon } from './Icons'
import Collaborators from './Collaborators'
import CopyProjectLink from './CopyProjectLink'
import PrivateReadme, { ProjectCover } from './PrivateReadme'
import Readme from './Readme'
import ProjectIcon from './ProjectIcon'

const clampPanelWidth = (w: number) =>
  Math.round(Math.min(Math.max(w, 400), Math.min(920, window.innerWidth - 72)))

export default function ProjectPanel({
  project,
  projects,
  onClose,
  onOpen,
  onRequest,
}: {
  project: Project
  projects: Project[]
  onClose: () => void
  onOpen: (name: string) => void
  onRequest: (name: string) => void
}) {
  const { t } = useI18n()
  const position = projects.findIndex((p) => p.name === project.name)
  const previous = position > 0 ? projects[position - 1] : null
  const next = position !== -1 && position < projects.length - 1 ? projects[position + 1] : null
  const closeRef = useRef<HTMLButtonElement>(null)

  const [width, setWidth] = useState<number | null>(() => {
    try {
      const stored = Number(localStorage.getItem('panel-width'))
      return stored ? clampPanelWidth(stored) : null
    } catch {
      return null
    }
  })
  const [dragging, setDragging] = useState(false)

  const applyWidth = useCallback((w: number) => {
    const clamped = clampPanelWidth(w)
    setWidth(clamped)
    localStorage.setItem('panel-width', String(clamped))
    return clamped
  }, [])

  function onGripPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }

  function onGripPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    applyWidth(window.innerWidth - e.clientX)
  }

  function onGripPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    setDragging(false)
  }

  function onGripKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const current = width ?? Math.min(560, window.innerWidth)
    applyWidth(current + (e.key === 'ArrowLeft' ? 32 : -32))
  }

  useEffect(() => {
    closeRef.current?.focus()
  }, [project.name])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (typing) {
        return
      } else if (e.key === '[' && previous) {
        e.preventDefault()
        onOpen(previous.name)
      } else if (e.key === ']' && next) {
        e.preventDefault()
        onOpen(next.name)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, onOpen, previous, next])

  const links = [
    ...(project.html_url && !project.hideRepository
      ? [{ label: t('Repository'), href: project.html_url, icon: <GitHubIcon size={14} /> }]
      : []),
    ...(project.homepage ? [{ label: t('Homepage'), href: project.homepage, icon: <LinkIcon /> }] : []),
    ...project.links.map((l) => ({ ...l, icon: <LinkIcon /> })),
  ]

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside
        className={`panel${dragging ? ' panel--dragging' : ''}`}
        style={width ? { width: `min(${width}px, 100vw)` } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={t('{name} details', { name: project.title })}
      >
        <div
          className="panel__grip"
          role="separator"
          aria-orientation="vertical"
          aria-label={t('Resize panel')}
          tabIndex={0}
          data-dragging={dragging}
          onPointerDown={onGripPointerDown}
          onPointerMove={onGripPointerMove}
          onPointerUp={onGripPointerUp}
          onPointerCancel={onGripPointerUp}
          onKeyDown={onGripKeyDown}
        />
        <header className="panel__head">
          {project.icon ? (
            <ProjectIcon src={project.icon} dark={project.iconDark} className="panel__icon" size={44} />
          ) : (
            <span className="panel__icon panel__icon--mono" aria-hidden>
              {project.title.charAt(0)}
            </span>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="panel__title">{project.title}</h2>
            <p className="panel__sub">
              <span className="mono">{project.isPrivate ? t('private project') : project.full_name}</span>
              {' · '}
              {projectCategories(project)
                .filter((category) => !(project.isPrivate && category === 'Private'))
                .map((category) => t(category))
                .join(' · ')}
            </p>
          </div>
          <div className="panel__step">
            <button
              type="button"
              className="iconbtn"
              onClick={() => previous && onOpen(previous.name)}
              disabled={!previous}
              aria-label={
                previous ? t('Previous project: {name}', { name: previous.title }) : t('No previous project')
              }
              title={previous ? `${previous.title}  [` : undefined}
            >
              <ChevronIcon dir="left" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => next && onOpen(next.name)}
              disabled={!next}
              aria-label={next ? t('Next project: {name}', { name: next.title }) : t('No next project')}
              title={next ? `${next.title}  ]` : undefined}
            >
              <ChevronIcon dir="right" />
            </button>
          </div>

          <button
            ref={closeRef}
            type="button"
            className="iconbtn"
            onClick={onClose}
            aria-label={t('Close panel')}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="panel__body">
          {project.description && <p className="panel__desc">{project.description}</p>}

          <ProjectCover project={project} />

          <section className="panel__section">
            <div className="panel__actions">
              {!project.noRequests && (
                <button
                  type="button"
                  className="btn btn--request"
                  onClick={() => onRequest(project.name)}
                >
                  <RequestIcon />
                  {t('Ask about this')}
                </button>
              )}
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
              <a className="btn" href={projectPageHref(project)}>
                <LinkIcon />
                {t('Project page')}
              </a>
              <CopyProjectLink project={project} />
            </div>
          </section>

          {!project.isPrivate && (
            <section className="panel__section">
              <div className="stats">
                <div className="stat">
                  <div className="stat__v">{project.stargazers_count}</div>
                  <div className="stat__k">{t('Stars')}</div>
                </div>
                <div className="stat">
                  <div className="stat__v">{project.forks_count}</div>
                  <div className="stat__k">{t('Forks')}</div>
                </div>
                <div className="stat">
                  <div className="stat__v stat__v--text">{formatMonth(project.created_at)}</div>
                  <div className="stat__k">{t('Created')}</div>
                </div>
                <div className="stat">
                  <div className="stat__v stat__v--text">
                    <RelativeTime iso={project.pushed_at} />
                  </div>
                  <div className="stat__k">{t('Last push')}</div>
                </div>
              </div>
            </section>
          )}

          <section className="panel__section">
            <p className="panel__label">{t('Details')}</p>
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

          <section className="panel__section">
            <p className="panel__label">{t('Readme')}</p>
            {project.readme ? (
              <PrivateReadme key={project.name} project={project} />
            ) : (
              <Readme key={project.name} project={project} />
            )}
          </section>
        </div>
      </aside>
    </>
  )
}
