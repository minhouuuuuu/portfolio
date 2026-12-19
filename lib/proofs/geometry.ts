// The arithmetic of the Proofs, kept pure for Vitest (D-020): where a card
// sits in the parallax, how a photo is cropped into its box, and where the
// handoff's sheet is between two rects.

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * How far a card at `depth` moves, CSS px: in proportion to how far its
 * centre is from the viewport's centre, measured without its own offset so
 * the motion never feeds back into itself. Negative is up.
 */
export function parallaxOffset(o: { docTop: number; height: number; scrollY: number; viewportH: number; factor: number }): number {
  const centre = o.docTop + o.height / 2 - o.scrollY
  return (centre - o.viewportH / 2) * -o.factor
}

/**
 * The part of an image that `object-fit: cover` shows in a box, as a scale
 * and an offset in UV: uv_image = uv_box * scale + offset.
 */
export function coverUv(imageW: number, imageH: number, boxW: number, boxH: number): { scale: [number, number]; offset: [number, number] } {
  if (imageW <= 0 || imageH <= 0 || boxW <= 0 || boxH <= 0) return { scale: [1, 1], offset: [0, 0] }
  const imageRatio = imageW / imageH
  const boxRatio = boxW / boxH
  if (imageRatio > boxRatio) {
    // Wider than the box: the sides are cut.
    const sx = boxRatio / imageRatio
    return { scale: [sx, 1], offset: [(1 - sx) / 2, 0] }
  }
  const sy = imageRatio / boxRatio
  return { scale: [1, sy], offset: [0, (1 - sy) / 2] }
}

/** Clamps a vector's length to `max`, keeping its direction. */
export function clampLength(x: number, y: number, max: number): [number, number] {
  const len = Math.hypot(x, y)
  if (len <= max || len === 0) return [x, y]
  return [(x / len) * max, (y / len) * max]
}

/** The rect `t` of the way from `a` to `b`. */
export function lerpRect(a: Rect, b: Rect, t: number): Rect {
  const l = (p: number, q: number) => p + (q - p) * t
  return { x: l(a.x, b.x), y: l(a.y, b.y), width: l(a.width, b.width), height: l(a.height, b.height) }
}
