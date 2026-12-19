// Variant D, the deep relief (D-043). The hero is a wall of plaster: the name
// stands out of it as a block of type, inked on its face, and folds carved in
// the plaster run around it. The scene is seen in depth: each pixel marches
// a ray down through the relief (parallax occlusion), from an eye that leans
// with the pointer, so the walls of the letters and of the folds show their
// sides as the visitor moves. A lamp follows the pointer and the folds swell
// a little under it. Nothing is a model or an image: the name comes from the
// shared distance field, the folds from noise, baked once per size.
//
// The bottom edge of the view stays flat paper at its own place (D-032): a
// point at height 0 is seen where it is, whatever the eye does.
import { bindTexture, createProgram, createTarget, deleteTarget, drawFullscreen, FULLSCREEN_VS, type Target } from '../../engine/gl'
import { mountRelief } from '../../runtime'
import { NOISE_GLSL, RELIEF_GLSL, RELIEF_UNIFORMS_GLSL } from '../../shaders/relief'
import type { Mount } from '../../types'

/** The look of the wall, in proportion to the hero and the name. */
export const DEEP = {
  /** Height of the type, in font sizes. */
  nameHeight: 0.085,
  /** Height of the folds, in hero widths. */
  wallHeight: 0.016,
  /** Depth of the printer's marks cut in the plaster, in font sizes. */
  markDepth: 0.02,
  /** Width of a fold, in hero widths. */
  foldScale: 0.42,
  /** The eye: its height in hero sizes, and how far it leans with the pointer. */
  eyeHeight: 1.15,
  eyeLean: 0.42,
  /** The folds under the pointer swell by this much, over this radius (hero widths). */
  swell: 0.55,
  swellRadius: 0.16,
  /** Ray steps by tier; 0 is no parallax (the relief lit in place). */
  steps: { low: 0, mid: 16, high: 32 },
  shadowSteps: { low: 0, mid: 6, high: 12 },
  /** How far the reliefs sink back as the hero scrolls away, 0..1. */
  scrollSink: 0.8,
} as const

// ── Bake: name, folds and marks into one texture, once per size ──────────
// R the type (0..1 of its height), G the folds (0..1), B the marks (0..1),
// A where the folds are allowed at all (for the shading of their valleys).
const BAKE_FS = `#version 300 es
precision highp float;
${RELIEF_UNIFORMS_GLSL}
${NOISE_GLSL}
uniform float uFontPx;
uniform float uFoldPx;
in vec2 vUv;
out vec4 outColor;

// Smooth noise: two octaves only, so the folds bend without going lumpy.
float fbm(vec2 p) {
  float s = 0.0, a = 0.6;
  for (int i = 0; i < 2; i++) {
    s += a * vnoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.31;
    a *= 0.5;
  }
  return s;
}

void main() {
  vec2 css = vUv * uCss;
  vec2 d = texture(uField, css * uFieldScale / uFieldSize).rg / uFieldScale;

  // The type: a flat face with a rounded shoulder, a little wider at its foot.
  float n = 1.0 - smoothstep(-0.45 * uBevel, 0.55 * uBevel, d.x);
  n = n * n * (3.0 - 2.0 * n);

  // The folds: long bands that run across the wall on a slant, bent by noise
  // so no two are alike, with a finer ripple on their backs.
  vec2 p = css / uFoldPx;
  float w = fbm(p * 0.55 + 3.7);
  float phase = p.y * 0.8 + p.x * 0.38 + 1.25 * w;
  float s = 0.5 + 0.5 * sin(phase * 6.2832);
  // Narrow rounded ridges with flat plaster between, on a slow swell.
  float ridge = smoothstep(0.42, 1.0, s);
  ridge = ridge * ridge * (3.0 - 2.0 * ridge);
  float swell = 0.5 + 0.5 * sin(phase * 6.2832 * 0.5 + 1.3);
  float folds = ridge * (0.7 + 0.3 * swell) + 0.12 * s;

  // Kept clear of the name, strongest toward the edges, gone along the
  // bottom where the page takes over.
  float clear = smoothstep(uFontPx * 0.12, uFontPx * 0.95, d.x);
  vec2 c = (css / uCss - vec2(0.5, 0.45)) * vec2(1.0, 1.25);
  float edge = mix(0.5, 1.0, smoothstep(0.1, 0.62, length(c)));
  float bottom = 1.0 - smoothstep(uCss.y * 0.55, uCss.y - 60.0, css.y);
  float mask = clear * edge * bottom;

  float marks = 1.0 - smoothstep(-0.6 * uBevel, 0.4 * uBevel, d.y);
  outColor = vec4(n, folds * mask, marks, mask);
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
uniform float uMarkD;     // CSS px
uniform float uNameAmp;   // 0..1, the type rising
uniform float uWallAmp;   // 0..1, the folds rising (and sinking on scroll)
uniform vec3 uEye;        // CSS px, z above the wall
uniform vec2 uPointer;    // CSS px
uniform float uSwell;
uniform float uSwellR;
uniform int uSteps;
uniform int uShadowSteps;
uniform vec3 uLight;      // the lamp of this variant, lower than A's
in vec2 vUv;
out vec4 outColor;

float maxH() { return uNameH * uNameAmp + uWallH * uWallAmp * (1.0 + uSwell); }

float heightAt(vec2 w, out vec4 b) {
  b = texture(uBake, w / uCss);
  vec2 q = w - uPointer;
  float swell = 1.0 + uSwell * exp(-dot(q, q) / (2.0 * uSwellR * uSwellR));
  vec2 pq = w - uPressAt;
  float dent = uPress * uDentPx * 2.5 * exp(-dot(pq, pq) / (2.0 * uDentR * uDentR));
  return b.r * uNameH * uNameAmp + b.g * uWallH * uWallAmp * swell - b.b * uMarkD * uNameAmp - dent;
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
    h = 0.0;
    for (int i = 1; i <= 64; i++) {
      if (i > uSteps) break;
      float hi = top * (1.0 - float(i) / float(uSteps));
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
  // Flat paper keeps the page's own tone: only the slopes change it.
  float shade = 1.0 + (max(dot(N, L), 0.0) - Lf.z) * 0.95;

  // Cast shadows: the type and the folds throw their shade across the wall.
  if (uShadowSteps > 0) {
    float flatLen = max(length(L.xy), 1e-3);
    vec2 dir = L.xy / flatLen;
    float rise = L.z / flatLen;
    float stepLen = max(uBevel * 0.5, 3.0);
    // A different start per pixel: the steps leave noise, not bands.
    float jitter = hash12(P * 1.37 + 0.5);
    float occ = 0.0;
    for (int i = 0; i < 24; i++) {
      if (i >= uShadowSteps) break;
      float t = (float(i) + jitter + 0.5) * stepLen;
      float hs = heightAt(w + dir * t);
      float fall = 1.0 - (float(i) + jitter) / float(uShadowSteps + 1);
      occ = max(occ, clamp((hs - (h + t * rise)) / (uNameH * 0.35 + 1e-3), 0.0, 1.0) * fall);
    }
    shade *= 1.0 - 0.3 * occ;
  }

  // Valleys of the folds hold a little shade; flat paper holds none.
  float foldN = b.g;
  shade *= 1.0 - 0.08 * b.a * uWallAmp * (1.0 - smoothstep(0.0, 0.55, foldN));
  // The cut marks are darker at the bottom.
  shade *= 1.0 - 0.12 * b.b * uNameAmp;
  shade = clamp(shade, 0.5, 1.25);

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

export const mount: Mount = (o) =>
  mountRelief(o, async (ctx, scene, tier) => {
    const { gl } = ctx
    const [bake, view] = await Promise.all([createProgram(ctx, FULLSCREEN_VS, BAKE_FS), createProgram(ctx, FULLSCREEN_VS, FS)])
    // Heights want more than 8 bits, or the slopes come out in steps.
    const float = !!gl.getExtension('EXT_color_buffer_float')
    let target: Target | null = null
    let baked = -1
    let bakedW = 0
    let bakedH = 0

    const rebake = (cssW: number, cssH: number) => {
      const [fw, fh] = scene.fieldSize
      if (target && (target.width !== fw || target.height !== fh)) {
        deleteTarget(ctx, target)
        target = null
      }
      target ??= float
        ? createTarget(ctx, fw, fh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT)
        : createTarget(ctx, fw, fh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE)
      bake.use()
      scene.setUniforms(bake, { cssW, cssH, dpr: 1, depth: 1, ink: 1, diep: 0, state: { lamp: { x: 0, y: 0 }, press: 0, pressAt: { x: 0, y: 0 }, inkPulse: 0 }, paper: [0, 0, 0], ink3: [0, 0, 0], docX: 0, docY: 0, grain: null })
      bake.set('uFontPx', scene.fontSize)
      bake.set('uFoldPx', DEEP.foldScale * cssW)
      drawFullscreen(ctx, target, fw, fh)
      baked = scene.version
      bakedW = cssW
      bakedH = cssH
    }

    return {
      scroll: true,
      draw(f) {
        if (!scene.field) return
        if (baked !== scene.version || Math.abs(bakedW - f.cssW) > 1 || Math.abs(bakedH - f.cssH) > 1 || !target) rebake(f.cssW, f.cssH)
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
        view.set('uWallH', DEEP.wallHeight * W)
        view.set('uMarkD', DEEP.markDepth * fs)
        view.set('uNameAmp', f.depth)
        view.set('uWallAmp', f.depth * sink)
        // The eye leans toward the pointer, and rises as the hero scrolls up.
        const m = Math.max(W, H)
        view.set('uEye', W / 2 + lamp.x * (W / 2) * DEEP.eyeLean, H * 0.45 + lamp.y * (H / 2) * DEEP.eyeLean - f.scroll * H * 0.5, DEEP.eyeHeight * m)
        view.set('uPointer', c.x + lamp.x * (W / 2), c.y + lamp.y * (H / 2))
        view.set('uSwell', DEEP.swell)
        view.set('uSwellR', DEEP.swellRadius * W)
        view.setInt('uSteps', DEEP.steps[tier])
        view.setInt('uShadowSteps', DEEP.shadowSteps[tier])
        // A lamp lower than A's: more of the plaster is in raking light.
        const [lx, ly] = scene.lamp(f.state, W, H)
        view.set('uLight', lx, ly, 0.42 * m)
        drawFullscreen(ctx, null, f.width, f.height)
      },
      extra: () => ({ steps: String(DEEP.steps[tier]), bake: float ? 'rgba16f' : 'rgba8' }),
      dispose() {
        if (target) deleteTarget(ctx, target)
        gl.deleteProgram(bake.program)
        gl.deleteProgram(view.program)
      },
    }
  })
