import { cubicBezier } from './easing'
import { duration, ease } from './motion'
import { lerpRect, type Rect } from './proofs/geometry'
import { play } from './sound'

// The image handoff (BRIEF §03, D-001, D-038). A Proof's media box is copied
// into a sheet fixed over the page; the route changes underneath; the sheet
// then flies to the case study's hero and hands over to it. Back takes the
// same path in reverse, to the card it came from. The canvas is not involved:
// one DOM element, moved by hand on the `page` curve.
//
// This module ships with the home (HandoffLink), so it stays small: no GSAP.

type Direction = 'in' | 'out'

interface Flight {
  slug: string
  direction: Direction
  sheet: HTMLElement
  from: Rect
  /** Gives up if nobody lands it. */
  timeout: number
}

let flight: Flight | null = null
/** The last case study opened from the home, so Back can return to it. */
let openedFromHome: string | null = null

/** When the target never shows up (a failed navigation), the sheet fades. */
const ABANDON_MS = 4000
/** How long the landing waits for the target's own picture to decode. */
const DECODE_WAIT_MS = 400

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const pageEase = cubicBezier(...ease.page)

function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}

function place(sheet: HTMLElement, r: Rect) {
  Object.assign(sheet.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` })
}

/** A copy of the media box, fixed where the box is. */
function makeSheet(box: HTMLElement, from: Rect): HTMLElement {
  const sheet = document.createElement('div')
  sheet.className = 'handoff-sheet'
  sheet.setAttribute('aria-hidden', 'true')
  const copy = box.cloneNode(true) as HTMLElement
  for (const attr of ['data-plane', 'data-print', 'data-handoff', 'data-handoff-target', 'style']) copy.removeAttribute(attr)
  copy.classList.add('handoff-copy')
  sheet.append(copy)
  place(sheet, from)
  document.body.append(sheet)
  return sheet
}

function abandon() {
  if (!flight) return
  const { sheet } = flight
  flight = null
  sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration.ui * 1000 }).finished.finally(() => sheet.remove())
}

function begin(slug: string, direction: Direction, box: HTMLElement) {
  if (flight) {
    clearTimeout(flight.timeout)
    flight.sheet.remove()
  }
  const from = rectOf(box)
  flight = { slug, direction, sheet: makeSheet(box, from), from, timeout: window.setTimeout(abandon, ABANDON_MS) }
}

/** A card was clicked: lift its media before the route changes. */
export function startHandoff(slug: string, box: HTMLElement | null) {
  openedFromHome = slug
  // The page turns: a sheet of paper, on the frame the route starts to change.
  play('paper')
  if (!box || reduced()) return
  begin(slug, 'in', box)
}

/** Leaving a case study by Back: lift its hero. */
export function startReturn(slug: string, box: HTMLElement | null) {
  play('paper')
  if (!box || reduced()) return
  begin(slug, 'out', box)
}

/** The slug of a sheet on its way back to the home, if any. */
export function returning(): string | null {
  return flight?.direction === 'out' ? flight.slug : null
}

/** Whether Back can go back in history, to the scroll the home was left at. */
export function cameFromHome(slug: string): boolean {
  return openedFromHome === slug
}

async function decoded(box: HTMLElement) {
  const img = box.querySelector('img')
  if (!img || img.complete) return
  await Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, DECODE_WAIT_MS))])
}

/**
 * The page with the target has rendered: fly the sheet there. The target
 * hides until the sheet lands on it. Returns false when no flight was coming.
 */
export function landHandoff(slug: string, direction: Direction, box: HTMLElement): boolean {
  const f = flight
  if (!f || f.slug !== slug || f.direction !== direction) return false
  clearTimeout(f.timeout)
  box.dataset.handoff = 'pending'

  // Two frames: the new page has laid out and the scroll has been restored.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (flight !== f) return
      let to = rectOf(box)
      // Returning to a card the restored scroll left off screen: bring it in.
      if (direction === 'out' && (to.y + to.height < 0 || to.y > innerHeight)) {
        scrollTo({ top: scrollY + to.y + to.height / 2 - innerHeight / 2, behavior: 'instant' })
        to = rectOf(box)
      }
      const start = performance.now()
      const ms = duration.page * 1000
      const tick = (now: number) => {
        if (flight !== f) return
        const t = Math.min(1, (now - start) / ms)
        place(f.sheet, lerpRect(f.from, to, pageEase(t)))
        if (t < 1) return void requestAnimationFrame(tick)
        void decoded(box).then(() => {
          if (flight !== f) return
          flight = null
          delete box.dataset.handoff
          f.sheet.remove()
          dispatchEvent(new Event('handoff:landed'))
        })
      }
      requestAnimationFrame(tick)
    }),
  )
  return true
}
