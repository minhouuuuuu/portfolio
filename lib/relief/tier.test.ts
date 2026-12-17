import { describe, expect, it } from 'vitest'
import { createSlowGuard, isSoftwareRenderer, parseTierParam, renderDpr, resolveTier, settingsForTier, SLOW_FRAME_MS, SLOW_FRAMES } from './tier'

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

  it('goes low on a software renderer, whatever detect-gpu said', () => {
    const swiftshader = 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)'
    expect(resolveTier({ override: null, saveData: false, gpu: { tier: 1, type: 'FALLBACK' }, renderer: swiftshader })).toBe('low')
    expect(resolveTier({ override: null, saveData: false, gpu: null, renderer: 'llvmpipe (LLVM 15.0.7, 256 bits)' })).toBe('low')
    expect(resolveTier({ override: 'high', saveData: false, gpu: null, renderer: swiftshader })).toBe('high')
  })

  it('assumes mid when the GPU is unknown to the benchmarks or detection failed', () => {
    expect(resolveTier({ override: null, saveData: false, gpu: { tier: 1, type: 'FALLBACK' } })).toBe('mid')
    expect(resolveTier({ override: null, saveData: false, gpu: null })).toBe('mid')
  })
})

describe('isSoftwareRenderer', () => {
  it('recognises the CPU renderers of Chrome, Mesa, Windows and Apple', () => {
    for (const r of [
      'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
      'Google SwiftShader',
      'llvmpipe (LLVM 15.0.7, 256 bits)',
      'softpipe',
      'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)',
      'Apple Software Renderer',
    ])
      expect(isSoftwareRenderer(r), r).toBe(true)
  })

  it('leaves real GPUs alone', () => {
    for (const r of ['ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)', 'Adreno (TM) 619', 'Mali-G57 MC2', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)', '', null])
      expect(isSoftwareRenderer(r), String(r)).toBe(false)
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

describe('createSlowGuard', () => {
  const slow = SLOW_FRAME_MS + 50

  it(`trips after ${SLOW_FRAMES} slow frames in a row`, () => {
    const guard = createSlowGuard()
    const results = Array.from({ length: SLOW_FRAMES }, () => guard(slow))
    expect(results).toEqual([...Array(SLOW_FRAMES - 1).fill(false), true])
  })

  it('forgives a slow frame followed by a normal one', () => {
    const guard = createSlowGuard()
    const tripped = Array.from({ length: 20 }, (_, i) => guard(i % SLOW_FRAMES === SLOW_FRAMES - 1 ? 16 : slow))
    expect(tripped.some(Boolean)).toBe(false)
  })

  it('ignores 60, 30 and even 10 fps', () => {
    const guard = createSlowGuard()
    expect([16.7, 33.3, 100, 100, 100, 100].map(guard).some(Boolean)).toBe(false)
  })
})
