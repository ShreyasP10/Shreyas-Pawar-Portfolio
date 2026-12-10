import type { Collaborator } from '@/lib/site/types'

export default function Collaborators({ collaborators }: { collaborators?: Collaborator[] }) {
  if (!collaborators?.length) return null

  return (
    <span className="tagrow">
      {collaborators.map((collaborator) =>
        collaborator.href ? (
          <a
            key={collaborator.name}
            className="tag tag--link"
            href={collaborator.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {collaborator.name}
          </a>
        ) : (
          <span key={collaborator.name} className="tag">
            {collaborator.name}
          </span>
        ),
      )}
    </span>
  )
}
