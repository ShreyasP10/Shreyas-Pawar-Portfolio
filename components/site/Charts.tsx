'use client'

import { useMemo, useState } from 'react'
import { useI18n } from '@/lib/site/i18n'
import type { CommitWeek } from '@/lib/site/commits'
import {
  formatRun,
  monthIndex,
  runsForYear,
  yearsWithActivity,
  type LanguageSlice,
  type MonthPoint,
  type ProjectActivity,
} from '@/lib/site/stats'
import { LanguageIcon } from './Icons'

/**
 * Hand-drawn SVG charts — no charting library, no runtime data fetching, no
 * canvas. Each one is plain markup sized in its own user units and scaled by
 * the viewBox, so it stays crisp at any width and prints properly.
 *
 * Rules everything here follows:
 *
 *  · One series, one colour. Identity is carried by text and icons, not by a
 *    hue per language — nine generated hues cannot all be told apart, least
 *    of all with a colour-vision deficiency. The accent marks what matters;
 *    everything else is ink and hairlines from the page's own tokens, so the
 *    charts switch theme with the page.
 *  · Hover adds detail but never gates it: every value is also in a label or
 *    a table view, and the keyboard reaches what the pointer does.
 *  · Dynamic state travels on `data-*` attributes, never in `className`.
 *    The scroll-reveal observer writes `is-in` onto the DOM node directly; if
 *    React rewrote `className` on hover it would wipe that class.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/* ── Languages ────────────────────────────────────────────────────────────── */

/**
 * Repositories per language as one bar chart: the logo and the name say
 * which language, the bar says how many, the label gives count and share.
 * A row filters the projects tab down to its language.
 */
export function LanguageBars({
  slices,
  onSelect,
}: {
  slices: LanguageSlice[]
  onSelect: (language: string) => void
}) {
  const { t } = useI18n()
  if (slices.length === 0) return null
  const max = Math.max(1, ...slices.map((s) => s.count))

  return (
    <ul className="lbars">
      {slices.map((slice, i) => (
        <li key={slice.name}>
          <button
            type="button"
            className="lbar"
            data-reveal
            onClick={() => onSelect(slice.name)}
            title={t('Show {name} projects', { name: slice.name })}
            style={{ '--w': `${(slice.count / max) * 100}%`, '--i': i } as React.CSSProperties}
          >
            <span className="lbar__name">
              <LanguageIcon language={slice.name} size={18} />
              {slice.name}
            </span>
            <span className="lbar__track" aria-hidden>
              <span className="lbar__fill" />
            </span>
            <span className="lbar__value">
              {slice.count}
              <span className="lbar__share">{Math.round(slice.share * 100)}%</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/* ── Activity over time ───────────────────────────────────────────────────── */

const A = { w: 720, h: 200, left: 30, right: 10, top: 16, bottom: 30 }
const A_PLOT_W = A.w - A.left - A.right
const A_PLOT_H = A.h - A.top - A.bottom

/**
 * How many projects were running in a month (orange area and line) and how
 * many started in it (bars), on one project-count scale. "Running" spans a
 * project's first commit to its latest commit; "started" is the first-commit
 * month. Own repositories and contribution forks share the same scale.
 */
export function ActivityChart({ months }: { months: MonthPoint[] }) {
  const { t } = useI18n()
  const [hover, setHover] = useState<number | null>(null)
  if (months.length === 0) return null

  const max = Math.max(1, ...months.map((m) => Math.max(m.running, m.started)))
  const step = A_PLOT_W / months.length
  const centre = (i: number) => A.left + step * (i + 0.5)
  const y = (value: number) => A.top + A_PLOT_H * (1 - value / max)
  const base = A.top + A_PLOT_H
  const label = (m: MonthPoint) => `${t(m.label)} ${m.year}`

  // Every month if they fit, otherwise every second or third one.
  const tick = months.length <= 13 ? 1 : months.length <= 26 ? 2 : 3
  const barW = Math.min(14, step * 0.36)
  const peak = months.reduce((best, m, i) => (m.running > months[best].running ? i : best), 0)

  const runningLine = months.map((m, i) => `${centre(i).toFixed(1)},${y(m.running).toFixed(1)}`)
  // The fill closes under the first and last reading rather than at the edges
  // of the plot — running it out to the frame would draw a ramp up from zero
  // in months that are simply outside the data.
  const area = `M${centre(0)},${base} L${runningLine.join(' L')} L${centre(months.length - 1)},${base} Z`
  const shown = hover !== null ? months[hover] : null

  function onKey(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const last = months.length - 1
    setHover((h) => {
      if (e.key === 'Home') return 0
      if (e.key === 'End') return last
      const from = h ?? (e.key === 'ArrowLeft' ? last + 1 : -1)
      return Math.min(last, Math.max(0, from + (e.key === 'ArrowLeft' ? -1 : 1)))
    })
  }

  return (
    <figure className="chart" data-reveal>
      {/* Below its minimum width the chart scrolls inside the card rather than
          shrinking the axis labels past reading size. */}
      <div className="chart__scroll">
        <div
          className="chart__plot"
          tabIndex={0}
          role="group"
          aria-label={t('Projects running and started each month')}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
          onPointerLeave={() => setHover(null)}
        >
          <svg viewBox={`0 0 ${A.w} ${A.h}`} aria-hidden>
            {/* Horizontal rules at nothing, half and the peak. */}
            {[...new Set([0, Math.round(max / 2), max])].map((value) => (
              <g key={value}>
                <line className="chart__grid" x1={A.left} x2={A.w - A.right} y1={y(value)} y2={y(value)} />
                <text className="chart__tick" x={A.left - 7} y={y(value) + 3} textAnchor="end">
                  {value}
                </text>
              </g>
            ))}

            <path className="chart__area" d={area} />

            {months.map((m, i) =>
              m.started > 0 ? (
                <rect
                  key={m.month}
                  className="chart__bar"
                  x={centre(i) - barW / 2}
                  y={y(m.started)}
                  width={barW}
                  height={base - y(m.started)}
                  rx="2"
                  data-on={hover === i}
                  style={{ '--i': i } as React.CSSProperties}
                />
              ) : null,
            )}

            <polyline className="chart__line" points={runningLine.join(' ')} pathLength={1} />

            {hover !== null && (
              <line className="chart__cross" x1={centre(hover)} x2={centre(hover)} y1={A.top} y2={base} />
            )}

            {/* Only the peak is labelled on the chart; the rest is a hover away. */}
            <text className="chart__peak" x={centre(peak)} y={y(months[peak].running) - 8} textAnchor="middle">
              {months[peak].running}
            </text>

            {months.map((m, i) => (
              <circle
                key={m.month}
                className="chart__dot"
                cx={centre(i)}
                cy={y(m.running)}
                r={hover === i ? 4.5 : 3}
                data-on={hover === i}
              />
            ))}

            {months.map((m, i) =>
              i % tick === 0 ? (
                <text key={m.month} className="chart__tick" x={centre(i)} y={A.h - 10} textAnchor="middle">
                  {m.label === 'Jan' || i === 0 ? `${t(m.label)} ${m.year}` : t(m.label)}
                </text>
              ) : null,
            )}

            {/* Hit areas: a full-height column per month, wider than any mark. */}
            {months.map((m, i) => (
              <rect
                key={m.month}
                className="chart__hit"
                x={A.left + step * i}
                y={A.top}
                width={step}
                height={A_PLOT_H}
                onPointerEnter={() => setHover(i)}
              />
            ))}
          </svg>

          {shown && hover !== null && (
            <div
              className="chart__tip"
              role="status"
              data-side={centre(hover) > A.w * 0.7 ? 'left' : 'right'}
              style={{ left: `${(centre(hover) / A.w) * 100}%` }}
            >
              <span className="chart__tip-title">{label(shown)}</span>
              <span className="chart__tip-row">
                <i className="chart__swatch chart__swatch--area" aria-hidden />
                {t('Projects running')}
                <b>{shown.running}</b>
              </span>
              <span className="chart__tip-row">
                <i className="chart__swatch chart__swatch--bar" aria-hidden />
                {t('Started that month')}
                <b>{shown.started}</b>
              </span>
            </div>
          )}
        </div>
      </div>

      <figcaption className="chart__legend">
        <span className="chart__key chart__key--area">{t('Projects running')}</span>
        <span className="chart__key chart__key--bar">{t('Started that month')}</span>
      </figcaption>
    </figure>
  )
}

/* ── Commits per week ─────────────────────────────────────────────────────── */

const C = { w: 720, h: 170, left: 30, right: 10, top: 18, bottom: 26 }
const C_PLOT_W = C.w - C.left - C.right
const C_PLOT_H = C.h - C.top - C.bottom

/**
 * Commits per week across the repositories in view, one bar per week in the
 * accent. Same reading aids as the activity chart: the peak labelled, a
 * crosshair with the exact week on hover or arrow keys, and a table.
 */
export function CommitChart({ weeks }: { weeks: CommitWeek[] }) {
  const { t } = useI18n()
  const [hover, setHover] = useState<number | null>(null)
  if (weeks.length === 0) return null

  const max = Math.max(1, ...weeks.map((w) => w.commits))
  const step = C_PLOT_W / weeks.length
  const centre = (i: number) => C.left + step * (i + 0.5)
  const y = (value: number) => C.top + C_PLOT_H * (1 - value / max)
  const base = C.top + C_PLOT_H
  const barW = Math.max(2, Math.min(10, step - 2))
  const peak = weeks.reduce((best, w, i) => (w.commits > weeks[best].commits ? i : best), 0)
  const day = (iso: string, withYear = true) =>
    new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
      timeZone: 'UTC',
    })
  // A month label under the first week of each month.
  const monthStarts = weeks
    .map((w, i) => ({ i, d: new Date(w.week) }))
    .filter(({ i, d }) => i === 0 || d.getUTCMonth() !== new Date(weeks[i - 1].week).getUTCMonth())
  const every = monthStarts.length > 8 ? 2 : 1
  const shown = hover !== null ? weeks[hover] : null

  function onKey(e: React.KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const last = weeks.length - 1
    setHover((h) => {
      if (e.key === 'Home') return 0
      if (e.key === 'End') return last
      const from = h ?? (e.key === 'ArrowLeft' ? last + 1 : -1)
      return Math.min(last, Math.max(0, from + (e.key === 'ArrowLeft' ? -1 : 1)))
    })
  }

  return (
    <figure className="chart" data-reveal>
      <div className="chart__scroll">
        <div
          className="chart__plot"
          tabIndex={0}
          role="group"
          aria-label={t('Commits per week')}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
          onPointerLeave={() => setHover(null)}
        >
          <svg viewBox={`0 0 ${C.w} ${C.h}`} aria-hidden>
            {[...new Set([0, Math.round(max / 2), max])].map((value) => (
              <g key={value}>
                <line className="chart__grid" x1={C.left} x2={C.w - C.right} y1={y(value)} y2={y(value)} />
                <text className="chart__tick" x={C.left - 7} y={y(value) + 3} textAnchor="end">
                  {value}
                </text>
              </g>
            ))}

            {hover !== null && (
              <line className="chart__cross" x1={centre(hover)} x2={centre(hover)} y1={C.top} y2={base} />
            )}

            {weeks.map((w, i) =>
              w.commits > 0 ? (
                <rect
                  key={w.week}
                  className="chart__col"
                  x={centre(i) - barW / 2}
                  y={y(w.commits)}
                  width={barW}
                  height={base - y(w.commits)}
                  rx={Math.min(2, barW / 2)}
                  data-on={hover === i}
                  style={{ '--i': i } as React.CSSProperties}
                />
              ) : null,
            )}

            <text className="chart__peak" x={centre(peak)} y={y(weeks[peak].commits) - 6} textAnchor="middle">
              {weeks[peak].commits}
            </text>

            {monthStarts
              .filter((_, k) => k % every === 0)
              .map(({ i, d }) => (
                <text key={i} className="chart__tick" x={centre(i)} y={C.h - 8} textAnchor="start">
                  {d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}
                </text>
              ))}

            {weeks.map((w, i) => (
              <rect
                key={w.week}
                className="chart__hit"
                x={C.left + step * i}
                y={C.top}
                width={step}
                height={C_PLOT_H}
                onPointerEnter={() => setHover(i)}
              />
            ))}
          </svg>

          {shown && hover !== null && (
            <div
              className="chart__tip"
              role="status"
              data-side={centre(hover) > C.w * 0.7 ? 'left' : 'right'}
              style={{ left: `${(centre(hover) / C.w) * 100}%` }}
            >
              <span className="chart__tip-title">
                {t('Week of {date}', { date: day(shown.week) })}
              </span>
              <span className="chart__tip-row">
                <i className="chart__swatch chart__swatch--area" aria-hidden />
                {t('Commits')}
                <b>{shown.commits}</b>
              </span>
            </div>
          )}
        </div>
      </div>

    </figure>
  )
}

/* ── Project timeline ─────────────────────────────────────────────────────── */

const S = { w: 800, label: 170, plot: 178, right: 12, head: 30, row: 21 }
const S_PLOT_W = S.w - S.plot - S.right
/** Names longer than this are cut — the lane, not the label, is the content. */
const S_NAME_MAX = 22

/**
 * A lane's name cut to fit, at a word boundary where there is one, so every
 * word shown is a whole word of the accessible name (WCAG 2.5.3).
 */
function shortName(title: string): string {
  if (title.length <= S_NAME_MAX) return title
  const cut = title.slice(0, S_NAME_MAX - 1)
  const at = Math.max(cut.lastIndexOf('-'), cut.lastIndexOf(' '), cut.lastIndexOf('_'), cut.lastIndexOf('.'))
  return `${at >= S_NAME_MAX / 2 ? cut.slice(0, at + 1) : cut}…`
}

/**
 * One lane per repository, broken into bars for each run of consecutive months
 * with commits. The year controls page between calendar years, so January is
 * always the first column. "Recent" is measured against the newest month in
 * the committed history, not the visitor's clock.
 */
export function SpanChart({
  activity,
  onOpen,
}: {
  activity: ProjectActivity[]
  onOpen: (name: string) => void
}) {
  const { t } = useI18n()
  const [hover, setHover] = useState<number | null>(null)
  const years = useMemo(() => yearsWithActivity(activity), [activity])
  const [year, setYear] = useState(() => years[years.length - 1] ?? new Date().getUTCFullYear())

  const lanes = useMemo(
    () =>
      activity
        .map((project) => {
          const runs = runsForYear(project, year)
          return {
            project,
            runs,
            commits: runs.reduce((sum, run) => sum + run.commits, 0),
            first: runs[0]?.start ?? 12,
          }
        })
        .filter((lane) => lane.runs.length > 0)
        .sort((a, b) => a.first - b.first || a.project.title.localeCompare(b.project.title)),
    [activity, year],
  )

  if (activity.length === 0 || years.length === 0) return null

  const latest = Math.max(
    ...activity.map((project) => (project.last ? monthIndex(project.last) : Number.NEGATIVE_INFINITY)),
  )
  const recent = (run: { start: number; end: number }) => {
    const from = year * 12 + run.start
    const to = year * 12 + run.end
    return to >= latest - 1 && from <= latest
  }
  const x = (month: number) => S.plot + (month / 12) * S_PLOT_W
  const height = S.head + lanes.length * S.row + 8
  const shown = hover !== null ? lanes[hover] : null
  const minYear = years[0]
  const maxYear = years[years.length - 1]

  function changeYear(next: number) {
    if (next < minYear || next > maxYear) return
    setHover(null)
    setYear(next)
  }

  return (
    <figure className="chart chart--lanes" data-reveal>
      <div className="chart__yearbar">
        <button
          type="button"
          className="chart__yearbtn"
          aria-label={t('Previous year')}
          disabled={year <= minYear}
          onClick={() => changeYear(year - 1)}
        >
          &lt;
        </button>
        <span className="chart__yearlabel" aria-live="polite">
          {year}
        </span>
        <button
          type="button"
          className="chart__yearbtn"
          aria-label={t('Next year')}
          disabled={year >= maxYear}
          onClick={() => changeYear(year + 1)}
        >
          &gt;
        </button>
      </div>

      <div className="chart__scroll">
        <div className="chart__plot" onPointerLeave={() => setHover(null)}>
          <svg
            viewBox={`0 0 ${S.w} ${height}`}
            role="group"
            aria-label={t('Project timeline for {year}', { year })}
          >
            {MONTHS.map((month, i) => (
              <g key={month}>
                <line className="chart__grid" x1={x(i)} x2={x(i)} y1={S.head - 4} y2={height - 6} />
                <text className="chart__tick" x={x(i + 0.5)} y={S.head - 12} textAnchor="middle">
                  {t(month)}
                </text>
              </g>
            ))}

            {lanes.map((lane, i) => {
              const top = S.head + i * S.row
              const middle = top + S.row / 2
              const name = shortName(lane.project.title)
              const isRecent = lane.runs.some(recent)
              const ranges = lane.runs.map(formatRun).join(' · ')
              const dateLabel = `${year}: ${ranges}`

              return (
                <g
                  key={lane.project.name}
                  className="lane"
                  role="button"
                  tabIndex={0}
                  data-recent={isRecent}
                  data-on={hover === i}
                  aria-label={`${lane.project.title} — ${lane.project.language ?? '—'}, ${dateLabel}, ${lane.project.manual ? 'manual period' : `${lane.commits} commits`}`}
                  onClick={() => onOpen(lane.project.name)}
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    onOpen(lane.project.name)
                  }}
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <rect className="lane__hit" x="2" y={top} width={S.w - 4} height={S.row} rx="6" />
                  <text className="lane__name" x={S.label} y={middle + 3.4} textAnchor="end">
                    {name}
                  </text>
                  {lane.runs.map((run) => {
                    const start = x(run.start) + 1
                    const end = x(run.end + 1) - 1
                    return (
                      <g key={`${run.start}-${run.end}`}>
                        <rect
                          className="lane__bar"
                          x={start}
                          y={middle - 3.5}
                          width={Math.max(6, end - start)}
                          height="7"
                          rx="3.5"
                        />
                        <circle className="lane__end" cx={Math.max(start + 6, end)} cy={middle} r="3.6" />
                      </g>
                    )
                  })}
                </g>
              )
            })}
          </svg>

          {shown && hover !== null && (
            <div
              className="chart__tip"
              role="status"
              data-side={x((shown.runs[shown.runs.length - 1]?.end ?? 0) + 1) > S.w * 0.7 ? 'left' : 'right'}
              style={{
                left: `${(x((shown.runs[shown.runs.length - 1]?.end ?? 0) + 1) / S.w) * 100}%`,
                top: `${((S.head + hover * S.row + S.row) / height) * 100}%`,
              }}
            >
              <span className="chart__tip-title">{shown.project.title}</span>
              <span className="chart__tip-row">
                {shown.runs.map(formatRun).join(' · ')}
                <b>{shown.project.manual ? t('manual period') : `${shown.commits} ${t('commits')}`}</b>
              </span>
              {shown.project.language && <span className="chart__tip-row">{shown.project.language}</span>}
            </div>
          )}
        </div>
      </div>

      <figcaption className="chart__legend">
        <span className="chart__key chart__key--recent">{t('Pushed in the last month')}</span>
        <span className="chart__key chart__key--quiet">{t('Quiet for a while')}</span>
      </figcaption>
    </figure>
  )
}
