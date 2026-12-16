// Prototype B: ink on dó paper, the model both backends run.
//
// Each cell of a grid holds four numbers:
//   water   left by the plate or a drop, drunk by the paper at a steady rate;
//   pigment carried in that water, moved by the flow between cells;
//   pigment settled in the fibres, which only water above a threshold lifts;
//   the pigment the plate printed there, fixed, to compare against.
// Water flows down its own gradient, faster along the fibres. Thin water at
// the edge of a stroke dries first and the interior feeds it, so pigment
// gathers at the rim: the dark edge of a print on absorbent paper.

export const INK = {
  /** Simulation steps per second of animation, whatever the frame rate. */
  stepsPerSecond: 60,
  /** At most this many steps in one frame, so a slow frame doesn't snowball. */
  maxStepsPerFrame: 4,
  /** Water the plate leaves where it prints. */
  wet: 1,
  /** Share of the water difference that flows to a neighbour per step. */
  diffuse: 0.2,
  /** Water the paper drinks per step. */
  absorb: 0.01,
  /** Share of the carried pigment that settles per step as the water goes. */
  deposit: 0.04,
  /** Part of that settling that already happens in wet paper. */
  fix: 0.25,
  /** Sized paper resists water at a dry front: flow into dry cells is this
   *  share of the flow between wet ones. Without it the dry paper around a
   *  stroke drinks it empty. */
  pin: 0.05,
  /** Share of the settled pigment that soaked paper lifts per step. */
  redissolve: 0.12,
  /** A click: water left on the paper, and the radius of the drop (CSS px). */
  dropWater: 1.9,
  dropRadius: 30,
}

/** Tuning from the address bar, with ?debug: ?ink=diffuse:0.05,absorb:0.01 */
export function tuneFromUrl(search: string) {
  const q = new URLSearchParams(search)
  if (!q.has('debug')) return
  for (const pair of (q.get('ink') ?? '').split(',')) {
    const [k, v] = pair.split(':')
    if (k in INK && typeof INK[k as keyof typeof INK] === 'number' && Number.isFinite(Number(v))) {
      ;(INK as unknown as Record<string, number>)[k] = Number(v)
    }
  }
}

/** Seconds until water of this depth has been drunk, plus a margin. */
export const dryTime = (water: number) => water / (INK.absorb * INK.stepsPerSecond) + 0.3

export const PERM_GLSL = /* glsl */ `
// How readily the paper passes water here: the same long fibres the paper
// shading draws, plus a little unevenness.
float perm(vec2 css) {
  vec2 fp = mat2(0.866, -0.5, 0.5, 0.866) * css;
  float fibre = smoothstep(0.5, 0.92, vnoise(fp * vec2(0.02, 1.1)));
  return 0.4 + 0.5 * fibre + 0.1 * vnoise(css * 0.3);
}
`

export const STEP_GLSL = /* glsl */ `
uniform sampler2D uState;
uniform vec2 uGrid;
uniform float uScale;      // cells per CSS px
uniform float uDiffuse;
uniform float uAbsorb;
uniform float uDeposit;
uniform float uFix;
uniform float uPin;
uniform float uRedissolve;
uniform vec4 uDrop;        // CSS x, y, water, radius; no drop when water is 0
out vec4 outState;
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  ivec2 last = ivec2(uGrid) - 1;
  vec4 s = texelFetch(uState, c, 0);
  vec2 css = (vec2(c) + 0.5) / uScale;
  float k0 = perm(css);
  float w = s.r;
  float cw = s.g / max(w, 0.02);
  float dw = 0.0;
  float dp = 0.0;
  for (int j = 0; j < 4; j++) {
    ivec2 o = j == 0 ? ivec2(1, 0) : j == 1 ? ivec2(-1, 0) : j == 2 ? ivec2(0, 1) : ivec2(0, -1);
    // Fibres run about 30 degrees off the horizontal: flow is easier across x.
    float ax = j < 2 ? 0.9 : 0.7;
    ivec2 q = clamp(c + o, ivec2(0), last);
    vec4 t = texelFetch(uState, q, 0);
    float gate = mix(uPin, 1.0, smoothstep(0.0, 0.25, min(w, t.r)));
    float k = 0.5 * (k0 + perm((vec2(q) + 0.5) / uScale)) * ax * gate;
    float F = uDiffuse * k * (w - t.r);
    float cj = t.g / max(t.r, 0.02);
    dw -= F;
    dp -= F > 0.0 ? F * cw : F * cj;
  }
  float nw = w + dw;
  float np = s.g + dp;
  // A drop lies flat, with a soft edge: it dries from the rim inward.
  if (uDrop.z > 0.0) nw += uDrop.z * (1.0 - smoothstep(0.6, 1.0, length(css - uDrop.xy) / uDrop.w));
  nw = max(nw - uAbsorb, 0.0);
  float settle = nw <= 0.0 ? np : uDeposit * np * mix(uFix, 1.0, 1.0 - smoothstep(0.0, 0.35, nw));
  float lift = uRedissolve * s.b * smoothstep(0.4, 0.9, nw);
  outState = vec4(nw, max(np + lift - settle, 0.0), max(s.b + settle - lift, 0.0), s.a);
}
`

export const INIT_GLSL = /* glsl */ `
uniform sampler2D uInkMask;
uniform vec2 uCss;
uniform float uScale;
uniform float uWet;
out vec4 outState;
void main() {
  vec2 css = (floor(gl_FragCoord.xy) + 0.5) / uScale;
  float cov = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) cov += texture(uInkMask, (css + vec2(float(i), float(j)) / (3.0 * uScale)) / uCss).r;
  }
  cov /= 9.0;
  outState = vec4(cov * uWet, cov, 0.0, cov);
}
`

// The same model in WGSL. Params is 64 bytes; see sim-gpu.ts for the layout.
export const COMMON_WGSL = /* wgsl */ `
struct Params {
  grid: vec2f,
  css: vec2f,
  scale: f32,
  diffuse: f32,
  absorb: f32,
  deposit: f32,
  redissolve: f32,
  wet: f32,
  fix: f32,
  pin: f32,
  drop: vec4f,
};

fn hash12(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.x, p.y, p.x) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

fn vnoise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = hash12(i);
  let b = hash12(i + vec2f(1.0, 0.0));
  let c = hash12(i + vec2f(0.0, 1.0));
  let d = hash12(i + vec2f(1.0, 1.0));
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}

fn perm(css: vec2f) -> f32 {
  let fp = mat2x2f(0.866, -0.5, 0.5, 0.866) * css;
  let fibre = smoothstep(0.5, 0.92, vnoise(fp * vec2f(0.02, 1.1)));
  return 0.4 + 0.5 * fibre + 0.1 * vnoise(css * 0.3);
}
`

export const STEP_WGSL = /* wgsl */ `
${COMMON_WGSL}
@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var dst: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let grid = vec2i(P.grid);
  let c = vec2i(id.xy);
  if (c.x >= grid.x || c.y >= grid.y) { return; }
  let s = textureLoad(src, c, 0);
  let css = (vec2f(c) + 0.5) / P.scale;
  let k0 = perm(css);
  let w = s.r;
  let cw = s.g / max(w, 0.02);
  var dw = 0.0;
  var dp = 0.0;
  var offs = array<vec2i, 4>(vec2i(1, 0), vec2i(-1, 0), vec2i(0, 1), vec2i(0, -1));
  for (var j = 0; j < 4; j++) {
    let ax = select(0.7, 0.9, j < 2);
    let q = clamp(c + offs[j], vec2i(0), grid - 1);
    let t = textureLoad(src, q, 0);
    let gate = mix(P.pin, 1.0, smoothstep(0.0, 0.25, min(w, t.r)));
    let k = 0.5 * (k0 + perm((vec2f(q) + 0.5) / P.scale)) * ax * gate;
    let F = P.diffuse * k * (w - t.r);
    let cj = t.g / max(t.r, 0.02);
    dw -= F;
    dp -= select(F * cj, F * cw, F > 0.0);
  }
  var nw = w + dw;
  let np = s.g + dp;
  if (P.drop.z > 0.0) {
    nw += P.drop.z * (1.0 - smoothstep(0.6, 1.0, length(css - P.drop.xy) / P.drop.w));
  }
  nw = max(nw - P.absorb, 0.0);
  var settle = P.deposit * np * mix(P.fix, 1.0, 1.0 - smoothstep(0.0, 0.35, nw));
  if (nw <= 0.0) { settle = np; }
  let lift = P.redissolve * s.b * smoothstep(0.4, 0.9, nw);
  textureStore(dst, c, vec4f(nw, max(np + lift - settle, 0.0), max(s.b + settle - lift, 0.0), s.a));
}
`

export const INIT_WGSL = /* wgsl */ `
${COMMON_WGSL}
@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var ink: texture_2d<f32>;
@group(0) @binding(2) var dst: texture_storage_2d<rgba16float, write>;
@group(0) @binding(3) var samp: sampler;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let grid = vec2i(P.grid);
  let c = vec2i(id.xy);
  if (c.x >= grid.x || c.y >= grid.y) { return; }
  let css = (vec2f(c) + 0.5) / P.scale;
  var cov = 0.0;
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      cov += textureSampleLevel(ink, samp, (css + vec2f(f32(i), f32(j)) / (3.0 * P.scale)) / P.css, 0.0).r;
    }
  }
  cov /= 9.0;
  textureStore(dst, c, vec4f(cov * P.wet, cov, 0.0, cov));
}
`

/** Writes the state into an 8-bit canvas the WebGL renderer can upload:
 *  total pigment and water halved (they reach about 2), printed pigment. */
export const PRESENT_WGSL = /* wgsl */ `
@group(0) @binding(0) var state: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return vec4f(p * 2.0 - 1.0, 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let s = textureLoad(state, vec2i(pos.xy), 0);
  return vec4f(clamp((s.g + s.b) * 0.5, 0.0, 1.0), clamp(s.r * 0.5, 0.0, 1.0), s.a, 1.0);
}
`
