'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import timeline, {
  plannedNote,
  type TimelineEntry,
  type TimelineImage,
  type TimelineStatus,
} from '@/timeline.config'
import {
  formatTimelineDate,
  STATUS_LABEL,
  STATUS_ORDER,
  TIMELINE_AS_OF,
  timelineDisplayEntries,
  timelineTags,
  timelineYears,
  type CommitDayRepo,
} from '@/lib/site/timeline'
import type { Project } from '@/lib/site/types'
import { useI18n } from '@/lib/site/i18n'
import SmoothImg from './SmoothImg'
import ProjectIcon from './ProjectIcon'
import { ArrowIcon, CheckIcon, CloseIcon, LinkIcon } from './Icons'

/** How many done entries the unfiltered tab starts with. */
const DONE_FIRST = 10
const DONE_SLACK = 3

export default function TimelinePane({
  projects,
  onOpenProject,
}: {
  projects: Project[]
  onOpenProject: (name: string) => void
}) {
  const { t, labels } = useI18n()
  const [status, setStatus] = useState<TimelineStatus | 'all'>('all')
  const [project, setProject] = useState('all')
  const [year, setYear] = useState('all')
  const [tag, setTag] = useState('all')
  const [older, setOlder] = useState(false)
  const [zoomed, setZoomed] = useState<TimelineImage | null>(null)

  const liveRepos = useMemo(() => {
    const repos: Record<string, CommitDayRepo> = {}
    for (const project of projects) {
      if (!project.pushed_at) continue
      const last = project.pushed_at.slice(0, 10)
      repos[project.name] = {
        days: { [last]: 1 },
        total: 1,
        first: project.created_at ? project.created_at.slice(0, 10) : null,
        last,
        mode: 'owner',
      }
    }
    return repos
  }, [projects])
  const asOfIso = useMemo(
    () => [TIMELINE_AS_OF, ...Object.values(liveRepos).map((repo) => repo.last ?? '')].sort().at(-1) ?? TIMELINE_AS_OF,
    [liveRepos],
  )
  const asOf = formatTimelineDate(asOfIso)
  const all = useMemo(() => timelineDisplayEntries(timeline, asOfIso, liveRepos), [liveRepos, asOfIso])
  const topics = useMemo(() => timelineTags(timeline, 2).slice(0, 14), [])
  const years = useMemo(() => timelineYears(all), [all])
  const known = useMemo(() => new Set(projects.map((p) => p.name)), [projects])
  const icons = useMemo(() => new Map(projects.map((p) => [p.name, p])), [projects])

  const projectOptions = useMemo(() => {
    const names = [...new Set(all.map((entry) => entry.project).filter((name): name is string => !!name))]
    return names
      .map((name) => ({ name, label: icons.get(name)?.title ?? name }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [all, icons])

  const scoped = useMemo(
    () =>
      all.filter(
        (entry) =>
          (project === 'all' || entry.project === project) &&
          (year === 'all' || entry.date?.startsWith(year)) &&
          (tag === 'all' || entry.tags?.includes(tag)),
      ),
    [all, project, year, tag],
  )

  const counts = useMemo(() => {
    const result: Record<TimelineStatus, number> = { planned: 0, now: 0, done: 0 }
    for (const entry of scoped) result[entry.status] += 1
    return result
  }, [scoped])

  const narrowed = project !== 'all' || year !== 'all' || tag !== 'all'
  const visible = status === 'all' ? scoped : scoped.filter((entry) => entry.status === status)
  const groups = STATUS_ORDER.filter((group) => status === 'all' || status === group)
    .map((group) => ({ status: group, entries: visible.filter((entry) => entry.status === group) }))
    .filter((group) => group.entries.length > 0)

  function shown(entries: TimelineEntry[]) {
    if (older || narrowed || status !== 'all') return entries
    if (entries.length <= DONE_FIRST + DONE_SLACK) return entries
    return entries.slice(0, DONE_FIRST)
  }

  function reset() {
    setProject('all')
    setYear('all')
    setTag('all')
  }

  return (
    <div className="pane timeline">
      <div className="pane__head">
        <h1 className="pane__title">{labels.timeline}</h1>
        <p className="pane__lede">
          {t(
            'Status comes from the committed history up to {date}. Planned means a first commit in the previous 7 days, in progress means a commit in the previous 5 days, and done means no commit in the last 5 days. Own repositories and fork contributions are both included.',
            { date: asOf },
          )}
        </p>
      </div>

      {(projectOptions.length > 1 || years.length > 1 || tag !== 'all') && (
        <div className="toolbar tl-toolbar">
          {projectOptions.length > 1 && (
            <select
              className="select"
              value={project}
              onChange={(event) => setProject(event.target.value)}
              aria-label={t('Filter by project')}
            >
              <option value="all">{t('All projects')}</option>
              {projectOptions.map((option) => (
                <option key={option.name} value={option.name}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
          {years.length > 1 && (
            <select
              className="select"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              aria-label={t('Filter by year')}
            >
              <option value="all">{t('All years')}</option>
              {years.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}
          {narrowed && (
            <button type="button" className="tl-link tl-toolbar__reset" onClick={reset}>
              <CloseIcon />
              {t('Reset filters')}
            </button>
          )}
        </div>
      )}

      <div className="chips" role="group" aria-label={t('Filter by status')}>
        <button
          type="button"
          className="chip"
          aria-pressed={status === 'all'}
          onClick={() => setStatus('all')}
        >
          {t('All')}
          <span className="chip__n">{scoped.length}</span>
        </button>
        {STATUS_ORDER.filter((group) => counts[group] > 0).map((group) => (
          <button
            key={group}
            type="button"
            className="chip"
            aria-pressed={status === group}
            onClick={() => setStatus(status === group ? 'all' : group)}
          >
            <span className={`tl-dot tl-dot--${group}`} aria-hidden />
            {t(STATUS_LABEL[group])}
            <span className="chip__n">{counts[group]}</span>
          </button>
        ))}
      </div>

      {topics.length > 0 && (
        <nav className="tl-topics" aria-label={t('Tags')}>
          <span className="tl-topics__label">{t('Tags')}</span>
          <div className="tagp__cloud">
            {topics.map((topic) => (
              <button
                key={topic.tag}
                type="button"
                className="tagp__chip"
                aria-pressed={tag === topic.tag}
                onClick={() => setTag(tag === topic.tag ? 'all' : topic.tag)}
              >
                #{topic.tag}
                <span className="tagp__n">{topic.count}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      {groups.length === 0 && <p className="tl-empty">{t('No entries match these filters.')}</p>}

      {groups.map((group) => (
        <section key={group.status} className={`tl-group tl-group--${group.status}`}>
          <h2 className="tl-group__title">
            <span className={`tl-dot tl-dot--${group.status}`} aria-hidden />
            {t(STATUS_LABEL[group.status])}
          </h2>
          {group.status === 'planned' && <p className="tl-group__note">{t(plannedNote)}</p>}

          <ol className="tl-list">
            {shown(group.entries).map((entry, index, entries) => {
              const entryYear = entry.date?.slice(0, 4)
              const previousYear = entries[index - 1]?.date?.slice(0, 4)
              const marker =
                group.status === 'done' && index > 0 && entryYear && previousYear && entryYear !== previousYear
              return (
                <Fragment key={entry.id}>
                  {marker && (
                    <li className="tl-year">
                      <span className="tl-year__rail" aria-hidden />
                      <span className="tl-year__label">{entryYear}</span>
                    </li>
                  )}
                  <Entry
                    entry={entry}
                    icon={entry.project ? icons.get(entry.project) ?? null : null}
                    canOpen={!!entry.project && known.has(entry.project)}
                    onOpenProject={onOpenProject}
                    onZoom={setZoomed}
                  />
                </Fragment>
              )
            })}
          </ol>

          {shown(group.entries).length < group.entries.length && (
            <button type="button" className="btn tl-older" onClick={() => setOlder(true)}>
              {t('Show {n} older entries', { n: group.entries.length - shown(group.entries).length })}
            </button>
          )}
        </section>
      ))}

      {zoomed && <Lightbox image={zoomed} onClose={() => setZoomed(null)} />}
    </div>
  )
}

function Entry({
  entry,
  icon,
  canOpen,
  onOpenProject,
  onZoom,
}: {
  entry: TimelineEntry
  icon: Project | null
  canOpen: boolean
  onOpenProject: (name: string) => void
  onZoom: (image: TimelineImage) => void
}) {
  const { t } = useI18n()
  const when = entry.when ?? (entry.date ? formatTimelineDate(entry.date) : '')
  const layout = entry.media ? entry.layout ?? 'image-right' : 'text'
  const cardClass = `tl-card${layout === 'text' ? '' : ` tl-card--${layout}`}`

  const body = (
    <div className="tl-body">
      <h3 className="tl-title">
        {icon?.icon && (
          <ProjectIcon
            src={icon.icon}
            dark={icon.iconDark}
            className="tl-title__icon"
            size={28}
            lazy
          />
        )}
        {entry.title}
      </h3>
      <p className="tl-text">{entry.text}</p>
      {(entry.tags?.length || canOpen || entry.links?.length) && (
        <div className="tl-foot">
          {entry.tags?.length ? (
            <span className="tagrow">
              {entry.tags.map((item) => (
                <span key={item} className="tag">
                  #{item}
                </span>
              ))}
            </span>
          ) : null}
          <span className="tl-actions">
            {entry.links?.map((link) => (
              <a
                key={link.href}
                className="tl-link"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkIcon />
                {link.label}
              </a>
            ))}
            {canOpen && (
              <button
                type="button"
                className="tl-link"
                onClick={() => onOpenProject(entry.project!)}
              >
                {t('Open project')}
                <ArrowIcon />
              </button>
            )}
          </span>
        </div>
      )}
    </div>
  )

  return (
    <li className={`tl-entry tl-entry--${entry.status}`} id={entry.id}>
      <div className="tl-rail">
        <span className={`tl-node tl-node--${entry.status}`}>
          {entry.status === 'done' && <CheckIcon />}
        </span>
      </div>
      <div className="tl-main">
        {when && <p className="tl-when">{when}</p>}
        <div className={cardClass}>
          {entry.media && layout !== 'text' && layout === 'image-left' && (
            <Figure image={entry.media} onZoom={onZoom} />
          )}
          {body}
          {entry.media && layout !== 'text' && layout !== 'image-left' && (
            <Figure image={entry.media} onZoom={onZoom} />
          )}
        </div>
      </div>
    </li>
  )
}

function Figure({
  image,
  onZoom,
}: {
  image: TimelineImage
  onZoom: (image: TimelineImage) => void
}) {
  return (
    <figure className="tl-figure tl-figure--a" data-fit={image.fit ?? 'cover'}>
      <button
        type="button"
        className="tl-figure__zoom"
        onClick={() => onZoom(image)}
        aria-label="Enlarge image"
      >
        <SmoothImg src={image.src} sizes="(max-width: 760px) 100vw, 420px" alt={image.alt} />
      </button>
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  )
}

function Lightbox({ image, onClose }: { image: TimelineImage; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={image.alt} onClick={onClose}>
      <button type="button" className="iconbtn lightbox__close" onClick={onClose} aria-label="Close image">
        <CloseIcon />
      </button>
      <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
        <SmoothImg
          src={image.src}
          sizes="(max-width: 1200px) 100vw, 1200px"
          alt={image.alt}
          loading="eager"
        />
        {image.caption && <figcaption>{image.caption}</figcaption>}
      </figure>
    </div>,
    document.body,
  )
}
