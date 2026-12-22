import { ATLAS, type SpriteName } from './atlas'

// Where the sculptures of the wall go (D-059), for the hero's shape. Pure:
// tested in layout.test.ts, read by the bake pass of variant D.

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** One sculpture on the wall. */
export interface Placement {
  sprite: SpriteName
  /** Where the sprite's pivot lands, CSS px from the hero's top left. */
  x: number
  y: number
  /** Turn about the pivot, rad, clockwise on screen. */
  rot: number
  /** CSS px per sprite px. */
  scale: number
  /** Mirrors the sprite across its horizontal axis, before the turn. */
  flipY?: boolean
  /** Height of the relief, in proportion to its own scale (1: as sculpted). */
  depth: number
  /** A height added under the whole sprite: the wing lies on the body. */
  lift?: number
}

export interface Sculpted {
  /** Everything but the near wing, which moves. */
  still: Placement[]
  stork: Placement
}

type Sprite = (typeof ATLAS.sprites)[SpriteName]

export function sprite(name: SpriteName): Sprite {
  return ATLAS.sprites[name]
}

/** The pivot of a sprite in its own px: its own, or its centre. */
export function pivotOf(name: SpriteName): [number, number] {
  const s = sprite(name) as Sprite & { pivot?: readonly [number, number] }
  return s.pivot ? [s.pivot[0], s.pivot[1]] : [s.w / 2, s.h / 2]
}

/** Places a sprite so its pivot (its centre unless it has one) lands at x, y. */
function put(name: SpriteName, x: number, y: number, size: number, opts: Partial<Placement> = {}): Placement {
  return { sprite: name, x, y, rot: 0, scale: size / sprite(name).w, depth: 1, ...opts }
}

/**
 * The composition. Wide screens: the name on the left, the stork flying
 * east above the right half, hoa sữa hanging from the top right corner, the
 * banana leaf sweeping in from the bottom right, rice rising at the foot.
 * Tall screens: the stork above the name, the leaf and the rice below it.
 */
export function compose(W: number, H: number, name: Box): Sculpted {
  if (W / H > 1.1) {
    const right = Math.max(name.x + name.w + W * 0.04, W * 0.5)
    const room = W - right
    const stork = put('stork', right + room * (W / H < 1.5 ? 0.56 : 0.5), H * 0.46, Math.min(room * 0.86, W * 0.42))
    return {
      stork,
      still: [
        put('hoaSua', W - room * 0.1, H * 0.2, Math.min(room * 0.27, H * 0.4), { rot: 0.12 }),
        put('banana', W - room * 0.3, H * 0.86, Math.min(room * 0.95, W * 0.46), { rot: -0.1 }),
        put('rice', Math.max(right - W * 0.06, name.x + name.w * 0.7), H * 0.8, H * 0.22, { rot: 0.04 }),
        stork,
      ],
    }
  }
  const above = Math.max(H * 0.06, name.y - W * 0.06)
  const below = name.y + name.h
  const stork = put('stork', W * 0.52, Math.max(above * 0.62, H * 0.2), W * 0.8)
  return {
    stork,
    still: [
      put('banana', W * 0.68, Math.min(H * 0.86, below + (H - below) * 0.55), W * 0.95, { rot: -0.16 }),
      put('rice', W * 0.13, H * 0.86, H * 0.16),
      stork,
    ],
  }
}

/** Where the near wing joins the body, in the body sprite's px. */
const SHOULDER: [number, number] = [600 * ATLAS.scale + 20, 252 * ATLAS.scale + 20]

/** The wing's turn at rest (gliding), raised, and lowered, rad. */
export const WING = { rest: -2.1, up: -1.7, down: -2.8 } as const

/**
 * The near wing on the stork, turned to `angle` (WING.down..WING.up). Its
 * leading edge faces forward and its tip goes up and back.
 */
export function wingOn(stork: Placement, angle: number, lift: number): Placement {
  const [px, py] = pivotOf('stork')
  const c = Math.cos(stork.rot), s = Math.sin(stork.rot)
  const dx = (SHOULDER[0] - px) * stork.scale, dy = (SHOULDER[1] - py) * stork.scale
  return {
    sprite: 'wing',
    x: stork.x + dx * c - dy * s,
    y: stork.y + dx * s + dy * c,
    rot: angle + stork.rot,
    scale: stork.scale * 0.86,
    flipY: true,
    depth: stork.depth,
    lift,
  }
}

/**
 * The far wing, behind the body: the same sculpture, a little smaller and
 * lower, set forward on the back and turned a little ahead of the near one.
 */
export function farWingOn(stork: Placement, angle: number): Placement {
  const near = wingOn(stork, angle + 0.12, 0)
  const c = Math.cos(stork.rot), s = Math.sin(stork.rot)
  const ahead = sprite('stork').w * stork.scale * 0.05
  return { ...near, x: near.x + ahead * c, y: near.y + ahead * s - ahead * 0.4, scale: near.scale * 0.9, depth: stork.depth * 0.4 }
}

/** Axis-aligned bounds of a placement, CSS px. */
export function bounds(p: Placement): Box {
  const s = sprite(p.sprite)
  const [px, py] = pivotOf(p.sprite)
  const c = Math.cos(p.rot), n = Math.sin(p.rot)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [u, v] of [[0, 0], [s.w, 0], [0, s.h], [s.w, s.h]]) {
    const lx = (u - px) * p.scale
    const ly = (p.flipY ? py - v : v - py) * p.scale
    const x = p.x + lx * c - ly * n, y = p.y + lx * n + ly * c
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y)
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/** The top of a placement's relief, CSS px, before the scene's own scale. */
export function topOf(p: Placement): number {
  return sprite(p.sprite).hmax * p.scale * p.depth + (p.lift ?? 0)
}
