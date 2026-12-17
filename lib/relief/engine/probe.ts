// Reads the WebGL2 renderer string in a worker before the page touches WebGL.
// Creating the first context waits on the GPU process, and a CPU renderer
// makes that wait long: 940 ms with SwiftShader against 3 ms on Metal,
// measured in Chrome 159. In a worker, the page stays responsive meanwhile,
// and a software renderer is turned away without ever blocking it.

export type Probe =
  | { kind: 'renderer'; renderer: string }
  /** No answer: no OffscreenCanvas WebGL2 (Safari 16) or no worker. */
  | { kind: 'unknown' }
  /** A GPU that cannot make a 1×1 context in this time cannot draw the hero. */
  | { kind: 'timeout' }

export const PROBE_TIMEOUT_MS = 4000

// Runs inside the worker. It is sent as source text, so it must not refer to
// anything outside itself.
function workerMain() {
  let renderer: string | null = null
  try {
    const gl = new OffscreenCanvas(1, 1).getContext('webgl2', { failIfMajorPerformanceCaveat: true }) as WebGL2RenderingContext | null
    if (gl) {
      const info = gl.getExtension('WEBGL_debug_renderer_info')
      renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
      const lose = gl.getExtension('WEBGL_lose_context')
      if (lose) lose.loseContext()
    }
  } catch {}
  ;(self as unknown as { postMessage(message: unknown): void }).postMessage(renderer)
}

export function probeRenderer(): Promise<Probe> {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return Promise.resolve({ kind: 'unknown' })
  return new Promise((resolve) => {
    let worker: Worker
    // A Blob worker needs no request: a bundled one fetches its chunks in
    // series, about 1.2 s on slow 4G (see heightmap/field.ts).
    const url = URL.createObjectURL(new Blob([`(${workerMain.toString()})()`], { type: 'text/javascript' }))
    try {
      worker = new Worker(url)
    } catch {
      URL.revokeObjectURL(url)
      return resolve({ kind: 'unknown' })
    }
    const done = (probe: Probe) => {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve(probe)
    }
    const timer = setTimeout(() => done({ kind: 'timeout' }), PROBE_TIMEOUT_MS)
    worker.onmessage = (event: MessageEvent<string | null>) => done(event.data ? { kind: 'renderer', renderer: event.data } : { kind: 'unknown' })
    worker.onerror = () => done({ kind: 'unknown' })
  })
}
