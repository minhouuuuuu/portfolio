// Writes public/textures/ink-mask.png: the sprite of the Foreword's ink
// reveal (lib/motion.ts, inkReveal). Each frame is the same noise field cut
// at a rising threshold, so the ink spreads from the left along the paper's
// fibres instead of wiping in a straight edge. Black, with the ink in alpha.
//
//   node scripts/make-ink-mask.mjs
//
// No image library: the PNG is written by hand (one IDAT, filter 0).

import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

const FRAMES = 16 // inkReveal.frames
const W = 192
const H = 32

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

function vnoise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash(xi, yi)
  const b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1)
  const d = hash(xi + 1, yi + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

// Fibres run along the line: the noise is stretched horizontally.
function fbm(x, y) {
  let v = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < 4; i++) {
    v += amp * vnoise((x * f) / 14, (y * f) / 5)
    f *= 2
    amp *= 0.5
  }
  return v / 0.9375
}

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const width = W * FRAMES
const rows = []
for (let y = 0; y < H; y++) {
  const row = Buffer.alloc(1 + width * 2) // filter byte, then gray + alpha
  for (let f = 0; f < FRAMES; f++) {
    const t = f / (FRAMES - 1)
    const threshold = t * 1.3 - 0.15
    for (let x = 0; x < W; x++) {
      const value = (x / W) * 0.65 + fbm(x, y) * 0.35
      const alpha = smoothstep(threshold + 0.03, threshold - 0.03, value)
      const o = 1 + (f * W + x) * 2
      row[o] = 0
      row[o + 1] = Math.round(alpha * 255)
    }
  }
  rows.push(row)
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc32(buf) {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(width, 0)
ihdr.writeUInt32BE(H, 4)
ihdr[8] = 8 // bit depth
ihdr[9] = 4 // gray + alpha
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])

const out = fileURLToPath(new URL('../public/textures/ink-mask.png', import.meta.url))
writeFileSync(out, png)
console.log(`${out}: ${width}×${H}, ${(png.length / 1024).toFixed(1)} KB`)
