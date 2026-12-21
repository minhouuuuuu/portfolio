// The geometry of the footer's stretch (D-NEXT-footer), shared by the CSS
// version (StretchName, chrome.css) and the relief on the canvas
// (lib/relief/footer.ts), whose shader does the same thing backwards: for a
// pixel of the stretched letter, where it was on the plain letter.
//
// In em of the name, from the top of the line: the glyph above `cut` stays
// put; the band from `cut` to `cut + band` is drawn down to `band + x`; the
// foot below it moves down by `x`.

/** The cut line and the band, in em; the same numbers as chrome.css. */
export const STRETCH_CUT = 0.79
export const STRETCH_BAND = 0.04

/** Where a point at `y` of the stretched letter comes from on the plain one. */
export function stretchSource(y: number, x: number, cut = STRETCH_CUT, band = STRETCH_BAND): number {
  if (x <= 0 || y < cut) return y
  if (y < cut + band + x) return cut + ((y - cut) * band) / (band + x)
  return y - x
}

/**
 * Scroll progress of the stretch, 0 to 1: from the name entering the
 * viewport (`start`) to the bottom of the page (`end`). A page too short to
 * scroll into the footer shows it at its end.
 */
export function stretchProgress(scrollY: number, start: number, end: number): number {
  if (end <= start) return 1
  return Math.min(1, Math.max(0, (scrollY - start) / (end - start)))
}
