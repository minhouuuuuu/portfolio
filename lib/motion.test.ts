import { describe, expect, it } from 'vitest'
import { duration, ease, spring } from './motion'

// The motion tokens must stay inside the ranges of ART_DIRECTION §7.
describe('motion tokens', () => {
  it('keeps durations inside the art-direction ranges', () => {
    expect(duration.micro).toBeGreaterThanOrEqual(0.1)
    expect(duration.micro).toBeLessThanOrEqual(0.16)
    expect(duration.ui).toBeGreaterThanOrEqual(0.24)
    expect(duration.ui).toBeLessThanOrEqual(0.4)
    expect(duration.reveal).toBeGreaterThanOrEqual(0.7)
    expect(duration.reveal).toBeLessThanOrEqual(1.1)
    expect(duration.page).toBeLessThanOrEqual(0.9)
    expect(duration.stagger).toBeGreaterThanOrEqual(0.04)
    expect(duration.stagger).toBeLessThanOrEqual(0.06)
  })

  it('uses the two easings of the brief', () => {
    expect(ease.reveal).toEqual([0.16, 1, 0.3, 1])
    expect(ease.page).toEqual([0.76, 0, 0.24, 1])
  })

  it('only bounces after a gesture or a fall', () => {
    const bouncy = Object.entries(spring)
      .filter(([, s]) => s.damping < 1)
      .map(([name]) => name)
      .sort()
    expect(bouncy).toEqual(['release', 'seal'])
    for (const s of Object.values(spring)) expect([1, 0.8]).toContain(s.damping)
  })
})
