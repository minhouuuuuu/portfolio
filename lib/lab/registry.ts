import type { Mount } from './types'

// The experiments' modules, each imported only when the visitor starts it.
// Nothing here is reached from the home (BRIEF §04).

export const loaders: Record<string, () => Promise<{ mount: Mount }>> = {
  'ascii-fluid': () => import('./experiments/ascii-fluid'),
  'physics-particles': () => import('./experiments/physics-particles'),
  'flow-field': () => import('./experiments/flow-field'),
  donut: () => import('./experiments/donut'),
  'webgpu-particles': () => import('./experiments/webgpu-particles'),
  piano: () => import('./experiments/piano'),
}
