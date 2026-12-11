'use client'

import type { Project } from '@/lib/site/types'
import RelativeTime from './RelativeTime'
import { useI18n } from '@/lib/site/i18n'
import { CollaboratorAvatar } from './Collaborators'
import { LanguageIcon, StarIcon } from './Icons'
import ProjectIcon from './ProjectIcon'

export default function ProjectRow({
  project,
  onOpen,
}: {
  project: Project
  onOpen: (name: string) => void
}) {
  const { t } = useI18n()

  return (
    <li>
      <button type="button" className="prow" onClick={() => onOpen(project.name)}>
        {project.icon ? (
          <ProjectIcon src={project.icon} dark={project.iconDark} className="prow__icon" size={24} lazy />
        ) : project.language ? (
          <span className="prow__icon prow__icon--language">
            <LanguageIcon language={project.language} size={16} />
          </span>
        ) : (
          <span className="prow__icon prow__icon--mono" data-initial={project.title.charAt(0)} aria-hidden />
        )}
        <span className="prow__main">
          <span className="prow__title">
            {project.title}
            {project.isPrivate ? (
              <span className="card__flag card__flag--private">{t('private')}</span>
            ) : (
              project.status !== 'active' && (
                <span className={`card__flag card__flag--${project.status}`}>{t(project.status)}</span>
              )
            )}
          </span>
          {project.description && <span className="prow__desc">{project.description}</span>}
          {project.collaborators?.length ? (
            <span className="card__collab">
              <span>{t('With')}</span>{' '}
              {project.collaborators.map((collaborator, index) => (
                <span
                  key={`${collaborator.name}-${collaborator.href ?? index}`}
                  className="collaborator collaborator--inline"
                >
                  {index > 0 ? ', ' : null}
                  <CollaboratorAvatar collaborator={collaborator} />
                  <span>{collaborator.name}</span>
                </span>
              ))}
            </span>
          ) : null}
        </span>
        <span className="prow__lang">{project.language ?? ''}</span>
        <span className="prow__stars">
          <StarIcon />
          {project.stargazers_count}
        </span>
        {project.pushed_at ? (
          <RelativeTime className="prow__when" iso={project.pushed_at} />
        ) : (
          <span className="prow__when">—</span>
        )}
      </button>
    </li>
  )
}
