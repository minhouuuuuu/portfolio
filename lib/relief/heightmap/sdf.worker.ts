import { signedDistanceField } from './edt'

// Computes the distance fields off the main thread (D-022). The project
// compiles against the DOM lib, so the worker scope is typed by hand.
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<{ id: number; width: number; height: number; layers: Float32Array[] }>) => void) | null
  postMessage(message: unknown, transfer: Transferable[]): void
}

scope.onmessage = (event) => {
  const { id, width, height, layers } = event.data
  const t0 = performance.now()
  const fields = layers.map((layer) => signedDistanceField(layer, width, height))
  const ms = performance.now() - t0
  scope.postMessage({ id, fields, ms }, fields.map((f) => f.buffer))
}
