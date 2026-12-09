'use client'

import { useEffect, useState } from 'react'
import config from '@/projects.config'
import { loadReadme } from '@/lib/site/github'
import { resolvePath, unparkImages } from '@/lib/site/readmeHtml'
import { useI18n } from '@/lib/site/i18n'
import type { Project } from '@/lib/site/types'

function sanitise(html: string, repo: string): { withImages: string; withoutImages: string; images: number } {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script, style, iframe, object, embed, form, link, meta').forEach((el) => el.remove())
  doc.querySelectorAll('a.anchor, svg.octicon-link').forEach((el) => el.remove())

  const RAW = `https://raw.githubusercontent.com/${config.username}/${repo}/HEAD/`
  const BLOB = `https://github.com/${config.username}/${repo}/blob/HEAD/`
  const isAbsolute = (url: string) => /^(https?:|data:|mailto:|#)/i.test(url)

  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase()
      if (name.startsWith('on')) el.removeAttribute(attr.name)
      if (name === 'href' || name === 'src') {
        const scheme = attr.value.replace(/[\u0000- ]+/g, '').toLowerCase()
        if (/^(javascript|vbscript|data):/.test(scheme)) el.removeAttribute(attr.name)
      }
    }
    if (el.tagName === 'A') {
      const href = el.getAttribute('href')
      if (href && !isAbsolute(href)) el.setAttribute('href', resolvePath(href, BLOB))
      el.setAttribute('target', '_blank')
      el.setAttribute('rel', 'noopener noreferrer')
    }
    if (el.tagName === 'IMG') {
      const src = el.getAttribute('src')
      if (src && !isAbsolute(src)) el.setAttribute('src', resolvePath(src, RAW))
      el.removeAttribute('srcset')
      el.setAttribute('loading', 'lazy')
    }
  })

  const images = doc.querySelectorAll('img')
  const withImages = doc.body.innerHTML

  images.forEach((img) => {
    img.setAttribute('data-src', img.getAttribute('src') ?? '')
    img.removeAttribute('src')
  })

  return { withImages, withoutImages: doc.body.innerHTML, images: images.length }
}

export default function Readme({ project }: { project: Project }) {
  const { t } = useI18n()
  const [readme, setReadme] = useState<{ withImages: string; withoutImages: string; images: number } | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>(project.isPrivate ? 'missing' : 'loading')
  const [imagesShown, setImagesShown] = useState(false)

  useEffect(() => {
    if (project.isPrivate) return
    const controller = new AbortController()
    loadReadme(project.name, controller.signal).then((html) => {
      if (controller.signal.aborted) return
      if (html) {
        setReadme(sanitise(html, project.name))
        setState('ready')
      } else {
        setState('missing')
      }
    })
    return () => controller.abort()
  }, [project.name, project.isPrivate])

  return (
    <>
      {state === 'loading' && (
        <div className="skeleton" style={{ height: 160 }} aria-label={t('Loading readme')} />
      )}
      {state === 'missing' && (
        <p style={{ color: 'var(--text-faint)', fontSize: 13.5, margin: 0 }}>
          {project.isPrivate
            ? t('This repository is private. Use “Ask about this” and I can share the readme and access details.')
            : t('Readme could not be loaded — open the repository on GitHub instead.')}
        </p>
      )}
      {state === 'ready' && readme && (
        <>
          {readme.images > 0 && !imagesShown && (
            <div className="callout" style={{ marginBottom: 14 }}>
              {t('This readme embeds')}{' '}
              <strong>{t(readme.images === 1 ? '{n} image' : '{n} images', { n: readme.images })}</strong>{' '}
              {t('hosted on GitHub. Load them only if you want to contact that host.')}
              <div style={{ marginTop: 10 }}>
                <button type="button" className="btn" onClick={() => setImagesShown(true)}>
                  {t('Load images')}
                </button>
              </div>
            </div>
          )}
          <div
            className={`readme${imagesShown ? '' : ' readme--noimg'}`}
            dangerouslySetInnerHTML={{
              __html: imagesShown ? unparkImages(readme.withImages) : readme.withoutImages,
            }}
          />
        </>
      )}
    </>
  )
}
