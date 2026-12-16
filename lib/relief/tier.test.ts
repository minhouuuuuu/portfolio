import { describe, expect, it } from 'vitest'
import { parseTierParam, renderDpr, resolveTier, settingsForTier } from './tier'

describe('resolveTier', () => {
  it('lets the URL override win over everything else', () => {
    expect(resolveTier({ override: 'high', saveData: true, gpu: { tier: 0, type: 'BLOCKLISTED' } })).toBe('high')
  })

  it('drops to low when the visitor asked to save data', () => {
    expect(resolveTier({ override: null, saveData: true, gpu: { tier: 3, type: 'BENCHMARK' } })).toBe('low')
  })

  it('maps detect-gpu benchmark tiers to render tiers', () => {
    const at = (tier: number) => resolveTier({ override: null, saveData: false, gpu: { tier, type: 'BENCHMARK' } })
    expect([0, 1, 2, 3].map(at)).toEqual(['low', 'low', 'mid', 'high'])
  })

  it('goes low when WebGL is missing or the GPU is blocklisted', () => {
    expect(resolveTier({ override: null, saveData: false, gpu: { tier: 1, type: 'WEBGL_UNSUPPORTED' } })).toBe('low')
    expect(resolveTier({ override: null, saveData: false, gpu: { tier: 2, type: 'BLOCKLISTED' } })).toBe('low')
  })

  it('assumes mid when the GPU is unknown to the benchmarks or detection failed', () => {
    expect(resolveTier({ override: null, saveData: false, gpu: { tier: 1, type: 'FALLBACK' } })).toBe('mid')
    expect(resolveTier({ override: null, saveData: false, gpu: null })).toBe('mid')
  })
})

describe('settingsForTier', () => {
  it('renders no WebGL on low', () => {
    expect(settingsForTier('low').webgl).toBe(false)
  })

  it('caps the pixel ratio at 1.5 on mid and 2 on high', () => {
    expect(settingsForTier('mid').maxDpr).toBe(1.5)
    expect(settingsForTier('high').maxDpr).toBe(2)
  })

  it('keeps parallax occlusion mapping for high only', () => {
    expect(settingsForTier('mid').pom).toBe(false)
    expect(settingsForTier('high').pom).toBe(true)
  })

  it('computes the heightmap at a lower resolution on mid than on high', () => {
    expect(settingsForTier('mid').heightmapScale).toBeLessThan(settingsForTier('high').heightmapScale)
  })
})

describe('renderDpr', () => {
  it('never exceeds the device ratio or the tier cap', () => {
    expect(renderDpr(3, 'high')).toBe(2)
    expect(renderDpr(3, 'mid')).toBe(1.5)
    expect(renderDpr(1, 'high')).toBe(1)
  })
})

describe('parseTierParam', () => {
  it('reads ?tier= and ignores anything else', () => {
    expect(parseTierParam('?tier=low')).toBe('low')
    expect(parseTierParam('?font=newsreader&tier=high')).toBe('high')
    expect(parseTierParam('?tier=ultra')).toBe(null)
    expect(parseTierParam('')).toBe(null)
  })
})
