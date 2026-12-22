import { describe, expect, it } from 'vitest'
import { errataPile, magnet } from '../motion'
import { magnetOffset, pileState, pressTilt } from './math'

const box = { left: 100, top: 100, width: 200, height: 40 }

describe('magnetOffset', () => {
  it('is still with the pointer at the centre', () => {
    const o = magnetOffset(box, 200, 120, magnet)
    expect(o.shape.map(Math.abs)).toEqual([0, 0])
    expect(o.label.map(Math.abs)).toEqual([0, 0])
  })

  it('leans toward the pointer, the label within its own limit', () => {
    const o = magnetOffset(box, 220, 130, magnet)
    expect(o.shape[0]).toBeCloseTo(20 * magnet.pull)
    expect(o.shape[1]).toBeCloseTo(10 * magnet.pull)
    expect(o.label[0]).toBeCloseTo(20 * magnet.labelPull)
  })

  it('never goes past its limits', () => {
    const o = magnetOffset(box, 2000, -2000, magnet)
    expect(o.shape).toEqual([magnet.max, -magnet.max])
    expect(o.label).toEqual([magnet.labelMax, -magnet.labelMax])
  })
})

describe('pressTilt', () => {
  it('sinks the side under the pointer', () => {
    expect(pressTilt(box, 300, 140, 3)).toEqual({ rx: -3, ry: 3 })
    expect(pressTilt(box, 100, 100, 3)).toEqual({ rx: 3, ry: -3 })
    const c = pressTilt(box, 200, 120, 3)
    expect(Math.abs(c.rx) + Math.abs(c.ry)).toBe(0)
  })
})

describe('pileState', () => {
  it('leaves a lone sheet flat and at full ink once landed', () => {
    expect(pileState([1], errataPile)).toEqual([{ tilt: 0, scale: 1, ink: 1, lift: 0 }])
  })

  it('tips an incoming sheet and sinks the ones under it', () => {
    const [a, b, c] = pileState([1, 1, 0.5], { ...errataPile, inkFrom: 0.5, inkTo: 1 })
    expect(c.tilt).toBeCloseTo(errataPile.tilt / 2)
    expect(b.scale).toBeCloseTo(1 - 0.5 * errataPile.scaleStep)
    expect(a.scale).toBeCloseTo(1 - 1.5 * errataPile.scaleStep)
    expect(a.ink).toBeCloseTo(errataPile.dim)
    expect(b.ink).toBeCloseTo(1 - 0.5 * (1 - errataPile.dim))
    expect(c.ink).toBeCloseTo(errataPile.dim)
  })

  it('inks a sheet in as it lands', () => {
    expect(pileState([0], errataPile)[0].ink).toBeCloseTo(errataPile.dim)
    const mid = (errataPile.inkFrom + errataPile.inkTo) / 2
    expect(pileState([mid], errataPile)[0].ink).toBeCloseTo(errataPile.dim + (1 - errataPile.dim) / 2)
    expect(pileState([errataPile.inkTo], errataPile)[0].ink).toBe(1)
  })
})
