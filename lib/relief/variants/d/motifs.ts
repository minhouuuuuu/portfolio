import type { WallPainter } from '../../heightmap/rasterize'

// The bas-reliefs of the wall (D-043), drawn here and nowhere else: a stork of
// Alsace flying east, a branch of hoa sữa (the milk flower of Hanoi's
// autumn), a banana leaf and rice. White fills become plaster; the engine
// inflates each one into a dome. A line cut through a fill (the edge of a
// feather, the vein of a leaf) splits it into separate domes, the way a
// carver's gouge does. Original drawings; nothing traced or copied.

type C = CanvasRenderingContext2D
interface Pt {
  x: number
  y: number
}

/** Deterministic randomness: the wall looks the same on every visit. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A lanceolate shape from `base`, pointing at `angle`: a leaf, a feather. */
function blade(ctx: C, base: Pt, angle: number, len: number, width: number, bend = 0) {
  ctx.save()
  ctx.translate(base.x, base.y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(len * 0.25, -width + bend * len * 0.1, len * 0.7, -width * 0.75 + bend * len * 0.25, len, bend * len * 0.3)
  ctx.bezierCurveTo(len * 0.7, width * 0.75 + bend * len * 0.25, len * 0.25, width + bend * len * 0.1, 0, 0)
  ctx.closePath()
  ctx.restore()
}

/** Fills the current path as plaster, after cutting a groove around it into
 *  whatever it overlaps: overlapping shapes stay separate domes. */
function carve(ctx: C, cut: number) {
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = cut
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
  ctx.fill()
}

/** A groove along a path, into what is already there. */
function groove(ctx: C, width: number) {
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = width
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
}

function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }
}

function quadTangent(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const x = 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x)
  const y = 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y)
  const l = Math.hypot(x, y) || 1
  return { x: x / l, y: y / l }
}

// ── The stork, in flight, facing right; u is its wingspan ──────────────────
/** A wing raised from the shoulder, up and back: the arm to the wrist, the
 *  hand past it, a row of parallel trailing feathers hanging off the back of
 *  the arm, fingered feathers fanned at the tip, and coverts laid over the
 *  arm. `k` scales it (the far wing is smaller), `dx` shifts it. */
function wing(ctx: C, p: (x: number, y: number) => Pt, u: number, cut: number, k: number, dx: number) {
  const S = p(0.03 + dx, -0.035)
  const Wr = p(dx - 0.09 * k, -0.035 - 0.25 * k)
  const T = p(dx - 0.17 * k, -0.035 - 0.42 * k)
  const ang = (a: Pt, b: Pt) => Math.atan2(b.y - a.y, b.x - a.x)
  const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
  const back = Math.PI - 0.32 // trailing: back and a little down

  // Trailing feathers off the arm, all parallel, a little longer outward.
  const nSec = 7
  for (let i = 0; i < nSec; i++) {
    const t = 0.12 + (i / (nSec - 1)) * 0.88
    blade(ctx, lerp(S, Wr, t), back - 0.1 * t, u * k * (0.12 + 0.035 * t), u * k * 0.032, -0.06)
    carve(ctx, cut)
  }
  // Fingered feathers at the tip: the outermost along the hand, the inner
  // ones turning back toward the trailing row.
  const hand = ang(Wr, T)
  const nPri = 5
  for (let i = 0; i < nPri; i++) {
    const t = i / (nPri - 1)
    blade(ctx, lerp(T, Wr, t * 0.7), hand + 0.4 - t * 1.15, u * k * (0.18 - 0.035 * t), u * k * 0.024, -0.12)
    carve(ctx, cut)
  }
  // The arm and the hand, broad at the shoulder.
  blade(ctx, S, ang(S, Wr), Math.hypot(Wr.x - S.x, Wr.y - S.y) * 1.08, u * k * 0.045)
  carve(ctx, cut)
  blade(ctx, lerp(S, Wr, 0.85), ang(Wr, T), Math.hypot(T.x - Wr.x, T.y - Wr.y) * 1.2, u * k * 0.03)
  carve(ctx, cut)
  // Coverts over the arm, in two short rows, pointing back like the rest.
  for (const [row, len, n] of [
    [0, 0.08, 5],
    [1, 0.05, 4],
  ] as const) {
    for (let i = 0; i < n; i++) {
      const t = 0.15 + (i / (n - 1)) * 0.8
      const base = lerp(S, Wr, t)
      // The second row starts nearer the leading edge.
      const off = row * u * k * 0.012
      blade(ctx, { x: base.x + off, y: base.y - off }, back + 0.05, u * k * len, u * k * 0.021, -0.1)
      carve(ctx, cut)
    }
  }
}

function stork(ctx: C, at: Pt, u: number, cut: number) {
  const p = (x: number, y: number): Pt => ({ x: at.x + x * u, y: at.y + y * u })

  // The legs trail behind, straight.
  ctx.lineCap = 'round'
  for (const dy of [0.014, 0.034]) {
    ctx.beginPath()
    ctx.moveTo(at.x - 0.12 * u, at.y + dy * u)
    ctx.lineTo(at.x - 0.42 * u, at.y + (dy + 0.02) * u)
    ctx.lineWidth = u * 0.01
    ctx.stroke()
  }
  // Tail: a short fan.
  for (let i = 0; i < 5; i++) {
    blade(ctx, p(-0.14, 0.0), Math.PI - 0.25 + i * 0.12, u * 0.1, u * 0.02)
    carve(ctx, cut)
  }
  // Body, then the long neck held straight, the head and the beak.
  ctx.beginPath()
  ctx.ellipse(at.x, at.y, u * 0.19, u * 0.058, -0.06, 0, Math.PI * 2)
  carve(ctx, cut)
  ctx.beginPath()
  ctx.moveTo(at.x + 0.14 * u, at.y - 0.014 * u)
  ctx.quadraticCurveTo(at.x + 0.24 * u, at.y - 0.032 * u, at.x + 0.32 * u, at.y - 0.038 * u)
  ctx.lineWidth = u * 0.028
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(at.x + 0.33 * u, at.y - 0.039 * u, u * 0.032, u * 0.024, -0.1, 0, Math.PI * 2)
  carve(ctx, cut)
  ctx.beginPath()
  ctx.moveTo(at.x + 0.35 * u, at.y - 0.05 * u)
  ctx.lineTo(at.x + 0.49 * u, at.y - 0.032 * u)
  ctx.lineTo(at.x + 0.35 * u, at.y - 0.028 * u)
  ctx.closePath()
  carve(ctx, cut)

  // The wing, over the body (the far one is hidden behind it).
  wing(ctx, p, u, cut, 1, 0)
}

// ── Hoa sữa: a branch hanging from the top edge ─────────────────────────────
function hoaSua(ctx: C, top: Pt, s: number, cut: number) {
  const r = rng(11)
  const a = top
  const c = { x: top.x - 0.25 * s, y: top.y + 0.55 * s }
  const b = { x: top.x - 0.15 * s, y: top.y + 1.05 * s }
  ctx.lineCap = 'round'
  // The branch, thinner toward its end.
  for (let i = 0; i < 12; i++) {
    const p0 = quad(a, c, b, i / 12)
    const p1 = quad(a, c, b, (i + 1) / 12)
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    ctx.lineTo(p1.x, p1.y)
    ctx.lineWidth = s * (0.045 - 0.025 * (i / 12))
    ctx.stroke()
  }
  // Two whorls of long leaves, each with its midrib cut.
  for (const [t, count, len] of [
    [0.42, 6, 0.36],
    [0.82, 7, 0.3],
  ] as const) {
    const node = quad(a, c, b, t)
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.3 + r() * 0.2
      const L = s * len * (0.85 + 0.3 * r())
      blade(ctx, node, ang, L, s * 0.055, 0.2)
      carve(ctx, cut)
      ctx.beginPath()
      ctx.moveTo(node.x + Math.cos(ang) * L * 0.12, node.y + Math.sin(ang) * L * 0.12)
      ctx.lineTo(node.x + Math.cos(ang) * L * 0.85, node.y + Math.sin(ang) * L * 0.85)
      groove(ctx, cut * 0.8)
    }
  }
  // Umbels of small star flowers at the tip of the branch.
  const tip = b
  const heads = [
    { x: tip.x - 0.16 * s, y: tip.y + 0.1 * s },
    { x: tip.x + 0.02 * s, y: tip.y + 0.16 * s },
    { x: tip.x + 0.17 * s, y: tip.y + 0.06 * s },
    { x: tip.x - 0.02 * s, y: tip.y - 0.02 * s },
  ]
  for (const h of heads) {
    ctx.beginPath()
    ctx.moveTo(tip.x, tip.y)
    ctx.lineTo(h.x, h.y)
    ctx.lineWidth = s * 0.012
    ctx.stroke()
    const n = 11
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2
      const rad = s * 0.075 * Math.sqrt(r())
      const f = { x: h.x + Math.cos(ang) * rad, y: h.y + Math.sin(ang) * rad }
      const pr = s * 0.022
      ctx.beginPath()
      for (let k = 0; k < 5; k++) {
        const pa = (k / 5) * Math.PI * 2 + r()
        ctx.moveTo(f.x, f.y)
        ctx.ellipse(f.x + Math.cos(pa) * pr * 0.6, f.y + Math.sin(pa) * pr * 0.6, pr * 0.62, pr * 0.32, pa, 0, Math.PI * 2)
      }
      carve(ctx, cut * 0.7)
    }
  }
}

// ── A banana leaf, from the edge, arching up and over ──────────────────────
function bananaLeaf(ctx: C, base: Pt, ctrl: Pt, tip: Pt, width: number, cut: number) {
  const r = rng(23)
  const N = 90
  const left: Pt[] = []
  const right: Pt[] = []
  const profile = (t: number) => width * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.6) * (t > 0.02 ? 1 : t / 0.02)
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const p = quad(base, ctrl, tip, t)
    const d = quadTangent(base, ctrl, tip, t)
    const w = profile(t)
    left.push({ x: p.x - d.y * w, y: p.y + d.x * w })
    right.push({ x: p.x + d.y * w * 0.92, y: p.y - d.x * w * 0.92 })
  }
  ctx.beginPath()
  ctx.moveTo(left[0].x, left[0].y)
  for (const q of left) ctx.lineTo(q.x, q.y)
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y)
  ctx.closePath()
  carve(ctx, cut)

  // The midrib stands proud: a groove each side of it.
  for (const side of [-1, 1]) {
    ctx.beginPath()
    for (let i = 0; i <= N * 0.94; i++) {
      const t = i / N
      const p = quad(base, ctrl, tip, t)
      const d = quadTangent(base, ctrl, tip, t)
      const o = width * 0.07 * (1 - t * 0.7) * side
      if (i === 0) ctx.moveTo(p.x - d.y * o, p.y + d.x * o)
      else ctx.lineTo(p.x - d.y * o, p.y + d.x * o)
    }
    groove(ctx, cut)
  }
  // Parallel veins, raking toward the tip, a few tears along them. They stop
  // short of the margin, so the blade stays one piece and does not read as
  // a fern.
  const veins = 28
  for (let i = 2; i < veins - 2; i++) {
    const t = i / veins
    const p = quad(base, ctrl, tip, t)
    const d = quadTangent(base, ctrl, tip, t)
    for (const side of [-1, 1]) {
      const w = profile(t) * (side > 0 ? 0.92 : 1)
      // The normal on this side, leaning 35° toward the tip.
      const nx = -d.y * side
      const ny = d.x * side
      const vx = nx * 0.82 + d.x * 0.57
      const vy = ny * 0.82 + d.y * 0.57
      const start = { x: p.x + nx * width * 0.14, y: p.y + ny * width * 0.14 }
      ctx.beginPath()
      ctx.moveTo(start.x, start.y)
      ctx.lineTo(start.x + vx * w * 0.85, start.y + vy * w * 0.85)
      const tear = r() > 0.95
      groove(ctx, tear ? cut * 2.6 : cut * 0.75)
    }
  }
}

// ── Rice: stalks with their heavy heads bowing ─────────────────────────────
function rice(ctx: C, base: Pt, h: number, cut: number) {
  const r = rng(31)
  ctx.lineCap = 'round'
  const stalks = [
    { dx: -0.12, top: 1.0, lean: 0.22 },
    { dx: 0.0, top: 0.9, lean: 0.3 },
    { dx: 0.1, top: 0.78, lean: 0.18 },
  ]
  // Long leaves first, from the foot, sweeping out.
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.22
    blade(ctx, { x: base.x + (i - 2.5) * h * 0.02, y: base.y }, a, h * (0.55 + 0.25 * r()), h * 0.016, (i < 3 ? -1 : 1) * 0.5)
    carve(ctx, cut)
  }
  for (const st of stalks) {
    const a = { x: base.x + st.dx * h, y: base.y }
    const top = { x: a.x + st.lean * h * 0.4, y: base.y - st.top * h }
    const c = { x: a.x, y: base.y - st.top * h * 0.6 }
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.quadraticCurveTo(c.x, c.y, top.x, top.y)
    ctx.lineWidth = h * 0.012
    ctx.stroke()
    // The head bows over: grains along a drooping arc.
    const hc = { x: top.x + st.lean * h * 0.55, y: top.y - h * 0.05 }
    const he = { x: top.x + st.lean * h * 0.9, y: top.y + h * 0.3 }
    ctx.beginPath()
    ctx.moveTo(top.x, top.y)
    ctx.quadraticCurveTo(hc.x, hc.y, he.x, he.y)
    ctx.lineWidth = h * 0.006
    ctx.stroke()
    const grains = 16
    for (let i = 1; i <= grains; i++) {
      const t = i / (grains + 1)
      const p = quad(top, hc, he, t)
      const d = quadTangent(top, hc, he, t)
      const side = i % 2 ? 1 : -1
      const ang = Math.atan2(d.y, d.x) + side * 0.5
      const size = h * (0.034 - 0.012 * t)
      ctx.beginPath()
      ctx.ellipse(p.x + Math.cos(ang) * size * 0.6, p.y + Math.sin(ang) * size * 0.6, size, size * 0.42, ang, 0, Math.PI * 2)
      carve(ctx, cut * 0.8)
    }
  }
}

/** The wall of the hero, composed for its shape: wide or tall. */
export const paintWall: WallPainter = (ctx, { width: W, height: H, scale }) => {
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#fff'
  // A groove must stay at least a field pixel and a half wide to survive.
  const cut = Math.max(1.6, 1.5 / scale)
  if (W / H > 1.1) {
    stork(ctx, { x: W * 0.64, y: H * 0.38 }, W * 0.3, cut)
    hoaSua(ctx, { x: W * 0.97, y: -H * 0.04 }, H * 0.36, cut)
    bananaLeaf(ctx, { x: W * 1.03, y: H * 0.97 }, { x: W * 0.8, y: H * 0.5 }, { x: W * 0.56, y: H * 0.7 }, H * 0.075, cut)
    rice(ctx, { x: W * 0.43, y: H * 0.99 }, H * 0.36, cut)
  } else {
    stork(ctx, { x: W * 0.46, y: H * 0.26 }, W * 0.78, cut)
    bananaLeaf(ctx, { x: W * 1.05, y: H * 0.98 }, { x: W * 0.75, y: H * 0.7 }, { x: W * 0.38, y: H * 0.8 }, W * 0.12, cut)
    rice(ctx, { x: W * 0.18, y: H * 0.99 }, H * 0.2, cut)
    hoaSua(ctx, { x: W * 1.0, y: H * 0.56 }, H * 0.14, cut)
  }
}
