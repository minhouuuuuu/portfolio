import { describe, expect, it } from 'vitest'
import { Spring } from './spring'
import { spring as presets } from '@/lib/motion'

/** Runs a spring at 120 Hz and returns every value it went through. */
function run(s: Spring, seconds: number, dt = 1 / 120) {
  const values: number[] = []
  for (let t = 0; t < seconds; t += dt) {
    s.step(dt)
    values.push(s.value)
  }
  return values
}

describe('Spring', () => {
  it('never overshoots with a damping ratio of 1', () => {
    const s = new Spring(presets.default, 0)
    s.setTarget(1)
    const values = run(s, 2)
    expect(Math.max(...values)).toBeLessThanOrEqual(1)
    expect(values.at(-1)).toBe(1)
    expect(s.settled).toBe(true)
  })

  it('overshoots once with a damping ratio of 0.8, then settles', () => {
    const s = new Spring(presets.release, 0)
    s.setTarget(1)
    const values = run(s, 3)
    expect(Math.max(...values)).toBeGreaterThan(1.005)
    expect(values.at(-1)).toBe(1)
  })

  it('reaches the target within about 1.5 times its response', () => {
    const s = new Spring(presets.light, 0)
    s.setTarget(1)
    run(s, presets.light.response * 1.5)
    expect(Math.abs(1 - s.value)).toBeLessThan(0.01)
  })

  it('keeps the gesture velocity when released at the target', () => {
    const s = new Spring(presets.release, 0)
    s.setTarget(0, 8)
    s.step(1 / 60)
    expect(s.value).toBeGreaterThan(0)
    run(s, 3)
    expect(s.value).toBe(0)
  })

  it('gives the same result for one long step as for many short ones', () => {
    const a = new Spring(presets.seal, 0)
    const b = new Spring(presets.seal, 0)
    a.setTarget(1)
    b.setTarget(1)
    a.step(0.1)
    run(b, 0.1, 0.1 / 50)
    expect(a.value).toBeCloseTo(b.value, 6)
    expect(a.velocity).toBeCloseTo(b.velocity, 4)
  })

  it('carries its motion through a retarget instead of jumping', () => {
    const s = new Spring(presets.move, 0)
    s.setTarget(1)
    s.step(0.1)
    const before = s.value
    s.setTarget(-1)
    expect(s.value).toBe(before)
    expect(s.velocity).toBeGreaterThan(0)
  })
})
