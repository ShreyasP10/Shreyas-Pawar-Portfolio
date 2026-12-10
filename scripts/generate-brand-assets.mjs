/**
 * Regenerates the social preview and app icons from one source design.
 *
 *   node scripts/generate-brand-assets.mjs
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = join(root, 'public')
const appDir = join(root, 'app')

mkdirSync(publicDir, { recursive: true })

const avatar = readFileSync(join(publicDir, 'avatar-large.jpg')).toString('base64')
const avatarSrc = `data:image/jpeg;base64,${avatar}`

const ogImage = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0e0f11"/>
      <stop offset="0.58" stop-color="#121316"/>
      <stop offset="1" stop-color="#1a1710"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd700" stop-opacity="0.2"/>
      <stop offset="1" stop-color="#ffd700" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" stroke-opacity="0.035"/>
    </pattern>
    <clipPath id="avatarClip">
      <circle cx="980" cy="220" r="112"/>
    </clipPath>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="1040" cy="120" r="330" fill="url(#glow)"/>
  <circle cx="1040" cy="120" r="210" fill="none" stroke="#ffd700" stroke-opacity="0.1"/>

  <rect x="72" y="58" width="64" height="64" rx="16" fill="#0f0f0f" stroke="#ffd700" stroke-width="4"/>
  <text x="104" y="102" text-anchor="middle" font-family="Consolas, 'Courier New', monospace" font-size="28" font-weight="700" fill="#ffd700">SP</text>

  <text x="156" y="92" font-family="Consolas, 'Courier New', monospace" font-size="22" letter-spacing="4" fill="#ffd700">PORTFOLIO / 2026</text>
  <text x="156" y="120" font-family="'Segoe UI', Arial, sans-serif" font-size="17" fill="#8d8d8d">shreyas-pawar-portfolio.vercel.app</text>

  <text x="72" y="282" font-family="'Segoe UI', Arial, sans-serif" font-size="82" font-weight="700" fill="#f6f5f1">Shreyas Pawar</text>
  <text x="72" y="352" font-family="'Segoe UI', Arial, sans-serif" font-size="38" font-weight="600" fill="#ffd700">AI, geospatial &amp; full-stack developer</text>
  <text x="72" y="414" font-family="'Segoe UI', Arial, sans-serif" font-size="25" fill="#b8b8b8">Computer vision &#183; Remote sensing &#183; Android &#183; Web</text>

  <line x1="72" y1="482" x2="1128" y2="482" stroke="#ffffff" stroke-opacity="0.11"/>
  <text x="72" y="542" font-family="Consolas, 'Courier New', monospace" font-size="21" fill="#ffd700">github.com/ShreyasP10</text>
  <text x="1128" y="542" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="21" fill="#8d8d8d">Shreyas Pawar</text>

  <circle cx="980" cy="220" r="124" fill="#0f0f0f" stroke="#ffd700" stroke-width="4"/>
  <image href="${avatarSrc}" x="868" y="108" width="224" height="224" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>
  <circle cx="1057" cy="300" r="18" fill="#ffd700" stroke="#0e0f11" stroke-width="7"/>
</svg>`

const icon = (padding = 0) => `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#0e0f11"/>
  <rect x="${156 + padding}" y="${156 + padding}" width="${712 - padding * 2}" height="${712 - padding * 2}" rx="${172 - padding / 2}" fill="#0f0f0f" stroke="#ffd700" stroke-width="38"/>
  <text x="512" y="654" text-anchor="middle" font-family="Consolas, 'Courier New', monospace" font-size="330" font-weight="700" fill="#ffd700">SP</text>
</svg>`

async function main() {
  await sharp(Buffer.from(ogImage)).png().toFile(join(publicDir, 'og-image.png'))

  const iconSvg = Buffer.from(icon())
  await sharp(iconSvg).resize(192, 192).png().toFile(join(publicDir, 'icon-192.png'))
  await sharp(iconSvg).resize(512, 512).png().toFile(join(publicDir, 'icon-512.png'))
  await sharp(Buffer.from(icon(80))).resize(512, 512).png().toFile(join(publicDir, 'icon-maskable-512.png'))
  await sharp(iconSvg).resize(180, 180).png().toFile(join(appDir, 'apple-icon.png'))

  console.log('brand assets: wrote og-image.png, icon-192.png, icon-512.png, icon-maskable-512.png, apple-icon.png')
}

main().catch((error) => {
  console.error(`brand assets: ${error.message}`)
  process.exitCode = 1
})
