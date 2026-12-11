'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'

export const TABS = [
  'overview',
  'projects',
  'timeline',
  'stack',
  'leetcode',
  'about',
  'contact',
] as const

const DEFAULT_TAB: Tab = 'overview'
export type Tab = (typeof TABS)[number]

export interface AppState {
  tab: Tab
  project: string | null
  request: boolean
  requestFor: string[]
  requestType: string
  requestMessage: string
}

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  window.addEventListener('popstate', callback)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('popstate', callback)
  }
}

function getSearch() {
  return typeof window === 'undefined' ? '' : window.location.search
}

function parse(search: string): AppState {
  const params = new URLSearchParams(search)
  const tab = params.get('tab') as Tab | null
  const forParam = params.get('for')
  const legacyRequestTab = params.get('tab') === 'request'
  return {
    tab: tab && TABS.includes(tab) ? tab : DEFAULT_TAB,
    project: params.get('p'),
    request: params.get('request') === '1' || legacyRequestTab,
    requestFor: forParam ? forParam.split(',').filter(Boolean) : [],
    requestType: params.get('type') ?? '',
    requestMessage: params.get('message') ?? '',
  }
}

function serialise(state: AppState): string {
  const params = new URLSearchParams()
  if (state.tab !== DEFAULT_TAB) params.set('tab', state.tab)
  if (state.project) params.set('p', state.project)
  if (state.request) params.set('request', '1')
  if (state.request && state.requestType) params.set('type', state.requestType)
  if (state.request && state.requestMessage) params.set('message', state.requestMessage)
  if (state.requestFor.length) params.set('for', state.requestFor.join(','))
  const query = params.toString()
  return query ? `?${query}` : location.pathname
}

export function useAppState(): [AppState, (next: Partial<AppState>) => void] {
  const search = useSyncExternalStore(subscribe, getSearch, () => '')
  const state = useMemo(() => parse(search), [search])

  const navigate = useCallback((next: Partial<AppState>) => {
    const merged = { ...parse(location.search), ...next }
    history.pushState(null, '', serialise(merged))
    emit()
  }, [])

  return [state, navigate]
}
