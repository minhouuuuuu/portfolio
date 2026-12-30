import { cubicBezier } from './easing'
import { duration, ease, easeCss, handoffTiming } from './motion'
import { differenceInk, lerpRect, parseRgb, type Rect } from './proofs/geometry'
import { play } from './sound'

// The invisible page change (BRIEF §03, D-001, D-038, D-048).
//
// 1. Exit. The media box and the title that were clicked are copied into
//    sheets fixed over the page, and a veil of the page's own paper covers
//    everything else: the rest of the page steps away (`handoffTiming.exit`).
// 2. The route changes under the veil, so the scroll jump and the new
//    layout are never seen.
// 3. Landing. The new page names where the media and the title go. They
//    fly there on the `page` curve while the veil clears
//    (`handoffTiming.flight`), then hand over to the page's own elements, and
//    the focus moves to the new page's heading or card.
//
// The same path runs both ways: into a case study, back to its card, and
// from the end of a case study to the next card (the loop back). Under
// reduced motion there are no sheets: the veil alone cross-fades the pages.
// The canvas is not involved: DOM elements moved by hand.
//
// This module ships with the home (HandoffLink), so it stays small: no GSAP.

type Direction = 'in' | 'out'

interface Flight {
  slug: string
  direction: Direction
  /** The media's copy, or null when it was off screen or motion is reduced. */
  sheet: HTMLElement | null
  from: Rect | null
  /** The title's copy, and where its text sat. */
  title: HTMLElement | null
  titleFrom: Rect | null
  /** Land with the target centred on screen, whatever the scroll. */
  center: boolean
  /** Gives up if nobody lands it. */
  timeout: number
  /** Started from the keyboard: the focus then shows where it landed. */
  keyboard: boolean
}

/** The last input was a key: Enter on a link, not a click or a scroll. */
let lastKeyAt = -Infinity
let lastPointerAt = -Infinity
let watching = false
function watchInput() {
  if (watching) return
  watching = true
  addEventListener('keydown', () => (lastKeyAt = performance.now()), { capture: true, passive: true })
  for (const t of ['pointerdown', 'wheel', 'touchstart'] as const) addEventListener(t, () => (lastPointerAt = performance.now()), { capture: true, passive: true })
}
// From the first import, so the key press that follows a link is seen.
if (typeof window !== 'undefined') watchInput()

let flight: Flight | null = null
/** The last case study opened from the home, so Back can return to it. */
let openedFromHome: string | null = null
let veilEl: HTMLElement | null = null

/** When the target never shows up (a failed navigation), everything fades. */
const ABANDON_MS = 4000
/** How long the landing waits for the target's own picture to decode. */
const DECODE_WAIT_MS = 400
/** Past this difference in shape, the two titles are set differently (a line
 *  break, another case): the title cross-fades instead of flying. */
const TITLE_TOLERANCE = 0.12

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const pageEase = cubicBezier(...ease.page)

function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}

/**
 * The top of an element in the document as laid out, without transforms: the
 * parallax moves a card further the further it is from the screen's centre,
 * and lets go of it once it gets there.
 */
function layoutTop(el: HTMLElement): number {
  let top = 0
  for (let e: Element | null = el; e instanceof HTMLElement; e = e.offsetParent) top += e.offsetTop
  return top
}

/** The box of an element's text itself, not of its block. */
function textRect(el: Element): Rect {
  const range = document.createRange()
  range.selectNodeContents(el)
  const r = range.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}

/** Enough of it on screen to be seen lifting. */
function onScreen(r: Rect): boolean {
  const seen = Math.min(r.y + r.height, innerHeight) - Math.max(r.y, 0)
  return r.width > 0 && seen > Math.min(r.height, innerHeight) * 0.25
}

function place(el: HTMLElement, r: Rect) {
  Object.assign(el.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` })
}

/** The paper the rest of the page goes under. Only animated by opacity. */
function veil(to: 0 | 1, seconds: number): Promise<void> {
  if (!veilEl) {
    veilEl = document.createElement('div')
    veilEl.className = 'handoff-veil'
    veilEl.setAttribute('aria-hidden', 'true')
    veilEl.style.opacity = '0'
    // The sheets fly above it: their z-index is one higher (home.css).
    document.body.append(veilEl)
  }
  const el = veilEl
  const from = Number(getComputedStyle(el).opacity)
  el.getAnimations().forEach((a) => a.cancel())
  el.style.opacity = String(to)
  const done = () => {
    if (to === 0 && veilEl === el && el.style.opacity === '0') {
      el.remove()
      veilEl = null
    }
  }
  if (seconds <= 0 || from === to) return Promise.resolve(done())
  return el
    .animate([{ opacity: from }, { opacity: to }], { duration: seconds * 1000, easing: easeCss.page })
    .finished.then(done, () => {})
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

const TYPE = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'textTransform', 'color', 'fontFeatureSettings', 'fontVariationSettings'] as const

/** A copy of a title's text in its own type, its text box laid on `at`. */
function makeTitle(el: HTMLElement, at: Rect): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'handoff-title'
  wrap.setAttribute('aria-hidden', 'true')
  const text = document.createElement('span')
  text.textContent = el.textContent
  const cs = getComputedStyle(el)
  for (const k of TYPE) text.style[k] = cs[k]
  // It flies over the photo, often as dark as the ink: blended, it stays ink
  // on the paper and turns light over a dark picture.
  const ink = parseRgb(cs.color)
  const paper = parseRgb(getComputedStyle(document.documentElement).getPropertyValue('--color-paper'))
  if (ink && paper) {
    text.style.color = `rgb(${differenceInk(ink, paper).join(' ')})`
    wrap.style.mixBlendMode = 'difference'
  }
  wrap.append(text)
  wrap.style.left = wrap.style.top = '0px'
  document.body.append(wrap)
  // Where the text sits inside its wrap, which is at the viewport's origin.
  const r = text.getBoundingClientRect()
  Object.assign(wrap.style, { left: `${at.x - r.left}px`, top: `${at.y - r.top}px`, transformOrigin: `${r.left}px ${r.top}px` })
  return wrap
}

/**
 * Holds the wheel and touch scroll during a change, and the inertia still
 * coming after it: a reader who scrolled into the loop keeps scrolling, and
 * those last deltas would carry the new page past its card. Released once
 * the wheel has been quiet for a moment, or after `HOLD_MAX_MS` at most.
 * Capture on window runs before Lenis, which listens on window too.
 */
let holding = false
let releaseAt = 0
let quietTimer = 0
const HOLD_QUIET_MS = 180
const HOLD_MAX_MS = 1500

function swallow(e: Event) {
  if (!holding) return
  e.preventDefault()
  e.stopPropagation()
  if (releaseAt) {
    clearTimeout(quietTimer)
    quietTimer = window.setTimeout(release, Math.max(0, Math.min(HOLD_QUIET_MS, releaseAt - performance.now())))
  }
}

function hold() {
  clearTimeout(quietTimer)
  releaseAt = 0
  if (holding) return
  holding = true
  // Lenis (ScrollProvider) drops the inertia it still carries from the old
  // page, which would otherwise pull the new one back to its old target.
  dispatchEvent(new Event('handoff:hold'))
  addEventListener('wheel', swallow, { capture: true, passive: false })
  addEventListener('touchmove', swallow, { capture: true, passive: false })
}

function release() {
  holding = false
  releaseAt = 0
  clearTimeout(quietTimer)
  removeEventListener('wheel', swallow, { capture: true })
  removeEventListener('touchmove', swallow, { capture: true })
}

/** Landed: let go once the wheel is quiet. */
function releaseSoon() {
  releaseAt = performance.now() + HOLD_MAX_MS
  quietTimer = window.setTimeout(release, HOLD_QUIET_MS)
}

function fadeOut(el: HTMLElement | null, seconds: number) {
  if (!el) return
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: seconds * 1000, easing: easeCss.page, fill: 'forwards' }).finished.finally(() => el.remove())
}

function clear(f: Flight) {
  clearTimeout(f.timeout)
  f.sheet?.remove()
  f.title?.remove()
}

function abandon() {
  const f = flight
  if (!f) return
  flight = null
  settle()
  release()
  fadeOut(f.sheet, duration.ui)
  fadeOut(f.title, duration.ui)
  void veil(0, duration.ui)
}

export interface Leave {
  slug: string
  direction: Direction
  /** The media box to lift (a `data-plane`), if any. */
  box: HTMLElement | null
  /** The title to carry over (a `data-handoff-title`), if any. */
  title?: HTMLElement | null
  /** Changes the route, once the page is covered. Absent when the browser
   *  already changes it (Back): the veil then covers at once. */
  go?: () => void
  center?: boolean
}

/** Lifts the media and the title and covers the page, then calls `go`. */
export function leave(o: Leave) {
  if (flight) clear(flight)
  // The page turns: a sheet of paper, as the page starts to change.
  play('paper')
  const motion = !reduced()
  const from = o.box ? rectOf(o.box) : null
  const titleFrom = o.title ? textRect(o.title) : null
  const f: Flight = {
    slug: o.slug,
    direction: o.direction,
    sheet: motion && o.box && from && onScreen(from) ? makeSheet(o.box, from) : null,
    from,
    title: null,
    titleFrom,
    center: !!o.center,
    timeout: window.setTimeout(abandon, ABANDON_MS),
    keyboard: lastKeyAt > lastPointerAt,
  }
  if (motion && o.title && titleFrom && onScreen(titleFrom)) f.title = makeTitle(o.title, titleFrom)
  flight = f
  hold()
  const go = o.go
  if (!go) return void veil(1, 0)
  void veil(1, motion ? handoffTiming.exit : duration.fadeReduced).then(() => {
    if (flight === f) go()
  })
}

/** A card of the home was clicked: lift it, then `go`. */
export function startHandoff(slug: string, box: HTMLElement | null, title: HTMLElement | null, go: () => void, fromHome: boolean) {
  openedFromHome = fromHome ? slug : null
  leave({ slug, direction: 'in', box, title, go })
}

/** Leaving a case study for its card on the home. */
export function startReturn(slug: string, box: HTMLElement | null, title: HTMLElement | null, go?: () => void, center = false) {
  leave({ slug, direction: 'out', box, title, go, center })
}

/** Whatever waits for the page change to be over (`settled`). */
let waiting: (() => void)[] = []
function settle() {
  const run = waiting
  waiting = []
  for (const fn of run) fn()
}

/**
 * Resolves once no page change is in flight, at once when none is. The
 * set-up work of a page that has just arrived (cutting its lines, uploading
 * its pictures, starting the relief) waits for it: done during the flight,
 * it held the main thread for up to 150 ms and the flying picture stuttered.
 */
export function settled(): Promise<void> {
  if (!flight) return Promise.resolve()
  return new Promise((resolve) => waiting.push(resolve))
}

/** The slug of a flight on its way to the home, if any. */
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

export interface Landing {
  /** Where the title lands: its text takes the flying copy's place. */
  title?: HTMLElement | null
  /** What takes the focus once landed: the new page's heading or card link. */
  focus?: HTMLElement | null
}

/** Flies the title's copy from where it was to `to`, as the destination's own type. */
function flyTitle(f: Flight, toEl: HTMLElement, ms: number) {
  const from = f.titleFrom
  const old = f.title
  if (!old || !from) return
  const to = textRect(toEl)
  const s = from.height / to.height
  if (!(s > 0) || Math.abs(to.width * s - from.width) / from.width > TITLE_TOLERANCE) {
    fadeOut(old, ms / 1000)
    f.title = null
    return
  }
  // The copy becomes the destination's text, shrunk onto the source's: it
  // lands sharp, in the destination's exact type.
  const next = makeTitle(toEl, to)
  old.remove()
  f.title = next
  next.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${s})` }, { transform: 'none' }], {
    duration: ms,
    easing: easeCss.page,
    fill: 'forwards',
  })
}

/**
 * The page with the target has rendered: fly the sheet there. The target
 * hides until the sheet lands on it. Returns false when no flight was coming.
 */
export function landHandoff(slug: string, direction: Direction, box: HTMLElement, landing: Landing = {}): boolean {
  const f = flight
  if (!f || f.slug !== slug || f.direction !== direction) return false
  clearTimeout(f.timeout)
  const motion = !reduced()
  const title = landing.title ?? null
  if (f.sheet) box.dataset.handoff = 'pending'
  if (f.title && title) title.dataset.handoffPending = ''

  const finish = () => {
    if (flight !== f) return
    flight = null
    delete box.dataset.handoff
    if (title) delete title.dataset.handoffPending
    clear(f)
    releaseSoon()
    // `focusVisible` (Chrome, Firefox): no ring after a click or a scroll.
    landing.focus?.focus({ preventScroll: true, focusVisible: f.keyboard } as FocusOptions)
    dispatchEvent(new Event('handoff:landed'))
    settle()
  }

  // Two frames: the new page has laid out and the scroll has been restored.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (flight !== f) return
      // Arriving at a card the scroll left off screen, or from the end of a
      // case study: bring it to the middle, under the veil.
      if (direction === 'out') {
        const r = rectOf(box)
        if (f.center || r.y + r.height < 0 || r.y > innerHeight) scrollTo({ top: layoutTop(box) + box.offsetHeight / 2 - innerHeight / 2, behavior: 'instant' })
      }
      const seconds = motion ? handoffTiming.flight : duration.fadeReduced
      const ms = seconds * 1000
      void veil(0, seconds)
      if (f.title && title) flyTitle(f, title, ms)
      const sheet = f.sheet
      if (!sheet || !f.from) return void setTimeout(finish, ms)

      // The photo's pan in the sheet eases to the target's.
      const img = sheet.querySelector('img')
      const target = box.querySelector('img')
      const panFrom = img?.style.transform || 'none'
      let panTo = target?.style.transform || 'none'
      const pan = img?.animate([{ transform: panFrom }, { transform: panTo }], {
        duration: ms,
        easing: easeCss.page,
        fill: 'forwards',
      })
      // The parallax follows the scroll above a frame later, and any scroll
      // meanwhile: the pan aims at where the photo is now, or it would jump
      // when the card takes over.
      const aimPan = () => {
        const now = target?.style.transform || 'none'
        if (!pan || now === panTo) return
        panTo = now
        ;(pan.effect as KeyframeEffect).setKeyframes([{ transform: panFrom }, { transform: panTo }])
      }
      const from = f.from
      const start = performance.now()
      const tick = (now: number) => {
        if (flight !== f) return
        const t = Math.min(1, (now - start) / ms)
        // Read live: a scroll or the parallax may move the target meanwhile.
        place(sheet, lerpRect(from, rectOf(box), pageEase(t)))
        aimPan()
        if (t < 1) return void requestAnimationFrame(tick)
        void decoded(box).then(finish)
      }
      requestAnimationFrame(tick)
    }),
  )
  return true
}
