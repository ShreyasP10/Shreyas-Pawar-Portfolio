'use client'

import { useEffect, useState } from 'react'
import { asset } from './basePath'
import { hasPlaceholder, PLACEHOLDERS_PATH } from './images'

let pending: Promise<Record<string, string>> | null = null
let loaded: Record<string, string> | null = null

export function usePlaceholder(src: string, wanted = true): string | undefined {
  const known = wanted && hasPlaceholder(src)
  const [map, setMap] = useState(loaded)
  useEffect(() => {
    if (!known || map) return
    pending ??= fetch(asset(PLACEHOLDERS_PATH))
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((data: Record<string, string>) => (loaded = data))
    let live = true
    pending.then((data) => live && setMap(data))
    return () => {
      live = false
    }
  }, [known, map])
  return known ? map?.[src] : undefined
}
