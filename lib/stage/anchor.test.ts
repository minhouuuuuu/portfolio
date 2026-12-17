import { describe, expect, it } from 'vitest'
import { canvasHeight, deviceRect, GUARD, nextTop, OVERSCAN } from './anchor'

const vh = 800
const margin = vh * OVERSCAN
const height = canvasHeight(vh, 10_000)

describe('canvasHeight', () => {
  it('covers the viewport and both margins', () => {
    expect(height).toBe(vh * (1 + 2 * OVERSCAN))
  })

  it('never makes the page longer', () => {
    expect(canvasHeight(vh, 900)).toBe(900)
  })
})

describe('nextTop', () => {
  const at = (scrollY: number, top: number, docH = 10_000) => nextTop({ scrollY, viewportH: vh, docH, height, top })

  it('stays at the top of the page while the margin below lasts', () => {
    expect(at(0, 0)).toBeNull()
    expect(at(margin * (1 + GUARD) - 1, 0)).toBeNull()
  })

  it('moves once the viewport eats half of the margin below', () => {
    const scrollY = margin * (1 + GUARD) + 1
    expect(at(scrollY, 0)).toBe(Math.round(scrollY - margin))
  })

  it('moves back once the viewport eats half of the margin above', () => {
    expect(at(2000, 2000 - margin)).toBeNull()
    expect(at(2000, 2000 - margin * GUARD + 1)).toBe(2000 - margin)
  })

  it('jumps straight to an anchor link far down the page', () => {
    expect(at(6000, 0)).toBe(6000 - margin)
  })

  it('stops at the bottom of the page', () => {
    const docH = 3000
    expect(at(docH - vh, 0, docH)).toBe(docH - height)
    expect(at(docH - vh, docH - height, docH)).toBeNull()
  })

  it('comes back inside when the page gets shorter', () => {
    expect(at(0, 2500, 3000)).toBe(0)
  })

  it('never moves on a page shorter than the canvas', () => {
    expect(nextTop({ scrollY: 50, viewportH: vh, docH: 900, height: 900, top: 0 })).toBeNull()
  })
})

describe('deviceRect', () => {
  it('turns document CSS px into buffer px, bottom-up', () => {
    expect(deviceRect({ x: 0, y: 100, width: 400, height: 300 }, 0, 2, 2400)).toEqual({ x: 0, y: 1600, width: 800, height: 600 })
  })

  it('places the view relative to the top of the canvas', () => {
    expect(deviceRect({ x: 10, y: 1100, width: 100, height: 100 }, 1000, 1, 1200)).toEqual({ x: 10, y: 1000, width: 100, height: 100 })
  })

  it('keeps touching views touching at a fractional pixel ratio', () => {
    const a = deviceRect({ x: 0, y: 0, width: 100, height: 33.3 }, 0, 1.5, 300)
    const b = deviceRect({ x: 0, y: 33.3, width: 100, height: 33.3 }, 0, 1.5, 300)
    expect(a.y).toBe(b.y + b.height)
  })
})
