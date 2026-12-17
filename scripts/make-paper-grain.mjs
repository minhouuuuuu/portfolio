// Generates public/textures/paper-grain.png, the static grain of the page
// (ART_DIRECTION §4). It matches the grain the relief shader draws on the
// hero (lib/relief/shaders/relief.ts, paperAt): a fine noise of about ±1.1 %
// around the paper colour. Fibres stay in the shader: repeated in a tile they
// would show the pattern.
//
// The tile is a 4-bit palette PNG with seven levels, transparent in the
// middle: black at a low alpha darkens the paper, white lightens it. Run with
// `node scripts/make-paper-grain.mjs`; the output is the same on every run.
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const SIZE = 96
/** Peak change of luminance, relative to the paper (the shader's 0.022 / 2). */
const AMPLITUDE = 0.011
/** Steps on each side of the paper colour. */
const STEPS = 3
/** Mean of the paper's channels (#eae8e3), to size the white overlay. */
const PAPER = (0xea + 0xe8 + 0xe3) / 3

// Deterministic hash noise, so the file never changes between runs.
function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// Palette: index STEPS is the paper itself (fully transparent).
const palette = []
const alpha = []
for (let i = 0; i < 2 * STEPS + 1; i++) {
  const g = ((i - STEPS) / STEPS) * AMPLITUDE
  if (g < 0) {
    palette.push(0, 0, 0)
    alpha.push(Math.round(-g * 255))
  } else {
    palette.push(255, 255, 255)
    alpha.push(Math.round(((g * PAPER) / (255 - PAPER)) * 255))
  }
}

// Two uniform draws make a softer, centre-heavy grain, like the value noise.
const rows = []
for (let y = 0; y < SIZE; y++) {
  const row = Buffer.alloc(1 + SIZE / 2)
  for (let x = 0; x < SIZE; x += 2) {
    const level = (px) => {
      const n = (hash(px, y) + hash(px + 7919, y + 104729)) / 2
      return Math.min(2 * STEPS, Math.floor(n * (2 * STEPS + 1)))
    }
    row[1 + x / 2] = (level(x) << 4) | level(x + 1)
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
  const out = Buffer.alloc(12 + data.length)
  out.writeUInt32BE(data.length, 0)
  out.write(type, 4, 'ascii')
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(SIZE, 0)
ihdr.writeUInt32BE(SIZE, 4)
ihdr[8] = 4 // bit depth
ihdr[9] = 3 // palette
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('PLTE', Buffer.from(palette)),
  chunk('tRNS', Buffer.from(alpha)),
  chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])

const out = new URL('../public/textures/paper-grain.png', import.meta.url)
mkdirSync(new URL('.', out), { recursive: true })
writeFileSync(out, png)
console.log(`paper-grain.png: ${SIZE}×${SIZE}, ${png.length} bytes, alpha ${alpha.join(' ')}`)
