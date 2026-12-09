'use client'

import { useState } from 'react'
import { projectPanelHref } from '@/lib/site/projectPages'
import { useI18n } from '@/lib/site/i18n'
import type { Project } from '@/lib/site/types'
import { CheckIcon, CopyIcon } from './Icons'

export default function CopyProjectLink({ project }: { project: Pick<Project, 'name'> }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      const url = new URL(projectPanelHref(project), location.origin).href
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* Clipboard blocked — the URL is in the address bar either way. */
    }
  }

  return (
    <button type="button" className={`btn${copied ? ' btn--copied' : ''}`} onClick={copy}>
      <span className="btn__icon" key={copied ? 'done' : 'idle'}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </span>
      {copied ? t('Copied') : t('Copy link')}
    </button>
  )
}
