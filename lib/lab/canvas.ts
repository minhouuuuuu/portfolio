// A canvas filling its host, kept at the host's size × the device pixel
// ratio (at most 2) by a ResizeObserver. For the canvas 2D experiments,
// which read canvas.width and height on each frame.

export function hostCanvas(host: HTMLElement): { canvas: HTMLCanvasElement; dispose: () => void } {
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'
  host.append(canvas)
  const sync = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const { width, height } = host.getBoundingClientRect()
    canvas.width = Math.max(2, Math.round(width * dpr))
    canvas.height = Math.max(2, Math.round(height * dpr))
  }
  sync()
  const ro = new ResizeObserver(sync)
  ro.observe(host)
  return {
    canvas,
    dispose: () => {
      ro.disconnect()
      canvas.remove()
    },
  }
}
