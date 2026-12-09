const startOfDay = (date: Date) =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())

export function formatRelative(iso: string): string {
  if (!iso) return '-'
  const time = new Date(iso).getTime()
  if (!Number.isFinite(time)) return '-'
  const days = Math.round((startOfDay(new Date()) - startOfDay(new Date(time))) / 86_400_000)
  const months = Math.floor(days / 30)
  const years = Math.floor(months / 12)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`
  return `${years} year${years === 1 ? '' : 's'} ago`
}

export function formatMonth(iso: string): string {
  const date = new Date(iso)
  if (!iso || !Number.isFinite(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}

const LANGUAGE_HUES: Record<string, number> = {
  Python: 214,
  'C++': 238,
  C: 192,
  'C#': 274,
  Rust: 18,
  Java: 32,
  JavaScript: 46,
  TypeScript: 204,
  Kotlin: 300,
  Shell: 152,
  Go: 182,
  HTML: 10,
  CSS: 258,
  Dart: 196,
  Swift: 8,
}

export function languageHue(language: string | null): number {
  if (!language) return 220
  const known = LANGUAGE_HUES[language]
  if (known !== undefined) return known
  let hash = 0
  for (let i = 0; i < language.length; i++) hash = (hash * 31 + language.charCodeAt(i)) % 360
  return hash
}
