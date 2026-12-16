import { describe, expect, it } from 'vitest'
import { signedDistanceField } from './edt'

/** Builds a coverage grid (0 = paper, 1 = glyph) from a predicate. */
function grid(w: number, h: number, inside: (x: number, y: number) => number) {
  const a = new Float32Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = inside(x, y)
  return a
}

/** The same definition, computed the slow way: nearest source, squared offset included. */
function bruteForce(alpha: Float32Array, w: number, h: number) {
  const INF = 1e20
  const outerSrc = Array.from(alpha, (a) => (a === 1 ? 0 : a === 0 ? INF : Math.max(0, 0.5 - a) ** 2))
  const innerSrc = Array.from(alpha, (a) => (a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2))
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let o = INF
      let i = INF
      for (let qy = 0; qy < h; qy++) {
        for (let qx = 0; qx < w; qx++) {
          const d2 = (x - qx) ** 2 + (y - qy) ** 2
          o = Math.min(o, d2 + outerSrc[qy * w + qx])
          i = Math.min(i, d2 + innerSrc[qy * w + qx])
        }
      }
      out[y * w + x] = Math.sqrt(o) - Math.sqrt(i)
    }
  }
  return out
}

describe('signedDistanceField', () => {
  it('is negative inside the glyph and positive on the paper, crossing zero on the edge', () => {
    const w = 20
    const h = 6
    const sdf = signedDistanceField(grid(w, h, (x) => (x < 10 ? 1 : 0)), w, h)
    const row = (y: number) => Array.from(sdf.slice(y * w, y * w + w))
    expect(row(3)[9]).toBe(-1)
    expect(row(3)[10]).toBe(1)
    expect(row(3)[15]).toBe(6)
    expect(row(3)[3]).toBe(-7)
  })

  it('puts a half-covered pixel exactly on the edge', () => {
    const w = 9
    const h = 3
    const sdf = signedDistanceField(grid(w, h, (x) => (x < 4 ? 1 : x === 4 ? 0.5 : 0)), w, h)
    expect(sdf[1 * w + 4]).toBe(0)
  })

  it('measures true euclidean distance, not chessboard or city-block', () => {
    const w = 21
    const h = 21
    const sdf = signedDistanceField(grid(w, h, (x, y) => (x === 10 && y === 10 ? 1 : 0)), w, h)
    // 3-4-5 triangle from the single inked pixel
    expect(sdf[14 * w + 13]).toBeCloseTo(5, 5)
  })

  it('matches a brute-force computation on an antialiased shape', () => {
    const w = 24
    const h = 18
    const alpha = grid(w, h, (x, y) => {
      const ring = Math.hypot(x - 8, y - 9)
      const disc = Math.hypot(x - 17, y - 6)
      const c = Math.max(Math.min(1, Math.max(0, 5.5 - ring)), Math.min(1, Math.max(0, 3.2 - disc)))
      return c
    })
    const fast = signedDistanceField(alpha, w, h)
    const slow = bruteForce(alpha, w, h)
    for (let k = 0; k < w * h; k++) expect(fast[k]).toBeCloseTo(slow[k], 4)
  })
})
