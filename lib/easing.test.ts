import { describe, expect, it } from 'vitest'
import { ease } from './motion'
import { cubicBezier } from './easing'

describe('cubicBezier', () => {
  it('is linear for the linear curve', () => {
    const f = cubicBezier(0, 0, 1, 1)
    for (const t of [0.1, 0.5, 0.9]) expect(f(t)).toBeCloseTo(t, 5)
  })

  it('starts at 0, ends at 1, and stays monotonic for the page curve', () => {
    const f = cubicBezier(...ease.page)
    expect(f(0)).toBe(0)
    expect(f(1)).toBe(1)
    expect(f(0.5)).toBeCloseTo(0.5, 3)
    let prev = 0
    for (let t = 0.01; t < 1; t += 0.01) {
      const v = f(t)
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = v
    }
  })

  it('matches known values of the CSS ease curve', () => {
    // cubic-bezier(0.25, 0.1, 0.25, 1), the CSS `ease`.
    const f = cubicBezier(0.25, 0.1, 0.25, 1)
    expect(f(0.25)).toBeCloseTo(0.41, 2)
    expect(f(0.5)).toBeCloseTo(0.8, 2)
  })
})
