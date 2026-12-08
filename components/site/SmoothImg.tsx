'use client'

import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'
import { responsive } from '@/lib/site/images'
import { usePlaceholder } from '@/lib/site/usePlaceholder'

export default function SmoothImg({
  src,
  sizes,
  sensitive = false,
  style,
  ...rest
}: { src: string; sizes: string; sensitive?: boolean } & Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'sizes'
>) {
  const [done, setDone] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (ref.current?.complete) setDone(true)
  }, [])
  const blur = usePlaceholder(src, !sensitive && !done)
  return (
    <img
      ref={ref}
      {...responsive(src, sizes)}
      loading="lazy"
      decoding="async"
      alt=""
      {...rest}
      data-sensitive={sensitive || undefined}
      style={blur ? { ...style, background: `center / cover no-repeat url(${blur})` } : style}
      onLoad={() => setDone(true)}
    />
  )
}
