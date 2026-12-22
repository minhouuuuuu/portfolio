import { describe, expect, it } from 'vitest'
import { clampLength, coverUv, differenceInk, layerOffsets, lerpRect, panShift, parallaxOffset, parseRgb, type Rgb } from './geometry'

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

describe('layerOffsets', () => {
  const base = { height: 200, viewportH: 800, media: 0.05, mediaMax: 12 }

  it('rests when the card is centred', () => {
    const o = layerOffsets({ ...base, docTop: 1300, scrollY: 1000 })
    expect(o.media).toBeCloseTo(0)
    expect(o.pan).toBeCloseTo(0)
  })

  it('lets the box trail its card, never past its limit', () => {
    expect(layerOffsets({ ...base, docTop: 1400, scrollY: 1000 }).media).toBeCloseTo(5)
    expect(layerOffsets({ ...base, docTop: 1700, scrollY: 1000 }).media).toBe(12)
    expect(layerOffsets({ ...base, docTop: 0, scrollY: 1000 }).media).toBe(-12)
  })

  it('pans the photo from -1 at the bottom edge to 1 at the top edge', () => {
    // Card top at the viewport bottom: its centre is reach px below the centre.
    expect(layerOffsets({ ...base, docTop: 1800, scrollY: 1000 }).pan).toBeCloseTo(-1)
    expect(layerOffsets({ ...base, docTop: 800, scrollY: 1000 }).pan).toBeCloseTo(1)
    expect(layerOffsets({ ...base, docTop: 9000, scrollY: 0 }).pan).toBe(-1)
  })
})

describe('panShift', () => {
  it('keeps the zoomed photo covering its box', () => {
    expect(panShift(1, 1.12)).toBeCloseTo(0.06)
    expect(panShift(-1, 1.12)).toBeCloseTo(-0.06)
    expect(panShift(0, 1.12)).toBe(0)
  })
})

describe('the flying title', () => {
  const blend = (a: Rgb, b: Rgb) => a.map((v, i) => Math.abs(v - b[i]))

  it.each([
    ['on paper', [14, 14, 12], [234, 232, 227]],
    ['Backstage', [240, 237, 232], [5, 5, 5]],
  ] as [string, Rgb, Rgb][])('is exactly the ink %s', (_, ink, paper) => {
    expect(blend(differenceInk(ink, paper), paper)).toEqual([...ink])
  })

  it('turns light over a dark photo', () => {
    const over = blend(differenceInk([14, 14, 12], [234, 232, 227]), [20, 18, 16])
    expect(Math.min(...over)).toBeGreaterThan(180)
  })

  it('reads the colours a browser gives, and nothing see-through', () => {
    expect(parseRgb(' #eae8e3')).toEqual([234, 232, 227])
    expect(parseRgb('rgb(14, 14, 12)')).toEqual([14, 14, 12])
    expect(parseRgb('rgba(14, 14, 12, 0.5)')).toBeNull()
    expect(parseRgb('rgb(14 14 12 / 0.5)')).toBeNull()
  })
})
