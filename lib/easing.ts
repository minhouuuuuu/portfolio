// CSS cubic-bezier easings in JS, for the few motions run by hand (the
// handoff), so they follow the same curves as lib/motion.ts without GSAP's
// CustomEase.

/** The easing `cubic-bezier(x1, y1, x2, y2)`: progress in, eased progress out. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const x = (s: number) => ((ax * s + bx) * s + cx) * s
  const dx = (s: number) => (3 * ax * s + 2 * bx) * s + cx
  const y = (s: number) => ((ay * s + by) * s + cy) * s

  return (t) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    // Newton first, bisection if the slope is too flat to trust.
    let s = t
    for (let i = 0; i < 8; i++) {
      const err = x(s) - t
      if (Math.abs(err) < 1e-6) return y(s)
      const d = dx(s)
      if (Math.abs(d) < 1e-6) break
      s -= err / d
    }
    let lo = 0
    let hi = 1
    s = t
    for (let i = 0; i < 30; i++) {
      const v = x(s)
      if (Math.abs(v - t) < 1e-6) break
      if (v < t) lo = s
      else hi = s
      s = (lo + hi) / 2
    }
    return y(s)
  }
}
