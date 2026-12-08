'use client'

import { useEffect, useRef, useState } from 'react'

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  return reduced
}

export function useRevealRoot<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return

    const mark = (el: Element) => el.classList.add('is-in')
    const pending = () => root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')

    if (!('IntersectionObserver' in window)) {
      pending().forEach(mark)
      return
    }

    document.documentElement.dataset.reveal = 'on'

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          mark(entry.target)
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )

    const scan = () => pending().forEach((el) => io.observe(el))
    scan()

    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      delete document.documentElement.dataset.reveal
    }
  }, [])

  return ref
}

export function useCountUp(value: number, duration = 750): number {
  const reduced = usePrefersReducedMotion()
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      from.current = 0
    }

    const start = from.current
    if (reduced || start === value) {
      from.current = value
      setShown(value)
      return
    }

    let frame = 0
    let began = 0

    const step = (now: number) => {
      began ||= now
      const t = Math.min(1, (now - began) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(Math.round(start + (value - start) * eased))
      if (t < 1) frame = requestAnimationFrame(step)
      else from.current = value
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration, reduced])

  return shown
}
