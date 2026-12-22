'use client'

import SmoothImg from './SmoothImg'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { asset } from '@/lib/site/basePath'
import { CARD_SIZES } from '@/lib/site/images'
import RelativeTime from './RelativeTime'
import { commitDays, commitWeeks, latestPush } from '@/lib/site/commits'
import { sortProjects } from '@/lib/site/github'
import { projectPageHref } from '@/lib/site/projectPages'
import { profileStats } from '@/lib/site/profile'
import { useI18n } from '@/lib/site/i18n'
import type { Project } from '@/lib/site/types'
import type { Tab } from '@/lib/site/useAppState'
import CommitHeatmap from './CommitHeatmap'
import Metric from './Metric'
import ProjectCard from './ProjectCard'
import SocialLinks from './SocialLinks'
import { LATEST } from '@/lib/site/latest'
import {
  AboutIcon,
  ArrowIcon,
  ChevronIcon,
  LanguageIcon,
  MailIcon,
  RequestIcon,
  StackIcon,
  TimelineIcon,
} from './Icons'

const TOP_LANGUAGES = 4
const GALLERY_SIZE = 8

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

export default function OverviewPane({
  projects,
  latestPush: liveLatestPush,
  activityTick = 0,
  onNavigate,
  onOpenProject,
  onStartRequest,
}: {
  projects: Project[]
  latestPush?: string
  activityTick?: number
  onNavigate: (tab: Tab) => void
  onOpenProject: (name: string) => void
  onStartRequest: () => void
}) {
  const { t, labels, href } = useI18n()
  const hasHeat = useMemo(
    () => commitDays(commitWeeks()).length > 0,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activityTick],
  )
  const openProjects = useMemo(() => projects.filter((p) => !p.isPrivate), [projects])
  const stats = useMemo(() => {
    let lastPush = [latestPush(), liveLatestPush ?? ''].sort().at(-1) ?? ''

    for (const p of openProjects) {
      if (p.pushed_at > lastPush) lastPush = p.pushed_at
    }

    return {
      stars: profileStats.ownStars,
      lastPush,
      languages: profileStats.languages.map((language) => [language.name, language.repos] as const),
    }
  }, [openProjects, liveLatestPush])

  const recentWorking = useMemo(() => {
    const wanted = ['Checkerboard-Rendering', 'tactiq', 'stryva', 'samp-chat-in']
    const byName = new Map(projects.map((project) => [project.name, project]))
    const ordered = wanted
      .map((name) => byName.get(name))
      .filter((project): project is Project => Boolean(project))
    const rest = [...projects]
      .filter((project) => !project.isPrivate && !wanted.includes(project.name))
      .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
    return [...ordered, ...rest].slice(0, 4)
  }, [projects])

  const gallery = useMemo(() => {
    const featured = sortProjects(
      openProjects.filter((p) => p.featured),
      'featured',
    )
    return featured.slice(0, GALLERY_SIZE)
  }, [openProjects])

  const privateGallery = useMemo(
    () => sortProjects(projects.filter((p) => p.isPrivate), 'featured'),
    [projects],
  )

  return (
    <div className="pane over">
      <section className="hero">
        <div className="hero__text">
          <div className="hero__id">
            <img
              className="hero__avatar"
              src={asset('/avatar-large.jpg')}
              alt=""
              width={56}
              height={56}
            />
            <p className="hero__handle">Shreyas Pawar</p>
          </div>

          <p className="hero__tagline">
            {t('Data Science & DSA | Built ML & Mobile Solutions for Real-World Use Cases')}
          </p>

          <h1 className="hero__name">{t('Building AI that makes sense of the world.')}</h1>
          <p className="hero__lede">
            {t(
              'I’m Shreyas Pawar, a data science and full-stack developer from Thane, India. I turn complex data into useful products — ML models, computer-vision pipelines, geospatial tools and mobile apps, from satellite super-resolution to encrypted messaging. I’m currently open to software engineering opportunities.',
            )}
          </p>

          <div className="hero__actions">
            <button type="button" className="btn btn--request btn--lg" onClick={onStartRequest}>
              <RequestIcon />
              {t('Private access & requests')}
            </button>
            <button type="button" className="btn btn--lg" onClick={() => onNavigate('projects')}>
              {t('Browse projects')}
              <ArrowIcon />
            </button>
          </div>

          <div className="hero__socials">
            <span className="hero__socials-label">{t('Find me on')}</span>
            <SocialLinks />
          </div>
        </div>

        <aside className="now" aria-labelledby="now-title">
          <p className="now__label">{t('Currently building')}</p>
          <h2 className="now__title" id="now-title">
            {t('Checkerboard Rendering')}
          </h2>
          <p className="now__text">
            {t(
              'A community-driven native ASI graphics modification implementing Checkerboard Rendering (CBR) in Red Dead Redemption 2 (PC), bringing PlayStation 4 Pro-style half-rate 2× MSAA temporal reconstruction to PC GPUs.',
            )}
          </p>
          {recentWorking.length > 0 && (
            <p className="now__also">
              <span className="now__also-label">{t('Currently working on')}</span>
              {recentWorking.map((project, index) => (
                <span key={project.name}>
                  {index > 0 ? ', ' : null}
                  <a className="now__more" href={projectPageHref(project)}>
                    {project.title}
                  </a>
                </span>
              ))}
            </p>
          )}
          <p className="now__note">
            <a className="now__more" href={asset('/projects/checkerboard-rendering')}>
              {t('Open project')}
              <ArrowIcon />
            </a>
          </p>
        </aside>
      </section>

      <div className="metrics metrics--hero" data-reveal>
        <Metric value={profileStats.ownPublicRepos} label={t('Public projects')} />
        <Metric value={stats.stars} label={t('GitHub stars')} />
        <Metric value={stats.languages.length} label={t('Languages')} />
        <Metric value={<RelativeTime iso={stats.lastPush} />} label={t('Last push')} />
      </div>

      <Gallery
        title={t('Featured projects')}
        hint={t('Open a project for details.')}
        projects={gallery}
        onOpen={onOpenProject}
        onAll={() => onNavigate('projects')}
      />
      <Gallery
        title={t('Private projects')}
        hint={t('Not public.')}
        projects={privateGallery}
        onOpen={onOpenProject}
      />

      {LATEST.length > 0 && (
        <section className="band">
          <div className="band__head" data-reveal>
            <div>
              <h2 className="band__title">{t('Latest')}</h2>
              <p className="band__hint">{t('Milestones from the timeline.')}</p>
            </div>
            <div className="band__nav">
              <button type="button" className="btn btn--sm" onClick={() => onNavigate('timeline')}>
                {labels.timeline}
                <ArrowIcon />
              </button>
            </div>
          </div>

          <div className="latest">
            {LATEST.map((entry, i) => (
              <a
                key={entry.id}
                className="latest__item"
                data-reveal
                style={{ '--i': i } as React.CSSProperties}
                href={entry.href ?? href('/')}
                target={entry.href ? '_blank' : undefined}
                rel={entry.href ? 'noopener noreferrer' : undefined}
              >
                <span className="latest__media" data-empty={!entry.media}>
                  {entry.media && <SmoothImg src={entry.media} sizes={CARD_SIZES} alt="" />}
                  <span className="latest__badge">
                    <TimelineIcon />
                  </span>
                </span>
                <span className="latest__meta">
                  <span className={`tl-dot tl-dot--${entry.status}`} aria-hidden />
                  {formatDate(entry.date)}
                  <span aria-hidden>·</span>
                  {entry.kind}
                </span>
                <span className="latest__title">{entry.title}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {hasHeat && (
        <section className="band">
          <div className="band__head" data-reveal>
            <div>
              <h2 className="band__title">{t('Activity')}</h2>
              <p className="band__hint">
                {t(
                  'Contributions across GitHub — own repositories, open-source commits, pull requests, reviews and issues.',
                )}
              </p>
            </div>
          </div>
          <CommitHeatmap key={activityTick} />
        </section>
      )}

      <section className="band">
        <div className="band__head" data-reveal>
          <div>
            <h2 className="band__title">{t('Explore')}</h2>
            <p className="band__hint">{t('The rest of the site, one step away.')}</p>
          </div>
        </div>

        <div className="tiles">
          <Tile
            index={0}
            icon={<TimelineIcon />}
            title={labels.timeline}
            text={t('Milestones, hackathons and the LeetCode journey.')}
            action={t('Open the timeline')}
            onAction={() => onNavigate('timeline')}
          >
            <span className="tag">
              {t('Done')}
              <span className="tag__n">{LATEST.length}</span>
            </span>
          </Tile>

          <Tile
            index={1}
            icon={<StackIcon />}
            title={t('Stack')}
            text={t('The tools behind the projects.')}
            action={t('Open the stack')}
            onAction={() => onNavigate('stack')}
          >
            {stats.languages.slice(0, TOP_LANGUAGES).map(([name, count]) => (
              <span key={name} className="tag tag--language">
                <LanguageIcon language={name} size={16} />
                {name}
                <span className="tag__n">{count}</span>
              </span>
            ))}
          </Tile>

          <Tile
            index={2}
            icon={<AboutIcon />}
            title={t('About')}
            text={t('The story so far.')}
            action={t('Read about me')}
            onAction={() => onNavigate('about')}
          >
            <span className="tag">{t('computer vision')}</span>
            <span className="tag">{t('geospatial AI')}</span>
            <span className="tag">{t('full-stack')}</span>
            <span className="tag">Python</span>
          </Tile>

          <Tile
            index={3}
            icon={<MailIcon />}
            title={t('Contact')}
            text={t('Say hello or start a conversation.')}
            action={t('Get in touch')}
            onAction={() => onNavigate('contact')}
          >
            <span className="tag">{t('email')}</span>
            <span className="tag">GitHub</span>
            <span className="tag">X</span>
          </Tile>
        </div>
      </section>
    </div>
  )
}

function Tile({
  icon,
  title,
  text,
  action,
  onAction,
  index,
  children,
}: {
  icon: React.ReactNode
  title: string
  text: string
  action: string
  onAction: () => void
  index: number
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      className="tile"
      data-reveal
      style={{ '--i': index } as React.CSSProperties}
      onClick={onAction}
    >
      <span className="tile__icon" aria-hidden>
        {icon}
      </span>
      <span className="tile__title">{title}</span>
      <span className="tile__text">{text}</span>
      <span className="tagrow tile__tags">{children}</span>
      <span className="tile__link">
        {action}
        <ArrowIcon />
      </span>
    </button>
  )
}

function Gallery({
  title,
  hint,
  projects,
  onOpen,
  onAll,
}: {
  title: string
  hint: string
  projects: Project[]
  onOpen: (name: string) => void
  onAll?: () => void
}) {
  const { t } = useI18n()
  const trackRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ x: 0, left: 0, moved: false })

  const sync = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 })
  }, [])

  useLayoutEffect(() => {
    const el = trackRef.current
    if (!el) return
    const reset = () => {
      el.scrollLeft = 0
      sync()
    }
    reset()
    const frame = requestAnimationFrame(reset)
    return () => cancelAnimationFrame(frame)
  }, [projects, sync])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    sync()
    el.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      el.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [sync, projects.length])

  const page = useCallback((dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    const slide = el.firstElementChild as HTMLElement | null
    const step = slide ? slide.offsetWidth + 10 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }, [])

  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !trackRef.current) return
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false }
    setDragging(true)
  }

  useEffect(() => {
    if (!dragging) return
    const move = (e: PointerEvent) => {
      const el = trackRef.current
      if (!el) return
      const dx = e.clientX - drag.current.x
      if (Math.abs(dx) > 5) drag.current.moved = true
      el.scrollLeft = drag.current.left - dx
    }
    const end = () => setDragging(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [dragging])

  function onClickCapture(e: React.MouseEvent) {
    if (!drag.current.moved) return
    e.preventDefault()
    e.stopPropagation()
    drag.current.moved = false
  }

  if (projects.length === 0) return null

  return (
    <section className="band">
      <div className="band__head" data-reveal>
        <div>
          <h2 className="band__title">{title}</h2>
          <p className="band__hint">{hint}</p>
        </div>
        <div className="band__nav">
          <button
            type="button"
            className="iconbtn"
            onClick={() => page(-1)}
            aria-disabled={edges.start}
            aria-label={t('Previous projects')}
          >
            <ChevronIcon dir="left" />
          </button>
          <button
            type="button"
            className="iconbtn"
            onClick={() => page(1)}
            aria-disabled={edges.end}
            aria-label={t('More projects')}
          >
            <ChevronIcon dir="right" />
          </button>
          {onAll && (
            <button type="button" className="btn btn--sm" onClick={onAll}>
              {t('All projects')}
              <ArrowIcon />
            </button>
          )}
        </div>
      </div>

      <div
        ref={trackRef}
        className={`gallery__track${dragging ? ' gallery__track--dragging' : ''}`}
        data-end={edges.end}
        onPointerDown={onPointerDown}
        onClickCapture={onClickCapture}
      >
        {projects.map((p, i) => (
          <div className="gallery__slide" key={p.name}>
            <ProjectCard project={p} index={i} onOpen={onOpen} showFeaturedBadge />
          </div>
        ))}
      </div>
    </section>
  )
}
