import { BACKSTAGE_EVENT, isBackstage } from '@/lib/backstage'
import { spring as presets } from '@/lib/motion'
import { loadStage, type StageFrame } from '@/lib/stage/stage'
import type { GL } from './engine/gl'
import type { WallPainter } from './heightmap/rasterize'
import { prewarmField, releaseField } from './heightmap/field'
import { createInteraction, type InteractionState } from './interaction'
import { cssColor, ReliefScene } from './scene'
import { Spring } from './spring'
import { parseTierParam, renderDpr, settingsForTier, type Tier } from './tier'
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
  /** The view in the shared canvas, device px from its bottom left; for a
   *  shader that reads gl_FragCoord. */
  x: number
  y: number
  /** The view's size in device px. */
  width: number
  height: number
  /** The view's top left in document CSS px, for the page's paper grain. */
  docX: number
  docY: number
  grain: { tex: WebGLTexture; size: number } | null
  paper: number[]
  ink3: number[]
  /** The Backstage lime, and 1 while Backstage is on (lib/backstage.ts). */
  accent: number[]
  backstage: number
  /** How far the hero has scrolled out of view, 0 (in place) to 1 (gone). */
  scroll: number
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
  /** Redraw on scroll: the renderer reads FrameInput.scroll. */
  scroll?: boolean
}

/**
 * Mounts a relief prototype as a view of the stage (lib/stage), bound to the
 * hero. Returns null when the tier says no WebGL: the server-rendered name
 * stays as it is.
 */
export async function mountRelief(
  o: MountOptions,
  makeRenderer: (ctx: GL, scene: ReliefScene, tier: Tier) => Promise<Renderer>,
  extra: { wall?: WallPainter } = {},
): Promise<ReliefHandle | null> {
  // The distance-field worker loads while the stage decides the tier. Not
  // when the answer is known already.
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (!saveData && parseTierParam(location.search) !== 'low') prewarmField()
  const stage = await loadStage()
  o.onStage('tier')
  if (!stage) {
    releaseField()
    return null
  }
  const { ctx, decision } = stage
  const settings = settingsForTier(decision.tier)
  const buildDpr = () => renderDpr(devicePixelRatio, decision.tier)

  const scene = new ReliefScene(ctx, extra.wall)
  const [renderer] = await Promise.all([makeRenderer(ctx, scene, decision.tier), scene.build(o.hero, o.name, settings.heightmapScale, buildDpr(), o.onStage)])

  // The theme's colours, read again when Backstage turns on or off.
  const root = document.documentElement
  let paper = cssColor(root, '--color-paper')
  let ink3 = cssColor(root, '--color-ink')
  let accent = cssColor(root, '--color-seal')
  let backstage = isBackstage() ? 1 : 0
  const onTheme = () => {
    paper = cssColor(root, '--color-paper')
    ink3 = cssColor(root, '--color-ink')
    accent = cssColor(root, '--color-seal')
    backstage = isBackstage() ? 1 : 0
    stage.request()
  }
  addEventListener(BACKSTAGE_EVENT, onTheme)
  const depth = new Spring(presets.move, 0)
  const ink = new Spring(presets.default, 1)
  // The view fades in over the ink name: invisible in press mode, where the
  // first frame is that same name; a crossfade otherwise.
  const appear = new Spring(presets.default, 0)
  let finish: 'letterpress' | 'blind' = 'letterpress'
  let diep = 1
  let lastDrawCalls = 0
  let lastFrame: StageFrame | null = null
  const t0 = performance.now()
  let firstFrame = true
  let landed: (() => void) | null = null
  let settlePlay: (() => void) | null = null
  let removed = false

  const interaction = createInteraction({
    hero: o.hero,
    pressButton: o.pressButton,
    reducedMotion: o.reducedMotion,
    nameCenter: () => scene.nameCenter,
    request: () => stage.request(),
  })

  // Scroll progress of the hero, for a renderer that wants it. Read on the
  // scroll event, not per frame; frozen under reduced motion.
  let scroll = 0
  const readScroll = () => {
    const r = o.hero.getBoundingClientRect()
    scroll = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)))
  }
  const onScroll = () => {
    readScroll()
    stage.request()
  }
  if (renderer.scroll && !o.reducedMotion) {
    readScroll()
    addEventListener('scroll', onScroll, { passive: true })
  }

  const input = (f: StageFrame): FrameInput => ({
    scene,
    state: interaction.state(),
    depth: depth.value,
    ink: ink.value,
    diep,
    cssW: f.cssW,
    cssH: f.cssH,
    dpr: f.dpr,
    x: f.x,
    y: f.y,
    width: f.width,
    height: f.height,
    docX: f.docX,
    docY: f.docY,
    grain: f.grain,
    paper,
    ink3,
    accent,
    backstage,
    scroll,
    time: (performance.now() - t0) / 1000,
    dt: f.dt,
  })

  let rebuildTimer = 0
  const remove = stage.add({
    el: o.hero,
    resize(f) {
      const before = lastFrame
      lastFrame = f
      renderer.resize?.(f.width, f.height, input(f))
      // A new CSS size means new line breaks: rasterise the name again.
      const changed = before && (Math.abs(f.cssW - before.cssW) > 1 || Math.abs(f.cssH - before.cssH) > 1)
      if (changed && !firstFrame) {
        clearTimeout(rebuildTimer)
        rebuildTimer = window.setTimeout(() => scene.build(o.hero, o.name, settings.heightmapScale, buildDpr()).then(() => stage.request()), 150)
      }
    },
    alpha: () => appear.value,
    draw(f) {
      lastFrame = f
      const dt = f.dt
      let moving = interaction.step(dt)
      moving = depth.step(dt) || moving
      moving = ink.step(dt) || moving
      moving = appear.step(dt) || moving
      const fi = input(f)
      moving = (renderer.step?.(dt, fi) ?? false) || moving
      ctx.drawCalls = 0
      renderer.draw(fi)
      lastDrawCalls = ctx.drawCalls
      if (firstFrame) {
        firstFrame = false
        appear.setTarget(1)
        moving = true
        o.onStage('frame')
      }
      if (landed && depth.value > 0.98) {
        landed()
        landed = null
        settlePlay = null
      }
      return moving
    },
    lost() {
      removed = true
      o.onSlow?.()
    },
  })

  const handle: ReliefHandle = {
    play(mode) {
      if (mode === 'fade' || o.reducedMotion) {
        depth.snap(1)
        ink.snap(finish === 'letterpress' ? 1 : 0)
        stage.request()
        return Promise.resolve()
      }
      depth.setTarget(1)
      stage.request()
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
      stage.request()
    },
    async refresh() {
      await scene.build(o.hero, o.name, settings.heightmapScale, buildDpr())
      stage.request()
    },
    setContinuous: (on) => stage.setContinuous(on),
    stats(): EngineStats {
      const s = stage.stats()
      return {
        api: 'webgl2',
        renderer: ctx.renderer,
        tier: decision.tier,
        tierSource: decision.source,
        gpu: decision.gpu?.gpu ?? null,
        dpr: s.dpr,
        canvas: s.canvas,
        field: scene.fieldSize,
        fps: s.fps,
        fpsMin: s.fpsMin,
        frameMs: s.frameMs,
        drawCalls: lastDrawCalls,
        running: s.running,
        rasterMs: scene.rasterMs,
        sdfMs: scene.sdfMs,
        sdfInWorker: scene.sdfInWorker,
        extra: {
          ...(renderer.extra?.() ?? {}),
          ...(s.guard ? { guard: s.guard } : {}),
          view: lastFrame ? `${lastFrame.width}×${lastFrame.height} at ${lastFrame.x},${lastFrame.y}` : '–',
          'canvas top': `${s.top} px`,
          diep: diep ? 'on' : 'off',
        },
      }
    },
    enableTilt: () => interaction.enableTilt(),
    destroy() {
      // A press cut short still settles, so its caller can move on.
      settlePlay?.()
      settlePlay = null
      landed = null
      clearTimeout(rebuildTimer)
      removeEventListener(BACKSTAGE_EVENT, onTheme)
      removeEventListener('scroll', onScroll)
      remove()
      interaction.destroy()
      if (!removed) {
        renderer.dispose()
        scene.dispose()
      }
      removed = true
    },
  }
  stage.request()
  return handle
}
