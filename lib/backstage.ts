// The Backstage switch (ART_DIRECTION §9), at its smallest: it only flips
// `data-theme="backstage"` on <html>, which swaps the colour tokens
// (tokens.css), and keeps the choice in localStorage. The full mode (the
// plate turning over, the B key, the HUD, the wireframe relief) is slice S12
// (#14) and builds on these three functions; keep this module tiny.
//
// Client only: every function touches the document.

export const BACKSTAGE_KEY = 'relief:backstage'

export function isBackstage(): boolean {
  return document.documentElement.dataset.theme === 'backstage'
}

/** Puts the page in Backstage (true) or back on paper (false), and remembers it. */
export function setBackstage(on: boolean): void {
  const root = document.documentElement
  if (on) root.dataset.theme = 'backstage'
  else delete root.dataset.theme
  try {
    if (on) localStorage.setItem(BACKSTAGE_KEY, '1')
    else localStorage.removeItem(BACKSTAGE_KEY)
  } catch {
    // Storage blocked (private mode, policy): the switch still works for this page.
  }
  // For anything drawn from the tokens outside CSS (the canvas reads its colours once).
  window.dispatchEvent(new CustomEvent('backstagechange', { detail: on }))
}

/** Flips the mode; returns the new state. */
export function toggleBackstage(): boolean {
  const on = !isBackstage()
  setBackstage(on)
  return on
}

/** The stored choice, applied to the page. Call once on load. */
export function restoreBackstage(): boolean {
  let on = false
  try {
    on = localStorage.getItem(BACKSTAGE_KEY) === '1'
  } catch {}
  if (on !== isBackstage()) setBackstage(on)
  return on
}
