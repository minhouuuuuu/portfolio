import { bindTexture, createTexture, type GL, type Program } from './engine/gl'
import { buildField } from './heightmap/field'
import { rasterizeHero, type Box, type ReliefLayers, type WallPainter } from './heightmap/rasterize'
import type { InteractionState, Point } from './interaction'
import type { FrameInput } from './runtime'
import type { Stage } from './types'

/** Out of the way of the units the variants use for their own textures. */
const GRAIN_UNIT = 7

/** CSS hex to the 0..1 triple the shaders take. */
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function cssColor(el: Element, name: string): [number, number, number] {
  return rgb(getComputedStyle(el).getPropertyValue(name).trim())
}

/**
 * The relief shared by the prototypes: it rasterises the hero, builds the
 * distance field, keeps it on the GPU, and sets the uniforms every relief
 * shader declares (shaders/relief.ts).
 */
export class ReliefScene {
  field: WebGLTexture | null = null
  ink: WebGLTexture | null = null
  fieldSize: [number, number] = [1, 1]
  fieldScale = 1
  nameBox: Box = { x: 0, y: 0, w: 0, h: 0 }
  fontSize = 100
  rasterMs = 0
  sdfMs = 0
  sdfInWorker = false
  /** The ink mask as drawn, for a variant that needs it on another API. */
  inkCanvas: HTMLCanvasElement | null = null
  /** Goes up by one each time a build lands. */
  version = 0
  private building: Promise<void> | null = null

  /** `wall` replaces the printer's marks of layer 1 (variant D's motifs). */
  constructor(
    private readonly ctx: GL,
    private readonly wall?: WallPainter,
  ) {}

  get nameCenter(): Point {
    return { x: this.nameBox.x + this.nameBox.w / 2, y: this.nameBox.y + this.nameBox.h / 2 }
  }

  build(hero: HTMLElement, name: HTMLElement, scale: number, inkScale: number, onStage?: (s: Stage) => void): Promise<void> {
    return this.buildFrom(() => rasterizeHero(hero, name, scale, inkScale, this.wall), onStage)
  }

  /**
   * Builds the relief from any rasterised text: the hero's name, or another
   * view's (the footer's wordmark, lib/relief/footer.ts).
   */
  buildFrom(rasterize: () => Promise<ReliefLayers>, onStage?: (s: Stage) => void): Promise<void> {
    // A resize during a build waits for it, then builds again.
    const run = async () => {
      const layers = await rasterize()
      onStage?.('fonts')
      const field = await buildField(layers)
      onStage?.('heightmap')
      const { gl } = this.ctx
      if (this.field) gl.deleteTexture(this.field)
      this.field = createTexture(this.ctx, {
        width: field.width,
        height: field.height,
        internalFormat: gl.RG16F,
        format: gl.RG,
        type: gl.FLOAT,
        data: field.data,
      })
      // The ink mask goes straight from the 2D canvas to the GPU, no readback.
      if (this.ink) gl.deleteTexture(this.ink)
      this.ink = createTexture(this.ctx, { width: 1, height: 1, internalFormat: gl.R8, format: gl.RED, type: gl.UNSIGNED_BYTE })
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, layers.ink)
      this.fieldSize = [field.width, field.height]
      this.fieldScale = field.scale
      this.nameBox = layers.nameBox
      this.fontSize = layers.fontSize
      this.rasterMs = layers.rasterMs
      this.sdfMs = field.sdfMs
      this.sdfInWorker = field.inWorker
      this.inkCanvas = layers.ink
      this.version++
    }
    this.building = (this.building ?? Promise.resolve()).then(run, run)
    return this.building
  }

  /** Lamp position in CSS px: raking at the edges, never quite overhead. */
  lamp(state: InteractionState, cssW: number, cssH: number): [number, number, number] {
    const c = this.nameCenter
    const m = Math.max(cssW, cssH)
    const len = Math.hypot(state.lamp.x, state.lamp.y) || 1
    const reach = Math.max(len, 0.4) / len
    return [c.x + state.lamp.x * reach * 0.9 * m, c.y + state.lamp.y * reach * 0.9 * m, 0.45 * m]
  }

  setUniforms(p: Program, u: Pick<FrameInput, 'cssW' | 'cssH' | 'dpr' | 'depth' | 'ink' | 'diep' | 'state' | 'paper' | 'ink3' | 'accent' | 'backstage' | 'docX' | 'docY' | 'grain'>, unit = 0) {
    if (!this.field || !this.ink) return
    bindTexture(this.ctx, unit, this.field)
    p.setInt('uField', unit)
    bindTexture(this.ctx, unit + 1, this.ink)
    p.setInt('uInkMask', unit + 1)
    p.set('uFieldSize', this.fieldSize[0], this.fieldSize[1])
    p.set('uFieldScale', this.fieldScale)
    p.set('uCss', u.cssW, u.cssH)
    p.set('uDpr', u.dpr)
    const fs = this.fontSize
    const pressDepth = 1 + 0.55 * Math.max(0, u.state.press)
    p.set('uDepth', u.depth * pressDepth)
    p.set('uDepthPx', Math.max(2.5, fs * 0.032))
    p.set('uBevel', Math.max(4, fs * 0.06))
    p.set('uPress', u.state.press)
    p.set('uPressAt', u.state.pressAt.x, u.state.pressAt.y)
    p.set('uDentPx', Math.max(2, fs * 0.02))
    p.set('uDentR', Math.max(60, fs * 0.6))
    p.set('uInk', u.ink)
    p.set('uInkPulse', u.state.inkPulse)
    p.set('uDiep', u.diep)
    p.set('uLamp', ...this.lamp(u.state, u.cssW, u.cssH))
    p.set('uPaper', u.paper[0], u.paper[1], u.paper[2])
    p.set('uInkColor', u.ink3[0], u.ink3[1], u.ink3[2])
    p.set('uAccent', u.accent[0], u.accent[1], u.accent[2])
    p.set('uBackstage', u.backstage)
    if (u.grain) bindTexture(this.ctx, GRAIN_UNIT, u.grain.tex)
    p.setInt('uGrain', GRAIN_UNIT)
    p.set('uGrainOn', u.grain ? 1 : 0)
    p.set('uGrainPx', u.grain?.size ?? 1)
    p.set('uDoc', u.docX, u.docY)
  }

  dispose() {
    if (this.field) this.ctx.gl.deleteTexture(this.field)
    if (this.ink) this.ctx.gl.deleteTexture(this.ink)
    this.field = null
    this.ink = null
  }
}
