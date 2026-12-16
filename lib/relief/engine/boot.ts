import { parseTierParam, resolveTier, type GpuInfo, type Tier } from '../tier'

export interface TierDecision {
  tier: Tier
  /** What detect-gpu said, for the overlay. Null when overridden or failed. */
  gpu: (GpuInfo & { gpu?: string; fps?: number }) | null
  source: 'override' | 'save-data' | 'detect-gpu' | 'detect-failed'
}

/**
 * Picks the render tier (D-003). detect-gpu reads the renderer string from
 * the given context and looks it up in benchmark tables the site serves
 * itself (public/gpu-benchmarks, copied on install), never from unpkg.
 */
export async function decideTier(gl: WebGLRenderingContext | WebGL2RenderingContext | null): Promise<TierDecision> {
  const override = parseTierParam(location.search)
  if (override) return { tier: override, gpu: null, source: 'override' }

  const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (saveData) return { tier: 'low', gpu: null, source: 'save-data' }

  try {
    const { getGPUTier } = await import('detect-gpu')
    // detect-gpu may draw on the context; keep it off our vertex array.
    if (gl && 'bindVertexArray' in gl) gl.bindVertexArray(null)
    const gpu = await getGPUTier({ glContext: gl ?? undefined, benchmarksURL: '/gpu-benchmarks' })
    return { tier: resolveTier({ override: null, saveData, gpu }), gpu, source: 'detect-gpu' }
  } catch {
    return { tier: resolveTier({ override: null, saveData, gpu: null }), gpu: null, source: 'detect-failed' }
  }
}
