// The sheet of the press intro (D-065) as it turns over: a strip of paper
// bent around a vertical axis, cut in flat strips. Pure geometry, so the
// whole turn is worked out once and handed to the compositor as keyframes.

export interface StripFrame {
  /** Where the strip's left edge sits, CSS px from the sheet's resting left. */
  x: number
  /** Its height over the block, CSS px, toward the eye. */
  z: number
  /** How far it has turned: 0 on its face, π on its back. */
  angle: number
}

export interface SheetOptions {
  /** Width of the sheet, CSS px. */
  width: number
  strips: number
  steps: number
  /** How far the leading (right) edge is ahead, as a share of the turn. */
  lag: number
  ease: (t: number) => number
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/**
 * Every strip at every step, `[strip][step]`. The right edge lifts first and
 * swings over toward the eye; the left edge never leaves the block (z = 0)
 * and slides across it, so the sheet turns in place around its own middle and
 * ends exactly where it started, the other side up.
 */
export function sheetFrames({ width, strips, steps, lag, ease }: SheetOptions): StripFrame[][] {
  const w = width / strips
  const out: StripFrame[][] = Array.from({ length: strips }, () => [])
  for (let s = 0; s <= steps; s++) {
    const t = (s / steps) * (1 + lag)
    const row: StripFrame[] = []
    let x = 0
    let z = 0
    let middle = 0
    for (let i = 0; i < strips; i++) {
      const ahead = strips > 1 ? i / (strips - 1) : 1
      const angle = Math.PI * ease(clamp01(t - lag * (1 - ahead)))
      row.push({ x, z, angle })
      const dx = w * Math.cos(angle)
      middle += x + dx / 2
      x += dx
      z += w * Math.sin(angle)
    }
    const shift = width / 2 - middle / strips
    row.forEach((f, i) => out[i].push({ ...f, x: f.x + shift }))
  }
  return out
}

/** Shade on the side in view, 0 to 1 of its darkest: none lying flat, the
 *  most standing on its edge, where the raking light only grazes it. */
export function shadeOf(angle: number): number {
  return Math.sin(angle) ** 1.5
}
