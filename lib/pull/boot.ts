// Whether this visit gets the press intro (D-065). Kept apart from the intro
// itself: this part is on every page's path, the rest loads only when it runs.

/** Set once the name has been printed: the intro plays once per session. */
export const PRINTED_KEY = 'relief:printed'

/**
 * Inline in <head>, before the first paint: `data-pull` on <html> shows the
 * sheet (pull.css). Only on a home page opened from outside, once a session.
 * Never for visitors who asked for less motion or less data, on a slow
 * connection, or with the relief off (`?tier=low`): the name is simply there.
 */
export const pullScript = `try{var n=navigator.connection||{},m=matchMedia;if(/^\\/(en|fr)?\\/?$/.test(location.pathname)&&!location.hash&&!/tier=low/.test(location.search)&&!sessionStorage.getItem('${PRINTED_KEY}')&&!m('(prefers-reduced-motion:reduce)').matches&&!m('(forced-colors:active)').matches&&!n.saveData&&!/^(slow-2g|2g|3g)$/.test(n.effectiveType))document.documentElement.dataset.pull='on'}catch(e){}`
