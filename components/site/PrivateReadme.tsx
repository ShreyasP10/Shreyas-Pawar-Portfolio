'use client'

import { asset } from '@/lib/site/basePath'
import { useI18n } from '@/lib/site/i18n'
import type { Project } from '@/lib/site/types'

export function ProjectCover({ project }: { project: Project }) {
  if (!project.cover) return null
  return (
    <figure className="pp-cover">
      <img src={asset(project.cover)} alt={`${project.title} cover`} width={1920} height={1080} />
    </figure>
  )
}

export default function PrivateReadme({ project }: { project: Project }) {
  const { t } = useI18n()
  const readme = project.readme
  if (!readme) return null

  return (
    <div className="readme pp-readme-body">
      <h3>{t(readme.title)}</h3>
      {readme.tagline && <p><em>{t(readme.tagline)}</em></p>}
      {readme.sections.map((section) => (
        <section key={section.heading}>
          <h4>{t(section.heading)}</h4>
          {section.paragraphs?.map((paragraph) => <p key={paragraph}>{t(paragraph)}</p>)}
          {section.bullets && (
            <ul>
              {section.bullets.map((bullet) => <li key={bullet}>{t(bullet)}</li>)}
            </ul>
          )}
          {section.code && (
            <pre>
              <code>{section.code}</code>
            </pre>
          )}
          {section.table && (
            <table>
              <thead>
                <tr>
                  {section.table.headers.map((header) => <th key={header}>{t(header)}</th>)}
                </tr>
              </thead>
              <tbody>
                {section.table.rows.map((row) => (
                  <tr key={row.join(' | ')}>
                    {row.map((cell, index) => <td key={`${cell}-${index}`}>{t(cell)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}
    </div>
  )
}
