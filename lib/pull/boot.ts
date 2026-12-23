// Whether this visit gets the press intro (D-065). Kept apart from the intro
// itself (lib/pull/main.ts, inline in the home): this part is on every page.

/** Set once the name has been printed: the intro plays once per session. */
export const PRINTED_KEY = 'relief:printed'

/** The ragged edge of the ink (scripts/make-rub-mask.mjs). */
export const EDGE_SRC = '/textures/rub-mask.png'

/**
 * Inline in <head>, before the first paint: `data-pull` on <html> shows the
 * sheet (pull.css). Only on a home page opened from outside, once a session.
 * Never for visitors who asked for less motion or less data, on a 2G
 * connection, or with the relief off (`?tier=low`): the name is simply there.
 *
 * The edge of the ink (3 KB) is asked for here too: behind the page's scripts
 * it came after the hand on a slow connection. Masks load as CORS requests,
 * and any other kind would fetch it twice.
 */
export const pullScript = `try{var n=navigator.connection||{},m=matchMedia;if(/^\\/(en|fr)?\\/?$/.test(location.pathname)&&!location.hash&&!/tier=low/.test(location.search)&&!sessionStorage.getItem('${PRINTED_KEY}')&&!m('(prefers-reduced-motion:reduce)').matches&&!m('(forced-colors:active)').matches&&!n.saveData&&!/2g/.test(n.effectiveType)){document.documentElement.dataset.pull='on';var i=new Image;i.crossOrigin='anonymous';i.fetchPriority='high';i.src='${EDGE_SRC}'}}catch(e){}`
