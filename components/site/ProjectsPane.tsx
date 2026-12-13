'use client'

import { useMemo, useState } from 'react'
import config from '@/projects.config'
import { searchProjects, sortProjects } from '@/lib/site/github'
import { projectCategories, type Project, type SortKey } from '@/lib/site/types'
import { useI18n } from '@/lib/site/i18n'
import ProjectCard from './ProjectCard'
import ProjectRow from './ProjectRow'
import { CloseIcon, SearchIcon } from './Icons'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Curated order' },
  { key: 'stars', label: 'Most stars' },
  { key: 'updated', label: 'Recently updated' },
  { key: 'name', label: 'Name A–Z' },
]

type Visibility = 'all' | 'public' | 'private'

const VISIBILITY: { key: Visibility; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'public', label: 'Public' },
  { key: 'private', label: 'Private' },
]

export default function ProjectsPane({
  projects,
  onOpen,
  query: queryProp,
  onQueryChange,
  language: languageProp,
  onLanguageChange,
}: {
  projects: Project[]
  onOpen: (name: string) => void
  /** Controlled by the shell so the Stack tab can hand over a filter. */
  query?: string
  onQueryChange?: (value: string) => void
  language?: string
  onLanguageChange?: (value: string) => void
}) {
  const { t, labels } = useI18n()
  const [localQuery, setLocalQuery] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [visibility, setVisibility] = useState<Visibility>('all')
  const [localLanguage, setLocalLanguage] = useState('all')
  const query = queryProp ?? localQuery
  const language = languageProp ?? localLanguage
  const setQuery = onQueryChange ?? setLocalQuery
  const setLanguage = onLanguageChange ?? setLocalLanguage
  const [sort, setSort] = useState<SortKey>('featured')
  const [showAll, setShowAll] = useState(config.showAllByDefault)
  const [view, setView] = useState<'grid' | 'list'>(() => {
    if (typeof window === 'undefined') return 'grid'
    try {
      return localStorage.getItem('projects-view') === 'list' ? 'list' : 'grid'
    } catch {
      return 'grid'
    }
  })

  function chooseView(next: 'grid' | 'list') {
    setView(next)
    try {
      localStorage.setItem('projects-view', next)
    } catch {
      /* storage blocked — the choice lasts for this visit */
    }
  }

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of projects) {
      for (const category of projectCategories(p)) counts.set(category, (counts.get(category) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [projects])

  const languages = useMemo(
    () => [...new Set(projects.map((p) => p.language).filter(Boolean))].sort() as string[],
    [projects],
  )

  const privateCount = useMemo(() => projects.filter((p) => p.isPrivate).length, [projects])
  const publicCount = projects.length - privateCount

  const filtersActive =
    query.trim() !== '' || category !== 'all' || language !== 'all' || visibility !== 'all'
  const pool = showAll || filtersActive ? projects : projects.filter((p) => p.featured)

  const visible = useMemo(() => {
    let list = pool
    if (visibility === 'public') list = list.filter((p) => !p.isPrivate)
    if (visibility === 'private') list = list.filter((p) => p.isPrivate)
    if (category !== 'all') list = list.filter((p) => projectCategories(p).includes(category))
    if (language !== 'all') list = list.filter((p) => p.language === language)
    return sortProjects(searchProjects(list, query), sort)
  }, [pool, visibility, category, language, query, sort])

  const hiddenCount = projects.length - projects.filter((p) => p.featured).length

  function reset() {
    setQuery('')
    setCategory('all')
    setLanguage('all')
    setVisibility('all')
  }

  return (
    <div className="pane">
      <div className="pane__head">
        <h1 className="pane__title">{labels.projects}</h1>
        <p className="pane__lede">
          {t('Public repositories and private projects, searchable by name, topic, language or category.')}
        </p>
      </div>

      <div className="toolbar">
        <div className="search">
          <span className="search__icon">
            <SearchIcon />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search projects, topics, languages…')}
            aria-label={t('Search projects')}
          />
          {query && (
            <button
              type="button"
              className="search__clear"
              onClick={() => setQuery('')}
              aria-label={t('Clear search')}
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <select
          className="select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label={t('Filter by language')}
        >
          <option value="all">{t('All languages')}</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label={t('Sort projects')}
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {t(s.label)}
            </option>
          ))}
        </select>

        <div className="viewtoggle" role="group" aria-label={t('Visibility')}>
          {VISIBILITY.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={visibility === item.key}
              onClick={() => setVisibility(item.key)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>

        <div className="viewtoggle" role="group" aria-label={t('Project view')}>
          <button type="button" aria-pressed={view === 'grid'} onClick={() => chooseView('grid')}>
            {t('Grid')}
          </button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => chooseView('list')}>
            {t('List')}
          </button>
        </div>
      </div>

      <div className="chips">
        <button
          type="button"
          className="chip"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
        >
          {t('All')}
          <span className="chip__n">{publicCount + privateCount}</span>
        </button>
        {categories.map(([name, count]) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={category === name}
            onClick={() => setCategory(category === name ? 'all' : name)}
          >
            {t(name)}
            <span className="chip__n">{count}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <p>{t('No project matches those filters.')}</p>
          <button type="button" className="btn" onClick={reset}>
            {t('Reset filters')}
          </button>
        </div>
      ) : view === 'list' ? (
        <ul className="plist">
          {visible.map((p) => (
            <ProjectRow key={p.name} project={p} onOpen={onOpen} />
          ))}
        </ul>
      ) : (
        <div className="grid">
          {visible.map((p, i) => (
            <ProjectCard
              key={p.name}
              project={p}
              index={i}
              onOpen={onOpen}
              showFeaturedBadge={showAll || filtersActive}
            />
          ))}
        </div>
      )}

      {!showAll && !filtersActive && hiddenCount > 0 && (
        <div className="showall">
          <button type="button" className="btn" onClick={() => setShowAll(true)}>
            {t('Show all {n} projects', { n: projects.length })}
            <span className="chip__n">+{hiddenCount}</span>
          </button>
        </div>
      )}
    </div>
  )
}
