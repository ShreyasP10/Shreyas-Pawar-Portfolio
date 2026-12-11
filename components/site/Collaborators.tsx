import type { Collaborator } from '@/lib/site/types'

export function collaboratorAvatar(collaborator: Collaborator): string | undefined {
  if (collaborator.avatar) return collaborator.avatar
  const username = collaborator.href?.match(/github\.com\/([^/?#]+)/)?.[1]
  return username ? `https://github.com/${username}.png?size=64` : undefined
}

export function CollaboratorAvatar({ collaborator }: { collaborator: Collaborator }) {
  const avatar = collaboratorAvatar(collaborator)
  if (!avatar) return null
  return <img className="collaborator__avatar" src={avatar} alt="" width={18} height={18} loading="lazy" />
}

export default function Collaborators({ collaborators }: { collaborators?: Collaborator[] }) {
  if (!collaborators?.length) return null

  return (
    <span className="tagrow">
      {collaborators.map((collaborator) => {
        const content = (
          <>
            <CollaboratorAvatar collaborator={collaborator} />
            <span>{collaborator.name}</span>
          </>
        )

        return collaborator.href ? (
          <a
            key={`${collaborator.name}-${collaborator.href}`}
            className="tag tag--link collaborator"
            href={collaborator.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {content}
          </a>
        ) : (
          <span key={collaborator.name} className="tag collaborator">
            {content}
          </span>
        )
      })}
    </span>
  )
}
