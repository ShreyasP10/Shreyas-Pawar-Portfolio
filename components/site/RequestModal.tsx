'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  INQUIRY_EMAIL,
  INQUIRY_TYPES,
  SERVICE_AREAS,
  TIMELINES,
  buildBody,
  buildGmailCompose,
  buildSubject,
  looksLikeEmail,
  type InquiryTypeId,
  type RequestDraft,
  type ServiceAreaId,
} from '@/lib/site/request'
import { asset } from '@/lib/site/basePath'
import { useI18n } from '@/lib/site/i18n'
import type { Project } from '@/lib/site/types'
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  MailIcon,
  RequestIcon,
  RequestTypeIcon,
  SendIcon,
} from './Icons'

function Step({ n, children, aside }: { n: number; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <span className="rq-step">
      <span className="rq-step__n" aria-hidden>
        {n}
      </span>
      <span className="rq-step__title">{children}</span>
      {aside}
    </span>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="frow">
      <span className="frow__label">{label}</span>
      <div className="frow__field">{children}</div>
    </div>
  )
}

type SendStatus = 'idle' | 'sending' | 'sent' | 'fallback' | 'error'

export default function RequestModal({
  projects,
  selected,
  onSelectedChange,
  onClose,
  initialType,
  initialMessage,
}: {
  projects: Project[]
  selected: string[]
  onSelectedChange: (names: string[]) => void
  onClose: () => void
  initialType?: string
  initialMessage?: string
}) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [type, setType] = useState<InquiryTypeId>(() =>
    INQUIRY_TYPES.some((option) => option.id === initialType) ? (initialType as InquiryTypeId) : 'question',
  )
  const [areas, setAreas] = useState<ServiceAreaId[]>([])
  const [timeline, setTimeline] = useState<RequestDraft['timeline']>(TIMELINES[0])
  const [message, setMessage] = useState(initialMessage ?? '')
  const [status, setStatus] = useState<SendStatus>('idle')
  const [sendError, setSendError] = useState('')
  const [touched, setTouched] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showDetails, setShowDetails] = useState(selected.length > 0)
  const [showPreview, setShowPreview] = useState(false)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const chosen = useMemo(
    () => selected.map((n) => projects.find((p) => p.name === n)).filter(Boolean) as Project[],
    [selected, projects],
  )

  const draft: RequestDraft = { name, email, type, areas, timeline, message, projects: chosen }
  const subject = buildSubject(draft)
  const body = buildBody(draft)

  const missing: string[] = []
  if (!name.trim()) missing.push(t('name'))
  if (!looksLikeEmail(email)) missing.push(t('email'))
  if (!message.trim()) missing.push(t('message'))
  const ready = missing.length === 0

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const roomy = matchMedia('(min-width: 801px) and (pointer: fine)').matches
    if (roomy) messageRef.current?.focus()
    else closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  function jumpTo(key: 'message' | 'name' | 'email') {
    const el = { message: messageRef, name: nameRef, email: emailRef }[key].current
    if (!el) return
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  function openGmailDraft() {
    const gmailWindow = window.open(buildGmailCompose(draft), '_blank')
    if (gmailWindow) gmailWindow.opener = null
    return Boolean(gmailWindow)
  }

  function trySend() {
    if (!ready) {
      setTouched(true)
      jumpTo(!message.trim() ? 'message' : !name.trim() ? 'name' : 'email')
      return
    }
    void sendRequest()
  }

  async function sendRequest() {
    if (status === 'sending' || status === 'sent') return

    setStatus('sending')
    setSendError('')

    try {
      const res = await fetch(asset('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: body,
        }),
      })
      const data = (await res.json().catch(() => null)) as {
        success?: boolean
        error?: string
        mailto?: string
      } | null

      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? t('Could not send the request.'))
      }

      if (data.mailto) {
        if (openGmailDraft()) {
          setStatus('fallback')
        } else {
          setStatus('error')
          setSendError(
            t('Email delivery is unavailable. Open a Gmail draft or copy the text below.'),
          )
        }
      } else {
        setStatus('sent')
      }
    } catch (error) {
      if (openGmailDraft()) {
        setStatus('fallback')
      } else {
        setStatus('error')
        setSendError(error instanceof Error ? error.message : t('Could not send the request.'))
      }
    }
  }

  function toggleArea(id: ServiceAreaId) {
    setAreas((current) => {
      if (id === 'unsure') return current.includes(id) ? [] : [id]
      const specific = current.filter((area) => area !== 'unsure')
      return specific.includes(id) ? specific.filter((area) => area !== id) : [...specific, id]
    })
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(
        `${t('To')}: ${INQUIRY_EMAIL}\n${t('Subject')}: ${subject}\n\n${body}`,
      )
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* Clipboard blocked — the preview stays selectable. */
    }
  }

  const emailInvalid = email.trim() !== '' && !looksLikeEmail(email)

  if (typeof document === 'undefined') return null
  return createPortal(
    <>
      <div className="scrim" style={{ zIndex: 55 }} onClick={onClose} />
      <div className="modal rq" role="dialog" aria-modal="true" aria-labelledby="request-title">
        <header className="modal__head">
          <span className="modal__mark" aria-hidden>
            <RequestIcon />
          </span>
          <div className="modal__heading">
            <h2 className="modal__title" id="request-title">
              {t('Start a request')}
            </h2>
            <p className="modal__sub">
              {t('Ask about a project, share an idea or say hello. Send it from here - no mail app needed.')}
            </p>
          </div>
          <button ref={closeRef} type="button" className="iconbtn" onClick={onClose} aria-label={t('Close')}>
            <CloseIcon />
          </button>
        </header>

        <div className="modal__cols">
          <div className="modal__form">
            <fieldset className="rq-group">
              <legend className="rq-label">
                <Step n={1}>{t('What is it about?')}</Step>
              </legend>
              <div className="rq-types">
                {INQUIRY_TYPES.map((option) => (
                  <label key={option.id} className="rq-type">
                    <input
                      type="radio"
                      name="request-type"
                      value={option.id}
                      checked={type === option.id}
                      onChange={() => setType(option.id)}
                    />
                    <span className="rq-type__icon">
                      <RequestTypeIcon type={option.id} />
                    </span>
                    <span className="rq-type__label">{t(option.label)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="rq-group">
              <span className="rq-label">
                <Step
                  n={2}
                  aside={
                    <span className="rq-count" aria-hidden>
                      {message.trim().length > 0 ? message.trim().length : ''}
                    </span>
                  }
                >
                  {t('What would you like to say?')}
                </Step>
              </span>
              <textarea
                ref={messageRef}
                className="input input--area rq-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onBlur={() => setTouched(true)}
                rows={4}
                placeholder={t('Tell me what you need and any useful context.')}
                aria-invalid={touched && !message.trim()}
              />
            </label>

            <fieldset className="rq-group">
              <legend className="rq-label">
                <Step n={3}>{t('Contact')}</Step>
              </legend>
              <div className="rq-row">
                <label className="rq-field">
                  <span className="rq-field__label">{t('Name')}</span>
                  <input
                    ref={nameRef}
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder={t('Jane Doe')}
                    autoComplete="name"
                    aria-invalid={touched && !name.trim()}
                  />
                </label>
                <label className="rq-field">
                  <span className="rq-field__label">{t('Email')}</span>
                  <input
                    ref={emailRef}
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="jane@example.com"
                    autoComplete="email"
                    aria-invalid={emailInvalid || (touched && !looksLikeEmail(email))}
                  />
                </label>
              </div>
              {emailInvalid && (
                <span className="rq-error">{t('That address does not look complete yet.')}</span>
              )}
            </fieldset>

            <details
              className="request-more"
              open={showDetails}
              onToggle={(event) => setShowDetails(event.currentTarget.open)}
            >
              <summary>
                <span>{t('Optional details')}</span>
                <span className="request-more__hint">
                  {t('Timing')} · {t('Project or focus')}
                </span>
              </summary>
              <div className="request-more__body">
                <Row label={t('Timing')}>
                  <div className="rq-chips" role="radiogroup" aria-label={t('Timing')}>
                    {TIMELINES.map((option) => (
                      <label key={option} className="rq-chip">
                        <input
                          type="radio"
                          name="request-timeline"
                          value={option}
                          checked={timeline === option}
                          onChange={() => setTimeline(option)}
                        />
                        {t(option)}
                      </label>
                    ))}
                  </div>
                </Row>

                <Row label={areas.length ? `${t('Focus')} (${areas.length})` : t('Focus')}>
                  <div className="rq-chips rq-chips--areas">
                    {SERVICE_AREAS.map((area) => (
                      <label key={area.id} className="rq-chip rq-chip--check" title={t(area.keywords)}>
                        <input
                          type="checkbox"
                          checked={areas.includes(area.id)}
                          onChange={() => toggleArea(area.id)}
                        />
                        <span className="rq-chip__tick" aria-hidden>
                          <CheckIcon />
                        </span>
                        {t(area.title)}
                      </label>
                    ))}
                  </div>
                </Row>

                <Row label={chosen.length ? `${t('Projects')} (${chosen.length})` : t('Projects')}>
                  <div className="rq-chips">
                    {projects.map((project) => (
                      <label key={project.name} className="rq-chip rq-chip--check" title={project.title}>
                        <input
                          type="checkbox"
                          checked={selected.includes(project.name)}
                          onChange={() =>
                            onSelectedChange(
                              selected.includes(project.name)
                                ? selected.filter((n) => n !== project.name)
                                : [...selected, project.name],
                            )
                          }
                        />
                        <span className="rq-chip__tick" aria-hidden>
                          <CheckIcon />
                        </span>
                        {project.title}
                      </label>
                    ))}
                  </div>
                </Row>
              </div>
            </details>

            <button
              type="button"
              className="rq-previewtoggle"
              aria-expanded={showPreview}
              aria-controls="request-preview"
              onClick={() => setShowPreview((open) => !open)}
            >
              <MailIcon />
              {showPreview ? t('Hide preview') : t('Show preview')}
            </button>
          </div>

          <aside className="modal__preview" id="request-preview" data-open={showPreview}>
            <div className="rq-mail">
              <div className="rq-mail__bar">
                <MailIcon />
                <em>{t('Preview')}</em>
              </div>
              <dl className="rq-mail__head">
                <dt>{t('To')}</dt>
                <dd className="mono">{INQUIRY_EMAIL}</dd>
                <dt>{t('Subject')}</dt>
                <dd>{subject}</dd>
              </dl>
              <pre className="rq-mail__body">{body}</pre>
            </div>
            <p className="rq-note">
              {t(
                'Requests are sent directly. If email delivery is unavailable, a Gmail draft opens instead.',
              )}
            </p>
          </aside>
        </div>

        <footer className="modal__foot">
          {status === 'sent' ? (
            <p className="rq-sent" role="status">
              <span className="rq-checks__dot" aria-hidden>
                <CheckIcon />
              </span>
              <span>
                {t('Request sent. I will reply to')} <span className="mono">{email.trim()}</span>.
              </span>
            </p>
          ) : status === 'fallback' ? (
            <p className="rq-sent" role="status">
              <span className="rq-checks__dot" aria-hidden>
                <CheckIcon />
              </span>
              <span>
                {t('A Gmail draft was opened with your request. Review it and press Send there.')}{' '}
                <button type="button" className="rq-linkbtn" onClick={openGmailDraft}>
                  {t('Open Gmail draft')}
                </button>{' '}
                {t('or')}{' '}
                <button type="button" className="rq-linkbtn" onClick={copyDraft}>
                  {copied ? t('Copied') : t('copy the text')}
                </button>
                .
              </span>
            </p>
          ) : status === 'error' ? (
            <p className="rq-sent rq-sent--error" role="alert">
              <span className="rq-checks__dot" aria-hidden />
              <span>
                {sendError || t('Could not send the request.')}{' '}
                <button type="button" className="rq-linkbtn" onClick={openGmailDraft}>
                  {t('Open Gmail draft')}
                </button>{' '}
                {t('or')}{' '}
                <button type="button" className="rq-linkbtn" onClick={copyDraft}>
                  {copied ? t('Copied') : t('copy the text')}
                </button>
                .
              </span>
            </p>
          ) : (
            <ul className="rq-checks" aria-label={t('Required')}>
              {(
                [
                  ['message', t('Message'), message.trim() !== ''],
                  ['name', t('Name'), name.trim() !== ''],
                  ['email', t('Email'), looksLikeEmail(email)],
                ] as const
              ).map(([key, label, done]) => (
                <li key={key} data-done={done} data-missing={touched && !done}>
                  <button type="button" onClick={() => jumpTo(key)}>
                    <span className="rq-checks__dot" aria-hidden>
                      {done && <CheckIcon />}
                    </span>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="modal__actions">
            <button type="button" className={`btn${copied ? ' btn--copied' : ''}`} onClick={copyDraft}>
              <span className="btn__icon" key={copied ? 'done' : 'idle'}>
                {copied ? <CheckIcon /> : <CopyIcon />}
              </span>
              {copied ? t('Copied') : t('Copy draft')}
            </button>
            <button
              type="button"
              className={`btn btn--request${ready ? '' : ' btn--disabled'}`}
              onClick={trySend}
              disabled={status === 'sending' || status === 'sent'}
              aria-disabled={!ready || status === 'sending' || status === 'sent'}
            >
              <SendIcon />
              {status === 'sending'
                ? t('Sending...')
                : status === 'sent'
                  ? t('Sent')
                  : t('Send request')}
            </button>
          </div>
        </footer>
      </div>
    </>,
    document.body,
  )
}
