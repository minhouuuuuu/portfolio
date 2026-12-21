// GLSL for the paper and the plate impression (ART_DIRECTION §4), shared by
// the prototypes. Everything is a deviation from flat paper: where nothing is
// pressed, the output is the page's own paper, its colour and its grain tile
// at the same place (D-032), so the edge of the view never shows.

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Value noise and its analytic gradient: vec3(value, d/dx, d/dy).
vec3 vnoised(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  vec2 du = 6.0 * f * (1.0 - f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  float k = a - b - c + d;
  return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, du * (vec2(b - a, c - a) + k * u.yx));
}

float vnoise(vec2 p) { return vnoised(p).x; }
`

export const RELIEF_UNIFORMS_GLSL = /* glsl */ `
uniform sampler2D uField;   // RG16F: distance to the name, to the motifs (field px)
uniform sampler2D uInkMask; // R8: the name at render resolution, for crisp ink
uniform vec2 uFieldSize;
uniform float uFieldScale;  // field px per CSS px
uniform vec2 uCss;          // hero size, CSS px
uniform float uDpr;
uniform vec3 uLamp;         // lamp position, CSS px, z above the paper
uniform float uDepth;       // how far the plate has gone in, 0..1 (more while held)
uniform float uDepthPx;     // impression depth at uDepth = 1
uniform float uBevel;       // width of the impression wall
uniform float uPress;       // hold pressure, 0..1 (overshoots on release)
uniform vec2 uPressAt;
uniform float uDentPx;
uniform float uDentR;
uniform float uInk;         // ink on the name: 1 letterpress, 0 blind
uniform float uInkPulse;    // the print left by a hold, fading
uniform float uDiep;        // strength of the nacre glints
uniform vec3 uPaper;
uniform vec3 uInkColor;
uniform sampler2D uGrain;   // the page's paper grain tile (RGBA, straight alpha)
uniform float uGrainOn;     // 0 where the page shows no grain (more contrast)
uniform float uGrainPx;     // tile size, CSS px
uniform vec2 uDoc;          // top left of the hero in the document, CSS px
uniform float uBackstage;   // 1 in Backstage: the heightmap as lime contours
uniform vec3 uAccent;       // the Backstage lime
`

// A variant can extend the shading by defining, before RELIEF_GLSL:
//   INK_HOOK    with  float inkHook(vec2 css, float inkCov)
//   FINISH_HOOK with  vec3 finishHook(vec2 css, vec3 col, vec3 N, vec3 H)
//   FIELD_WARP  with  vec2 warpCss(vec2 css): where on the plate a pixel of
//               the view reads its height and ink (the footer's stretch)
//   RAISED      the plate stands out of the paper instead of going in
//   EDGE_FADE   the view's own texture fades along all four edges, not only
//               the bottom one: for a view that does not span the page
export const RELIEF_GLSL = /* glsl */ `
#ifndef FIELD_WARP
vec2 warpCss(vec2 css) { return css; }
#endif

vec2 fieldAt(vec2 css) {
  return texture(uField, warpCss(css) * uFieldScale / uFieldSize).rg / uFieldScale;
}

// Height of the impression, CSS px, negative into the paper. The wall sits
// mostly inside the glyph, under the ink, with a short shoulder outside where
// the paper starts to bend. A wall outside the ink would read as a dark
// outline and thicken the letters. Motifs are pressed half as deep.
float plateHeight(vec2 d) {
  float name = 1.0 - smoothstep(-0.8 * uBevel, 0.2 * uBevel, d.x);
  float marks = (1.0 - smoothstep(-0.6 * uBevel, 0.4 * uBevel, d.y)) * 0.5;
#ifdef RAISED
  return max(name, marks) * uDepthPx * uDepth;
#else
  return -max(name, marks) * uDepthPx * uDepth;
#endif
}

float plateAt(vec2 css) { return plateHeight(fieldAt(css)); }

// How much of the hero's own texture shows (fibres, tooth, nacre): none along
// its bottom edge, where the page goes on with its grain alone.
float textureFade(vec2 css) {
#ifdef EDGE_FADE
  vec2 e = min(css, uCss - css);
  return smoothstep(0.0, 48.0, min(e.x, e.y));
#else
  return smoothstep(0.0, 140.0, uCss.y - css.y);
#endif
}

// Flat paper: the page's grain tile, composited the way CSS draws it over the
// paper colour, and the odd long fibre of dó paper, lighter than the sheet.
vec3 paperAt(vec2 css, float texFade) {
  vec4 g = texture(uGrain, (uDoc + css) / uGrainPx);
  vec3 paper = mix(uPaper, g.rgb, g.a * uGrainOn);
  vec2 fp = mat2(0.866, -0.5, 0.5, 0.866) * css;
  float fibre = smoothstep(0.9, 0.98, vnoise(fp * vec2(0.02, 1.1))) * 0.018 * texFade;
  return paper + fibre;
}

// Short march toward the lamp: walls cast a shadow across the floor of the
// impression, which is what makes raking light read as relief.
float castShadow(vec2 css, float h0, vec3 L) {
  float flatLen = max(length(L.xy), 1e-3);
  vec2 dir = L.xy / flatLen;
  float rise = L.z / flatLen;
  float stepLen = uBevel * 0.3;
  float occ = 0.0;
  for (int i = 1; i <= 5; i++) {
    float t = float(i) * stepLen;
    float hs = plateAt(css + dir * t);
    occ = max(occ, clamp((hs - (h0 + t * rise)) / (uDepthPx * 0.3 + 1e-3), 0.0, 1.0));
  }
  return 1.0 - 0.5 * occ;
}

// A line about px device px wide wherever v crosses a multiple of spacing,
// antialiased from how fast v changes on screen.
float isoLine(float v, float spacing, float px) {
  float f = abs(fract(v / spacing + 0.5) - 0.5) * spacing;
  return 1.0 - smoothstep(0.0, max(fwidth(v), 1e-4) * px, f);
}

// Backstage (ART_DIRECTION §9): the same heightmap, drawn instead of lit.
// Level lines of the impression, the outline of the name, distance rings
// around it like a survey, and a grid pushed aside by the slope.
vec3 backstageRelief(vec2 css, vec2 d, float h, vec2 grad, float texFade) {
  float depth = clamp(-h / max(uDepthPx, 1e-3), 0.0, 1.6);
  float levels = isoLine(depth, 0.25, 1.2) * step(0.04, depth);
  float edge = 1.0 - smoothstep(0.0, max(fwidth(d.x), 1e-4) * 1.6, abs(d.x));
  float rings = isoLine(d.x, 18.0, 1.0) * (1.0 - smoothstep(0.0, 220.0, d.x)) * step(2.0, d.x) * 0.55;
  float marks = isoLine(d.y, 9.0, 1.0) * (1.0 - smoothstep(0.0, 36.0, d.y)) * step(1.0, d.y) * 0.4;
  vec2 g = css - grad * uBevel * 3.0;
  float grid = max(isoLine(g.x, 32.0, 1.0), isoLine(g.y, 32.0, 1.0)) * 0.16;
  float fill = (1.0 - smoothstep(-0.5, 0.5, d.x)) * 0.1;
  float a = max(max(max(levels, edge), max(rings, marks) * texFade), max(grid * texFade, fill));
  return mix(uPaper, uAccent, clamp(a, 0.0, 1.0));
}

vec3 shadeRelief(vec2 css, out float inkCov) {
  float texFade = textureFade(css);

  vec2 d = fieldAt(css);
  float e = 1.0 / uFieldScale;
  float tl = plateAt(css + vec2(-e, -e));
  float tc = plateAt(css + vec2(0.0, -e));
  float tr = plateAt(css + vec2(e, -e));
  float ml = plateAt(css + vec2(-e, 0.0));
  float mr = plateAt(css + vec2(e, 0.0));
  float bl = plateAt(css + vec2(-e, e));
  float bc = plateAt(css + vec2(0.0, e));
  float br = plateAt(css + vec2(e, e));
  float gx = ((tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl)) / (8.0 * e);
  float gy = ((bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr)) / (8.0 * e);
  float h = plateHeight(d);

  // The finger: a soft dent under the press point.
  vec2 q = css - uPressAt;
  float r2 = uDentR * uDentR;
  float dent = -uPress * uDentPx * exp(-dot(q, q) / (2.0 * r2));
  h += dent;
  gx += dent * (-q.x / r2);
  gy += dent * (-q.y / r2);

  if (uBackstage > 0.5) {
    inkCov = 0.0;
    return backstageRelief(css, d, h, vec2(gx, gy), texFade);
  }

  // Paper tooth: tiny bumps that only show under grazing light.
  vec3 tooth = vnoised(css * 0.9);
  gx += tooth.y * 0.9 * 0.06 * texFade;
  gy += tooth.z * 0.9 * 0.06 * texFade;

  vec3 N = normalize(vec3(-gx, -gy, 1.0));
  vec3 P = vec3(css, h);
  vec3 L = normalize(uLamp - P);
  vec3 Lf = normalize(uLamp - vec3(css, 0.0));

  float shade = 1.0 + (max(dot(N, L), 0.0) - Lf.z) * 1.35;
  shade *= castShadow(css, h, L);
  shade *= 1.0 - 0.1 * clamp(-h / max(uDepthPx, 1e-3), 0.0, 1.0);
  shade = clamp(shade, 0.42, 1.32);

  vec3 paper = paperAt(css, texFade);

  // Ink, from the crisp mask: the edge wobbles by under a pixel, as if it
  // drank into the fibres; density is a little mottled. A fresh print from a
  // hold spreads by about a pixel, then fades.
  vec2 wob = (vec2(vnoise(css * 0.45), vnoise(css * 0.45 + 31.7)) - 0.5) * 0.9;
  vec2 inkAt = warpCss(css);
  inkCov = smoothstep(0.3, 0.7, texture(uInkMask, (inkAt + wob) / uCss).r);
  if (uInkPulse > 0.0) {
    float o = 1.3;
    float dil = max(
      max(texture(uInkMask, (inkAt + vec2(o, 0.0)) / uCss).r, texture(uInkMask, (inkAt - vec2(o, 0.0)) / uCss).r),
      max(texture(uInkMask, (inkAt + vec2(0.0, o)) / uCss).r, texture(uInkMask, (inkAt - vec2(0.0, o)) / uCss).r));
    inkCov = max(inkCov, smoothstep(0.2, 0.8, dil) * uInkPulse);
  }
  float density = 0.94 + (vnoise(css * 0.07) - 0.5) * 0.08 + (vnoise(css * 0.8) - 0.5) * 0.04;
  inkCov *= clamp(density * max(uInk, uInkPulse), 0.0, 1.0);
#ifdef INK_HOOK
  inkCov = inkHook(css, inkCov);
#endif

  vec3 col = mix(paper, uInkColor, inkCov) * shade;
  // Shadows on paper are warm, never grey.
  col *= mix(vec3(1.0), vec3(1.0, 0.972, 0.935), clamp((1.0 - shade) * 1.6, 0.0, 1.0));

  // A soft sheen on the walls that face the lamp.
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  vec3 Hf = normalize(Lf + vec3(0.0, 0.0, 1.0));
  col += max(pow(max(dot(N, H), 0.0), 24.0) - pow(Hf.z, 24.0), 0.0) * 0.05 * (1.0 - 0.5 * inkCov);

  // Điệp: scattered nacre flecks, each a tiny tilted mirror. Only the few
  // whose tilt matches the lamp catch it, so they move as the light moves.
  vec2 cell = floor(css / 7.0);
  if (hash12(cell + 17.0) > 0.955) {
    vec2 c = (cell + 0.25 + 0.5 * vec2(hash12(cell + 3.1), hash12(cell + 7.7))) * 7.0;
    float m = 1.0 - smoothstep(0.35, 1.1, length(css - c));
    vec3 ns = normalize(vec3((vec2(hash12(cell + 11.3), hash12(cell + 19.1)) - 0.5) * 1.5, 1.0));
    float glint = pow(max(dot(ns, H), 0.0), 220.0);
    vec3 pearl = mix(vec3(1.0, 0.95, 0.9), vec3(0.9, 0.96, 1.0), hash12(cell + 5.5));
    col += pearl * glint * m * 0.45 * uDiep * (1.0 - inkCov) * texFade;
  }
#ifdef FINISH_HOOK
  col = finishHook(css, col, N, H);
#endif
  return col;
}
`
