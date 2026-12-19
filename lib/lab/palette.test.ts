import { describe, expect, it } from 'vitest'
import { hexNumber, paperPalette, rgb, rgba } from './palette'

describe('the lab palette', () => {
  it('reads hex colours', () => {
    expect(rgb('#c2341f')).toEqual({ r: 194, g: 52, b: 31 })
    expect(rgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(rgba('#0e0e0c', 0.15)).toBe('rgba(14,14,12,0.15)')
    expect(hexNumber('#eae8e3')).toBe(0xeae8e3)
  })

  it('prints on the site’s paper', () => {
    const p = paperPalette()
    expect([p.paper, p.ink, p.seal]).toEqual(['#eae8e3', '#0e0e0c', '#c2341f'])
  })
})
