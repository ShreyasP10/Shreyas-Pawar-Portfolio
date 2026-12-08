'use client'

import type { ReactNode } from 'react'
import { useCountUp } from '@/lib/site/useMotion'

export default function Metric({ value, label }: { value: number | ReactNode; label: string }) {
  const isNumber = typeof value === 'number'

  return (
    <div className="metric">
      {isNumber ? <Counter value={value} /> : <div className="metric__v metric__v--text">{value}</div>}
      <div className="metric__k">{label}</div>
    </div>
  )
}

function Counter({ value }: { value: number }) {
  return (
    <div className="metric__v" style={{ fontVariantNumeric: 'tabular-nums' }}>
      {useCountUp(value)}
    </div>
  )
}
