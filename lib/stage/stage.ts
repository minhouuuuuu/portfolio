import { createGL, loseContext, type GL } from '@/lib/relief/engine/gl'
import { createSlowGuard, renderDpr, settingsForTier } from '@/lib/relief/tier'
import { canvasHeight, deviceRect, nextTop, OVERSCAN } from './anchor'
import { decideBeforeContext, decideTier, markTooSlow, type TierDecision } from './boot'
import { probeRenderer } from './probe'

// The stage (D-036): one canvas for the whole site, created once and attached
// to <body>, outside the React tree, so a layout that remounts never takes
// it down. Each WebGL picture is a view bound to a DOM element; the stage
// reads the element's rect once per frame and draws the view there.
//
// Frames are drawn on demand: when a view asks, while one still moves, or
// when the canvas has to move. Scrolling alone draws nothing, because the
// canvas sits in the document and scrolls with it (anchor.ts).

export interface StageFrame {
  dt: number
  /** Seconds since the stage started. */
  time: number
  dpr: number
  /** The view in the drawing buffer, device px, from the bottom left. */
  x: number
  y: number
  width: number
  height: number
  /** The view's size in CSS px. */
  cssW: number
  cssH: number
  /** The view's top left in document CSS px, where the page's paper grain is anchored. */
  docX: number
  docY: number
  /** The paper grain tile and its size in CSS px, or null where the page shows none (more contrast). */
  grain: { tex: WebGLTexture; size: number } | null
}

export interface View {
  readonly el: Element
  /** Draws again on every scroll while in reach: the view moves against the
   *  page (parallax) or reacts to the scroll speed. */
  readonly scroll?: boolean
  /** Advances what must move even off the canvas; true while it does. */
  step?(dt: number): boolean
  /** The view's size changed, in device or CSS px. Called before `draw`. */
  resize?(f: StageFrame): void
  /** Draws the view; true while it still moves. */
  draw(f: StageFrame): boolean | void
  /** Opacity of the next draw, for a fade in. */
  alpha?(): number
  /** The stage gave up (too slow, or the GPU dropped the context). */
  lost?(): void
}

export interface StageStats {
  fps: number
  /** Worst instantaneous rate over the last second. */
  fpsMin: number
  /** Mean CPU time of a frame, ms. */
  frameMs: number
  frames: number
  running: boolean
  dpr: number
  canvas: [number, number]
  /** Top of the canvas in document CSS px. */
  top: number
  views: number
  guard: string
  /** In the last frame drawn (Backstage HUD). */
  drawCalls: number
  triangles: number
  /** Textures alive on the context. */
  textures: number
}

export interface Stage {
  readonly ctx: GL
  readonly decision: TierDecision
  /** Adds a view; the returned function removes it. */
  add(view: View): () => void
  request(): void
  /** Draws every frame, for measuring sustained fps. */
  setContinuous(on: boolean): void
  stats(): StageStats
}

let pending: Promise<Stage | null> | null = null

/** The stage if something has started it already; never starts one. */
export function currentStage(): Promise<Stage | null> | null {
  return pending
}

/** The stage, created on first call; null where the tier says no WebGL. */
export function loadStage(): Promise<Stage | null> {
  pending ??= boot().catch((err) => {
    pending = null
    throw err
  })
  return pending
}

async function boot(): Promise<Stage | null> {
  // Everything that rules WebGL out is checked before the page makes a
  // context: on a CPU renderer, making it blocks the main thread for a second.
  const early = await decideBeforeContext(probeRenderer)
  if (early && !settingsForTier(early.tier).webgl) return null
  const canvas = document.createElement('canvas')
  const ctx = createGL(canvas)
  if (!ctx) return null
  const decision = early ?? (await decideTier(ctx.gl, ctx.renderer))
  if (!settingsForTier(decision.tier).webgl) {
    loseContext(ctx)
    return null
  }
  const grain = await loadGrain(ctx)
  return createStage(canvas, ctx, decision, grain)
}

/** The page's paper grain (D-032) as a repeating texture. */
async function loadGrain(ctx: GL): Promise<{ tex: WebGLTexture; size: number } | null> {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--paper-grain')
  const src = /url\(\s*(['"]?)(.+?)\1\s*\)/.exec(value)?.[2]
  if (!src) return null
  const img = new Image()
  img.src = src
  try {
    await img.decode()
  } catch {
    return null
  }
  const { gl } = ctx
  const tex = gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
  // CSS draws a background image one image px per CSS px.
  return { tex, size: img.naturalWidth }
}

interface Slot {
  on: boolean
  w: number
  h: number
  cssW: number
  cssH: number
}

function createStage(canvas: HTMLCanvasElement, ctx: GL, decision: TierDecision, grainTex: { tex: WebGLTexture; size: number } | null): Stage {
  const { gl } = ctx

  // A layer the size of the page, under everything (z-index: --z-canvas),
  // that clips the canvas so it never makes the page longer. Body is the
  // containing block (tokens.css). The sizer reads 100lvh, which does not
  // change when a mobile toolbar slides away.
  const host = document.createElement('div')
  host.className = 'stage'
  host.setAttribute('aria-hidden', 'true')
  Object.assign(host.style, { position: 'absolute', inset: '0', overflow: 'hidden', pointerEvents: 'none', zIndex: 'var(--z-canvas)' })
  host.style.overflow = 'clip'
  Object.assign(canvas.style, { position: 'absolute', top: '0', left: '0', width: '100%', display: 'block' })
  const sizer = document.createElement('div')
  Object.assign(sizer.style, { position: 'absolute', top: '0', left: '0', width: '0', height: '100lvh', visibility: 'hidden' })
  host.append(canvas, sizer)
  document.body.append(host)

  const views = new Map<View, Slot>()
  const t0 = performance.now()
  // The runtime guard below can only lower this cap.
  let dprCap = Infinity
  let dpr = renderDpr(devicePixelRatio, decision.tier)
  let guardNote = ''
  let width = 0
  let docH = 0
  let viewportH = 0
  let height = 0
  let top = 0
  let shownTop = -1
  let dirty = true
  let grainOn = true
  let lastCalls = 0
  let lastTris = 0

  const contrast = matchMedia('(prefers-contrast: more)')
  const readGrain = () => {
    grainOn = getComputedStyle(document.documentElement).getPropertyValue('--paper-grain').trim() !== 'none'
    request()
  }

  const measure = () => {
    width = host.clientWidth
    docH = host.clientHeight
    viewportH = sizer.offsetHeight || innerHeight
    height = canvasHeight(viewportH, docH)
    canvas.style.height = `${height}px`
    dpr = Math.min(dprCap, renderDpr(devicePixelRatio, decision.tier))
  }

  const frame = (dt: number): boolean => {
    if (dirty) {
      measure()
      dirty = false
    }
    const moved = nextTop({ scrollY, viewportH, docH, height, top })
    if (moved !== null) top = moved
    if (top !== shownTop) {
      canvas.style.transform = `translate3d(0, ${top}px, 0)`
      shownTop = top
    }
    const bufferW = Math.max(1, Math.round(width * dpr))
    const bufferH = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== bufferW || canvas.height !== bufferH) {
      canvas.width = bufferW
      canvas.height = bufferH
    }

    let moving = false
    for (const [view, slot] of views) if (slot.on) moving = (view.step?.(dt) ?? false) || moving
    const callsBefore = ctx.counts.calls
    const trisBefore = ctx.counts.triangles

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, bufferW, bufferH)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    const time = (performance.now() - t0) / 1000
    // The menu drawer slides the page and this layer aside together
    // (chrome.css): x is measured from the layer, so the shift cancels out.
    // Zero offset and scroll otherwise, which gives r.left + scrollX.
    const hostX = views.size ? host.getBoundingClientRect().left : 0
    for (const [view, slot] of views) {
      if (!slot.on) continue
      // The one rect read of this view in this frame.
      const r = view.el.getBoundingClientRect()
      const doc = { x: r.left - hostX, y: r.top + scrollY, width: r.width, height: r.height }
      if (doc.y + doc.height <= top || doc.y >= top + height) continue
      const d = deviceRect(doc, top, dpr, bufferH)
      if (d.width < 1 || d.height < 1) continue
      const f: StageFrame = { dt, time, dpr, ...d, cssW: r.width, cssH: r.height, docX: doc.x, docY: doc.y, grain: grainOn ? grainTex : null }
      if (d.width !== slot.w || d.height !== slot.h || r.width !== slot.cssW || r.height !== slot.cssH) {
        Object.assign(slot, { w: d.width, h: d.height, cssW: r.width, cssH: r.height })
        view.resize?.(f)
      }
      ctx.present.x = d.x
      ctx.present.y = d.y
      ctx.present.alpha = view.alpha?.() ?? 1
      moving = view.draw(f) === true || moving
    }
    ctx.present.x = ctx.present.y = 0
    ctx.present.alpha = 1
    lastCalls = ctx.counts.calls - callsBefore
    lastTris = ctx.counts.triangles - trisBefore
    return moving
  }

  // ─── The loop ─────────────────────────────────────────────

  let raf = 0
  let last = 0
  let chained = false
  let continuous = false
  let visible = document.visibilityState === 'visible'
  let frames = 0
  let gaveUp = false
  const tooSlow = createSlowGuard()
  const samples: { t: number; interval: number; cpu: number }[] = []
  const anyOn = () => {
    for (const slot of views.values()) if (slot.on) return true
    return false
  }

  // If sustained motion runs well under 60 fps, render fewer pixels. The tier
  // picks the start; this corrects it on the real device.
  let guardFrames = 0
  const lowerDpr = () => {
    if (++guardFrames < 90) return
    guardFrames = 0
    const s = loopStats()
    if (s.fps > 0 && s.fps < 45 && dpr > 1) {
      const from = dpr
      dpr = dprCap = Math.max(1, dpr - 0.25)
      guardNote = `${s.fps.toFixed(0)} fps: dpr ${from} → ${dpr}`
    }
  }

  const tick = (now: number) => {
    raf = 0
    const interval = now - last
    // A forced tier is a test: let it run, however slowly.
    if (chained && tooSlow(interval) && decision.source !== 'override') {
      markTooSlow()
      giveUp()
      return
    }
    const dt = last ? Math.min(interval / 1000, 1 / 20) : 1 / 60
    const start = performance.now()
    const moving = frame(dt)
    frames++
    if (chained) samples.push({ t: now, interval, cpu: performance.now() - start })
    while (samples.length && now - samples[0].t > 1000) samples.shift()
    last = now
    if (moving) lowerDpr()
    if ((moving || continuous) && visible && anyOn()) {
      chained = true
      raf = requestAnimationFrame(tick)
    } else {
      chained = false
    }
  }

  function request() {
    if (raf || gaveUp || !visible) return
    last = 0
    chained = false
    // A new run of frames: the rate is measured within it, never across the
    // idle gap before it (the Proofs draw in many short runs).
    samples.length = 0
    raf = requestAnimationFrame(tick)
  }

  const loopStats = () => {
    const n = samples.length
    const span = n ? samples[n - 1].t - samples[0].t + samples[0].interval : 0
    const worst = n ? Math.max(...samples.map((s) => s.interval)) : 0
    return {
      fps: n && span ? (n * 1000) / span : 0,
      fpsMin: worst ? 1000 / worst : 0,
      frameMs: n ? samples.reduce((a, s) => a + s.cpu, 0) / n : 0,
    }
  }

  // ─── What wakes it ────────────────────────────────────────

  const onScroll = () => {
    if (!dirty && nextTop({ scrollY, viewportH, docH, height, top }) !== null) return request()
    for (const [view, slot] of views) if (slot.on && view.scroll) return request()
  }
  const onResize = () => {
    dirty = true
    request()
  }
  const onVisibility = () => {
    visible = document.visibilityState === 'visible'
    if (visible) request()
    else if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
      chained = false
    }
  }
  const onLost = (e: Event) => {
    e.preventDefault()
    giveUp()
  }
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onLost)
  contrast.addEventListener('change', readGrain)
  readGrain()

  // The page's size and 100lvh: measured again on the next frame.
  const pageObserver = new ResizeObserver(onResize)
  pageObserver.observe(host)
  pageObserver.observe(sizer)
  // A view that changes size needs a frame; its rect is read there.
  const viewObserver = new ResizeObserver(() => request())
  // On while within the canvas's reach: the viewport and twice the margin.
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        for (const [view, slot] of views) if (view.el === e.target) slot.on = e.isIntersecting
      }
      request()
    },
    { rootMargin: `${OVERSCAN * 200}% 0px` },
  )

  function giveUp() {
    if (gaveUp) return
    gaveUp = true
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    removeEventListener('scroll', onScroll)
    removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    canvas.removeEventListener('webglcontextlost', onLost)
    contrast.removeEventListener('change', readGrain)
    pageObserver.disconnect()
    viewObserver.disconnect()
    io.disconnect()
    for (const view of [...views.keys()]) view.lost?.()
    views.clear()
    loseContext(ctx)
    host.remove()
    pending = Promise.resolve(null)
  }

  return {
    ctx,
    decision,
    add(view) {
      views.set(view, { on: false, w: 0, h: 0, cssW: 0, cssH: 0 })
      io.observe(view.el)
      viewObserver.observe(view.el)
      return () => {
        if (!views.delete(view)) return
        io.unobserve(view.el)
        viewObserver.unobserve(view.el)
        // One more frame clears its pixels.
        request()
      }
    },
    request,
    setContinuous(on) {
      continuous = on
      if (on) request()
    },
    stats() {
      return {
        ...loopStats(),
        frames,
        running: raf !== 0,
        dpr,
        canvas: [canvas.width, canvas.height],
        top,
        views: views.size,
        guard: guardNote,
        drawCalls: lastCalls,
        triangles: lastTris,
        textures: ctx.counts.textures,
      }
    },
  }
}
