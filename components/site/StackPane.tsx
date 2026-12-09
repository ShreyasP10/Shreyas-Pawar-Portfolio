'use client'

import { useMemo, useState } from 'react'
import { commitSummary, commitWeeks, weeksSince } from '@/lib/site/commits'
import {
  activityMonths,
  languageShare,
  projectActivity,
  totalCommits,
} from '@/lib/site/stats'
import type { Project } from '@/lib/site/types'
import { useI18n } from '@/lib/site/i18n'
import Metric from './Metric'
import { ActivityChart, CommitChart, LanguageBars, SpanChart } from './Charts'

/**
 * Everything here is aggregated from repository data and committed history —
 * no hand-maintained list to drift out of date. Own repositories and the forks
 * Shreyas has contributed to are counted together, because the Stack is about
 * the work, not the ownership badge.
 *
 * Picking a language carries on into the rest of the site rather than
 * dead-ending on this tab.
 */
type Range = 6 | 12 | 'all'
const RANGES: Range[] = [6, 12, 'all']

export default function StackPane({
  projects,
  onLanguageSelect,
  onOpenProject,
}: {
  projects: Project[]
  onLanguageSelect: (language: string) => void
  onOpenProject: (name: string) => void
}) {
  const { t } = useI18n()
  const [range, setRange] = useState<Range>(12)

  const stats = useMemo(() => {
    const categories = new Map<string, number>()
    let stars = 0

    for (const p of projects) {
      stars += p.stargazers_count
      categories.set(p.category, (categories.get(p.category) ?? 0) + 1)
    }

    const sortDesc = (m: Map<string, number>) =>
      [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

    const activity = projectActivity(projects)

    return {
      stars,
      languages: languageShare(projects),
      months: activityMonths(activity),
      activity,
      commits: totalCommits(activity),
      categories: sortDesc(categories),
    }
  }, [projects])

  // The slice of the timeline the range picks: the last N months of monthly
  // commit counts, plus the weekly history used by the commit chart.
  const scoped = useMemo(() => {
    const months = range === 'all' ? stats.months : stats.months.slice(-range)
    const since = months[0]?.at ?? 0
    // GitHub keeps a year of weekly commit counts; "everything" is that year.
    const weeks = weeksSince(commitWeeks(), since)
    return {
      months,
      weeks,
      commits: commitSummary(weeks),
    }
  }, [stats, range])

  return (
    <div className="pane stack-pane">
      <div className="pane__head">
        <h1 className="pane__title">Stack</h1>
        <p className="pane__lede">
          {t(
            'The tools, languages and domains behind the work — counted from the same repository and contribution history as the projects tab, so the numbers stay honest.',
          )}
        </p>
      </div>

      <div className="metrics" data-reveal>
        <Metric value={projects.length} label={t('Projects')} />
        <Metric value={stats.stars} label={t('Stars')} />
        <Metric value={stats.languages.length} label={t('Languages')} />
        <Metric value={stats.commits} label={t('Commits')} />
      </div>

      <section className="section">
        <h2 className="section__title">{t('Languages')}</h2>
        <p className="section__hint">
          {t('Repositories per language. Pick one to filter the projects tab.')}
        </p>

        <LanguageBars slices={stats.languages} onSelect={onLanguageSelect} />
      </section>

      <section className="section">
        <h2 className="section__title">{t('Domains')}</h2>
        <div className="domain-grid">
          {stats.categories.map(([name, count], i) => (
            <div
              key={name}
              className="domain-card"
              data-reveal
              style={{ '--i': i } as React.CSSProperties}
            >
              <span className="domain-card__name">{t(name)}</span>
              <span
                className="domain-card__count"
                title={t(count === 1 ? '{n} project' : '{n} projects', { n: count })}
              >
                {count}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* One time range for everything below it that runs over time. */}
      <div className="rangebar" data-reveal>
        <span className="rangebar__label">{t('Time range')}</span>
        <div className="viewtoggle" role="group" aria-label={t('Time range')}>
          {RANGES.map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
              {r === 'all' ? t('Everything') : t('{n} months', { n: r })}
            </button>
          ))}
        </div>
      </div>

      {scoped.weeks.length > 0 && (
        <section className="section">
          <h2 className="section__title">{t('Commits per week')}</h2>
          <p className="section__hint">
            {t('{total} commits across the selected range, about {perWeek} per week.', {
              total: scoped.commits.total,
              perWeek: scoped.commits.perWeek,
            })}
          </p>
          <CommitChart weeks={scoped.weeks} />
        </section>
      )}

      <section className="section">
        <h2 className="section__title">{t('Activity')}</h2>
        <p className="section__hint">
          {t(
            'Projects running each month and projects that started, including open-source contributions, counted from their first commit.',
          )}
        </p>
        <ActivityChart months={scoped.months} />
      </section>

      <section className="section">
        <h2 className="section__title">{t('Project timeline')}</h2>
        <p className="section__hint">
          {t(
            'Each bar is a run of months with commits. Change the year, then pick a lane to open it.',
          )}
        </p>
        <SpanChart activity={stats.activity} onOpen={onOpenProject} />
      </section>
    </div>
  )
}
