import { Field, axis, bezier, ellipsoid, groove, ribbon, rng } from './lib.mjs'

// The sculptures of the hero wall (D-059). Original forms, modelled here:
// a white stork of Alsace flying east, its near wing a separate piece that
// turns on the shoulder; a branch of hoa sữa, the milk flower of Hanoi's
// autumn; a banana leaf; rice. Sizes are in sprite pixels, heights too.

const P = (x, y) => ({ x, y })

/** A feather: rounded at the tip (`blunt`) or narrowing into a finger. */
function feather(f, base, angle, len, wid, { h, z, blunt = true, bow = 0, zTip = null, rib = 0.35 }) {
  const tip = P(base.x + Math.cos(angle) * len, base.y + Math.sin(angle) * len)
  const pts = axis(base, tip, bow, 40)
  const width = blunt
    ? (t) => wid * Math.min(1, 0.35 + t * 3) * Math.sqrt(Math.max(0, 1 - t ** 8))
    : (t) => wid * Math.min(1, 0.4 + t * 3) * Math.pow(Math.max(0, 1 - t), 0.55)
  ribbon(f, pts, {
    width,
    height: (t) => h * (1 - 0.25 * t),
    z: (t) => z + (zTip ?? z * 0.6 - z) * t,
    round: 0.42,
    rib: { h: () => h * rib, w: 0.12 },
  })
}

/** The stork without its wings: body, neck, head, bill, legs, tail. The
 *  engine lays both wings on it, the far one lower. */
export function storkBody() {
  const f = new Field(1120, 560)
  // Tail: a short fan, laid first.
  for (let i = 0; i < 5; i++) feather(f, P(372, 296 + i * 2), Math.PI + (i - 2) * 0.07, 100 - Math.abs(i - 2) * 6, 26, { h: 10, z: 10, rib: 0.15 })
  // Legs trailing past the tail, with toes.
  for (let j = 0; j < 2; j++) {
    const a = P(430, 330 + j * 12), b = P(48, 352 + j * 20)
    ribbon(f, axis(a, b, 0.02, 40), { width: (t) => 7.5 - t * 2.5, height: () => 8, z: () => 6 - j * 2, round: 0.5 })
    for (let k = 0; k < 3; k++) ribbon(f, axis(b, P(b.x - 30, b.y - 10 + k * 12), 0, 8), { width: () => 3.6, height: () => 5, z: () => 6, round: 0.5 })
  }
  // The body: a long rounded volume, fuller at the breast.
  ellipsoid(f, { x: 560, y: 300, rx: 215, ry: 74, rot: -0.1, h: 46, z: 6, round: 0.58, op: 'blend', k: 30 })
  ellipsoid(f, { x: 650, y: 298, rx: 105, ry: 72, rot: -0.22, h: 44, z: 6, round: 0.6, op: 'blend', k: 40 })
  ellipsoid(f, { x: 430, y: 304, rx: 100, ry: 40, rot: 0.04, h: 28, z: 6, round: 0.55, op: 'blend', k: 18 })
  // Neck, flowing out of the breast, forward and a little up.
  const neck = bezier(P(700, 286), P(770, 270), P(850, 250), P(905, 247), 48)
  ribbon(f, neck, { width: (t) => 34 - t * 13, height: (t) => 30 - t * 8, z: () => 6, round: 0.55, op: 'blend', k: 16 })
  ellipsoid(f, { x: 918, y: 246, rx: 36, ry: 27, rot: -0.05, h: 26, z: 6, round: 0.55, op: 'blend', k: 10 })
  // The bill: long, straight, pointed, with a crease along it.
  const bill = axis(P(948, 250), P(1100, 268), -0.01, 30)
  ribbon(f, bill, { width: (t) => 12.5 * (1 - t) + 1.2, height: (t) => 13 * (1 - t * 0.7), z: () => 6, round: 0.6, rib: { h: () => 2.5, w: 0.15 } })
  groove(f, axis(P(952, 251), P(1080, 265), 0, 20), { width: () => 1.6, depth: 2.5 })
  // The eye, a small socket.
  ellipsoid(f, { x: 925, y: 240, rx: 5, ry: 4.5, h: 4, z: 0, op: 'carve' })
  return f
}

/**
 * The near wing, pointing along +x from its shoulder at (130, 120): the arm
 * along the leading edge (top), feathers hanging below it. The engine turns
 * it about the shoulder to beat.
 */
export function storkWing() {
  const f = new Field(980, 640)
  const r = rng(7)
  const shoulder = P(130, 120), wrist = P(490, 100), hand = P(645, 82)
  // Secondaries, from the shoulder to the wrist, each laid over the last and
  // wide enough to overlap: the trailing edge is a row of rounded ends.
  for (let i = 0; i < 11; i++) {
    const t = i / 10
    const b = P(shoulder.x + 30 + (wrist.x - shoulder.x - 20) * t, shoulder.y + 14 + (wrist.y - shoulder.y) * t)
    feather(f, b, Math.PI / 2 + 0.3 - t * 0.16, 285 - t * 35 + r() * 12, 50, { h: 12, z: 4 + t * 9, bow: 0.05, rib: 0.18 })
  }
  // Primaries: six long feathers from the hand, close together, their tips
  // parting into fingers only at the end.
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    const b = P(wrist.x - 10 + (hand.x - wrist.x) * t, wrist.y + 16 + (hand.y - wrist.y) * t)
    feather(f, b, Math.PI / 2 - 0.1 - t * 0.82, 330 + t * 70, 44 - t * 6, { h: 13, z: 14 + t * 3, blunt: false, bow: -0.06 - t * 0.02, rib: 0.2 })
  }
  // Greater coverts: rounded feathers over the roots, overlapping.
  for (let i = 0; i < 13; i++) {
    const t = i / 12
    const b = P(shoulder.x + 25 + (hand.x - 30 - shoulder.x) * t, shoulder.y + 8 + (hand.y - shoulder.y) * t)
    feather(f, b, Math.PI / 2 + 0.38 - t * 0.7, 150 - t * 40, 44, { h: 10, z: 18 + t * 3, bow: 0.04, rib: 0.1 })
  }
  // Lesser coverts: a soft cushion along the leading edge, in two shingled rows.
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 12; i++) {
      const t = (i + row * 0.5) / 12
      const x = shoulder.x + 20 + (wrist.x + 80 - shoulder.x) * t
      const y = shoulder.y + (wrist.y - shoulder.y) * t + 22 + row * 26
      ellipsoid(f, { x, y, rx: 40, ry: 26, rot: 1.2 - t * 0.35, h: 8, z: 26 - row * 3, round: 0.45, op: 'blend', k: 4 })
    }
  // The arm: the leading edge, a rounded rim that flows into the coverts.
  ribbon(f, bezier(shoulder, P(260, 95), P(390, 92), wrist, 40), { width: (t) => 30 - t * 10, height: () => 9, z: () => 27, round: 0.5, op: 'blend', k: 14 })
  ribbon(f, axis(wrist, hand, -0.05, 20), { width: (t) => 22 - t * 9, height: () => 8, z: () => 26, round: 0.5, op: 'blend', k: 12 })
  // The alula, a small thumb at the wrist.
  feather(f, P(wrist.x + 6, wrist.y - 2), -0.3, 90, 18, { h: 7, z: 30, blunt: false, rib: 0.1 })
  return f
}

/** Hoa sữa: a branch with whorls of leaves, and umbels of small flowers. */
export function hoaSua() {
  const f = new Field(760, 980)
  const r = rng(21)
  const stem = bezier(P(700, 980), P(620, 760), P(470, 560), P(380, 300), 60)
  ribbon(f, stem, { width: (t) => 13 - t * 5, height: () => 12, z: () => 4, round: 0.5 })
  const at = (t) => stem[Math.round(t * 60)]
  const whorl = (c, n, len, wid, rot, z) => {
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.18
      const tip = P(c.x + Math.cos(a) * len, c.y + Math.sin(a) * len)
      const pts = axis(c, tip, (r() - 0.5) * 0.18, 40)
      ribbon(f, pts, {
        width: (t) => wid * Math.sin(Math.PI * Math.pow(t, 0.75)) * (t < 0.04 ? 0.4 : 1),
        height: (t) => 10 + 6 * Math.sin(Math.PI * t),
        z: (t) => z + 4 * t,
        round: 0.45,
      })
      groove(f, axis(c, P(c.x + Math.cos(a) * len * 0.92, c.y + Math.sin(a) * len * 0.92), 0, 20), { width: () => 2.2, depth: 3 })
    }
  }
  whorl(at(0.25), 7, 250, 34, 0.2, 6)
  whorl(at(0.62), 6, 200, 30, 0.6, 8)
  // Umbels: stalks from the tip, each ending in a dome of small flowers.
  const tip = at(1)
  const heads = [P(250, 150), P(390, 110), P(520, 170), P(300, 290), P(470, 300)]
  for (const hd of heads) {
    ribbon(f, axis(tip, hd, (r() - 0.5) * 0.2, 24), { width: () => 4.5, height: () => 6, z: () => 10, round: 0.5 })
    for (let k = 0; k < 13; k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 58
      const c = P(hd.x + Math.cos(a) * d, hd.y + Math.sin(a) * d)
      const s = 13 + r() * 4
      for (let p = 0; p < 5; p++) {
        const pa = a + (p / 5) * Math.PI * 2
        ellipsoid(f, { x: c.x + Math.cos(pa) * s * 0.7, y: c.y + Math.sin(pa) * s * 0.7, rx: s * 0.62, ry: s * 0.36, rot: pa, h: 6, z: 14 + (58 - d) * 0.12, round: 0.5 })
      }
      ellipsoid(f, { x: c.x, y: c.y, rx: s * 0.32, ry: s * 0.32, h: 5, z: 18 + (58 - d) * 0.12, round: 0.6 })
    }
  }
  return f
}

/** A banana leaf along a long arc: a strong midrib, soft ribs, two tears. */
export function bananaLeaf() {
  const f = new Field(1400, 460)
  const mid = bezier(P(1380, 420), P(1050, 120), P(560, 40), P(30, 250), 90)
  const W = 150
  const width = (t) => W * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.6) * (1 - 0.35 * t)
  // The blade, one long rounded sheet that swells a little between the ribs.
  ribbon(f, mid, { width, height: (t) => 16 + 10 * Math.sin(Math.PI * t), z: () => 4, round: 0.32 })
  // The ribs, shallow grooves leaving the midrib at a slant.
  const ribs = 26
  for (let i = 1; i < ribs; i++) {
    const t = i / ribs
    const c = mid[Math.round(t * 90)]
    const n = mid[Math.min(90, Math.round(t * 90) + 1)]
    const tx = n.x - c.x, ty = n.y - c.y, l = Math.hypot(tx, ty) || 1
    const ux = tx / l, uy = ty / l
    for (const side of [-1, 1]) {
      const w = width(t) * 0.97
      const end = P(c.x + (-uy * side * 0.94 + ux * 0.34) * w, c.y + (ux * side * 0.94 + uy * 0.34) * w)
      groove(f, axis(c, end, side * 0.04, 16), { width: () => 4.5, depth: 2.2 })
    }
  }
  // Two tears, as the wind leaves them, from the edge toward the midrib.
  for (const [t, side] of [[0.38, 1], [0.62, -1]]) {
    const c = mid[Math.round(t * 90)]
    const n = mid[Math.round(t * 90) + 1]
    const tx = n.x - c.x, ty = n.y - c.y, l = Math.hypot(tx, ty) || 1
    const ux = tx / l, uy = ty / l
    const w = width(t)
    const a = P(c.x + (-uy * side * 0.25 + ux * 0.09) * w, c.y + (ux * side * 0.25 + uy * 0.09) * w)
    const b = P(c.x + (-uy * side * 1.05 + ux * 0.38) * w, c.y + (ux * side * 1.05 + uy * 0.38) * w)
    groove(f, axis(a, b, 0, 16), { width: (s) => 2 + s * 5, depth: 40 })
  }
  // The midrib, a raised rounded spine.
  ribbon(f, mid, { width: (t) => 13 - 9 * t, height: () => 10, z: (t) => 4 + 20 * Math.sin(Math.PI * t), round: 0.6, op: 'blend', k: 8 })
  // The stalk.
  ribbon(f, axis(P(1400, 460), mid[1], 0, 10), { width: () => 14, height: () => 14, z: () => 4, round: 0.6, op: 'blend', k: 8 })
  return f
}

/** Rice: three stalks, their heads bowing, with long leaves at the foot. */
export function rice() {
  const f = new Field(640, 960)
  const r = rng(3)
  const base = P(300, 960)
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.2
    const len = 420 + r() * 200
    const tip = P(base.x + Math.cos(a) * len + (i - 2.5) * 30, base.y + Math.sin(a) * len)
    ribbon(f, axis(P(base.x + (i - 2.5) * 8, base.y), tip, (i < 3 ? -1 : 1) * 0.12, 40), {
      width: (t) => 15 * Math.pow(1 - t, 0.7) + 1,
      height: () => 8,
      z: () => 3,
      round: 0.4,
      rib: { h: () => 2.5, w: 0.12 },
    })
  }
  const stalks = [
    { dx: -40, top: 820, lean: 170 },
    { dx: 0, top: 740, lean: 230 },
    { dx: 40, top: 650, lean: 150 },
  ]
  for (const st of stalks) {
    const a = P(base.x + st.dx, base.y)
    const top = P(a.x + st.lean * 0.35, base.y - st.top)
    ribbon(f, bezier(a, P(a.x, a.y - st.top * 0.5), P(top.x - 20, top.y + 60), top, 40), { width: () => 6, height: () => 7, z: () => 6, round: 0.5 })
    const head = bezier(top, P(top.x + st.lean * 0.5, top.y - 70), P(top.x + st.lean * 0.95, top.y + 40), P(top.x + st.lean, top.y + 280), 50)
    ribbon(f, head, { width: () => 3, height: () => 5, z: () => 8, round: 0.5 })
    for (let i = 2; i < 46; i += 2) {
      const p = head[i], q = head[i + 1]
      const ang = Math.atan2(q.y - p.y, q.x - p.x)
      const side = (i / 2) % 2 ? 1 : -1
      const s = 17 - i * 0.12
      const ga = ang + side * 0.55
      ellipsoid(f, { x: p.x + Math.cos(ga) * s * 0.7, y: p.y + Math.sin(ga) * s * 0.7, rx: s, ry: s * 0.45, rot: ga, h: 8, z: 10, round: 0.55 })
    }
  }
  return f
}
