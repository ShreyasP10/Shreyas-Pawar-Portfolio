'use client'

import type { Project } from '@/lib/site/types'
import RelativeTime from './RelativeTime'
import { useI18n } from '@/lib/site/i18n'
import { CollaboratorAvatar } from './Collaborators'
import { ArrowIcon, ForkIcon, LanguageIcon, StarIcon } from './Icons'
import ProjectIcon from './ProjectIcon'

const MAX_TAGS = 3
const TAG_BUDGET = 30

function visibleTopics(topics: string[]) {
  const shown: string[] = []
  let used = 0
  for (const topic of topics.slice(0, MAX_TAGS)) {
    const cost = topic.length + 3
    if (shown.length > 0 && used + cost > TAG_BUDGET) break
    shown.push(topic)
    used += cost
  }
  return shown
}

export default function ProjectCard({
  project,
  onOpen,
  showFeaturedBadge = false,
  index = 0,
}: {
  project: Project
  onOpen: (name: string) => void
  showFeaturedBadge?: boolean
  index?: number
}) {
  const { t } = useI18n()
  const topics = visibleTopics(project.topics)
  const extra = project.topics.length - topics.length
  const badge = showFeaturedBadge && project.featured

  return (
    <button
      type="button"
      className={`card${badge ? ' card--featured' : ''}`}
      style={{ '--i': index } as React.CSSProperties}
      data-reveal
      onClick={() => onOpen(project.name)}
    >
      <div className="card__head">
        {project.icon ? (
          <ProjectIcon
            src={project.icon}
            dark={project.iconDark}
            className="card__icon"
            size={26}
            lazy
          />
        ) : project.language ? (
          <span className="card__icon card__icon--language">
            <LanguageIcon language={project.language} size={18} />
          </span>
        ) : (
          <span
            className="card__icon card__icon--mono"
            data-initial={project.title.charAt(0)}
            aria-hidden
          />
        )}
        <span className="card__title">{project.title}</span>
        {project.isPrivate ? (
          <span className="card__flag card__flag--private">{t('private')}</span>
        ) : (
          project.status !== 'active' && (
            <span className={`card__flag card__flag--${project.status}`}>{t(project.status)}</span>
          )
        )}
      </div>

      <p className="card__desc">{project.description}</p>

      {project.collaborators?.length ? (
        <p className="card__collab">
          <span>{t('With')}</span>{' '}
          {project.collaborators.map((collaborator, index) => (
            <span key={`${collaborator.name}-${collaborator.href ?? index}`} className="collaborator collaborator--inline">
              {index > 0 ? ', ' : null}
              <CollaboratorAvatar collaborator={collaborator} />
              <span>{collaborator.name}</span>
            </span>
          ))}
        </p>
      ) : null}

      <div className="tagrow tagrow--card">
        {topics.map((topic) => (
          <span key={topic} className="tag">
            {topic}
          </span>
        ))}
        {extra > 0 && <span className="tag tag--more">+{extra}</span>}
      </div>

      <div className="card__foot">
        {!project.isPrivate && (
          <span className="card__stat">
            <StarIcon />
            {project.stargazers_count}
          </span>
        )}
        {project.forks_count > 0 && (
          <span className="card__stat">
            <ForkIcon />
            {project.forks_count}
          </span>
        )}
        {project.language && <span className="card__stat">{project.language}</span>}
        {project.pushed_at && <RelativeTime className="card__when" iso={project.pushed_at} />}
        <span className="card__go" aria-hidden>
          <ArrowIcon />
        </span>
      </div>
    </button>
  )
}
