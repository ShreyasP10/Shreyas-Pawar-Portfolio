'use client'

import { asset } from '@/lib/site/basePath'
import { useI18n } from '@/lib/site/i18n'
import { profileStats } from '@/lib/site/profile'
import type { Project } from '@/lib/site/types'
import {
  ABOUT_BIO,
  ABOUT_CERTIFICATIONS,
  ABOUT_EDUCATION,
  ABOUT_EXPERIENCE,
  ABOUT_EXPLORING,
  ABOUT_FOCUS,
  ABOUT_LINKS,
  ABOUT_PROFILE,
} from '@/lib/site/about'
import {
  GitHubIcon,
  LanguageIcon,
  LinkedInIcon,
  LinkIcon,
  RequestIcon,
} from './Icons'

export default function AboutPane({
  projects,
  onStartRequest,
}: {
  projects: Project[]
  onStartRequest: () => void
}) {
  const { t, href } = useI18n()
  const languages = [...new Set(projects.map((p) => p.language).filter(Boolean))] as string[]
  const educationAndExperience = [...ABOUT_EXPERIENCE, ...ABOUT_EDUCATION]

  return (
    <div className="pane about">
      <header className="profile">
        <img
          className="profile__avatar"
          src={asset('/avatar-large.jpg')}
          alt={`${ABOUT_PROFILE.name} portrait`}
          width={112}
          height={112}
        />
        <div className="profile__text">
          <h1 className="profile__name">{ABOUT_PROFILE.name}</h1>
          <p className="profile__role">{t(ABOUT_PROFILE.headline)}</p>
          <p className="profile__lede">{t(ABOUT_PROFILE.lede)}</p>
          <div className="profile__meta">
            <span className="tag">
              {t('{n} public repositories', { n: profileStats.publicRepos })}
            </span>
            <span className="tag">
              {t('{n} GitHub followers', { n: profileStats.followers })}
            </span>
            <span className="tag">{t(ABOUT_PROFILE.place)}</span>
            <span className="tag">{t(ABOUT_PROFILE.education)}</span>
          </div>
        </div>
      </header>

      <section className="band">
        <div className="band__head">
          <div>
            <h2 className="band__title">{t('About me')}</h2>
            <p className="band__hint">{t('Mobile, data science and full-stack work.')}</p>
          </div>
        </div>

        <div className="slab slab--prose" data-reveal>
          <div className="prose">
            {ABOUT_BIO.map((paragraph) => (
              <p key={paragraph}>{t(paragraph)}</p>
            ))}
          </div>

          <div className="slab__side">
            <p className="slab__note">
              {t('More detail lives on LinkedIn and GitHub, including repositories and credentials.')}
            </p>
            <div className="slab__actions">
              <button type="button" className="btn btn--request btn--sm" onClick={onStartRequest}>
                <RequestIcon />
                {t('Start a request')}
              </button>
              <a
                className="btn btn--sm"
                href={ABOUT_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkedInIcon size={14} />
                LinkedIn
              </a>
              <a
                className="btn btn--sm"
                href={ABOUT_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitHubIcon size={14} />
                GitHub
              </a>
              <a
                className="btn btn--sm"
                href={href(ABOUT_LINKS.resume)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkIcon />
                {t('Resume')}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band__head">
          <div>
            <h2 className="band__title">{t('Experience & education')}</h2>
            <p className="band__hint">{t('Internships, competition work and the degrees behind them.')}</p>
          </div>
        </div>

        <ul className="worklist" data-reveal>
          {educationAndExperience.map((entry) => (
            <li key={`${entry.title}-${entry.period}`}>
              <strong>
                <a href={entry.href} target="_blank" rel="noopener noreferrer">
                  {t(entry.title)}
                </a>
              </strong>
              <span>
                {t(entry.org)} · {t(entry.period)}
                <br />
                {t(entry.description)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="band">
        <div className="band__head">
          <div>
            <h2 className="band__title">{t('Certifications')}</h2>
            <p className="band__hint">{t('Courses and virtual internships listed on LinkedIn.')}</p>
          </div>
        </div>

        <ul className="worklist" data-reveal>
          {ABOUT_CERTIFICATIONS.map((certification) => (
            <li key={certification.title}>
              <strong>{t(certification.title)}</strong>
              <span>
                {t(certification.issuer)} · {t('Issued {date}', { date: certification.issued })}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="band">
        <div className="band__head">
          <div>
            <h2 className="band__title">{t('Toolbox')}</h2>
            <p className="band__hint">{t('Focus areas, current learning and languages in the repositories.')}</p>
          </div>
        </div>

        <div className="facts">
          <div className="fact fact--focus" data-reveal>
            <h3 className="section__title">{t('Focus')}</h3>
            <div className="tagrow">
              {ABOUT_FOCUS.map((focus) => (
                <span key={focus} className="tag">
                  {t(focus)}
                </span>
              ))}
            </div>
          </div>

          <div className="fact" data-reveal>
            <h3 className="section__title">{t('Currently exploring')}</h3>
            <div className="tagrow">
              {ABOUT_EXPLORING.map((item) => (
                <span key={item} className="tag">
                  {t(item)}
                </span>
              ))}
            </div>
          </div>

          <div className="fact" data-reveal>
            <h3 className="section__title">{t('In the repositories')}</h3>
            <div className="tagrow">
              {languages.map((language) => (
                <span key={language} className="tag tag--language">
                  <LanguageIcon language={language} size={16} />
                  {language}
                </span>
              ))}
            </div>
          </div>

          <div className="fact" data-reveal>
            <h3 className="section__title">{t('On GitHub')}</h3>
            <div className="tagrow">
              <span className="tag">{t('{n} stars', { n: profileStats.ownStars })}</span>
              <span className="tag">{t('{n} followers', { n: profileStats.followers })}</span>
              <span className="tag">
                {t('{n} public repositories', { n: profileStats.publicRepos })}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
