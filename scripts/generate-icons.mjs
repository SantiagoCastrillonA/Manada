// Generates placeholder PWA icons (solid background + paw print) into public/icons.
// Usage: npm run icons
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const OUT_DIR = path.resolve(import.meta.dirname, '..', 'public', 'icons')
const BG = '#0d9488'

// Paw drawn in a 512x512 box. `scale` shrinks it for maskable (safe zone = inner 80%).
function svg(scale, rounded) {
  const t = (1 - scale) * 256
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${rounded ? 96 : 0}" fill="${BG}"/>
  <g transform="translate(${t} ${t}) scale(${scale})" fill="#ffffff">
    <ellipse cx="256" cy="330" rx="104" ry="86"/>
    <ellipse cx="136" cy="238" rx="38" ry="52"/>
    <ellipse cx="204" cy="162" rx="38" ry="52"/>
    <ellipse cx="308" cy="162" rx="38" ry="52"/>
    <ellipse cx="376" cy="238" rx="38" ry="52"/>
  </g>
</svg>`
}

const targets = [
  { file: 'icon-192.png', size: 192, scale: 1, rounded: true },
  { file: 'icon-512.png', size: 512, scale: 1, rounded: true },
  // Maskable: full-bleed background, content inside the safe zone
  { file: 'icon-maskable-512.png', size: 512, scale: 0.7, rounded: false },
  // iOS applies its own mask; keep full-bleed square
  { file: 'apple-touch-icon.png', size: 180, scale: 0.85, rounded: false },
]

await mkdir(OUT_DIR, { recursive: true })
for (const { file, size, scale, rounded } of targets) {
  const png = await sharp(Buffer.from(svg(scale, rounded)))
    .resize(size, size)
    .png()
    .toBuffer()
  await writeFile(path.join(OUT_DIR, file), png)
  console.log(`wrote public/icons/${file}`)
}
