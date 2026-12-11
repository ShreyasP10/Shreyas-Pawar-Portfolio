'use client'

import type { ReactNode } from 'react'
import { asset } from './basePath'

export type Locale = 'en'

export const labels = {
  overview: 'Overview',
  projects: 'Projects',
  timeline: 'Timeline',
  stack: 'Stack',
  leetcode: 'LeetCode',
  about: 'About',
  contact: 'Contact',
  request: 'Request',
} as const

type Vars = Record<string, string | number>

function translate(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}

/** The site is English-only for now; the hook keeps the same shape as the
 *  bilingual implementation so translation can be added without touching the
 *  components. */
export function useI18n() {
  return {
    locale: 'en' as Locale,
    labels,
    t: translate,
    href: (path: string) => asset(path),
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}
