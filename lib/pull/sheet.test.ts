import { describe, expect, it } from 'vitest'
import { cubicBezier } from '@/lib/easing'
import { pullIntro } from '@/lib/motion'
import { shadeOf, sheetFrames } from './sheet'

const width = 1440
const strips = pullIntro.strips.wide
const steps = pullIntro.steps
const w = width / strips
const frames = sheetFrames({ width, strips, steps, lag: pullIntro.lag, ease: cubicBezier(...pullIntro.turnEase) })
const end = (i: number, s: number) => {
  const f = frames[i][s]
  return { x: f.x + w * Math.cos(f.angle), z: f.z + w * Math.sin(f.angle) }
}

describe('sheetFrames', () => {
  it('starts flat on the block, in place', () => {
    frames.forEach((strip, i) => {
      expect(strip[0].x).toBeCloseTo(i * w)
      expect(strip[0].z).toBeCloseTo(0)
      expect(strip[0].angle).toBe(0)
    })
  })

  it('ends flat in the same place, the other side up', () => {
    frames.forEach((strip, i) => {
      const last = strip[steps]
      expect(last.x).toBeCloseTo(width - i * w)
      expect(last.z).toBeCloseTo(0)
      expect(last.angle).toBeCloseTo(Math.PI)
    })
  })

  it('stays one sheet: each strip starts where the one before ends', () => {
    for (let s = 0; s <= steps; s++)
      for (let i = 1; i < strips; i++) {
        expect(frames[i][s].x).toBeCloseTo(end(i - 1, s).x)
        expect(frames[i][s].z).toBeCloseTo(end(i - 1, s).z)
      }
  })

  it('never goes through the block, and never as close as the eye', () => {
    for (let s = 0; s <= steps; s++)
      for (let i = 0; i < strips; i++) {
        expect(end(i, s).z).toBeGreaterThanOrEqual(-1e-6)
        expect(end(i, s).z).toBeLessThan(width * pullIntro.perspective)
      }
  })

  it('lifts the right edge first', () => {
    const s = Math.round(steps * 0.4)
    for (let i = 1; i < strips; i++) expect(frames[i][s].angle).toBeGreaterThanOrEqual(frames[i - 1][s].angle)
    expect(frames[strips - 1][s].angle).toBeGreaterThan(frames[0][s].angle)
  })
})

it('shades the sheet on its edge and not when it lies flat', () => {
  expect(shadeOf(0)).toBe(0)
  expect(shadeOf(Math.PI)).toBeCloseTo(0)
  expect(shadeOf(Math.PI / 2)).toBe(1)
})
