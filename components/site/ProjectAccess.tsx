'use client'

import { useState } from 'react'
import { useI18n } from '@/lib/site/i18n'
import { requestHref } from '@/lib/site/request'
import type { Project, ProjectAccess as ProjectAccessData } from '@/lib/site/types'
import { CheckIcon, RequestIcon } from './Icons'

export default function ProjectAccess({ project, access }: { project: Project; access: ProjectAccessData }) {
  const { t } = useI18n()
  const [picked, setPicked] = useState<string[]>([])

  const pickedAreas = access.areas.filter((area) => picked.includes(area.id))
  const message = pickedAreas.length
    ? `I'd like to join these areas: ${pickedAreas.map((area) => area.title).join(', ')}. My GitHub username is: `
    : ''
  const href = requestHref(project.name, { type: 'access', message })

  function toggle(id: string) {
    setPicked((current) => (current.includes(id) ? current.filter((area) => area !== id) : [...current, id]))
  }

  return (
    <section className="pp-access" id="contribute" aria-labelledby="contribute-title">
      <h2 className="pp-label" id="contribute-title">
        {t(access.title)}
      </h2>
      <p className="qlp__help-text">{t(access.intro)}</p>

      <ol className="qlp-contrib__steps">
        {access.steps.map((step, index) => (
          <li key={step}>
            <span className="qlp-contrib__n" aria-hidden>
              {index + 1}
            </span>
            <span>{t(step)}</span>
          </li>
        ))}
      </ol>

      <div className="qlp__areas">
        {access.areas.map((area) => {
          const pressed = picked.includes(area.id)
          return (
            <button
              key={area.id}
              type="button"
              className="qlp__area"
              aria-pressed={pressed}
              onClick={() => toggle(area.id)}
            >
              <span className="qlp__area-check" aria-hidden>
                {pressed && <CheckIcon />}
              </span>
              <span className="qlp__area-name">{t(area.title)}</span>
              <span className="qlp__area-text">{t(area.description)}</span>
            </button>
          )
        })}
      </div>

      <div className="qlp-contrib__bar">
        <span className="qlp-contrib__count">
          {picked.length === 0
            ? t(access.empty)
            : `${picked.length} ${picked.length === 1 ? t('area picked') : t('areas picked')}`}
          {picked.length > 0 && (
            <button type="button" className="qlp-contrib__clear" onClick={() => setPicked([])}>
              {t('Clear')}
            </button>
          )}
        </span>
        <a className="btn btn--request" href={href}>
          <RequestIcon />
          <span className="btn__label">{t(access.action)}</span>
        </a>
      </div>
    </section>
  )
}
