import { resolveTier, type Tier } from '@/lib/relief/tier'

// The GPU tier for an experiment, asked when the visitor starts one. Same
// rules as the stage (lib/relief/tier.ts), with the self-hosted benchmarks.

export async function labTier(): Promise<Tier> {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ?? false
  try {
    const { getGPUTier } = await import('detect-gpu')
    const gpu = await getGPUTier({ benchmarksURL: '/gpu-benchmarks' })
    return resolveTier({ override: null, saveData, gpu, renderer: gpu.gpu })
  } catch {
    return resolveTier({ override: null, saveData, gpu: null })
  }
}
