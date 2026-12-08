import variantData from '@/data/image-variants.json'
import { asset } from './basePath'

export type ImageVariants = Record<string, { w: number; h: number; v: number[]; p?: 1 }>

export function variantPath(src: string, width: number): string {
  return src.replace(/^\/timeline\//, `/timeline/w/${width}/`).replace(/\.[^.]+$/, '.webp')
}

export function responsive(
  src: string,
  sizes: string,
  variants: ImageVariants = variantData as ImageVariants,
): { src: string; srcSet?: string; sizes?: string } {
  const known = variants[src]
  if (!known || known.v.length === 0) return { src: asset(src) }
  const srcSet = [...known.v.map((w) => `${asset(variantPath(src, w))} ${w}w`), `${asset(src)} ${known.w}w`].join(', ')
  return { src: asset(src), srcSet, sizes }
}

export const PLACEHOLDERS_PATH = '/timeline/w/placeholders.json'

export function hasPlaceholder(
  src: string,
  variants: ImageVariants = variantData as ImageVariants,
): boolean {
  return variants[src]?.p === 1
}

export const CARD_SIZES = '(max-width: 860px) 132px, 360px'
