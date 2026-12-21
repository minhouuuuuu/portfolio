// Backstage mode (ART_DIRECTION §9, D-NEXT-backstage): the old site's black
// and lime as a debug view of the new one. Key B or a button toggles it; the
// choice is kept in localStorage and put back on <html> by `backstageScript`
// before the first paint, so a reload never shows the paper first.
//
// Only this file sits on the normal path: the HUD and the motion labels
// (lib/backstage/tools.ts) load the first time Backstage turns on.

export const BACKSTAGE_KEY = 'relief:backstage'
/** Fired on window when the theme has changed, with `{ on: boolean }`. */
export const BACKSTAGE_EVENT = 'backstagechange'

/** Inline in <head>, before any stylesheet paints. Storage may be blocked. */
export const backstageScript = `try{if(localStorage.getItem('${BACKSTAGE_KEY}')==='1')document.documentElement.dataset.theme='backstage'}catch(e){}`

export interface BackstageLabels {
  fps: string
  stage: string
  drawCalls: string
  triangles: string
  textures: string
  heap: string
  tier: string
  none: string
  motion: Record<string, string>
}

let labels: BackstageLabels | null = null
let tools: Promise<typeof import('./backstage/tools')> | null = null

/** The words of the HUD and the labels, set once by the site layout. */
export function configureBackstage(l: BackstageLabels) {
  labels = l
}

export function isBackstage(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'backstage'
}

function store(on: boolean) {
  try {
    if (on) localStorage.setItem(BACKSTAGE_KEY, '1')
    else localStorage.removeItem(BACKSTAGE_KEY)
  } catch {}
}

/** Loads and starts the HUD and the labels (Backstage only). */
export function loadBackstageTools() {
  tools ??= import('./backstage/tools').then((m) => {
    m.startTools(() => labels)
    return m
  })
  return tools
}

function apply(on: boolean) {
  const root = document.documentElement
  if (on) root.dataset.theme = 'backstage'
  else delete root.dataset.theme
  window.dispatchEvent(new CustomEvent(BACKSTAGE_EVENT, { detail: { on } }))
}

let flipping = false

/**
 * Turns Backstage on or off. The page turns over like a plate (View
 * Transitions API, ease.page, duration.page); a cross-fade under reduced
 * motion; a plain swap where the browser has no view transitions.
 */
export async function setBackstage(on: boolean): Promise<void> {
  if (on === isBackstage() || flipping) return
  store(on)
  // The tools are in the new picture of the page, so they load first.
  if (on) await loadBackstageTools().catch(() => null)
  const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> } }
  if (!doc.startViewTransition) return apply(on)
  const root = document.documentElement
  root.dataset.flip = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'fade' : on ? 'in' : 'out'
  flipping = true
  // No frame runs inside the update: the shared canvas draws the new theme in
  // the frame that captures the new picture (a wait for one would time out).
  const vt = doc.startViewTransition(async () => apply(on))
  try {
    await vt.finished
  } finally {
    flipping = false
    delete root.dataset.flip
  }
}

export function toggleBackstage(): void {
  void setBackstage(!isBackstage())
}

/** A key press that should not toggle: typing, or a shortcut of the browser. */
export function ignoresKey(e: KeyboardEvent): boolean {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return true
  const t = e.target as HTMLElement | null
  if (!t || !(t instanceof HTMLElement)) return false
  return t.isContentEditable || !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
}
