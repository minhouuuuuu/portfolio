// The footer's wordmark in relief (slice S11), a view of the shared canvas
// (lib/stage) like the hero. The plate is the plain name, rasterised once
// from the DOM letters; the stretch (D-045) is not baked in: the
// shader reads each pixel from where it was before the stretch, with the
// same cut, band and lengths as the CSS (lib/footer/stretch.ts). So the
// relief follows the scroll without rebuilding the distance field.
//
// The plate stands out of the paper here (RAISED), lit by the same lamp as
// the hero, which follows the pointer. Loaded after the page, when the
// footer comes near; null where the tier says no WebGL, and the ink letters
// of the DOM stay.

import { isBackstage } from '@/lib/backstage'
import { footerRelief, spring as presets } from '@/lib/motion'
import { STRETCH_BASELINE } from '@/lib/footer/stretch'
import { loadStage, type StageFrame, type StageStats } from '@/lib/stage/stage'
import { createProgram, drawFullscreen, FULLSCREEN_VS } from './engine/gl'
import { prewarmField, releaseField } from './heightmap/field'
import { loadPrimaryFace } from './heightmap/font'
import type { ReliefLayers } from './heightmap/rasterize'
import type { InteractionState } from './interaction'
import { cssColor, ReliefScene } from './scene'
import { NOISE_GLSL, RELIEF_GLSL, RELIEF_UNIFORMS_GLSL } from './shaders/relief'
import { Spring } from './spring'
import { renderDpr, settingsForTier } from './tier'

/** NGUYỄN MINH has ten letters; room for a longer name. */
const MAX_LETTERS = 16

const FS = `#version 300 es
precision highp float;
#define FIELD_WARP
#define RAISED
#define EDGE_FADE
${RELIEF_UNIFORMS_GLSL}
// Per letter, CSS px: left and right edges, the stretch, and the band's top
// from the top of the view; then the band's height.
uniform vec4 uLetters[${MAX_LETTERS}];
uniform float uBands[${MAX_LETTERS}];
uniform int uLetterCount;

// lib/footer/stretch.ts, stretchSource, per letter.
vec2 warpCss(vec2 css) {
  float x = 0.0;
  float cut = 0.0;
  float band = 1.0;
  for (int i = 0; i < ${MAX_LETTERS}; i++) {
    if (i >= uLetterCount) break;
    vec4 l = uLetters[i];
    if (css.x >= l.x && css.x < l.y) { x = l.z; cut = l.w; band = uBands[i]; break; }
  }
  float y = css.y;
  if (x <= 0.0 || y < cut) return css;
  if (y < cut + band + x) return vec2(css.x, cut + (y - cut) * band / (band + x));
  return vec2(css.x, y - x);
}
${NOISE_GLSL}
${RELIEF_GLSL}
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 css = vec2(vUv.x, 1.0 - vUv.y) * uCss;
  float ink;
  outColor = vec4(shadeRelief(css, ink), 1.0);
}`

export interface FooterReliefOptions {
  /** The name's block (.stretch-name): the view, and where --stretch lives. */
  view: HTMLElement
  /** One element per capital, in order (.stretch-name-letter). */
  letters: HTMLElement[]
  /** Share of the longest stretch for each letter, as in lib/motion.ts. */
  lengths: readonly number[]
  /** The band each capital stretches through, em above the baseline. */
  bands: Record<string, { center: number; height: number }>
  /** The canvas drew the name: the DOM letters can step aside. */
  onReady: () => void
  /** The stage gave up (too slow, or the GPU dropped the context). */
  onLost: () => void
}

export interface FooterRelief {
  stats(): StageStats
  destroy(): void
}

/** A stretching letter holds its capital three times (StretchName). */
const charOf = (letter: HTMLElement) => [...(letter.textContent ?? '')][0] ?? ''

/** The plain name at its DOM place, for the distance field and the ink mask. */
async function rasterizeWordmark(view: HTMLElement, letters: HTMLElement[], scale: number, inkScale: number): Promise<ReliefLayers> {
  const cs = getComputedStyle(view)
  const text = letters.map(charOf).join('')
  await loadPrimaryFace(cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily, text)
  const t0 = performance.now()
  const vr = view.getBoundingClientRect()
  const fontSize = parseFloat(cs.fontSize)
  const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`

  const draw = (canvas: HTMLCanvasElement, s: number, background: boolean) => {
    canvas.width = Math.max(1, Math.round(vr.width * s))
    canvas.height = Math.max(1, Math.round(vr.height * s))
    const ctx = canvas.getContext('2d', { willReadFrequently: !background })!
    if (background) {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.setTransform(s, 0, 0, s, 0, 0)
    ctx.fillStyle = '#fff'
    ctx.font = font
    ctx.textBaseline = 'alphabetic'
    if ('lang' in ctx) (ctx as unknown as { lang: string }).lang = 'vi'
    const box = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity }
    for (const letter of letters) {
      const char = charOf(letter)
      const r = letter.getBoundingClientRect()
      const m = ctx.measureText(char)
      // CSS centres the font's ascent + descent inside the line box.
      const baseline = r.top - vr.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent
      const x = r.left - vr.left
      ctx.fillText(char, x, baseline)
      box.l = Math.min(box.l, x)
      box.r = Math.max(box.r, r.right - vr.left)
      box.t = Math.min(box.t, baseline - fontSize * 0.7)
      box.b = Math.max(box.b, baseline)
    }
    return { ctx, box }
  }

  const coverage = document.createElement('canvas')
  const { ctx, box } = draw(coverage, scale, false)
  const { data } = ctx.getImageData(0, 0, coverage.width, coverage.height)
  const name = new Float32Array(coverage.width * coverage.height)
  for (let i = 0; i < name.length; i++) name[i] = data[i * 4 + 3] / 255
  const ink = document.createElement('canvas')
  draw(ink, inkScale, true)

  return {
    width: coverage.width,
    height: coverage.height,
    scale,
    name,
    // No printer's marks around this one.
    motifs: new Float32Array(name.length),
    ink,
    nameBox: { x: box.l, y: box.t, w: box.r - box.l, h: box.b - box.t },
    fontSize,
    rasterMs: performance.now() - t0,
  }
}

export async function mountFooterRelief(o: FooterReliefOptions): Promise<FooterRelief | null> {
  prewarmField()
  const stage = await loadStage()
  if (!stage) {
    releaseField()
    return null
  }
  const { ctx, decision } = stage
  const settings = settingsForTier(decision.tier)
  const scene = new ReliefScene(ctx)
  const build = () => scene.buildFrom(() => rasterizeWordmark(o.view, o.letters, settings.heightmapScale, renderDpr(devicePixelRatio, decision.tier)))
  const [p] = await Promise.all([createProgram(ctx, FULLSCREEN_VS, FS), build()])

  const root = document.documentElement
  let paper = cssColor(root, '--color-paper')
  let ink3 = cssColor(root, '--color-ink')
  // Backstage draws the plate as lime contours, like the hero (lib/backstage.ts).
  let accent = cssColor(root, '--color-seal')
  let backstage = isBackstage() ? 1 : 0
  // Backstage changes the tokens under the canvas (lib/backstage.ts).
  const onTheme = () => {
    paper = cssColor(root, '--color-paper')
    ink3 = cssColor(root, '--color-ink')
    accent = cssColor(root, '--color-seal')
    backstage = isBackstage() ? 1 : 0
    stage.request()
  }
  window.addEventListener('backstagechange', onTheme)

  const rest = { delta: 1e-3, speed: 1e-2 }
  const lx = new Spring(presets.light, footerRelief.rest.x, rest)
  const ly = new Spring(presets.light, footerRelief.rest.y, rest)
  const appear = new Spring(presets.default, 0)
  const state = (): InteractionState => ({ lamp: { x: lx.value, y: ly.value }, press: 0, pressAt: { x: 0, y: 0 }, inkPulse: 0 })

  // The lamp follows a mouse or a pen; touch screens keep it at rest.
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const r = o.view.getBoundingClientRect()
    // Far above the footer, the lamp has nothing to light.
    if (e.clientY < r.top - r.height) return
    const c = scene.nameCenter
    const k = footerRelief.reach
    lx.setTarget(Math.max(-k, Math.min(k, (e.clientX - r.left - c.x) / (r.width / 2))))
    ly.setTarget(Math.max(-k, Math.min(k, (e.clientY - r.top - c.y) / (r.height / 2))))
    stage.request()
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  const letters = new Float32Array(MAX_LETTERS * 4)
  const bands = new Float32Array(MAX_LETTERS)
  const shares = new Float32Array(MAX_LETTERS)
  let count = 0
  let fontSize = 0
  let maxEm = 0
  // Letter columns and bands, in view CSS px; read again on resize. The
  // lengths count letters only, as StretchName does; a letter without a
  // clean band, or without a length, does not stretch.
  const measure = () => {
    const vr = o.view.getBoundingClientRect()
    const cs = getComputedStyle(o.view)
    fontSize = parseFloat(cs.fontSize)
    maxEm = parseFloat(cs.getPropertyValue('--stretch-max')) || 0
    count = Math.min(MAX_LETTERS, o.letters.length)
    for (let i = 0; i < count; i++) {
      const r = o.letters[i].getBoundingClientRect()
      const band = o.bands[charOf(o.letters[i])]
      const share = band ? (o.lengths[i % o.lengths.length] ?? 0) : 0
      letters[i * 4] = r.left - vr.left
      letters[i * 4 + 1] = r.right - vr.left
      // The band's top edge, from the top of the line box.
      letters[i * 4 + 3] = r.top - vr.top + (band ? STRETCH_BASELINE - band.center - band.height / 2 : 0) * fontSize
      bands[i] = (band?.height ?? 1) * fontSize
      shares[i] = share
    }
  }
  measure()

  let lastW = 0
  let lastH = 0
  let rebuildTimer = 0
  let firstFrame = true
  let removed = false
  const remove = stage.add({
    el: o.view,
    // The stretch follows the scroll: draw again while in reach.
    scroll: true,
    resize(f: StageFrame) {
      const changed = lastW && (Math.abs(f.cssW - lastW) > 1 || Math.abs(f.cssH - lastH) > 1)
      lastW = f.cssW
      lastH = f.cssH
      if (!changed) return
      measure()
      clearTimeout(rebuildTimer)
      rebuildTimer = window.setTimeout(() => build().then(() => stage.request()), 150)
    },
    alpha: () => appear.value,
    draw(f: StageFrame) {
      let moving = lx.step(f.dt)
      moving = ly.step(f.dt) || moving
      moving = appear.step(f.dt) || moving
      // StretchName writes the eased progress inline; no style recalc to read it.
      const stretch = Number(o.view.style.getPropertyValue('--stretch') || 1)
      for (let i = 0; i < count; i++) letters[i * 4 + 2] = stretch * shares[i] * maxEm * fontSize
      p.use()
      scene.setUniforms(p, { cssW: f.cssW, cssH: f.cssH, dpr: f.dpr, depth: appear.value, ink: 1, diep: 1, state: state(), paper, ink3, accent, backstage, docX: f.docX, docY: f.docY, grain: f.grain })
      p.setArray('uLetters', 4, letters)
      p.setArray('uBands', 1, bands)
      p.setInt('uLetterCount', count)
      ctx.drawCalls = 0
      drawFullscreen(ctx, null, f.width, f.height)
      if (firstFrame) {
        firstFrame = false
        appear.setTarget(1)
        moving = true
        o.onReady()
      }
      return moving
    },
    lost() {
      removed = true
      o.onLost()
    },
  })
  stage.request()

  return {
    stats: () => stage.stats(),
    destroy() {
      clearTimeout(rebuildTimer)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('backstagechange', onTheme)
      remove()
      if (!removed) {
        ctx.gl.deleteProgram(p.program)
        scene.dispose()
      }
      removed = true
    },
  }
}
