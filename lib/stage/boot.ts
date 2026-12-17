import { isSoftwareRenderer, parseTierParam, resolveTier, type GpuInfo, type Tier } from '@/lib/relief/tier'
import type { Probe } from './probe'

export interface TierDecision {
  tier: Tier
  /** What detect-gpu said, for the overlay. Null when overridden or failed. */
  gpu: (GpuInfo & { gpu?: string; fps?: number }) | null
  source: 'override' | 'save-data' | 'forced-colors' | 'too-slow' | 'probe-timeout' | 'software' | 'detect-gpu' | 'detect-failed'
}

const SLOW_KEY = 'relief:slow'

/** The runtime saw this device draw too slowly: skip WebGL for the session. */
export function markTooSlow() {
  try {
    sessionStorage.setItem(SLOW_KEY, '1')
  } catch {}
}

function wasTooSlow() {
  try {
    return sessionStorage.getItem(SLOW_KEY) === '1'
  } catch {
    return false
  }
}

const low = (source: TierDecision['source']): TierDecision => ({ tier: 'low', gpu: null, source })

/**
 * What can be decided before the page creates a WebGL context: the URL
 * override, Save-Data, forced colours, a session already found too slow, and
 * what the renderer probe saw (probe.ts). Null: it takes detect-gpu.
 */
export async function decideBeforeContext(probe: () => Promise<Probe>): Promise<TierDecision | null> {
  const override = parseTierParam(location.search)
  if (override) return { tier: override, gpu: null, source: 'override' }
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return low('save-data')
  // The system palette replaces ours: the ink name stays in the DOM, in its colours.
  if (matchMedia('(forced-colors: active)').matches) return low('forced-colors')
  if (wasTooSlow()) return low('too-slow')
  const seen = await probe()
  if (seen.kind === 'timeout') return low('probe-timeout')
  if (seen.kind === 'renderer' && isSoftwareRenderer(seen.renderer)) return low('software')
  return null
}

/**
 * Picks the render tier (D-003) once the page has its context. detect-gpu
 * reads the renderer string from it and looks it up in benchmark tables the
 * site serves itself (public/gpu-benchmarks, copied on install), never from
 * unpkg. The renderer is checked again here for when the probe had no answer.
 */
export async function decideTier(gl: WebGL2RenderingContext, renderer: string): Promise<TierDecision> {
  // Known before any benchmark lookup, so detect-gpu is not even fetched.
  if (isSoftwareRenderer(renderer)) return low('software')
  try {
    const { getGPUTier } = await import('detect-gpu')
    // detect-gpu may draw on the context; keep it off our vertex array.
    gl.bindVertexArray(null)
    const gpu = await getGPUTier({ glContext: gl, benchmarksURL: '/gpu-benchmarks' })
    return { tier: resolveTier({ override: null, saveData: false, gpu }), gpu, source: 'detect-gpu' }
  } catch {
    return { tier: resolveTier({ override: null, saveData: false, gpu: null }), gpu: null, source: 'detect-failed' }
  }
}
