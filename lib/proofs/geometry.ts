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
 * The two inner layers of a Proof (D-048), from the same distance
 * to the viewport's centre as the card: the media box trails its card by
 * `media` per px, clamped to `mediaMax`; the photo pans inside its box, from
 * -1 (card entering at the bottom: shifted up) to 1 (leaving at the top).
 */
export function layerOffsets(o: {
  docTop: number
  height: number
  scrollY: number
  viewportH: number
  media: number
  mediaMax: number
}): { media: number; pan: number } {
  const d = o.docTop + o.height / 2 - o.scrollY - o.viewportH / 2
  const media = Math.max(-o.mediaMax, Math.min(o.mediaMax, d * o.media))
  const reach = o.viewportH / 2 + o.height / 2
  const pan = reach > 0 ? Math.max(-1, Math.min(1, -d / reach)) : 0
  return { media, pan }
}

/**
 * Where the photo sits in its box for a pan: drawn `zoom` times larger and
 * moved by `shift`, a share of the box height (positive is down). The DOM
 * and the print shader use the same numbers.
 */
export function panShift(pan: number, zoom: number): number {
  return (pan * (zoom - 1)) / 2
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

export type Rgb = readonly [number, number, number]

/** "#eae8e3" or "rgb(14, 14, 12)" as channels; null for anything else, see-through colours included. */
export function parseRgb(value: string): Rgb | null {
  const v = value.trim()
  const hex = /^#([0-9a-f]{6})$/i.exec(v)
  if (hex) {
    const n = parseInt(hex[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const rgb = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/.exec(v)
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null
}

/**
 * The colour that reads as `ink` on `paper` once blended with `difference`,
 * |colour - paper|. Exact on the paper, so the flying title matches the two
 * titles it goes between; over a dark photo the same colour comes out light.
 */
export function differenceInk(ink: Rgb, paper: Rgb): Rgb {
  const channel = (i: 0 | 1 | 2) => (paper[i] >= ink[i] ? paper[i] - ink[i] : Math.min(255, paper[i] + ink[i]))
  return [channel(0), channel(1), channel(2)]
}
