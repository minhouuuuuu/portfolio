// Render tiers (D-003). This module is pure: detecting the GPU happens in the
// engine, which hands the detect-gpu result to `resolveTier`.

export type Tier = 'low' | 'mid' | 'high'

export const TIERS: readonly Tier[] = ['low', 'mid', 'high']

export interface TierSettings {
  /** False: the hero stays the server-rendered ink name, no canvas. */
  webgl: boolean
  /** Upper bound for the canvas pixel ratio. */
  maxDpr: number
  /** Heightmap pixels per CSS pixel. The bevel is soft, so it can be coarse. */
  heightmapScale: number
  /** Simulation cells per CSS pixel (ink diffusion of prototype B). */
  simScale: number
  /** Parallax occlusion mapping (Phase 4). */
  pom: boolean
}

const SETTINGS: Record<Tier, TierSettings> = {
  low: { webgl: false, maxDpr: 1, heightmapScale: 0, simScale: 0, pom: false },
  mid: { webgl: true, maxDpr: 1.5, heightmapScale: 0.6, simScale: 0.33, pom: false },
  high: { webgl: true, maxDpr: 2, heightmapScale: 1, simScale: 0.5, pom: true },
}

export function settingsForTier(tier: Tier): TierSettings {
  return SETTINGS[tier]
}

/** The subset of a detect-gpu result the decision needs. */
export interface GpuInfo {
  tier: number
  type: 'SSR' | 'WEBGL_UNSUPPORTED' | 'BLOCKLISTED' | 'FALLBACK' | 'BENCHMARK'
}

// Renderers that draw on the CPU: Chrome's SwiftShader (GPU blocklisted or
// acceleration off), Mesa's llvmpipe, softpipe and lavapipe (Linux without a
// GPU driver), Windows' Basic Render Driver, Apple's software renderer.
// detect-gpu only blocklists "google swiftshader", and the ANGLE string on
// Linux spells it differently, so it came back FALLBACK and got the middle
// tier: one frame per second, a minute of blocked main thread in CI.
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|lavapipe|basic render driver|software (renderer|rasterizer)/i

export function isSoftwareRenderer(renderer: string | null | undefined): boolean {
  return !!renderer && SOFTWARE_RENDERER.test(renderer)
}

export function resolveTier(input: { override: Tier | null; saveData: boolean; gpu: GpuInfo | null; renderer?: string | null }): Tier {
  if (input.override) return input.override
  if (input.saveData) return 'low'
  if (isSoftwareRenderer(input.renderer)) return 'low'
  const { gpu } = input
  // Detection failed (benchmarks unreachable, for instance): a WebGL2
  // context exists, so assume an average machine rather than none.
  if (!gpu) return 'mid'
  if (gpu.type === 'WEBGL_UNSUPPORTED' || gpu.type === 'BLOCKLISTED' || gpu.type === 'SSR') return 'low'
  // A GPU missing from the benchmarks gets tier 1 from detect-gpu; we do not
  // know it is slow, so it gets the middle tier and the runtime guard.
  if (gpu.type === 'FALLBACK') return 'mid'
  if (gpu.tier >= 3) return 'high'
  if (gpu.tier === 2) return 'mid'
  return 'low'
}

// The last safety net, for a device the tier got wrong: this many frames in a
// row, each this far apart, and the relief gives the hero back to the DOM
// text. Four frames per second is no animation, and on a CPU renderer each of
// those frames also blocks the main thread.
export const SLOW_FRAME_MS = 250
export const SLOW_FRAMES = 3

/** Feed it the gap before each chained frame; true once it is time to give up. */
export function createSlowGuard(): (intervalMs: number) => boolean {
  let streak = 0
  return (intervalMs) => {
    streak = intervalMs > SLOW_FRAME_MS ? streak + 1 : 0
    return streak >= SLOW_FRAMES
  }
}

export function renderDpr(deviceDpr: number, tier: Tier): number {
  return Math.min(deviceDpr, SETTINGS[tier].maxDpr)
}

export function parseTierParam(search: string): Tier | null {
  const value = new URLSearchParams(search).get('tier')
  return TIERS.includes(value as Tier) ? (value as Tier) : null
}
