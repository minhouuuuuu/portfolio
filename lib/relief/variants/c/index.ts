// Prototype C: Typeset. The relief of A, under the same lamp, set in type.
// Each cell of a grid takes the sort whose ink coverage matches the tone of
// the relief beneath it. The ramp runs from Vietnamese tone marks on their
// own, through plain vowels, to vowels carrying two diacritics, all measured
// rather than ranked by eye. The pointer knocks sorts loose; they settle back.
//
// Two passes: the relief is shaded once per cell (2×2 samples) into a small
// target, then every pixel looks up its cell and draws the sort from an atlas
// rasterised at the exact device size of a cell.
import { typeset } from '@/lib/motion'
import { play, sound } from '@/lib/sound'
import { bindTexture, createProgram, createTarget, createTexture, deleteTarget, drawFullscreen, FULLSCREEN_VS, type GL, type Target } from '../../engine/gl'
import { mountRelief, type FrameInput } from '../../runtime'
import { NOISE_GLSL, RELIEF_GLSL, RELIEF_UNIFORMS_GLSL } from '../../shaders/relief'
import type { Mount } from '../../types'

const SORTS = '.,`´~:;ıiìíaăâđeêoôơuưầẫặểộợữựằẵỗởĐƠƯ'
/** Set again with a stroke, for the darkest tones. */
const HEAVY = 'ầẫặểộợữựĐƠƯ'
const LUT_SIZE = 64
const TRAIL = 24

const CELLS_FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
${RELIEF_GLSL}
uniform vec2 uCellCss;
uniform vec3 uTrail[${TRAIL}]; // CSS px, age in s; a negative age is unused
uniform float uRadius;
uniform float uSettle;
out vec4 outColor;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 base = cell * uCellCss;
  float paperL = dot(uPaper, LUMA);
  float dark = 0.0;
  float light = 0.0;
  float inkSum = 0.0;
  for (int j = 0; j < 2; j++) {
    for (int i = 0; i < 2; i++) {
      vec2 css = base + (vec2(float(i), float(j)) + 0.5) * 0.5 * uCellCss;
      float ink;
      float l = dot(shadeRelief(css, ink), LUMA) / paperL;
      dark += max(1.0 - l, 0.0);
      light += max(l - 1.0, 0.0);
      inkSum += ink;
    }
  }
  vec2 centre = base + 0.5 * uCellCss;
  float heat = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec3 p = uTrail[i];
    if (p.z < 0.0) continue;
    vec2 d = (centre - p.xy) / uRadius;
    heat = max(heat, exp(-dot(d, d)) * (1.0 - smoothstep(0.0, uSettle, p.z)));
  }
  // Highlights are small next to shadows: scaled up to keep 8-bit precision.
  outColor = vec4(dark * 0.25, min(light * 0.75, 1.0), inkSum * 0.25, heat);
}`

const COMPOSE_FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
${RELIEF_GLSL}
uniform sampler2D uCells;  // per cell: shadow, highlight, ink, heat
uniform sampler2D uAtlas;  // sorts side by side, one device-px cell each
uniform vec4 uLut[${LUT_SIZE}]; // per tone, the four sorts nearest in coverage
uniform float uSlots;
uniform vec2 uCellDev;
uniform vec2 uGrid;
uniform vec2 uRes;
uniform vec2 uOrigin;      // the view's corner in the shared canvas, device px
uniform float uSet;        // 0: the proof (plain relief), 1: all type set
uniform float uTime;
uniform float uShuffleHz;
uniform float uProof;      // the name's ink, faint under the type
out vec4 outColor;
// Neighbouring cells of the same tone take different sorts, so a stroke
// reads as text rather than one letter repeated.
float lut(float t, vec2 cell) {
  vec4 four = uLut[int(clamp(t, 0.0, 1.0) * ${LUT_SIZE - 1}.0 + 0.5)];
  float pick = floor(hash12(cell + 4.2) * 4.0);
  return pick < 1.0 ? four.x : pick < 2.0 ? four.y : pick < 3.0 ? four.z : four.w;
}
void main() {
  vec2 fc = gl_FragCoord.xy - uOrigin;
  vec2 dev = vec2(fc.x, uRes.y - fc.y);
  vec2 cell = floor(dev / uCellDev);
  vec2 css = dev / uDpr;
  // The compositor sets the lines left to right, a little out of order.
  float due = 0.7 * (cell.x / uGrid.x) + 0.28 * hash12(cell + 9.1);
  if (uSet < due) {
    float ink;
    outColor = vec4(shadeRelief(css, ink), 1.0);
    return;
  }
  vec4 s = texelFetch(uCells, ivec2(cell), 0);
  vec3 paper = paperAt(css, textureFade(css));
  paper = mix(paper, uInkColor, texture(uInkMask, css / uCss).r * uProof * uInk);
  float tone = smoothstep(0.03, 0.8, s.r);
  float hl = smoothstep(0.04, 0.6, s.g);
  float heat = s.a;
  bool loose = hash12(cell + 0.37) < heat * 0.85;
  bool lit = !loose && hl > tone;
  float slot;
  if (loose) {
    float k = floor(uTime * uShuffleHz);
    slot = 1.0 + floor(hash12(cell + vec2(k * 1.618, k * 0.731)) * (uSlots - 1.0));
    tone = max(tone, 0.4 * heat);
  } else {
    slot = lut(lit ? hl : tone, cell);
  }
  vec2 inCell = dev - cell * uCellDev;
  float cov = slot > 0.0 ? texelFetch(uAtlas, ivec2(slot * uCellDev.x + inCell.x, inCell.y), 0).r : 0.0;
  vec3 col = lit
    ? mix(paper, vec3(1.0, 0.996, 0.985), cov * hl * 0.85)
    : mix(paper, uInkColor, cov * mix(0.5, 1.0, tone));
  outColor = vec4(col, 1.0);
}`

interface Atlas {
  tex: WebGLTexture
  slots: number
  lut: Float32Array
}

function monoFamily() {
  return getComputedStyle(document.documentElement).getPropertyValue('--font-jetbrains').trim() || 'monospace'
}

/** Rasterises the sorts at the device size of a cell, measures their ink
 *  and maps tone (0..1) to the sort with the nearest coverage. Slot 0 is the
 *  blank. */
function buildAtlas(ctx: GL, cellW: number, cellH: number, family: string): Atlas {
  const sorts = [...[...SORTS].map((ch) => ({ ch, heavy: false })), ...[...HEAVY].map((ch) => ({ ch, heavy: true }))]
  const slots = sorts.length + 1
  const canvas = document.createElement('canvas')
  canvas.width = cellW * slots
  canvas.height = cellH
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  g.fillStyle = '#000'
  g.fillRect(0, 0, canvas.width, canvas.height)
  const px = cellH * 0.74
  g.font = `${px}px ${family}`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillStyle = '#fff'
  g.strokeStyle = '#fff'
  g.lineWidth = px * 0.07
  g.lineJoin = 'round'
  sorts.forEach((s, i) => {
    const x0 = (i + 1) * cellW
    g.save()
    g.beginPath()
    g.rect(x0, 0, cellW, cellH)
    g.clip()
    g.fillText(s.ch, x0 + cellW / 2, cellH * 0.8)
    if (s.heavy) g.strokeText(s.ch, x0 + cellW / 2, cellH * 0.8)
    g.restore()
  })

  const data = g.getImageData(0, 0, canvas.width, canvas.height).data
  const cov = new Float32Array(slots)
  for (let y = 0; y < cellH; y++) {
    for (let x = cellW; x < canvas.width; x++) cov[Math.floor(x / cellW)] += data[(y * canvas.width + x) * 4]
  }
  let max = 0
  for (let i = 1; i < slots; i++) max = Math.max(max, cov[i])
  let min = Infinity
  for (let i = 1; i < slots; i++) {
    cov[i] /= max || 1
    min = Math.min(min, cov[i])
  }
  const lut = new Float32Array(LUT_SIZE * 4)
  const order = Array.from({ length: slots - 1 }, (_, i) => i + 1)
  for (let k = 0; k < LUT_SIZE; k++) {
    const t = k / (LUT_SIZE - 1)
    if (t < min * 0.5) continue
    order.sort((a, b) => Math.abs(cov[a] - t) - Math.abs(cov[b] - t))
    for (let j = 0; j < 4; j++) lut[k * 4 + j] = order[j]
  }

  const { gl } = ctx
  const tex = createTexture(ctx, { width: 1, height: 1, internalFormat: gl.R8, format: gl.RED, type: gl.UNSIGNED_BYTE, filter: gl.NEAREST })
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, canvas)
  return { tex, slots, lut }
}

export const mount: Mount = (o) =>
  mountRelief(o, async (ctx, scene) => {
    const { gl } = ctx
    const family = monoFamily()
    await document.fonts.load(`32px ${family}`, SORTS).catch(() => [])
    const [cells, compose] = await Promise.all([createProgram(ctx, FULLSCREEN_VS, CELLS_FS), createProgram(ctx, FULLSCREEN_VS, COMPOSE_FS)])

    let atlas: Atlas | null = null
    let grid: Target | null = null
    let cellW = 0
    let cellH = 0
    let cols = 0
    let rows = 0
    let dpr = 1
    const trail: { x: number; y: number; t: number }[] = []
    const trailBuf = new Float32Array(TRAIL * 3)

    let proof = 0.14

    // Cells follow the size of the name: about fourteen rows to a line of it.
    const layout = (f: FrameInput) => {
      dpr = f.dpr
      const h = Math.round(Math.min(14, Math.max(6, scene.fontSize / 14)) * f.dpr)
      const w = Math.round(h * 0.56)
      if (!atlas || h !== cellH || w !== cellW) {
        if (atlas) gl.deleteTexture(atlas.tex)
        cellW = w
        cellH = h
        atlas = buildAtlas(ctx, w, h, family)
      }
      const c = Math.ceil(f.width / cellW)
      const r = Math.ceil(f.height / cellH)
      if (!grid || c !== cols || r !== rows) {
        if (grid) deleteTarget(ctx, grid)
        cols = c
        rows = r
        grid = createTarget(ctx, c, r, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST)
      }
    }

    // The hand: recent pointer positions, kept until their cells settle.
    const onPointer = (e: PointerEvent) => {
      if (o.reducedMotion) return
      const now = performance.now()
      const last = trail[trail.length - 1]
      if (last && now - last.t < 40 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < cellH / dpr) return
      trail.push({ x: e.clientX, y: e.clientY, t: now })
      if (trail.length > TRAIL) trail.shift()
      // A sort knocked loose clacks, if the hand is over the type.
      if (sound.isOn()) {
        const r = o.name.getBoundingClientRect()
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) play('type')
      }
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })

    return {
      step() {
        const now = performance.now()
        while (trail.length && (now - trail[0].t) / 1000 > typeset.settle) trail.shift()
        return trail.length > 0
      },
      draw(f) {
        layout(f)
        const now = performance.now()
        const rect = trail.length ? o.hero.getBoundingClientRect() : null
        for (let i = 0; i < TRAIL; i++) {
          const p = trail[i]
          if (p && rect) {
            trailBuf[i * 3] = p.x - rect.left
            trailBuf[i * 3 + 1] = p.y - rect.top
            trailBuf[i * 3 + 2] = (now - p.t) / 1000
          } else {
            trailBuf[i * 3 + 2] = -1
          }
        }

        cells.use()
        scene.setUniforms(cells, f)
        cells.set('uCellCss', cellW / f.dpr, cellH / f.dpr)
        cells.setArray('uTrail', 3, trailBuf)
        cells.set('uRadius', (typeset.radiusCells * cellH) / f.dpr)
        cells.set('uSettle', typeset.settle)
        drawFullscreen(ctx, grid, cols, rows)

        compose.use()
        scene.setUniforms(compose, f)
        bindTexture(ctx, 2, grid!.tex)
        compose.setInt('uCells', 2)
        bindTexture(ctx, 3, atlas!.tex)
        compose.setInt('uAtlas', 3)
        compose.setArray('uLut', 4, atlas!.lut)
        compose.set('uProof', proof)
        compose.set('uSlots', atlas!.slots)
        compose.set('uCellDev', cellW, cellH)
        compose.set('uGrid', cols, rows)
        compose.set('uRes', f.width, f.height)
        compose.set('uOrigin', f.x, f.y)
        // The plate going in is the compositor setting the type.
        compose.set('uSet', f.depth)
        compose.set('uTime', f.time)
        compose.set('uShuffleHz', typeset.shuffleHz)
        drawFullscreen(ctx, null, f.width, f.height)
      },
      set(key, value) {
        if (key !== 'proof') return false
        proof = value ? 0.14 : 0
        return true
      },
      extra: () => ({
        grid: `${cols}×${rows} · cell ${(cellW / dpr).toFixed(1)}×${(cellH / dpr).toFixed(1)} px`,
        sorts: String((atlas?.slots ?? 1) - 1),
      }),
      dispose() {
        window.removeEventListener('pointermove', onPointer)
        window.removeEventListener('pointerdown', onPointer)
        gl.deleteProgram(cells.program)
        gl.deleteProgram(compose.program)
        if (atlas) gl.deleteTexture(atlas.tex)
        if (grid) deleteTarget(ctx, grid)
      },
    }
  })
