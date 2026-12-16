import type { ReliefLayers } from './rasterize'

export interface ReliefField {
  width: number
  height: number
  scale: number
  /** Interleaved RG: R = distance to the name, G = distance to the motifs, in field px. */
  data: Float32Array
  sdfMs: number
  inWorker: boolean
}

/** Distances past this many field px are all "far"; it keeps half floats exact enough. */
const CLAMP = 255

let worker: Worker | null | undefined
let nextId = 0

function getWorker(): Worker | null {
  if (worker !== undefined) return worker
  try {
    worker = new Worker(new URL('./sdf.worker.ts', import.meta.url))
  } catch {
    worker = null
  }
  return worker
}

/**
 * Starts the worker now, so its scripts load while the engine detects the
 * GPU and rasterises. Created on first use instead, it cost about 1.2 s on
 * slow 4G: the worker fetches its chunks one after the other (D-022).
 */
export function prewarmField() {
  getWorker()
}

/** Ends the worker, when the tier turns out to need no relief. */
export function releaseField() {
  worker?.terminate()
  worker = undefined
}

async function computeInWorker(w: Worker, layers: ReliefLayers): Promise<{ fields: Float32Array[]; ms: number }> {
  const id = ++nextId
  // Copies, so the caller keeps its coverage arrays.
  const payload = [layers.name.slice(), layers.motifs.slice()]
  return new Promise((resolve, reject) => {
    const onMessage = (e: MessageEvent<{ id: number; fields: Float32Array[]; ms: number }>) => {
      if (e.data.id !== id) return
      w.removeEventListener('message', onMessage)
      w.removeEventListener('error', onError)
      resolve(e.data)
    }
    const onError = (e: ErrorEvent) => {
      w.removeEventListener('message', onMessage)
      w.removeEventListener('error', onError)
      reject(e)
    }
    w.addEventListener('message', onMessage)
    w.addEventListener('error', onError)
    w.postMessage({ id, width: layers.width, height: layers.height, layers: payload }, payload.map((p) => p.buffer))
  })
}

async function computeHere(layers: ReliefLayers): Promise<{ fields: Float32Array[]; ms: number }> {
  const { signedDistanceField } = await import('./edt')
  // Let the browser paint before the long task.
  await new Promise((r) => setTimeout(r, 0))
  const t0 = performance.now()
  const fields = [layers.name, layers.motifs].map((l) => signedDistanceField(l, layers.width, layers.height))
  return { fields, ms: performance.now() - t0 }
}

export async function buildField(layers: ReliefLayers): Promise<ReliefField> {
  const w = getWorker()
  let result: { fields: Float32Array[]; ms: number }
  let inWorker = !!w
  try {
    result = w ? await computeInWorker(w, layers) : await computeHere(layers)
  } catch {
    worker = null
    inWorker = false
    result = await computeHere(layers)
  }
  const [a, b] = result.fields
  const n = layers.width * layers.height
  const data = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    data[i * 2] = Math.max(-CLAMP, Math.min(CLAMP, a[i]))
    data[i * 2 + 1] = Math.max(-CLAMP, Math.min(CLAMP, b[i]))
  }
  return { width: layers.width, height: layers.height, scale: layers.scale, data, sdfMs: result.ms, inWorker }
}
