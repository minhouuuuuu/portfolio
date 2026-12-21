// The Vietnamese ASCII glow of the footer (slice S11), as pure functions:
// the still glow, the ramp of letters, and the scramble under the pointer.
// The idea is React Bits' Gradient ASCII (soft glows drawn in characters
// that scramble under the cursor); this code is written from scratch, and
// the classic ramp ` .:-=+*#%@` is replaced by Vietnamese vowels, from the
// plainest to the most loaded with diacritics (ART_DIRECTION §2).

export const RAMP = ['a', 'ă', 'â', 'đ', 'e', 'ê', 'o', 'ô', 'ơ', 'u', 'ư'] as const

/** Under this, a cell is blank paper. */
export const FLOOR = 0.12

/** A letter of the ramp for an intensity, 0 to 1; a space below the floor. */
export function letterFor(intensity: number): string {
  if (!(intensity >= FLOOR)) return ' '
  const t = Math.min(1, (intensity - FLOOR) / (1 - FLOOR))
  return RAMP[Math.min(RAMP.length - 1, Math.floor(t * RAMP.length))]
}

/** Soft glows, in shares of the grid's width and height; r in shares of its width. */
const GLOWS = [
  { x: 0.16, y: 0.42, r: 0.22, a: 0.95 },
  { x: 0.55, y: 0.92, r: 0.3, a: 0.8 },
  { x: 0.88, y: 0.3, r: 0.16, a: 0.6 },
] as const

/**
 * The still glow at a cell. `aspect` is the grid's height over its width in
 * px, so the glows stay round whatever the cell shape. A slow ripple keeps
 * the edges from reading as perfect circles.
 */
export function glowAt(col: number, row: number, cols: number, rows: number, aspect: number): number {
  const u = (col + 0.5) / cols
  const v = (row + 0.5) / rows
  let sum = 0
  for (const g of GLOWS) {
    const dx = u - g.x
    const dy = (v - g.y) * aspect
    sum += g.a * Math.exp(-(dx * dx + dy * dy) / (g.r * g.r))
  }
  const ripple = 0.06 * Math.sin(u * 23.1 + v * 7.3) * Math.sin(v * 17.9 - u * 5.1)
  return Math.max(0, Math.min(1, sum + ripple))
}

/** The still grid, one string per row. */
export function stillGrid(cols: number, rows: number, aspect: number): string[] {
  const out: string[] = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) line += letterFor(glowAt(c, r, cols, rows, aspect))
    out.push(line)
  }
  return out
}

/** A small deterministic hash, 0 to 1, for the scramble. */
export function hash3(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/**
 * A disturbed cell: a random letter around the glow it would have, wider the
 * more it is disturbed (`energy`, 0 to 1). `tick` changes `shuffleHz` times a
 * second.
 */
export function scrambled(intensity: number, energy: number, col: number, row: number, tick: number): string {
  if (energy <= 0) return letterFor(intensity)
  const jitter = (hash3(col, row, tick) - 0.5) * 2 * energy
  // Under the pointer the glow never drops to blank: the cell is lit.
  return letterFor(Math.max(FLOOR, intensity + jitter * 0.6))
}
