// next/font lists a metric-adjusted fallback after the web font, declared as
// a local() face ("Times New Roman"). Linux and Android do not have that font,
// and document.fonts.load() rejects with a NetworkError when any face it
// matches fails, so loading the computed family list there stopped the relief
// from ever starting. Only the face the text is set in has to be loaded.

const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'math'])

/** The first family of a computed `font-family` list, ready for a font shorthand. */
export function primaryFamily(fontFamily: string): string {
  const first = fontFamily.split(',')[0]?.trim() ?? ''
  const bare = first.replace(/^(["'])(.*)\1$/, '$2')
  // A generic keyword stays bare: quoted, it would name a family called "serif".
  if (bare === first && GENERIC.has(bare)) return bare
  return `"${bare.replace(/"/g, '\\"')}"`
}

/** Loads the web font of `font` for `text`. A failure leaves the browser's own fallback, as in the DOM. */
export async function loadPrimaryFace(style: string, weight: string, size: string, fontFamily: string, text: string) {
  await document.fonts.load(`${style} ${weight} ${size} ${primaryFamily(fontFamily)}`, text).catch(() => [])
  await document.fonts.ready
}
