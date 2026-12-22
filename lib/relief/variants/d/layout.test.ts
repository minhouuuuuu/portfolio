import { describe, expect, it } from 'vitest'
import { bounds, compose, farWingOn, topOf, WING, wingOn, type Box } from './layout'

const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

const screens: [string, number, number, Box][] = [
  ['laptop', 1440, 900, { x: 48, y: 215, w: 497, h: 258 }],
  ['desktop', 1920, 1080, { x: 64, y: 260, w: 660, h: 340 }],
  ['tablet', 1024, 768, { x: 40, y: 190, w: 470, h: 230 }],
  ['phone', 390, 844, { x: 20, y: 330, w: 350, h: 190 }],
]

describe('the wall of sculptures', () => {
  for (const [label, W, H, name] of screens) {
    it(`keeps every sculpture off the name (${label})`, () => {
      const { still, stork } = compose(W, H, name)
      for (const p of still) expect(overlap(bounds(p), name), p.sprite).toBe(0)
      for (const a of [WING.rest, WING.up, WING.down]) {
        expect(overlap(bounds(wingOn(stork, a, 0)), name), `wing at ${a}`).toBe(0)
        expect(overlap(bounds(farWingOn(stork, a)), name), `far wing at ${a}`).toBe(0)
      }
    })

    it(`shows the stork whole and inside the hero (${label})`, () => {
      const b = bounds(compose(W, H, name).stork)
      expect(b.x).toBeGreaterThanOrEqual(0)
      expect(b.x + b.w).toBeLessThanOrEqual(W)
      expect(b.y).toBeGreaterThanOrEqual(0)
    })
  }

  it('hangs the wing from the shoulder, tip up and back when raised', () => {
    const { stork } = compose(1440, 900, screens[0][3])
    const up = bounds(wingOn(stork, WING.up, 0))
    const body = bounds(stork)
    expect(up.y).toBeLessThan(body.y)
    expect(up.x + up.w / 2).toBeLessThan(body.x + body.w * 0.75)
  })

  it('lifts the wing above the body it lies on', () => {
    const { stork } = compose(1440, 900, screens[0][3])
    expect(topOf(wingOn(stork, WING.rest, 12))).toBeGreaterThan(topOf(wingOn(stork, WING.rest, 0)))
  })
})
