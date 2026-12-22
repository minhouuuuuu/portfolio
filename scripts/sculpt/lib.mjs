// A small bas-relief sculptor (D-059): heightfields built from rounded
// volumes, the way a plasterer builds a relief from lumps and then carves
// it. Everything here is ours; nothing is traced or copied.
//
// A Field is a Float32Array of heights in pixels. Shapes are added with
//   - `over`: the higher one wins (a feather laid on another keeps its edge),
//   - `blend`: a smooth union (a neck that flows into the body),
//   - `carve`: a soft groove pressed into what is there.

export class Field {
  constructor(w, h) {
    this.w = w
    this.h = h
    this.z = new Float32Array(w * h)
  }

  /** Visits the pixels of a box, clipped to the field. */
  each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(this.w - 1, Math.ceil(x1))
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(this.h - 1, Math.ceil(y1))
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) fn(x + 0.5, y + 0.5, y * this.w + x)
  }

  put(i, v, op, k) {
    const a = this.z[i]
    if (op === 'over') this.z[i] = Math.max(a, v)
    else if (op === 'blend') this.z[i] = smax(a, v, k)
    else if (op === 'carve') this.z[i] = Math.max(0, a - v)
    else if (op === 'add') this.z[i] = a + v
  }
}

/** Smooth maximum: two volumes flow into each other over `k` pixels. */
export function smax(a, b, k) {
  if (k <= 0) return Math.max(a, b)
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + h * h * k * 0.25
}

const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t)
const lerp = (a, b, t) => a + (b - a) * t

/** Rounded profile across a shape, 0 at its edge, 1 on its crest. */
function dome(q, round = 0.5) {
  const t = 1 - q * q
  return t <= 0 ? 0 : Math.pow(t, round)
}

/**
 * An ellipsoid of plaster: centre, radii, rotation (rad), height, and the
 * height it sits on. `round` < 0.5 flattens its top, > 0.5 points it.
 */
export function ellipsoid(f, { x, y, rx, ry, rot = 0, h, z = 0, round = 0.5, op = 'over', k = 0 }) {
  const c = Math.cos(rot), s = Math.sin(rot)
  const R = Math.max(rx, ry)
  f.each(x - R, y - R, x + R, y + R, (px, py, i) => {
    const dx = px - x, dy = py - y
    const u = (dx * c + dy * s) / rx
    const v = (-dx * s + dy * c) / ry
    const q2 = u * u + v * v
    if (q2 >= 1) return
    f.put(i, z + h * dome(Math.sqrt(q2), round), op, k)
  })
}

/** Samples a cubic Bézier into points with its parameter. */
export function bezier(p0, p1, p2, p3, n = 64) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t
    out.push({
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
      t,
    })
  }
  return out
}

/** A straight or curved axis from two points, with a sideways bow. */
export function axis(a, b, bow = 0, n = 48) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
  const dx = b.x - a.x, dy = b.y - a.y
  const nx = -dy, ny = dx
  const c1 = { x: lerp(a.x, mx, 0.66) + nx * bow, y: lerp(a.y, my, 0.66) + ny * bow }
  const c2 = { x: lerp(b.x, mx, 0.66) + nx * bow, y: lerp(b.y, my, 0.66) + ny * bow }
  return bezier(a, c1, c2, b, n)
}

/**
 * A ribbon of plaster along an axis: a tube, a feather, a leaf. The width,
 * height and base height are functions of the position along it (0..1).
 * `rib` raises a ridge along the axis (a quill, a midrib).
 */
export function ribbon(f, pts, { width, height, z = () => 0, round = 0.5, rib = null, op = 'over', k = 0, caps = true }) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, wmax = 0
  for (const p of pts) {
    const w = width(p.t)
    wmax = Math.max(wmax, w)
    x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y)
  }
  f.each(x0 - wmax, y0 - wmax, x1 + wmax, y1 + wmax, (px, py, i) => {
    let best = Infinity, bt = 0, end = false
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1]
      const ex = b.x - a.x, ey = b.y - a.y
      const l2 = ex * ex + ey * ey || 1e-6
      let tau = ((px - a.x) * ex + (py - a.y) * ey) / l2
      const clipped = tau < 0 || tau > 1
      tau = clamp01(tau)
      const qx = a.x + ex * tau - px, qy = a.y + ey * tau - py
      const d2 = qx * qx + qy * qy
      if (d2 < best) {
        best = d2
        bt = lerp(a.t, b.t, tau)
        end = clipped && (j === 0 || j === pts.length - 2)
      }
    }
    if (end && !caps) return
    const d = Math.sqrt(best)
    const w = width(bt)
    if (w <= 0 || d >= w) return
    const q = d / w
    let v = z(bt) + height(bt) * dome(q, round)
    if (rib) v += rib.h(bt) * Math.exp(-((d / (rib.w * w)) ** 2))
    f.put(i, v, op, k)
  })
}

/** A soft groove along an axis, pressed `depth` px into the field. */
export function groove(f, pts, { width, depth }) {
  ribbon(f, pts, { width, height: () => depth, round: 1, op: "carve" })
}

/** Separable Gaussian blur, in place on a copy. */
export function blur(src, w, h, sigma) {
  if (sigma <= 0) return Float32Array.from(src)
  const r = Math.ceil(sigma * 3)
  const k = new Float32Array(2 * r + 1)
  let sum = 0
  for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma))
  for (let i = 0; i < k.length; i++) k[i] /= sum
  const tmp = new Float32Array(w * h)
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let a = 0
      for (let i = -r; i <= r; i++) a += src[y * w + Math.min(w - 1, Math.max(0, x + i))] * k[i + r]
      tmp[y * w + x] = a
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let a = 0
      for (let i = -r; i <= r; i++) a += tmp[Math.min(h - 1, Math.max(0, y + i)) * w + x] * k[i + r]
      out[y * w + x] = a
    }
  return out
}

/** Deterministic randomness, so the wall is the same on every build. */
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Light on plaster for a preview PNG: wrap lighting from the upper left and
 * the contact shade. Returns RGB bytes.
 */
export function preview(z, ao, w, h, scale = 1) {
  const out = Buffer.alloc(w * h * 3)
  const L = norm([-0.55, -0.6, 0.58])
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const gx = (z[y * w + Math.min(w - 1, x + 1)] - z[y * w + Math.max(0, x - 1)]) * 0.5 * scale
      const gy = (z[Math.min(h - 1, y + 1) * w + x] - z[Math.max(0, y - 1) * w + x]) * 0.5 * scale
      const N = norm([-gx, -gy, 1])
      const ndl = N[0] * L[0] + N[1] * L[1] + N[2] * L[2]
      const wrap = (ndl + 0.35) / 1.35
      const v = (0.62 + 0.42 * Math.max(0, wrap)) * (ao ? ao[i] : 1)
      out[i * 3] = Math.min(255, v * 236)
      out[i * 3 + 1] = Math.min(255, v * 232)
      out[i * 3 + 2] = Math.min(255, v * 226)
    }
  return out
}

function norm(v) {
  const l = Math.hypot(v[0], v[1], v[2])
  return [v[0] / l, v[1] / l, v[2] / l]
}

/** Contact shade: dark where the surface is below its surroundings. */
export function contact(z, w, h, sigma, strength, hmax) {
  const b = blur(z, w, h, sigma)
  const out = new Float32Array(w * h)
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0.45, 1 - (strength * Math.max(0, b[i] - z[i])) / hmax)
  return out
}
