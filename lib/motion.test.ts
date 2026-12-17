import { describe, expect, it } from 'vitest'
import { Spring } from './relief/spring'
import { cssMotionVars, duration, ease, easeCss, pressScale, spring, toMotion } from './motion'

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

  it('fades in 200 ms under reduced motion (ART_DIRECTION §7)', () => {
    expect(duration.fadeReduced).toBe(0.2)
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

describe('toMotion', () => {
  it('turns a preset into the stiffness and damping of the same spring', () => {
    for (const preset of Object.values(spring)) {
      const t = toMotion(preset)
      expect(t.type).toBe('spring')
      expect(t.mass).toBe(1)
      // Apple's parameters: natural frequency 2π / response, damping ratio as given.
      expect(Math.sqrt(t.stiffness)).toBeCloseTo((2 * Math.PI) / preset.response, 10)
      expect(t.damping / (2 * Math.sqrt(t.stiffness))).toBeCloseTo(preset.damping, 10)
    }
  })

  it('follows the same curve as lib/relief/spring.ts', () => {
    // Motion integrates x'' = -k x - c v; small Euler steps stand in for it.
    for (const preset of [spring.default, spring.release]) {
      const { stiffness: k, damping: c } = toMotion(preset)
      const ours = new Spring(preset, 0)
      ours.setTarget(1)
      let x = -1
      let v = 0
      const dt = 1 / 6000
      for (let i = 1; i <= 3000; i++) {
        v += (-k * x - c * v) * dt
        x += v * dt
        if (i % 300 === 0) {
          ours.step(300 * dt)
          expect(ours.value - 1).toBeCloseTo(x, 2)
        }
      }
    }
  })
})

describe('cssMotionVars', () => {
  it('hands the CSS the same easings and durations', () => {
    const vars = cssMotionVars()
    expect(vars['--motion-ease-reveal']).toBe(easeCss.reveal)
    expect(vars['--motion-ease-page']).toBe(easeCss.page)
    for (const [name, seconds] of Object.entries(duration)) expect(vars[`--motion-${name}`], name).toBe(`${seconds}s`)
    expect(vars['--motion-press-scale']).toBe(String(pressScale))
  })
})
