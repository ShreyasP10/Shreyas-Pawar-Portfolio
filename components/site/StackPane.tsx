'use client'

import { useMemo, useState } from 'react'
import { commitSummary, commitWeeks, weeksSince } from '@/lib/site/commits'
import {
  activityMonths,
  languageShare,
  projectActivity,
  totalCommits,
} from '@/lib/site/stats'
import { projectCategories, type Project } from '@/lib/site/types'
import { useI18n } from '@/lib/site/i18n'
import Metric from './Metric'
import { ActivityChart, CommitChart, LanguageBars, SpanChart } from './Charts'

/**
 * Public projects are aggregated from repository data and committed history.
 * Private projects without public commit data appear through the manual
 * timeline periods in `lib/site/stats.ts`, mirroring `timeline.config.ts`.
 * Own repositories and the forks Shreyas has contributed to are counted
 * together, because the Stack is about the work, not the ownership badge.
 *
 * Picking a language carries on into the rest of the site rather than
 * dead-ending on this tab.
 */
type WeekRange = '6m' | '12m' | 'all'

const WEEK_RANGES: { id: WeekRange; label: string; weeks?: number }[] = [
  { id: '6m', label: '6 months', weeks: 26 },
  { id: '12m', label: '12 months', weeks: 52 },
  { id: 'all', label: 'Everything' },
]

export default function StackPane({
  projects,
  activityTick = 0,
  onLanguageSelect,
  onOpenProject,
}: {
  projects: Project[]
  activityTick?: number
  onLanguageSelect: (language: string) => void
  onOpenProject: (name: string) => void
}) {
  const { t } = useI18n()
  const [weekRange, setWeekRange] = useState<WeekRange>('all')

  const stats = useMemo(() => {
    const categories = new Map<string, number>()
    let stars = 0

    for (const p of projects) {
      stars += p.stargazers_count
      for (const category of projectCategories(p)) {
        categories.set(category, (categories.get(category) ?? 0) + 1)
      }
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

  // Activity always uses the full history. Commits per week can be narrowed
  // to the latest 6 or 12 months (26 or 52 weekly buckets) on request.
  const scoped = useMemo(() => {
    const months = stats.months
    const since = months[0]?.at ?? 0
    const allWeeks = weeksSince(commitWeeks(), since)
    const limit = WEEK_RANGES.find((range) => range.id === weekRange)?.weeks
    const weeks = limit ? allWeeks.slice(-limit) : allWeeks
    return {
      months,
      weeks,
      rangedWeeks: weeks,
      commits: commitSummary(weeks),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats, weekRange, activityTick])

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

      {scoped.weeks.length > 0 && (
        <section className="section">
          <h2 className="section__title">{t('Commits per week')}</h2>
          <div className="chips stack-range" role="group" aria-label={t('Commits per week range')}>
            {WEEK_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                className="chip"
                aria-pressed={weekRange === range.id}
                onClick={() => setWeekRange(range.id)}
              >
                {t(range.label)}
              </button>
            ))}
          </div>
          <p className="section__hint">
            {weekRange === 'all'
              ? t('{total} commits across the full history, about {perWeek} per week.', {
                  total: scoped.commits.total,
                  perWeek: scoped.commits.perWeek,
                })
              : t('{total} commits in the last {range}, about {perWeek} per week.', {
                  total: scoped.commits.total,
                  range: t(WEEK_RANGES.find((range) => range.id === weekRange)?.label ?? ''),
                  perWeek: scoped.commits.perWeek,
                })}
          </p>
          <CommitChart key={weekRange} weeks={scoped.rangedWeeks} />
        </section>
      )}

      <section className="section">
        <h2 className="section__title">{t('Activity')}</h2>
        <p className="section__hint">
          {t(
            'Projects running each month and projects that started, including open-source contributions and private timeline periods, counted from their first commit or period start.',
          )}
        </p>
        <ActivityChart months={scoped.months} />
      </section>

      <section className="section">
        <h2 className="section__title">{t('Project timeline')}</h2>
        <p className="section__hint">
          {t(
            'Each bar is a run of months with commits or a manual private timeline period. Change the year, then pick a lane to open it.',
          )}
        </p>
        <SpanChart activity={stats.activity} onOpen={onOpenProject} />
      </section>
    </div>
  )
}
