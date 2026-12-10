'use client'

import { useState } from 'react'
import { useI18n } from '@/lib/site/i18n'
import { SOCIALS } from '@/lib/site/socials'
import { CONTACT_CHANNELS, CONTACT_EMAIL, CONTACT_REASONS } from '@/lib/site/contact'
import {
  PGP_ALGORITHM,
  PGP_CREATED,
  PGP_DOWNLOAD,
  PGP_EXPIRES,
  PGP_FINGERPRINT,
  PGP_KEY_ID,
  PGP_PUBLIC_KEY,
  PGP_USER_ID,
} from '@/lib/site/pgp'
import { CheckIcon, CopyIcon, RequestIcon, SocialIcon } from './Icons'
import SocialLinks from './SocialLinks'

function CopyButton({ value, label }: { value: string; label: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // The value stays selectable on screen if clipboard access is blocked.
    }
  }

  return (
    <button type="button" className={`btn${copied ? ' btn--copied' : ''}`} onClick={copy}>
      <span className="btn__icon" key={copied ? 'done' : 'idle'}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </span>
      {copied ? t('Copied') : label}
    </button>
  )
}

export default function ContactPane({ onStartRequest }: { onStartRequest: () => void }) {
  const { t, href } = useI18n()
  const directProfiles = SOCIALS.filter((social) => social.id !== 'instagram')

  return (
    <div className="pane contact">
      <div className="pane__head">
        <h1 className="pane__title">{t('Get in touch')}</h1>
        <p className="pane__lede">
          {t('For project questions, internships, collaboration or anything that needs a direct answer.')}
        </p>
      </div>

      <div className="channels">
        <article className="channel" data-reveal>
          <div className="channel__head">
            <h2 className="channel__name">{t('Email')}</h2>
            <span className="pill">{t('preferred')}</span>
          </div>
          <p className="channel__text">
            {t('The most reliable way to reach me for detailed questions or anything with context attached.')}
          </p>
          <span className="pill pill--quiet mono">{CONTACT_EMAIL}</span>
          <div className="channel__actions">
            <a className="btn btn--primary" href={`mailto:${CONTACT_EMAIL}`}>
              {t('Write email')}
            </a>
            <CopyButton value={CONTACT_EMAIL} label={t('Copy address')} />
          </div>
        </article>

        {directProfiles.map((social, index) => (
          <article
            key={social.id}
            className="channel"
            data-reveal
            style={{ '--i': index + 1 } as React.CSSProperties}
          >
            <div className="channel__head">
              <h2 className="channel__name">
                <SocialIcon id={social.id} size={16} />
                {social.name}
              </h2>
              <span className="pill pill--quiet">{social.handle}</span>
            </div>
            <p className="channel__text">{t(CONTACT_CHANNELS[social.id])}</p>
            <div className="channel__actions">
              <a
                className="btn btn--primary"
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('Open {name}', { name: social.name })}
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="channels__note">
        <strong>{t('Based in Thane.')}</strong>{' '}
        {t('Email and LinkedIn are best for direct messages; X and IndieDB are public profiles.')}
      </p>

      <div className="contact__socials">
        <h2 className="band__title">{t('Elsewhere')}</h2>
        <p className="band__hint">{t('Public profiles, code and updates.')}</p>
        <SocialLinks />
      </div>

      <section className="band">
        <div className="reasons" data-reveal>
          <div className="reasons__text">
            <h2 className="band__title">{t('Good reasons to write')}</h2>
            <ul className="checklist">
              {CONTACT_REASONS.map((reason) => (
                <li key={reason}>
                  <CheckIcon />
                  {t(reason)}
                </li>
              ))}
            </ul>
          </div>
          <div className="reasons__side">
            <p>
              {t('Have a scoped idea, bug or project request? Use the request form so the details stay together.')}
            </p>
            <button type="button" className="btn btn--request" onClick={onStartRequest}>
              <RequestIcon />
              {t('Start a request')}
            </button>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band__head">
          <div>
            <h2 className="band__title">{t('PGP public key')}</h2>
            <p className="band__hint">{t('For anything that should not travel as plain text.')}</p>
          </div>
        </div>

        <div className="callout callout--warn">
          <strong>{t('Check before you trust.')}</strong>{' '}
          {t('Verify the fingerprint through a second channel before sending anything sensitive.')}
        </div>

        <div className="key">
          <div className="key__print">
            <span className="key__label">{t('Fingerprint')}</span>
            <span className="key__value mono">{PGP_FINGERPRINT}</span>
          </div>

          <dl className="deflist">
            <div style={{ display: 'contents' }}>
              <dt>{t('Key ID')}</dt>
              <dd>{PGP_KEY_ID}</dd>
            </div>
            <div style={{ display: 'contents' }}>
              <dt>{t('Algorithm')}</dt>
              <dd>{PGP_ALGORITHM}</dd>
            </div>
            <div style={{ display: 'contents' }}>
              <dt>{t('Created')}</dt>
              <dd>{PGP_CREATED}</dd>
            </div>
            <div style={{ display: 'contents' }}>
              <dt>{t('Expires')}</dt>
              <dd>{t(PGP_EXPIRES)}</dd>
            </div>
            <div style={{ display: 'contents' }}>
              <dt>{t('User ID')}</dt>
              <dd>{PGP_USER_ID}</dd>
            </div>
          </dl>

          <div className="channel__actions">
            <a className="btn" href={href(PGP_DOWNLOAD)} download="shreyas-pawar.asc">
              {t('Download .asc')}
            </a>
            <CopyButton value={PGP_PUBLIC_KEY} label={t('Copy key block')} />
          </div>

          <details className="keyfold">
            <summary>{t('Show the key block')}</summary>
            <pre className="keyblock">{PGP_PUBLIC_KEY}</pre>
          </details>
        </div>
      </section>
    </div>
  )
}
