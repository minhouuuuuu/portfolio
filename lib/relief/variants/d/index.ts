// Variant D, the deep relief (D-043, D-059). The hero is a wall of plaster:
// the name stands out of it as a block of type, inked on its face, and
// sculptures come out of the plaster around it: a stork of Alsace flying
// east, hoa sữa, a banana leaf, rice. They are modelled offline
// (scripts/sculpt) and arrive as one height atlas (public/hero/sculpt.avif,
// after the page has loaded); layout.ts places them for the hero's shape.
//
// The scene is seen in depth: each pixel marches a ray down through the
// relief (parallax occlusion), from an eye that leans with the pointer, so
// the sides of the letters and of the sculptures show as the visitor moves.
// A lamp follows the pointer and throws soft shadows. When the pointer
// comes near the stork, it beats its near wing, turning on the shoulder,
// until the pointer leaves it in peace.
//
// The bottom edge of the view stays flat paper at its own place (D-032): a
// point at height 0 is seen where it is, whatever the eye does.
import { spring, storkFlight as motionFlight } from '@/lib/motion'
import { bindTexture, createProgram, createTarget, createTexture, deleteTarget, drawFullscreen, FULLSCREEN_VS, type Target } from '../../engine/gl'
import { mountRelief } from '../../runtime'
import { NOISE_GLSL, RELIEF_GLSL, RELIEF_UNIFORMS_GLSL } from '../../shaders/relief'
import { Spring } from '../../spring'
import type { Mount } from '../../types'
import { ATLAS } from './atlas'
import { bounds, compose, farWingOn, pivotOf, sprite, topOf, WING, wingOn, type Placement } from './layout'

/** The look of the wall, in proportion to the hero and the name. */
export const DEEP = {
  /** Height of the type, in font sizes. */
  nameHeight: 0.085,
  /** Height of the sculptures against their own size: 1 is as modelled. */
  relief: 0.6,
  /** The wing lies on the body: it floats this share of the body's height. */
  wingLift: 0.55,
  /** The eye: its height in hero sizes, and how far it leans with the pointer. */
  eyeHeight: 1.15,
  eyeLean: 0.42,
  /** The sculptures under the pointer swell by this much, over this radius (hero widths). */
  swell: 0.18,
  swellRadius: 0.16,
  /** Ray steps by tier; 0 is no parallax (the relief lit in place). */
  steps: { low: 0, mid: 16, high: 32 },
  shadowSteps: { low: 0, mid: 6, high: 12 },
  /** How far the reliefs sink back as the hero scrolls away, 0..1. */
  scrollSink: 0.8,
  /** Wrap of the plaster's diffuse light: 0 is Lambert, more is softer. */
  wrap: 0.45,
  /** How dark a cast shadow gets, and how fast its edge softens with distance. */
  shadow: 0.3,
  penumbra: 0.09,
  /** Where the pointer wakes the stork, in stork widths from its centre. */
  storkReach: 0.62,
} as const

/** Sculptures on the wall at once, the moving wing included. */
const MAX_SPRITES = 8

// ── Bake: the type and the sculptures into one texture ─────────────────────
// R the type (0..1 of its height), G the sculptures (0..1 of uWallH), B when
// each spot rises (0..0.6, so they come out of the wall unevenly), A the
// contact shade (1 none). Baked once per size, and every frame while the
// stork's wing moves.
const BAKE_FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
uniform float uFontPx;
uniform float uWallH;
uniform sampler2D uAtlas;
uniform vec2 uAtlasSize;
uniform int uCount;
uniform vec4 uXf[${MAX_SPRITES}];     // pivot position (CSS px), cos, sin of the turn
uniform vec4 uSp[${MAX_SPRITES}];     // pivot in sprite px, CSS px per sprite px, mirrored (1)
uniform vec4 uRect[${MAX_SPRITES}];   // the sprite in the atlas, px
uniform vec2 uHt[${MAX_SPRITES}];     // top height, lift (CSS px)
in vec2 vUv;
out vec4 outColor;

// The atlas is 8-bit: four taps a little apart smooth its steps away.
vec2 sculpt(vec2 uv) {
  vec2 e = 0.6 / uAtlasSize;
  return 0.25 * (texture(uAtlas, uv + vec2(e.x, e.y)).rg + texture(uAtlas, uv + vec2(-e.x, e.y)).rg
    + texture(uAtlas, uv + vec2(e.x, -e.y)).rg + texture(uAtlas, uv + vec2(-e.x, -e.y)).rg);
}

void main() {
  vec2 css = vUv * uCss;
  vec2 d = texture(uField, css * uFieldScale / uFieldSize).rg / uFieldScale;

  // The type: a flat face with a soft, rounded shoulder, a little wider at
  // its foot. Averaged over a few field texels: the field of a rasterised
  // name has stairs along its diagonals, and the walls would show them.
  float n = 0.0;
  for (int k = 0; k < 8; k++) {
    float a = float(k) * 0.785398 + 0.39;
    vec2 o = vec2(cos(a), sin(a)) * 0.9 / uFieldScale;
    float dk = texture(uField, (css + o) * uFieldScale / uFieldSize).r / uFieldScale;
    float nk = 1.0 - smoothstep(-0.55 * uBevel, 0.6 * uBevel, dk);
    n += nk * nk * (3.0 - 2.0 * nk);
  }
  n /= 8.0;

  float m = 0.0;
  float aoTop = 1.0;
  float aoHalo = 1.0;
  for (int i = 0; i < ${MAX_SPRITES}; i++) {
    if (i >= uCount) break;
    vec2 q = css - uXf[i].xy;
    vec2 l = vec2(q.x * uXf[i].z + q.y * uXf[i].w, -q.x * uXf[i].w + q.y * uXf[i].z) / uSp[i].z;
    if (uSp[i].w > 0.5) l.y = -l.y;
    vec2 sp = uSp[i].xy + l;
    if (sp.x < 1.0 || sp.y < 1.0 || sp.x > uRect[i].z - 1.0 || sp.y > uRect[i].w - 1.0) continue;
    vec2 t = sculpt((uRect[i].xy + sp) / uAtlasSize);
    float h = t.r * uHt[i].x + uHt[i].y * smoothstep(0.02, 0.1, t.r);
    float shade = 0.45 + 0.55 * t.g;
    aoHalo = min(aoHalo, shade);
    if (h >= m) { m = h; aoTop = shade; }
  }
  // Kept clear of the name, and flat along the bottom edge for the page.
  float clear = smoothstep(uFontPx * 0.04, uFontPx * 0.3, d.x);
  float bottom = 1.0 - smoothstep(uCss.y - 70.0, uCss.y - 12.0, css.y);
  m *= clear * bottom;
  float contact = mix(1.0, m > 0.05 ? aoTop : aoHalo, clear * bottom);
  float rise = vnoise(css / 190.0) * 0.6;
  outColor = vec4(n, m / max(uWallH, 1e-3), rise, contact);
}`

// ── The view: march down through the relief, then light what it hits ─────
const FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
${RELIEF_GLSL}
uniform sampler2D uBake;
uniform float uNameH;     // CSS px
uniform float uWallH;     // CSS px
uniform float uNameAmp;   // 0..1, the type rising
uniform float uWallAmp;   // 0..1, the reliefs rising (and sinking on scroll)
uniform vec3 uEye;        // CSS px, z above the wall
uniform vec2 uPointer;    // CSS px
uniform float uSwell;
uniform float uSwellR;
uniform int uSteps;
uniform int uShadowSteps;
uniform vec3 uLight;      // the lamp of this variant, lower than A's
uniform float uWrap;
uniform float uShadow;
uniform float uPenumbra;
in vec2 vUv;
out vec4 outColor;

float maxH() { return uNameH * uNameAmp + uWallH * uWallAmp * (1.0 + uSwell); }

float heightAt(vec2 w, out vec4 b) {
  b = texture(uBake, w / uCss);
  vec2 q = w - uPointer;
  float swell = 1.0 + uSwell * exp(-dot(q, q) / (2.0 * uSwellR * uSwellR));
  // Each spot of the wall comes out at its own moment (B), all of it by the end.
  float up = clamp(uWallAmp * 1.6 - b.b, 0.0, 1.0);
  up = up * up * (3.0 - 2.0 * up);
  vec2 pq = w - uPressAt;
  float dent = uPress * uDentPx * 2.5 * exp(-dot(pq, pq) / (2.0 * uDentR * uDentR));
  return b.r * uNameH * uNameAmp + b.g * uWallH * up * swell - dent;
}

float heightAt(vec2 w) {
  vec4 b;
  return heightAt(w, b);
}

void main() {
  vec2 P = vec2(vUv.x, 1.0 - vUv.y) * uCss;
  float texFade = textureFade(P);

  // Where the ray from the eye through P meets height h on the wall.
  vec2 lean = (P - uEye.xy) / uEye.z;
  float top = maxH();
  float h = 0.0;
  if (uSteps > 0 && top > 0.01) {
    float prevH = top;
    float prevF = heightAt(P - top * lean) - top;
    // A different start per pixel: the layers of the march leave noise that
    // the refinement below removes, not bands along the walls.
    float jit = hash12(P * 0.71 + 3.3);
    h = 0.0;
    for (int i = 1; i <= 65; i++) {
      if (i > uSteps + 1) break;
      float hi = max(top * (1.0 - (float(i) - jit) / float(uSteps)), 0.0);
      float f = heightAt(P - hi * lean) - hi;
      if (f >= 0.0) {
        // Narrow the crossing down between the last miss and this hit, then
        // interpolate: steep walls land where they are, without steps.
        float lo = hi, hiH = prevH, fLo = f, fHi = prevF;
        for (int k = 0; k < 5; k++) {
          float mid = 0.5 * (lo + hiH);
          float fm = heightAt(P - mid * lean) - mid;
          if (fm >= 0.0) { lo = mid; fLo = fm; } else { hiH = mid; fHi = fm; }
        }
        h = mix(hiH, lo, fHi / (fHi - fLo));
        break;
      }
      prevH = hi;
      prevF = f;
    }
  }
  vec2 w = P - h * lean;
  vec4 b;
  h = heightAt(w, b);

  // Normal of the relief where the ray landed.
  float e = 1.25;
  float gx = (heightAt(w + vec2(e, 0.0)) - heightAt(w - vec2(e, 0.0))) / (2.0 * e);
  float gy = (heightAt(w + vec2(0.0, e)) - heightAt(w - vec2(0.0, e))) / (2.0 * e);
  vec3 tooth = vnoised(w * 0.9);
  gx += tooth.y * 0.05 * texFade;
  gy += tooth.z * 0.05 * texFade;
  vec3 N = normalize(vec3(-gx, -gy, 1.0));

  vec3 Pw = vec3(w, h);
  vec3 L = normalize(uLight - Pw);
  vec3 Lf = normalize(uLight - vec3(w, 0.0));
  // Plaster scatters: wrapped diffuse light. Flat paper keeps the page's
  // own tone, only the slopes change it.
  float wrapN = max(dot(N, L) + uWrap, 0.0) / (1.0 + uWrap);
  float wrapF = max(Lf.z + uWrap, 0.0) / (1.0 + uWrap);
  float shade = 1.0 + (wrapN - wrapF) * 0.85;

  // Cast shadows: the type and the reliefs throw their shade across the wall.
  if (uShadowSteps > 0) {
    float flatLen = max(length(L.xy), 1e-3);
    vec2 dir = L.xy / flatLen;
    float rise = L.z / flatLen;
    float stepLen = max(uBevel * 0.5, 3.0);
    // A different start per pixel: the steps leave noise, not bands.
    // Interleaved gradient noise: an even, fine grain where a hash clumps.
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float occ = 0.0;
    for (int i = 0; i < 24; i++) {
      if (i >= uShadowSteps) break;
      float t = (float(i) + jitter + 0.5) * stepLen;
      float hs = heightAt(w + dir * t);
      float fall = 1.0 - (float(i) + jitter) / float(uShadowSteps + 1);
      // The farther the occluder, the softer the edge it throws.
      float soft = uNameH * 0.25 + t * uPenumbra;
      occ = max(occ, clamp((hs - (h + t * rise)) / soft, 0.0, 1.0) * fall);
    }
    shade *= 1.0 - uShadow * occ;
  }

  // The wall darkens a little where it meets a motif.
  shade *= mix(1.0, b.a, clamp(uWallAmp, 0.0, 1.0));
  shade = clamp(shade, 0.5, 1.25);

  if (uBackstage > 0.5) {
    // Backstage: the same wall surveyed, not lit. Level lines of the
    // sculptures and the type, and the outline of the name.
    vec2 dn = texture(uField, w * uFieldScale / uFieldSize).rg / uFieldScale;
    float lines = isoLine(h, max(uWallH * 0.12, 1.0), 1.1) * step(0.3, h);
    float edge = 1.0 - smoothstep(0.0, max(fwidth(dn.x), 1e-4) * 1.6, abs(dn.x));
    float grid = max(isoLine(w.x + gx * 30.0, 32.0, 1.0), isoLine(w.y + gy * 30.0, 32.0, 1.0)) * 0.14 * texFade;
    outColor = vec4(mix(uPaper, uAccent, clamp(max(max(lines, edge), grid), 0.0, 1.0)), 1.0);
    return;
  }

  vec3 paper = paperAt(w, texFade);

  // Ink on the face of the type only, from the crisp mask, where the ray
  // landed: the ink moves with the letters as the eye leans.
  vec2 wob = (vec2(vnoise(w * 0.45), vnoise(w * 0.45 + 31.7)) - 0.5) * 0.9;
  float inkCov = smoothstep(0.3, 0.7, texture(uInkMask, (w + wob) / uCss).r);
  float face = mix(1.0, smoothstep(0.72, 0.96, b.r), uNameAmp);
  float density = 0.94 + (vnoise(w * 0.07) - 0.5) * 0.08 + (vnoise(w * 0.8) - 0.5) * 0.04;
  inkCov *= clamp(density * max(uInk, uInkPulse), 0.0, 1.0) * face;

  vec3 col = mix(paper, uInkColor, inkCov) * shade;
  col *= mix(vec3(1.0), vec3(1.0, 0.968, 0.93), clamp((1.0 - shade) * 1.5, 0.0, 1.0));

  // Plaster takes a soft sheen on the slopes that face the lamp.
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  vec3 Hf = normalize(Lf + vec3(0.0, 0.0, 1.0));
  col += max(pow(max(dot(N, H), 0.0), 20.0) - pow(Hf.z, 20.0), 0.0) * 0.06 * (1.0 - 0.6 * inkCov);

  // Điệp flecks, as in A, on the wall where the ray landed.
  vec2 cell = floor(w / 7.0);
  if (hash12(cell + 17.0) > 0.955) {
    vec2 cc = (cell + 0.25 + 0.5 * vec2(hash12(cell + 3.1), hash12(cell + 7.7))) * 7.0;
    float m = 1.0 - smoothstep(0.35, 1.1, length(w - cc));
    vec3 ns = normalize(vec3((vec2(hash12(cell + 11.3), hash12(cell + 19.1)) - 0.5) * 1.5, 1.0));
    float glint = pow(max(dot(ns, H), 0.0), 220.0);
    vec3 pearl = mix(vec3(1.0, 0.95, 0.9), vec3(0.9, 0.96, 1.0), hash12(cell + 5.5));
    col += pearl * glint * m * 0.45 * uDiep * (1.0 - inkCov) * texFade;
  }
  outColor = vec4(col, 1.0);
}`

/** Loads the atlas into a texture. Null when it cannot be had: the wall stays bare. */
async function loadAtlas(ctx: Parameters<typeof createTexture>[0]): Promise<WebGLTexture | null> {
  try {
    const res = await fetch(ATLAS.src)
    if (!res.ok) return null
    const bmp = await createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
    const { gl } = ctx
    const tex = createTexture(ctx, { width: bmp.width, height: bmp.height, internalFormat: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE })
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp)
    bmp.close()
    return tex
  } catch {
    return null
  }
}

export const mount: Mount = (o) =>
  mountRelief(
    o,
    async (ctx, scene, tier) => {
      const { gl } = ctx
      const [bake, view] = await Promise.all([createProgram(ctx, FULLSCREEN_VS, BAKE_FS), createProgram(ctx, FULLSCREEN_VS, FS)])
      // Heights want more than 8 bits, or the slopes come out in steps.
      const float = !!gl.getExtension('EXT_color_buffer_float')
      const reduced = matchMedia('(prefers-reduced-motion: reduce)')
      let target: Target | null = null
      let baked = ''
      let atlas: WebGLTexture | null = null
      let disposed = false
      // The sculptures come out of the plaster once the atlas is in.
      let arrived = 0
      const rise = new Spring(spring.sculptRise, 0)

      // The stork: how awake it is (0 gliding, 1 beating), and where its beat is.
      const awake = new Spring(spring.storkWake, 0)
      let phase = 0
      let wall: { key: string; still: Placement[]; stork: Placement; top: number } | null = null

      void loadAtlas(ctx).then((tex) => {
        if (disposed) {
          if (tex) gl.deleteTexture(tex)
          return
        }
        atlas = tex
        if (!tex) return
        if (reduced.matches) rise.snap(1)
        else rise.setTarget(1)
        arrived = performance.now()
        baked = ''
      })

      const layout = (W: number, H: number) => {
        const key = `${Math.round(W)}x${Math.round(H)}:${scene.version}`
        if (wall?.key === key) return wall
        const nb = scene.nameBox
        const { still, stork } = compose(W, H, { x: nb.x, y: nb.y, w: nb.w, h: nb.h })
        const lift = topOf(stork) * DEEP.wingLift
        const top = Math.max(...still.map(topOf), topOf(wingOn(stork, WING.up, lift))) * DEEP.relief
        wall = { key, still, stork, top }
        return wall
      }

      /** The wing now, and the stork lifted a little on each downstroke. */
      const flight = (w: NonNullable<typeof wall>) => {
        const e = awake.value
        const mid = (WING.up + WING.down) / 2
        const amp = (WING.up - WING.down) / 2
        const angle = WING.rest + (mid - WING.rest) * e + amp * e * Math.sin(phase)
        const bob = Math.cos(phase) * e * motionFlight.bob * w.stork.scale * sprite('stork').h
        const stork = { ...w.stork, y: w.stork.y - bob }
        const lift = topOf(stork) * DEEP.wingLift
        return { placements: [...w.still.filter((p) => p !== w.stork), farWingOn(stork, angle), stork, wingOn(stork, angle, lift)], key: `${angle.toFixed(4)}:${bob.toFixed(2)}` }
      }

      // What the last bake covered of the stork: while only the wings move,
      // the next bake redraws that box and the new one, nothing else.
      let lastWall = ''
      let lastBox: [number, number, number, number] | null = null
      const storkBox = (ps: Placement[]): [number, number, number, number] => {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
        for (const p of ps) {
          if (p.sprite !== 'stork' && p.sprite !== 'wing') continue
          const b = bounds(p)
          x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h)
        }
        return [x0, y0, x1, y1]
      }

      const rebake = (cssW: number, cssH: number) => {
        const w = layout(cssW, cssH)
        const { placements, key } = flight(w)
        const wallKey = `${w.key}:${atlas ? 1 : 0}`
        const full = `${wallKey}:${key}`
        if (full === baked && target) return w
        const bw = Math.max(1, Math.round(cssW)), bh = Math.max(1, Math.round(cssH))
        if (target && (target.width !== bw || target.height !== bh)) {
          deleteTarget(ctx, target)
          target = null
        }
        const box = storkBox(placements)
        const partial = !!target && wallKey === lastWall && lastBox
        const clip = partial
          ? [Math.min(box[0], lastBox![0]) - 4, Math.min(box[1], lastBox![1]) - 4, Math.max(box[2], lastBox![2]) + 4, Math.max(box[3], lastBox![3]) + 4]
          : null
        lastWall = wallKey
        lastBox = box
        target ??= float
          ? createTarget(ctx, bw, bh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT)
          : createTarget(ctx, bw, bh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE)
        bake.use()
        scene.setUniforms(bake, { cssW, cssH, dpr: 1, depth: 1, ink: 1, diep: 0, state: { lamp: { x: 0, y: 0 }, press: 0, pressAt: { x: 0, y: 0 }, inkPulse: 0 }, paper: [0, 0, 0], ink3: [0, 0, 0], accent: [0, 0, 0], backstage: 0, docX: 0, docY: 0, grain: null })
        bake.set('uFontPx', scene.fontSize)
        bake.set('uWallH', w.top)
        const n = atlas ? Math.min(MAX_SPRITES, placements.length) : 0
        const xf = new Float32Array(MAX_SPRITES * 4), sp = new Float32Array(MAX_SPRITES * 4)
        const rect = new Float32Array(MAX_SPRITES * 4), ht = new Float32Array(MAX_SPRITES * 2)
        for (let i = 0; i < n; i++) {
          const p = placements[i]
          const s = sprite(p.sprite)
          const [px, py] = pivotOf(p.sprite)
          xf.set([p.x, p.y, Math.cos(p.rot), Math.sin(p.rot)], i * 4)
          sp.set([px, py, p.scale, p.flipY ? 1 : 0], i * 4)
          rect.set([s.x, s.y, s.w, s.h], i * 4)
          ht.set([s.hmax * p.scale * p.depth * DEEP.relief, (p.lift ?? 0) * DEEP.relief], i * 2)
        }
        bake.setInt('uCount', n)
        bake.setArray('uXf', 4, xf)
        bake.setArray('uSp', 4, sp)
        bake.setArray('uRect', 4, rect)
        bake.setArray('uHt', 2, ht)
        bake.set('uAtlasSize', ATLAS.width, ATLAS.height)
        if (atlas) bindTexture(ctx, 4, atlas)
        bake.setInt('uAtlas', 4)
        if (clip) {
          // The bake's rows run with CSS y: the scissor takes the box as it is.
          const x0 = Math.max(0, Math.floor(clip[0])), y0 = Math.max(0, Math.floor(clip[1]))
          gl.enable(gl.SCISSOR_TEST)
          gl.scissor(x0, y0, Math.max(0, Math.min(bw, Math.ceil(clip[2])) - x0), Math.max(0, Math.min(bh, Math.ceil(clip[3])) - y0))
        }
        drawFullscreen(ctx, target, bw, bh)
        if (clip) gl.disable(gl.SCISSOR_TEST)
        baked = full
        return w
      }

      return {
        scroll: true,
        step(dt, f) {
          let moving = rise.step(dt)
          // Wake the stork when the pointer comes near it.
          if (wall && !reduced.matches) {
            const c = scene.nameCenter
            const px = c.x + f.state.lamp.x * (f.cssW / 2), py = c.y + f.state.lamp.y * (f.cssH / 2)
            const b = bounds(wall.stork)
            const reach = DEEP.storkReach * b.w
            const near = Math.hypot(px - (b.x + b.w / 2), py - (b.y + b.h / 2)) < reach
            awake.setTarget(near ? 1 : 0)
          } else awake.setTarget(0)
          if (awake.step(dt)) moving = true
          if (awake.value > 1e-3) {
            phase += dt * Math.PI * 2 * motionFlight.beatHz
            moving = true
          } else phase = 0
          return moving || (arrived > 0 && performance.now() - arrived < 50)
        },
        draw(f) {
          if (!scene.field) return
          const w = rebake(f.cssW, f.cssH)
          view.use()
          scene.setUniforms(view, f)
          bindTexture(ctx, 3, target!.tex)
          view.setInt('uBake', 3)

          const W = f.cssW
          const H = f.cssH
          const fs = scene.fontSize
          const sink = 1 - DEEP.scrollSink * f.scroll
          const c = scene.nameCenter
          const lamp = f.state.lamp
          view.set('uNameH', DEEP.nameHeight * fs)
          view.set('uWallH', w.top)
          view.set('uNameAmp', f.depth)
          view.set('uWallAmp', f.depth * sink * rise.value)
          // The eye leans toward the pointer, and rises as the hero scrolls up.
          const m = Math.max(W, H)
          view.set('uEye', W / 2 + lamp.x * (W / 2) * DEEP.eyeLean, H * 0.45 + lamp.y * (H / 2) * DEEP.eyeLean - f.scroll * H * 0.5, DEEP.eyeHeight * m)
          view.set('uPointer', c.x + lamp.x * (W / 2), c.y + lamp.y * (H / 2))
          view.set('uSwell', DEEP.swell)
          view.set('uSwellR', DEEP.swellRadius * W)
          view.setInt('uSteps', DEEP.steps[tier])
          view.setInt('uShadowSteps', DEEP.shadowSteps[tier])
          view.set('uWrap', DEEP.wrap)
          view.set('uShadow', DEEP.shadow)
          view.set('uPenumbra', DEEP.penumbra)
          // A lamp lower than A's: more of the plaster is in raking light.
          const [lx, ly] = scene.lamp(f.state, W, H)
          view.set('uLight', lx, ly, 0.42 * m)
          drawFullscreen(ctx, null, f.width, f.height)
        },
        extra: () => ({ steps: String(DEEP.steps[tier]), bake: float ? 'rgba16f' : 'rgba8', atlas: atlas ? 'in' : 'out' }),
        dispose() {
          disposed = true
          if (target) deleteTarget(ctx, target)
          if (atlas) gl.deleteTexture(atlas)
          gl.deleteProgram(bake.program)
          gl.deleteProgram(view.program)
        },
      }
    },
    // The name only: the sculptures come from the atlas, not the field.
    { wall: () => {} },
  )
