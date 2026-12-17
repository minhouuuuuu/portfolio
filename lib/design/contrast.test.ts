import { describe, expect, it } from 'vitest'
import { contrastRatio, parseColor } from './contrast'
import { backstage, color, contrastPairs, minRatio } from './tokens'

describe('contrastRatio', () => {
  it('matches the ratios measured in ART_DIRECTION §3', () => {
    expect(contrastRatio(color.ink, color.paper)).toBeCloseTo(15.78, 2)
    expect(contrastRatio(color.ink, color['paper-raised'])).toBeCloseTo(17.4, 1)
    expect(contrastRatio(color['ink-muted'], color.paper)).toBeCloseTo(6.2, 1)
    expect(contrastRatio(color.seal, color.paper)).toBeCloseTo(4.51, 2)
    expect(contrastRatio(color['paper-raised'], color.seal)).toBeCloseTo(4.97, 2)
  })

  it('composites a translucent colour over its background first', () => {
    expect(contrastRatio(color['control-border'], color.paper)).toBeCloseTo(3.46, 2)
    expect(contrastRatio(color.rule, color.paper)).toBeCloseTo(1.28, 2)
  })

  it('reads hex and space-separated rgb()', () => {
    expect(parseColor('#c8ff00')).toEqual({ r: 200, g: 255, b: 0, a: 1 })
    expect(parseColor('rgb(14 14 12 / 0.5)')).toEqual({ r: 14, g: 14, b: 12, a: 0.5 })
  })
})

describe('token contrast', () => {
  for (const [theme, palette] of [
    ['paper', color],
    ['backstage', backstage],
  ] as const) {
    for (const { fg, bg, use } of contrastPairs) {
      it(`${theme}: ${fg} on ${bg} passes for ${use}`, () => {
        expect(contrastRatio(palette[fg], palette[bg])).toBeGreaterThanOrEqual(minRatio[use])
      })
    }
  }
})
