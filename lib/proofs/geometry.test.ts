import { describe, expect, it } from 'vitest'
import { clampLength, coverUv, lerpRect, parallaxOffset } from './geometry'

describe('parallaxOffset', () => {
  const base = { height: 200, viewportH: 800, factor: 0.1 }

  it('is zero when the card is centred in the viewport', () => {
    expect(parallaxOffset({ ...base, docTop: 1300, scrollY: 1000 })).toBeCloseTo(0)
  })

  it('lifts a card below the centre and lowers one above it', () => {
    expect(parallaxOffset({ ...base, docTop: 1700, scrollY: 1000 })).toBeCloseTo(-40)
    expect(parallaxOffset({ ...base, docTop: 900, scrollY: 1000 })).toBeCloseTo(40)
  })

  it('does not move a card at depth 0', () => {
    expect(parallaxOffset({ ...base, docTop: 5000, scrollY: 0, factor: 0 })).toBeCloseTo(0)
  })
})

describe('coverUv', () => {
  it('cuts the sides of a wider image', () => {
    const { scale, offset } = coverUv(400, 100, 200, 100)
    expect(scale[0]).toBeCloseTo(0.5)
    expect(scale[1]).toBe(1)
    expect(offset[0]).toBeCloseTo(0.25)
  })

  it('cuts the top and bottom of a taller image', () => {
    const { scale, offset } = coverUv(100, 400, 100, 100)
    expect(scale).toEqual([1, 0.25])
    expect(offset).toEqual([0, 0.375])
  })

  it('shows the whole image when the ratios match, and survives empty sizes', () => {
    expect(coverUv(300, 200, 150, 100)).toEqual({ scale: [1, 1], offset: [0, 0] })
    expect(coverUv(0, 200, 150, 100)).toEqual({ scale: [1, 1], offset: [0, 0] })
  })
})

describe('clampLength', () => {
  it('keeps short vectors and shortens long ones along their direction', () => {
    expect(clampLength(3, 4, 10)).toEqual([3, 4])
    const [x, y] = clampLength(30, 40, 5)
    expect(x).toBeCloseTo(3)
    expect(y).toBeCloseTo(4)
  })
})

describe('lerpRect', () => {
  it('goes from one rect to the other', () => {
    const a = { x: 0, y: 0, width: 100, height: 50 }
    const b = { x: 100, y: 200, width: 300, height: 150 }
    expect(lerpRect(a, b, 0)).toEqual(a)
    expect(lerpRect(a, b, 1)).toEqual(b)
    expect(lerpRect(a, b, 0.5)).toEqual({ x: 50, y: 100, width: 200, height: 100 })
  })
})
