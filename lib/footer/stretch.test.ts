import { describe, expect, it } from 'vitest'
import { stretchProgress, stretchSource } from './stretch'

// The band of the H (lib/motion.ts), from the top of the line, in em.
const STRETCH_CUT = 1.0115 - 0.49 - 0.01
const STRETCH_BAND = 0.02
const at = (y: number, x: number) => stretchSource(y, x, STRETCH_CUT, STRETCH_BAND)

describe('the stretch, backwards', () => {
  it('leaves the top of the glyph where it is', () => {
    expect(at(0.5, 1)).toBe(0.5)
    expect(at(STRETCH_CUT - 0.001, 1)).toBeCloseTo(STRETCH_CUT - 0.001)
  })

  it('maps the drawn-out band back onto the thin one, continuously', () => {
    const x = 0.8
    expect(at(STRETCH_CUT, x)).toBeCloseTo(STRETCH_CUT)
    expect(at(STRETCH_CUT + (STRETCH_BAND + x) / 2, x)).toBeCloseTo(STRETCH_CUT + STRETCH_BAND / 2)
    const end = STRETCH_CUT + STRETCH_BAND + x
    expect(at(end - 1e-6, x)).toBeCloseTo(at(end, x), 4)
  })

  it('moves the foot down by the stretch', () => {
    expect(at(2, 0.5)).toBeCloseTo(1.5)
  })

  it('is the identity without a stretch', () => {
    for (const y of [0, 0.8, 1, 1.3]) expect(at(y, 0)).toBe(y)
  })
})

describe('stretch progress', () => {
  it('runs from the name entering to the bottom of the page', () => {
    expect(stretchProgress(0, 100, 300)).toBe(0)
    expect(stretchProgress(200, 100, 300)).toBe(0.5)
    expect(stretchProgress(400, 100, 300)).toBe(1)
    expect(stretchProgress(0, 300, 300)).toBe(1)
  })
})
