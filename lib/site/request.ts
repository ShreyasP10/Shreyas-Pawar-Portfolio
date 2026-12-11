import { asset } from './basePath'
import type { Project } from './types'

export const INQUIRY_EMAIL = 'shreyaspawar1011@gmail.com'
export const MAILTO_LIMIT = 1900

export const INQUIRY_TYPES = [
  { id: 'question', label: 'Question about a project' },
  { id: 'collaboration', label: 'Collaboration or research' },
  { id: 'access', label: 'Test access or early build' },
  { id: 'issue', label: 'Bug or feature request' },
  { id: 'other', label: 'Something else' },
] as const

export type InquiryTypeId = (typeof INQUIRY_TYPES)[number]['id']

export const SERVICE_AREAS = [
  { id: 'vision', title: 'Computer vision', keywords: 'cnn detection segmentation tensorflow pytorch opencv image' },
  { id: 'geo', title: 'Geospatial & remote sensing', keywords: 'satellite landsat sentinel gis rasterio gdal super resolution' },
  { id: 'fullstack', title: 'Full-stack web', keywords: 'react nextjs typescript api backend firebase' },
  { id: 'mobile', title: 'Android & Flutter', keywords: 'android kotlin java flutter dart mobile app' },
  { id: 'data', title: 'Data science & ML', keywords: 'machine learning data analysis pandas numpy model' },
  { id: 'dsa', title: 'DSA & problem solving', keywords: 'leetcode algorithms data structures python' },
  { id: 'unsure', title: "I'm not sure yet", keywords: 'help advice unclear discuss' },
] as const

export type ServiceAreaId = (typeof SERVICE_AREAS)[number]['id']

export const TIMELINES = [
  'No fixed date',
  'As soon as possible',
  'Within a month',
  'Within three months',
  'Later this year',
] as const

export type RequestDraft = {
  name: string
  email: string
  type: InquiryTypeId
  areas: ServiceAreaId[]
  timeline: (typeof TIMELINES)[number]
  message: string
  projects: Project[]
}

export function typeOf(id: InquiryTypeId) {
  return INQUIRY_TYPES.find((t) => t.id === id) ?? INQUIRY_TYPES[0]
}

export function requestHref(
  projectName: string,
  options: { type?: InquiryTypeId; message?: string } = {},
): string {
  const params = new URLSearchParams({ request: '1', for: projectName })
  if (options.type) params.set('type', options.type)
  if (options.message) params.set('message', options.message)
  return asset(`/?${params.toString()}`)
}

export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

function pad(label: string): string {
  return (label + ':').padEnd(Math.max(11, label.length + 2), ' ')
}

export function buildSubject(draft: RequestDraft): string {
  const focus = draft.projects.map((p) => p.title)
  if (focus.length === 1) return `${typeOf(draft.type).label} — ${focus[0]}`
  if (focus.length > 1) return `${typeOf(draft.type).label} — ${focus[0]} +${focus.length - 1} more`
  return typeOf(draft.type).label
}

export function buildBody(draft: RequestDraft): string {
  const lines: string[] = ['Hello Shreyas,', '']
  lines.push(draft.message.trim() || '(no message)', '')
  lines.push('— Request —')
  lines.push(pad('Type') + typeOf(draft.type).label)

  const areas = SERVICE_AREAS.filter((a) => draft.areas.includes(a.id)).map((a) => a.title)
  if (areas.length) lines.push(pad('Focus') + areas.join(', '))
  if (draft.projects.length) {
    lines.push(pad('Projects') + draft.projects.map((p) => `${p.title} — ${p.html_url}`).join(', '))
  }
  lines.push(pad('Timing') + draft.timeline)
  lines.push('')
  lines.push('— Contact —')
  lines.push(pad('Name') + (draft.name.trim() || '(not given)'))
  lines.push(pad('Email') + (draft.email.trim() || '(not given)'))
  return lines.join('\n')
}

export function buildMailto(draft: RequestDraft): string {
  const params = new URLSearchParams({ subject: buildSubject(draft), body: buildBody(draft) })
  return `mailto:${INQUIRY_EMAIL}?${params.toString().replace(/\+/g, '%20')}`
}

export function buildGmailCompose(draft: RequestDraft): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    tf: '1',
    to: INQUIRY_EMAIL,
    su: buildSubject(draft),
    body: buildBody(draft),
  })
  return `https://mail.google.com/mail/?${params.toString().replace(/\+/g, '%20')}`
}
