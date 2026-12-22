// node scripts/sculpt/make.mjs: sculpts the hero's bas-reliefs (D-059) and
// writes them as one atlas, public/hero/sculpt.avif, with its manifest in
// lib/relief/variants/d/atlas.ts.
//
// Channels: R the height (0..1 of the sprite's own `hmax`, in sprite px), G the contact
// shade, stored as (shade - 0.45) / 0.55. Both are dithered before they are
// rounded to 8 bits, so the engine's filtering gets back the steps between.
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { blur, contact, rng } from './lib.mjs'
import * as M from './motifs.mjs'

const SCALE = Number(process.env.SCULPT_SCALE ?? 0.8)
const PAD = 20
const ATLAS_W = 2048
const QUALITY = Number(process.env.SCULPT_Q ?? 62)

const jobs = {
  stork: { make: M.storkBody },
  wing: { make: M.storkWing, pivot: [130, 120] },
  hoaSua: { make: M.hoaSua },
  banana: { make: M.bananaLeaf },
  rice: { make: M.rice },
}

function downscale(src, w, h, s) {
  const W = Math.round(w * s), H = Math.round(h * s)
  const out = new Float32Array(W * H)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      // Box filter over the source pixels this one covers.
      const x0 = x / s, x1 = (x + 1) / s, y0 = y / s, y1 = (y + 1) / s
      let a = 0, n = 0
      for (let yy = Math.floor(y0); yy < Math.ceil(y1); yy++)
        for (let xx = Math.floor(x0); xx < Math.ceil(x1); xx++) {
          a += src[Math.min(h - 1, yy) * w + Math.min(w - 1, xx)]
          n++
        }
      out[y * W + x] = a / n
    }
  return { z: out, w: W, h: H }
}

const sprites = []
for (const [name, job] of Object.entries(jobs)) {
  const f = job.make()
  const soft = blur(f.z, f.w, f.h, 0.9)
  const d = downscale(soft, f.w, f.h, SCALE)
  // Pad, so the contact shade and the filtering never reach a neighbour.
  const w = d.w + PAD * 2, h = d.h + PAD * 2
  const z = new Float32Array(w * h)
  for (let y = 0; y < d.h; y++) z.set(d.z.subarray(y * d.w, (y + 1) * d.w), (y + PAD) * w + PAD)
  let hmax = 0
  for (const v of z) hmax = Math.max(hmax, v)
  const ao = contact(z, w, h, 6 * SCALE, 1.6, hmax * 0.35)
  sprites.push({ name, w, h, z, ao, zmax: hmax, hmax: hmax * SCALE, pivot: job.pivot ? [job.pivot[0] * SCALE + PAD, job.pivot[1] * SCALE + PAD] : null })
}

// Shelf packing, tallest first.
let x = 0, y = 0, shelf = 0
for (const s of [...sprites].sort((a, b) => b.h - a.h)) {
  if (x + s.w > ATLAS_W) {
    x = 0
    y += shelf
    shelf = 0
  }
  s.x = x
  s.y = y
  x += s.w
  shelf = Math.max(shelf, s.h)
}
const H = y + shelf
const rgb = Buffer.alloc(ATLAS_W * H * 3)
const r = rng(11)
for (const s of sprites)
  for (let j = 0; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const k = j * s.w + i
      const o = ((s.y + j) * ATLAS_W + s.x + i) * 3
      const dither = () => r() - r()
      rgb[o] = Math.max(0, Math.min(255, Math.round((s.z[k] / s.zmax) * 255 + dither())))
      rgb[o + 1] = Math.max(0, Math.min(255, Math.round(((s.ao[k] - 0.45) / 0.55) * 255 + dither())))
      rgb[o + 2] = 0
    }

const info = await sharp(rgb, { raw: { width: ATLAS_W, height: H, channels: 3 } })
  .avif({ quality: QUALITY, chromaSubsampling: '4:4:4', effort: 9 })
  .toFile('public/hero/sculpt.avif')
console.log('atlas', ATLAS_W, H, (info.size / 1024).toFixed(1) + ' KB')

const manifest = {
  src: '/hero/sculpt.avif',
  width: ATLAS_W,
  height: H,
  /** Sprite pixels per sculpted pixel. `hmax` is the top of each sprite, in sprite pixels. */
  scale: SCALE,
  sprites: Object.fromEntries(
    sprites.map((s) => [s.name, { x: s.x, y: s.y, w: s.w, h: s.h, hmax: +s.hmax.toFixed(2), ...(s.pivot ? { pivot: s.pivot.map((v) => +v.toFixed(1)) } : {}) }]),
  ),
}
writeFileSync(
  'lib/relief/variants/d/atlas.ts',
  `// Written by scripts/sculpt/make.mjs (D-059). Do not edit by hand.\n\nexport const ATLAS = ${JSON.stringify(manifest, null, 2)} as const\n\nexport type SpriteName = keyof typeof ATLAS.sprites\n`,
)
