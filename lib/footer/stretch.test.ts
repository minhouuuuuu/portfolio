import { describe, expect, it } from 'vitest'
import { STRETCH_BAND, STRETCH_CUT, stretchProgress, stretchSource } from './stretch'

describe('the stretch, backwards', () => {
  it('leaves the top of the glyph where it is', () => {
    expect(stretchSource(0.5, 1)).toBe(0.5)
    expect(stretchSource(STRETCH_CUT - 0.001, 1)).toBeCloseTo(STRETCH_CUT - 0.001)
  })

  it('maps the drawn-out band back onto the thin one, continuously', () => {
    const x = 0.8
    expect(stretchSource(STRETCH_CUT, x)).toBeCloseTo(STRETCH_CUT)
    expect(stretchSource(STRETCH_CUT + (STRETCH_BAND + x) / 2, x)).toBeCloseTo(STRETCH_CUT + STRETCH_BAND / 2)
    const end = STRETCH_CUT + STRETCH_BAND + x
    expect(stretchSource(end - 1e-6, x)).toBeCloseTo(stretchSource(end, x), 4)
  })

  it('moves the foot down by the stretch', () => {
    expect(stretchSource(2, 0.5)).toBeCloseTo(1.5)
  })

  it('is the identity without a stretch', () => {
    for (const y of [0, 0.8, 1, 1.3]) expect(stretchSource(y, 0)).toBe(y)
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
