'use client'

import { useCallback, useRef, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { usePrefersReducedMotion } from '@/lib/site/useMotion'
import { useI18n } from '@/lib/site/i18n'
import { MoonIcon, SunIcon } from './Icons'

type Theme = 'light' | 'dark' | 'system'

let cache: Theme | undefined
const listeners = new Set<() => void>()

function readTheme(): Theme {
  if (typeof window === 'undefined') return 'system'
  if (cache) return cache
  try {
    const stored = localStorage.getItem('theme')
    cache = stored === 'light' || stored === 'dark' ? stored : 'system'
  } catch {
    cache = 'system'
  }
  return cache
}

function writeTheme(next: Theme) {
  cache = next
  if (next === 'system') {
    delete document.documentElement.dataset.theme
    localStorage.removeItem('theme')
  } else {
    document.documentElement.dataset.theme = next
    localStorage.setItem('theme', next)
  }
  for (const listener of listeners) listener()
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  const onStorage = () => {
    cache = undefined
    callback()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', onStorage)
  }
}

/**
 * Three-state toggle: system → light → dark → system. The `data-theme`
 * attribute overrides the media query in globals.css; removing it hands
 * control back to the OS.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => 'system' as Theme)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const reduced = usePrefersReducedMotion()
  const { t } = useI18n()

  const cycle = useCallback(() => {
    const next: Theme = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system'

    const apply = () => {
      flushSync(() => writeTheme(next))
    }

    const button = buttonRef.current
    if (reduced || !button || !document.startViewTransition) {
      apply()
      return
    }

    const box = button.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    document.documentElement.dataset.vt = 'theme'
    const transition = document.startViewTransition(apply)
    const clear = () => delete document.documentElement.dataset.vt
    transition.finished.then(clear, clear)
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 520,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      .catch(() => {})
  }, [reduced, theme])

  const label =
    theme === 'system'
      ? `AUTO – ${t('Theme: follows system')}`
      : t(theme === 'dark' ? 'Theme: dark (click to change)' : 'Theme: light (click to change)')

  return (
    <button
      type="button"
      ref={buttonRef}
      className="iconbtn iconbtn--theme"
      onClick={cycle}
      aria-label={label}
      title={label}
    >
      <span className="themeicon" key={theme}>
        {theme === 'dark' ? <MoonIcon /> : <SunIcon />}
      </span>
      {theme === 'system' && <span className="themeicon__auto">AUTO</span>}
    </button>
  )
}
