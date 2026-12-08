'use client'

import { formatRelative } from '@/lib/site/format'

export default function RelativeTime({
  iso,
  className,
}: {
  iso: string
  locale?: 'en'
  className?: string
}) {
  return (
    <span className={className} suppressHydrationWarning>
      {formatRelative(iso)}
    </span>
  )
}
