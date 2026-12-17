// Lets an overlay (the menu sheet) stop the page from scrolling behind it.
// Native scroll is stopped in CSS by `html:has(dialog[open])`; Lenis scrolls
// the window itself, so it has to be told: ScrollProvider subscribes here.
// Locks count, so two overlays never unlock each other.

type Listener = (locked: boolean) => void

let count = 0
const listeners = new Set<Listener>()

export function lockScroll(): () => void {
  count++
  if (count === 1) for (const l of listeners) l(true)
  let released = false
  return () => {
    if (released) return
    released = true
    count--
    if (count === 0) for (const l of listeners) l(false)
  }
}

export function isScrollLocked(): boolean {
  return count > 0
}

export function onScrollLock(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
