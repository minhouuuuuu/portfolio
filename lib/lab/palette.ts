import { color } from '@/lib/design/tokens'

// The colours an experiment draws with: the site's paper, ink and seal
// (ART_DIRECTION §3), so the Press Room is printed on the same sheet as the
// rest. Backstage (slice S12) will hand over its own palette.

export interface Palette {
  paper: string
  raised: string
  ink: string
  muted: string
  seal: string
  /** The mono family, resolved from --font-mono, for text drawn on a canvas. */
  mono: string
}

export interface Rgb {
  r: number
  g: number
  b: number
}

/** #rrggbb or #rgb to channels, 0 to 255. */
export function rgb(hex: string): Rgb {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h
  const n = Number.parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

/** A colour as rgba() with an alpha, for canvas 2D styles. */
export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = rgb(hex)
  return `rgba(${r},${g},${b},${Math.round(alpha * 1000) / 1000})`
}

/** 0xrrggbb, for three.js colours. */
export function hexNumber(hex: string): number {
  const { r, g, b } = rgb(hex)
  return (r << 16) | (g << 8) | b
}

export function paperPalette(mono = 'ui-monospace, monospace'): Palette {
  return { paper: color.paper, raised: color['paper-raised'], ink: color.ink, muted: color['ink-muted'], seal: color.seal, mono }
}
