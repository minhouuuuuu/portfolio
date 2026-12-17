import { spring as presets } from '@/lib/motion'
import { decideBeforeContext, decideTier, markTooSlow } from './engine/boot'
import { createGL, loseContext, type GL } from './engine/gl'
import { createLoop } from './engine/loop'
import { probeRenderer } from './engine/probe'
import { prewarmField, releaseField } from './heightmap/field'
import { createInteraction, type InteractionState } from './interaction'
import { cssColor, ReliefScene } from './scene'
import { Spring } from './spring'
import { renderDpr, settingsForTier, type Tier } from './tier'
import type { EngineStats, MountOptions, ReliefHandle } from './types'

export interface FrameInput {
  scene: ReliefScene
  state: InteractionState
  /** Plate depth, 0 (flat, ink only) to 1 (pressed). */
  depth: number
  /** Ink on the name, 0 blind to 1 letterpress. */
  ink: number
  /** Nacre flecks on (1) or off (0). */
  diep: number
  cssW: number
  cssH: number
  dpr: number
  /** Drawing buffer size in device px. */
  width: number
  height: number
  paper: number[]
  ink3: number[]
  /** Seconds since mount, for the few things that change over time. */
  time: number
  dt: number
}

/** What a prototype adds on top of the shared relief. */
export interface Renderer {
  draw(f: FrameInput): void
  /** Returns true while the renderer still animates on its own. */
  step?(dt: number, f: FrameInput): boolean
  resize?(width: number, height: number, f: FrameInput): void
  set?(key: string, value: string | number | boolean): boolean
  extra?(): Record<string, string>
  dispose(): void
}

/**
 * Mounts a WebGL2 relief prototype. Returns null when the tier says no
 * WebGL: the server-rendered name stays as it is.
 */
export async function mountRelief(o: MountOptions, makeRenderer: (ctx: GL, scene: ReliefScene, tier: Tier) => Promise<Renderer>): Promise<ReliefHandle | null> {
  // Everything that rules WebGL out is checked before the page makes a
  // context: on a CPU renderer, making it blocks the main thread for a second.
  const early = await decideBeforeContext(probeRenderer)
  if (early && !settingsForTier(early.tier).webgl) {
    o.onStage('tier')
    return null
  }
  const ctx = createGL(o.canvas)
  if (!ctx) return null
  // Loads the distance-field worker while detect-gpu looks the GPU up.
  prewarmField()
  const decision = early ?? (await decideTier(ctx.gl, ctx.renderer))
  o.onStage('tier')
  const settings = settingsForTier(decision.tier)
  if (!settings.webgl) {
    releaseField()
    loseContext(ctx)
    return null
  }

  const scene = new ReliefScene(ctx)
  const [renderer] = await Promise.all([makeRenderer(ctx, scene, decision.tier), scene.build(o.hero, o.name, settings.heightmapScale, renderDpr(devicePixelRatio, decision.tier), o.onStage)])

  const paper = cssColor(document.documentElement, '--color-paper')
  const ink3 = cssColor(document.documentElement, '--color-ink')
  const depth = new Spring(presets.move, 0)
  const ink = new Spring(presets.default, 1)
  let finish: 'letterpress' | 'blind' = 'letterpress'
  let diep = 1
  let dpr = renderDpr(devicePixelRatio, decision.tier)
  let cssW = o.canvas.clientWidth
  let cssH = o.canvas.clientHeight
  let lastDrawCalls = 0
  let guardNote = ''
  const t0 = performance.now()
  let firstFrame = true
  let landed: (() => void) | null = null
  let settlePlay: (() => void) | null = null

  const interaction = createInteraction({
    hero: o.hero,
    pressButton: o.pressButton,
    reducedMotion: o.reducedMotion,
    nameCenter: () => scene.nameCenter,
    request: () => loop.request(),
  })

  const input = (dt: number): FrameInput => ({
    scene,
    state: interaction.state(),
    depth: depth.value,
    ink: ink.value,
    diep,
    cssW,
    cssH,
    dpr,
    width: o.canvas.width,
    height: o.canvas.height,
    paper,
    ink3,
    time: (performance.now() - t0) / 1000,
    dt,
  })

  const resizeBuffer = () => {
    const w = Math.max(1, Math.round(cssW * dpr))
    const h = Math.max(1, Math.round(cssH * dpr))
    if (o.canvas.width !== w || o.canvas.height !== h) {
      o.canvas.width = w
      o.canvas.height = h
      renderer.resize?.(w, h, input(0))
    }
  }

  // Runtime guard: if sustained motion runs well under 60 fps, render fewer
  // pixels. The tier picks the start, this corrects it on the real device.
  let guardFrames = 0
  const guard = () => {
    if (++guardFrames < 90) return
    guardFrames = 0
    const s = loop.stats()
    if (s.fps > 0 && s.fps < 45 && dpr > 1) {
      const from = dpr
      dpr = Math.max(1, dpr - 0.25)
      guardNote = `${s.fps.toFixed(0)} fps: dpr ${from} → ${dpr}`
      resizeBuffer()
    }
  }

  let rebuildTimer = 0
  const loop = createLoop({
    observe: o.hero,
    canvas: o.canvas,
    onResize(w, h) {
      const changed = Math.abs(w - cssW) > 1 || Math.abs(h - cssH) > 1
      cssW = w
      cssH = h
      resizeBuffer()
      if (changed && !firstFrame) {
        clearTimeout(rebuildTimer)
        rebuildTimer = window.setTimeout(() => scene.build(o.hero, o.name, settings.heightmapScale, dpr).then(() => loop.request()), 150)
      }
    },
    frame(dt) {
      let moving = interaction.step(dt)
      moving = depth.step(dt) || moving
      moving = ink.step(dt) || moving
      const f = input(dt)
      moving = (renderer.step?.(dt, f) ?? false) || moving
      ctx.drawCalls = 0
      renderer.draw(f)
      lastDrawCalls = ctx.drawCalls
      if (firstFrame) {
        firstFrame = false
        o.onStage('frame')
      }
      if (landed && depth.value > 0.98) {
        landed()
        landed = null
        settlePlay = null
      }
      if (moving) guard()
      return moving
    },
    // A forced tier is a test: let it run, however slowly.
    onSlow:
      decision.source === 'override'
        ? undefined
        : () => {
            markTooSlow()
            o.onSlow?.()
          },
  })
  resizeBuffer()
  loop.request()

  return {
    play(mode) {
      if (mode === 'fade' || o.reducedMotion) {
        depth.snap(1)
        ink.snap(finish === 'letterpress' ? 1 : 0)
        loop.request()
        return Promise.resolve()
      }
      depth.setTarget(1)
      loop.request()
      return new Promise<void>((resolve) => {
        settlePlay = resolve
        landed = () => {
          // Blind finish: the ink lifts once the paper holds the shape.
          if (finish === 'blind') ink.setTarget(0)
          // No hover on touch screens: one slow pass shows the light is live.
          if (matchMedia('(hover: none)').matches) interaction.sweep()
          resolve()
        }
      })
    },
    set(key, value) {
      if (key === 'finish') {
        finish = value === 'blind' ? 'blind' : 'letterpress'
        ink.setTarget(finish === 'letterpress' ? 1 : 0)
      } else if (key === 'diep') {
        diep = value ? 1 : 0
      } else if (key === 'depth') {
        // Debug and measurement: pin the plate depth.
        depth.snap(Number(value))
      } else {
        renderer.set?.(key, value)
      }
      loop.request()
    },
    async refresh() {
      await scene.build(o.hero, o.name, settings.heightmapScale, dpr)
      loop.request()
    },
    setContinuous: (on) => loop.setContinuous(on),
    stats(): EngineStats {
      const s = loop.stats()
      return {
        api: 'webgl2',
        renderer: ctx.renderer,
        tier: decision.tier,
        tierSource: decision.source,
        gpu: decision.gpu?.gpu ?? null,
        dpr,
        canvas: [o.canvas.width, o.canvas.height],
        field: scene.fieldSize,
        fps: s.fps,
        fpsMin: s.fpsMin,
        frameMs: s.frameMs,
        drawCalls: lastDrawCalls,
        running: s.running,
        rasterMs: scene.rasterMs,
        sdfMs: scene.sdfMs,
        sdfInWorker: scene.sdfInWorker,
        extra: { ...(renderer.extra?.() ?? {}), ...(guardNote ? { guard: guardNote } : {}), diep: diep ? 'on' : 'off' },
      }
    },
    enableTilt: () => interaction.enableTilt(),
    destroy() {
      // A press cut short still settles, so its caller can move on.
      settlePlay?.()
      settlePlay = null
      landed = null
      clearTimeout(rebuildTimer)
      loop.destroy()
      interaction.destroy()
      renderer.dispose()
      scene.dispose()
      loseContext(ctx)
    },
  }
}
