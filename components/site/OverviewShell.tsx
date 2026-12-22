'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { asset } from '@/lib/site/basePath'
import { loadLiveActivity } from '@/lib/site/commits'
import {
  contributionProjects,
  loadProjects,
  snapshotProjects,
  sortProjects,
} from '@/lib/site/github'
import type { DataSource, Project } from '@/lib/site/types'
import { usePrefersReducedMotion, useRevealRoot } from '@/lib/site/useMotion'
import { TABS, useAppState, type Tab } from '@/lib/site/useAppState'
import OverviewPane from './OverviewPane'
import ProjectPanel from './ProjectPanel'
import ProjectsPane from './ProjectsPane'
import RequestModal from './RequestModal'
import StackPane from './StackPane'
import LeetCodePane from './LeetCodePane'
import ThemeToggle from './ThemeToggle'
import TimelinePane from './TimelinePane'
import AboutPane from './AboutPane'
import ContactPane from './ContactPane'
import { I18nProvider, useI18n } from '@/lib/site/i18n'
import SocialLinks from './SocialLinks'
import TopSearch from './TopSearch'
import {
  AboutIcon,
  GitHubIcon,
  LeetCodeIcon,
  MailIcon,
  OverviewIcon,
  ProjectsIcon,
  RequestIcon,
  StackIcon,
  TimelineIcon,
} from './Icons'

const TAB_ICONS: Record<Tab, () => React.ReactNode> = {
  overview: OverviewIcon,
  projects: ProjectsIcon,
  timeline: TimelineIcon,
  stack: StackIcon,
  leetcode: LeetCodeIcon,
  about: AboutIcon,
  contact: MailIcon,
}

function tick() {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return
  if (!matchMedia('(pointer: coarse)').matches) return
  try {
    navigator.vibrate(7)
  } catch {
    /* ignored */
  }
}

export default function OverviewShell() {
  return (
    <I18nProvider>
      <ShellContent />
    </I18nProvider>
  )
}

function ShellContent() {
  const { labels, t } = useI18n()
  const [{ tab, project: openName, request, requestFor, requestType, requestMessage }, navigate] = useAppState()
  const [projects, setProjects] = useState<Project[]>(snapshotProjects)
  const [contributions, setContributions] = useState<Project[]>(contributionProjects)
  const [liveLatestPush, setLiveLatestPush] = useState('')
  const [activityTick, setActivityTick] = useState(0)
  const [source, setSource] = useState<DataSource>('snapshot')
  // Search text and the language filter live here rather than in the projects
  // tab, so the Stack tab can hand either one over when you pick a topic or a
  // language there.
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('all')
  const tabsRef = useRef<HTMLElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)
  const shellRef = useRevealRoot<HTMLDivElement>()
  const [scrolled, setScrolled] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 8 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      document.documentElement.style.setProperty('--scroll-progress', String(progress))
      setScrolled(window.scrollY > 8)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  useLayoutEffect(() => {
    const nav = tabsRef.current
    if (!nav) return
    const measure = () => {
      const active = nav.querySelector<HTMLElement>('[aria-selected="true"]')
      if (!active) return
      const { offsetLeft: left, offsetWidth: width } = active
      setIndicator((current) =>
        current && current.left === left && current.width === width ? current : { left, width },
      )
    }
    measure()
    document.fonts?.ready.then(measure)
    const settle = setTimeout(measure, 420)
    window.addEventListener('resize', measure)
    return () => {
      clearTimeout(settle)
      window.removeEventListener('resize', measure)
    }
  }, [tab, projects.length])

  useEffect(() => {
    const controller = new AbortController()
    loadLiveActivity(controller.signal).then((feed) => {
      if (controller.signal.aborted || !feed) return
      setActivityTick((tick) => tick + 1)
      if (feed.latestPush) setLiveLatestPush(feed.latestPush)
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadProjects(controller.signal).then((result) => {
      if (controller.signal.aborted || result.source !== 'live') return
      setProjects(result.projects)
      setContributions(result.contributions ?? contributionProjects())
      setLiveLatestPush(result.latestPush ?? '')
      setSource('live')
    })
    return () => controller.abort()
  }, [])

  const openDetail = useCallback(
    (name: string) => {
      navigate({ project: name })
    },
    [navigate],
  )

  const startRequest = useCallback(
    (repo?: string) =>
      navigate({
        project: null,
        request: true,
        requestFor:
          !repo || requestFor.includes(repo) ? requestFor : [...requestFor, repo],
      }),
    [navigate, requestFor],
  )

  const setRequestFor = useCallback(
    (names: string[]) => navigate({ requestFor: names }),
    [navigate],
  )

  const closeRequest = useCallback(() => navigate({ request: false }), [navigate])

  const stackProjects = useMemo(() => {
    const names = new Set(projects.map((p) => p.name))
    return [...projects, ...contributions.filter((p) => !names.has(p.name))]
  }, [projects, contributions])
  const orderedStackProjects = useMemo(() => sortProjects(stackProjects, 'featured'), [stackProjects])

  const panelProject = openName
    ? stackProjects.find((p) => p.name === openName) ?? null
    : null

  const selectTab = useCallback(
    (next: Tab) => {
      tick()
      if (next === tab) {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
        return
      }
      navigate({ tab: next, project: null })
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    },
    [navigate, reduced, tab],
  )

  const onTabKeys = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      const current = TABS.indexOf(tab)
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      let next = -1
      if (step !== 0) next = (current + step + TABS.length) % TABS.length
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = TABS.length - 1
      else return

      e.preventDefault()
      selectTab(TABS[next])
      tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
    },
    [selectTab, tab],
  )

  // A language is a filter rather than a search term: "C" as free text matches
  // every description with a c in it.
  const showLanguage = useCallback(
    (name: string) => {
      setQuery('')
      setLanguage(name)
      selectTab('projects')
    },
    [selectTab],
  )

  return (
    <div className="shell" ref={shellRef}>
      <header className="topbar" data-scrolled={scrolled}>
        <div className="topbar__row">
          <button type="button" className="brand" onClick={() => selectTab('overview')}>
            <img className="brand__mark" src={asset('/avatar.jpg')} alt="" width={28} height={28} />
            <span className="brand__name">Shreyas Pawar</span>
          </button>

          <nav
            className="tabs"
            role="tablist"
            aria-label={t('Sections')}
            ref={tabsRef}
            onKeyDown={onTabKeys}
          >
            {indicator && (
              <span
                className="tabs__pill"
                aria-hidden
                style={{ left: indicator.left, width: indicator.width }}
              />
            )}
            {TABS.map((name) => {
              const Icon = TAB_ICONS[name]
              return (
                <button
                  key={name}
                  type="button"
                  className="tab"
                  role="tab"
                  id={`tab-${name}`}
                  aria-selected={tab === name}
                  aria-controls="pane"
                  tabIndex={tab === name ? 0 : -1}
                  onClick={() => selectTab(name)}
                >
                  <span className="tab__icon">
                    <Icon />
                  </span>
                  <span className="tab__label">{labels[name]}</span>
                  {name === 'projects' && (
                    <span className="tab__count" key={projects.length}>
                      {projects.length}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <span className="topbar__spacer" />

          <TopSearch
            projects={projects}
            onNavigate={selectTab}
            onOpenProject={openDetail}
            onStartRequest={() => startRequest()}
          />

          <button
            type="button"
            className="btn btn--request btn--sm"
            onClick={() => startRequest()}
            aria-label={t('Start a request')}
          >
            <RequestIcon />
            <span className="btn__label">{labels.request}</span>
          </button>

          <a
            className="iconbtn"
            href="https://github.com/ShreyasP10"
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={t('GitHub profile')}
          >
            <GitHubIcon size={15} />
          </a>

          <ThemeToggle />
        </div>

        <span className="topbar__progress" aria-hidden />
      </header>

      <main className="main">
        <div id="pane" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'overview' ? (
            <OverviewPane
              projects={stackProjects}
              latestPush={liveLatestPush}
              activityTick={activityTick}
              onNavigate={selectTab}
              onOpenProject={openDetail}
              onStartRequest={() => startRequest()}
            />
          ) : tab === 'projects' ? (
            <ProjectsPane
              projects={projects}
              onOpen={openDetail}
              query={query}
              onQueryChange={setQuery}
              language={language}
              onLanguageChange={setLanguage}
            />
          ) : tab === 'timeline' ? (
            <TimelinePane projects={stackProjects} onOpenProject={openDetail} />
          ) : tab === 'stack' ? (
            <StackPane
              projects={stackProjects}
              activityTick={activityTick}
              onLanguageSelect={showLanguage}
              onOpenProject={openDetail}
            />
          ) : tab === 'leetcode' ? (
            <LeetCodePane />
          ) : tab === 'about' ? (
            <AboutPane projects={projects} onStartRequest={() => startRequest()} />
          ) : tab === 'contact' ? (
            <ContactPane onStartRequest={() => startRequest()} />
          ) : (
            <section className="pane">
              <h1 className="band__title">{labels[tab]}</h1>
              <p className="band__hint">{t('This section is on the way.')}</p>
            </section>
          )}
        </div>
      </main>

      {panelProject && (
        <ProjectPanel
          project={panelProject}
          projects={orderedStackProjects}
          onClose={() => navigate({ project: null })}
          onOpen={openDetail}
          onRequest={startRequest}
        />
      )}

      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <img src={asset('/avatar.jpg')} alt="" width={22} height={22} />
            <span>Shreyas Pawar</span>
            <span className="footer__sep" aria-hidden>
              ·
            </span>
            <span className="footer__muted">
              {t('AI, geospatial and full-stack engineering')}
            </span>
          </div>

          <div className="footer__row">
            <span className="footer__status">
              <span className={`dot dot--${source}`} />
              {source === 'live'
                ? t('Live from the GitHub API')
                : t('Showing committed snapshot')}
            </span>
            <span>{t('No tracking, no cookies, no analytics.')}</span>
            <span className="footer__link">
              <SocialLinks variant="icons" />
            </span>
          </div>

          <details className="privacy">
            <summary>{t('Privacy')}</summary>
            <div className="privacy__body">
              <p>
                {t(
                  'This site has no analytics, no cookies and no tracking. It reads public repository data from the GitHub API and public practice data from the LeetCode GraphQL API.',
                )}
              </p>
              <p>
                {t('Images and fonts are served from this domain. Nothing is shared with third parties.')}
              </p>
            </div>
          </details>

          <details className="privacy">
            <summary>{t('Legal notice')}</summary>
            <div className="privacy__body">
              <p>
                {t(
                  'This is a personal, non-commercial portfolio. Nothing is sold here, no paid service is offered and there is no advertising.',
                )}
              </p>
              <p>
                {t(
                  'Every project shown is a personal, academic or hackathon project. I do not take on freelance or commissioned work; professional work happens only under an employment contract. A message sent through this site is a conversation, not an order for paid work.',
                )}
              </p>
            </div>
          </details>
        </div>
      </footer>

      {request && (
        <RequestModal
          projects={projects}
          selected={requestFor}
          onSelectedChange={setRequestFor}
          onClose={closeRequest}
          initialType={requestType}
          initialMessage={requestMessage}
        />
      )}
    </div>
  )
}
