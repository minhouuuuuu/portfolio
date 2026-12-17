import { createSlowGuard } from '../tier'

// Render on demand: a frame is drawn only when something asks for one, and
// the loop goes quiet as soon as every spring has settled. It also stops when
// the hero leaves the viewport or the tab is hidden (the pause contract of the
// current Lab, components/lab/LabSection.tsx).

export interface LoopStats {
  /** Frames drawn in the last second of continuous motion. */
  fps: number
  /** Worst instantaneous rate over the same second. */
  fpsMin: number
  /** Mean CPU time spent in the frame callback, in ms. */
  frameMs: number
  frames: number
  running: boolean
}

export interface Loop {
  /** Asks for at least one more frame. */
  request(): void
  /** Keeps drawing every frame, for measuring sustained fps. */
  setContinuous(on: boolean): void
  stats(): LoopStats
  destroy(): void
}

export function createLoop(opts: {
  /** The element whose visibility gates rendering. */
  observe: Element
  canvas: HTMLCanvasElement
  /** Draws a frame; returns true while something is still moving. */
  frame: (dt: number, now: number) => boolean
  onResize: (cssWidth: number, cssHeight: number) => void
  /** Called once when the slow guard trips (see tier.ts); the loop stops. */
  onSlow?: () => void
}): Loop {
  let raf = 0
  let last = 0
  let chained = false
  let continuous = false
  let onScreen = true
  let visible = document.visibilityState === 'visible'
  let frames = 0
  const tooSlow = createSlowGuard()
  let slow = false
  let gaveUp = false

  // Frame intervals and CPU times of the last second, for the overlay.
  const samples: { t: number; interval: number; cpu: number }[] = []

  const active = () => onScreen && visible

  const tick = (now: number) => {
    raf = 0
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
    const t0 = performance.now()
    const moving = opts.frame(dt, now)
    const cpu = performance.now() - t0
    frames++
    if (chained) {
      samples.push({ t: now, interval: now - last, cpu })
      slow = tooSlow(now - last)
    }
    while (samples.length && now - samples[0].t > 1000) samples.shift()
    last = now
    if (opts.onSlow && slow) {
      gaveUp = true
      chained = false
      opts.onSlow()
      return
    }
    if ((moving || continuous) && active()) {
      chained = true
      raf = requestAnimationFrame(tick)
    } else {
      chained = false
    }
  }

  const request = () => {
    if (raf || gaveUp || !active()) return
    last = 0
    chained = false
    raf = requestAnimationFrame(tick)
  }

  const stopFrame = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    chained = false
  }

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (onScreen) request()
    else stopFrame()
  })
  io.observe(opts.observe)

  const onVisibility = () => {
    visible = document.visibilityState === 'visible'
    if (visible) request()
    else stopFrame()
  }
  document.addEventListener('visibilitychange', onVisibility)

  const ro = new ResizeObserver(([entry]) => {
    const box = entry.contentBoxSize?.[0]
    const w = box ? box.inlineSize : entry.contentRect.width
    const h = box ? box.blockSize : entry.contentRect.height
    opts.onResize(w, h)
    request()
  })
  ro.observe(opts.canvas)

  return {
    request,
    setContinuous(on) {
      continuous = on
      if (on) request()
    },
    stats() {
      const n = samples.length
      const span = n ? samples[n - 1].t - samples[0].t + samples[0].interval : 0
      const worst = n ? Math.max(...samples.map((s) => s.interval)) : 0
      return {
        fps: n && span ? (n * 1000) / span : 0,
        fpsMin: worst ? 1000 / worst : 0,
        frameMs: n ? samples.reduce((a, s) => a + s.cpu, 0) / n : 0,
        frames,
        running: raf !== 0,
      }
    },
    destroy() {
      stopFrame()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
