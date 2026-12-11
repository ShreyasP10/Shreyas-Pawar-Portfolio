'use client'

import { useMemo } from 'react'
import {
  difficultyMix,
  formatRank,
  formatShortDate,
  nextMilestone,
  summarizeDays,
  type LeetCodeDay,
  type LeetCodeHistory,
} from '@/lib/site/leetcode'
import { asset } from '@/lib/site/basePath'
import { useI18n } from '@/lib/site/i18n'
import { useFetch } from '@/lib/useFetch'
import Metric from './Metric'
import { ArrowIcon, CodeIcon, LeetCodeIcon } from './Icons'

const DSA_TOPICS = ['Arrays', 'Sorting', 'Greedy', 'Dynamic programming'] as const

const BADGE_COLUMNS = [
  { label: 'Milestones', ids: ['10818733', '11087709'] },
  { label: 'Skills', ids: ['10891712', '10799004'] },
  { label: 'Challenges', ids: ['10833762', '10961139'] },
] as const

export default function LeetCodePane() {
  const { t } = useI18n()
  const { data, loading, error } = useFetch<LeetCodeHistory>('/api/leetcode-history')

  const summary = useMemo(
    () => (data ? summarizeDays(data.last90) : null),
    [data],
  )
  const mix = useMemo(() => (data ? difficultyMix(data.solved) : []), [data])
  const milestone = useMemo(
    () => (data ? nextMilestone(data.solved.all) : null),
    [data],
  )

  const badges = data?.badges ?? []

  return (
    <div className="pane leetcode-pane">
      <div className="pane__head lc-head">
        <div className="lc-head__text">
          <p className="lc-kicker">
            <LeetCodeIcon /> {t('leetcode_analytics')}
          </p>
          <h1 className="pane__title">LeetCode Analytics</h1>
          <p className="pane__lede">
            {t(
              'Daily problem solving, streaks, difficulty mix and every earned badge. LeetCode is the scoreboard; DSA Practice is where the deeper learning happens.',
            )}
          </p>
        </div>
        <a
          className="btn lc-profile-link"
          href="https://leetcode.com/u/ShreyasPawar10/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('Open profile')}
          <ArrowIcon />
        </a>
      </div>

      {loading && (
        <div className="lc-state" aria-live="polite">
          <span className="lc-state__dot" />
          {t('Loading LeetCode analytics...')}
        </div>
      )}

      {error && !data && (
        <div className="lc-state lc-state--error" role="alert">
          <strong>{t('LeetCode is not answering right now.')}</strong>
          <span>
            {t('The profile link still works; live stats will return when the API does.')}
          </span>
        </div>
      )}

      {data && summary && milestone && (
        <>
          <div className="metrics">
            <Metric value={data.solved.all} label={t('Problems solved')} />
            <Metric value={formatRank(data.ranking)} label={t('Global rank')} />
            <Metric value={`${data.streak} days`} label={t('Current streak')} />
            <Metric value={data.totalActiveDays} label={t('Active days')} />
          </div>

          <section className="lc-overview" data-reveal>
            <div className="lc-overview__main">
              <div className="lc-handle">
                <span className="lc-live">
                  <span className="dot dot--live" />
                  {t('Live from LeetCode')}
                </span>
                <span className="lc-handle__name">@{data.username}</span>
              </div>

              <div className="lc-scoreline">
                <strong>{data.solved.all}</strong>
                <span>{t('problems solved')}</span>
              </div>

              <div className="lc-milestone">
                <div className="lc-milestone__head">
                  <span>
                    {milestone.remaining > 0
                      ? t('{n} to the {target} milestone', {
                          n: milestone.remaining,
                          target: milestone.target,
                        })
                      : t('{target} milestone cleared', { target: milestone.target })}
                  </span>
                  <span>{Math.round(milestone.progress * 100)}%</span>
                </div>
                <div
                  className="lc-track"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={milestone.target}
                  aria-valuenow={data.solved.all}
                  aria-label={t('Progress to {target} solved', { target: milestone.target })}
                >
                  <span style={{ width: `${milestone.progress * 100}%` }} />
                </div>
              </div>

              <div className="lc-difficulty">
                {mix.map((difficulty) => (
                  <div
                    key={difficulty.name}
                    className="lc-difficulty__row"
                    data-level={difficulty.name.toLowerCase()}
                  >
                    <span className="lc-difficulty__name">{t(difficulty.name)}</span>
                    <span className="lc-difficulty__meter" aria-hidden>
                      <span style={{ width: `${difficulty.share * 100}%` }} />
                    </span>
                    <span className="lc-difficulty__count">{difficulty.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <aside className="lc-overview__side">
              <div className="lc-side__stat">
                <span>{t('Acceptance')}</span>
                <strong>
                  {data.acceptanceRate === null ? '—' : `${data.acceptanceRate}%`}
                </strong>
                <small>{t('accepted / submitted')}</small>
              </div>
              <div className="lc-side__stat">
                <span>{t('Last 90 days')}</span>
                <strong>{summary.total}</strong>
                <small>{t('submissions')}</small>
              </div>
              <div className="lc-side__stat">
                <span>{t('Best day')}</span>
                <strong>{summary.peak}</strong>
                <small>{t('submissions in one day')}</small>
              </div>
            </aside>
          </section>

          <section className="lc-dsa" data-reveal>
            <div className="lc-dsa__main">
              <p className="lc-kicker">
                <CodeIcon /> {t('The workshop')}
              </p>
              <h2 className="lc-dsa__title">
                {t('LeetCode is the scoreboard. DSA Practice is the workshop.')}
              </h2>
              <p className="lc-dsa__text">
                {t(
                  'My private DSA practice project goes deeper than daily reps. It combines focused problem sets, visual explanations and progress tracking so the patterns stick, not just the solved count.',
                )}
              </p>
              <ul className="lc-dsa__topics" aria-label={t('Topics covered')}>
                {DSA_TOPICS.map((topic) => (
                  <li key={topic}>{t(topic)}</li>
                ))}
                <li className="lc-dsa__topics-next">{t('More in progress')}</li>
              </ul>
            </div>
            <div className="lc-dsa__side">
              <span className="lc-dsa__label">{t('Private project')}</span>
              <a className="btn btn--primary" href={asset('/projects/dsa-practice')}>
                {t('Explore DSA Practice')}
                <ArrowIcon />
              </a>
              <small>{t('Arrays, sorting, greedy and DP are covered. More topics are being added.')}</small>
            </div>
          </section>

          <section className="section">
            <div className="lc-section-head">
              <h2 className="section__title">{t('Submission activity')}</h2>
              <span className="lc-section-meta">
                {summary.activeDays} {t('active days')} · {summary.average.toFixed(1)}/day
              </span>
            </div>
            <p className="section__hint">
              {t(
                'Accepted submissions per day over the last 90 days. The shape matters more than any single spike: consistency is what moves rank.',
              )}
            </p>
            <SubmissionChart days={data.last90} />
          </section>

          {badges.length > 0 && (
            <section className="section">
              <div className="lc-section-head">
                <h2 className="section__title">{t('Badges')}</h2>
                <span className="lc-section-meta">
                  {badges.length} {badges.length === 1 ? t('badge earned') : t('badges earned')}
                </span>
              </div>
              <p className="section__hint">
                {t('Every badge on the public LeetCode profile, grouped by milestone, skill and challenge.')}
              </p>
              <div className="lc-badges">
                {BADGE_COLUMNS.map((column, columnIndex) => {
                  const known = new Set<string>(BADGE_COLUMNS.flatMap((group) => group.ids))
                  const columnBadges = column.ids.flatMap((id) => {
                    const badge = badges.find((item) => item.id === id)
                    return badge ? [badge] : []
                  })
                  const extra =
                    columnIndex === BADGE_COLUMNS.length - 1
                      ? badges.filter((badge) => !known.has(badge.id))
                      : []

                  return (
                    <section key={column.label} className="lc-badge-col">
                      <h3 className="lc-badge-col__label">{t(column.label)}</h3>
                      <ul className="lc-badge-col__list">
                        {[...columnBadges, ...extra].map((badge) => (
                          <li key={badge.id} className="lc-badge">
                            <img
                              className="lc-badge__icon"
                              src={badge.icon.startsWith('http') ? badge.icon : asset(badge.icon)}
                              alt=""
                              width={56}
                              height={56}
                              loading="lazy"
                            />
                            <span className="lc-badge__text">
                              <strong>{badge.name}</strong>
                              <small>
                                {new Date(badge.date).toLocaleDateString('en-GB', {
                                  month: 'short',
                                  year: 'numeric',
                                  timeZone: 'UTC',
                                })}
                              </small>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

const C = { w: 720, h: 190, left: 30, right: 8, top: 22, bottom: 26 }
const C_PLOT_W = C.w - C.left - C.right
const C_PLOT_H = C.h - C.top - C.bottom

function SubmissionChart({ days }: { days: LeetCodeDay[] }) {
  const { t } = useI18n()
  if (days.length === 0) return null

  const summary = summarizeDays(days)
  const max = Math.max(1, ...days.map((day) => day.count))
  const step = C_PLOT_W / days.length
  const barW = Math.max(2, Math.min(9, step * 0.62))
  const y = (value: number) => C.top + C_PLOT_H * (1 - value / max)
  const base = C.top + C_PLOT_H
  const peak = days.reduce((best, day, index) => (day.count > days[best].count ? index : best), 0)

  return (
    <figure className="lc-chart" data-reveal>
      <div className="lc-chart__scroll">
        <svg
          viewBox={`0 0 ${C.w} ${C.h}`}
          role="img"
          aria-label={t(
            'Daily submissions for the last 90 days. {total} total, {active} active days, peak {peak}.',
            { total: summary.total, active: summary.activeDays, peak: summary.peak },
          )}
        >
          {[...new Set([0, Math.round(max / 2), max])].map((value) => (
            <g key={value}>
              <line
                className="lc-chart__grid"
                x1={C.left}
                x2={C.w - C.right}
                y1={y(value)}
                y2={y(value)}
              />
              <text className="lc-chart__tick" x={C.left - 7} y={y(value) + 3} textAnchor="end">
                {value}
              </text>
            </g>
          ))}

          {days.map((day, index) =>
            day.count > 0 ? (
              <rect
                key={day.date}
                className="lc-chart__bar"
                x={C.left + step * index + (step - barW) / 2}
                y={y(day.count)}
                width={barW}
                height={base - y(day.count)}
                rx={Math.min(2, barW / 2)}
                style={{ '--i': index } as React.CSSProperties}
              >
                <title>{`${day.date}: ${day.count} ${t('submissions')}`}</title>
              </rect>
            ) : null,
          )}

          {summary.peak > 0 && (
            <text
              className="lc-chart__peak"
              x={C.left + step * peak + step / 2}
              y={y(days[peak].count) - 7}
              textAnchor="middle"
            >
              {days[peak].count}
            </text>
          )}

          {days.map((day, index) =>
            index % 15 === 0 || index === days.length - 1 ? (
              <text
                key={`label-${day.date}`}
                className="lc-chart__tick"
                x={C.left + step * index + step / 2}
                y={C.h - 8}
                textAnchor={index === days.length - 1 ? 'end' : 'middle'}
              >
                {formatShortDate(day.date)}
              </text>
            ) : null,
          )}
        </svg>
      </div>
      <figcaption className="lc-chart__caption">
        {t('Accepted submissions · last 90 days')}
      </figcaption>
    </figure>
  )
}
