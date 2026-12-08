export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export function asset(path: string): string {
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`
}

const ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shreyas-pawar-portfolio.vercel.app').replace(/\/$/, '')
export const SITE_URL = `${ORIGIN}${BASE_PATH}`
