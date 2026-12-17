// Where the shared canvas sits in the document (D-036). It covers the
// viewport plus a margin above and below, and it scrolls with the page like
// any other element: the compositor moves it with the text, frame for frame,
// even when the main thread is busy. It only moves when the viewport nears
// one of its edges, and then it is redrawn in the same frame.

/** Margin above and below the viewport, as a share of its height. */
export const OVERSCAN = 0.25

/** Move once the viewport has eaten this share of a margin. */
export const GUARD = 0.5

/** Height of the canvas in CSS px: the viewport and both margins, never more than the page. */
export function canvasHeight(viewportH: number, docH: number): number {
  return Math.max(1, Math.min(Math.ceil(viewportH * (1 + 2 * OVERSCAN)), Math.floor(docH)))
}

/**
 * The top of the canvas in document CSS px once it has to move, or null
 * while it still covers the viewport with room to spare.
 */
export function nextTop(o: { scrollY: number; viewportH: number; docH: number; height: number; top: number }): number | null {
  const margin = o.viewportH * OVERSCAN
  const max = Math.max(0, Math.floor(o.docH - o.height))
  const ideal = Math.min(max, Math.max(0, Math.round(o.scrollY - margin)))
  if (o.top > max || o.top < 0) return ideal
  const guard = margin * GUARD
  const roomAbove = o.scrollY - o.top
  const roomBelow = o.top + o.height - (o.scrollY + o.viewportH)
  const move = (o.top > 0 && roomAbove < guard) || (o.top < max && roomBelow < guard)
  return move && ideal !== o.top ? ideal : null
}

export interface DeviceRect {
  /** Device px from the left of the drawing buffer. */
  x: number
  /** Device px from the bottom of the drawing buffer (GL's origin). */
  y: number
  width: number
  height: number
}

/**
 * A view's place in the drawing buffer, from its rect in document CSS px.
 * Edges are rounded on their own, so two views that touch in CSS still touch.
 */
export function deviceRect(doc: { x: number; y: number; width: number; height: number }, top: number, dpr: number, bufferH: number): DeviceRect {
  const left = Math.round(doc.x * dpr)
  const right = Math.round((doc.x + doc.width) * dpr)
  const upper = Math.round((doc.y - top) * dpr)
  const lower = Math.round((doc.y - top + doc.height) * dpr)
  return { x: left, y: bufferH - lower, width: right - left, height: lower - upper }
}
