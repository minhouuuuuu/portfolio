import { cubicBezier } from '@/lib/easing'
import { duration, easeCss, pullIntro as t, spring as presets } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import type { Pull } from './api'
import { PRINTED_KEY } from './boot'
import { shadeOf, sheetFrames } from './sheet'

// The press of a first visit (D-065), after the way Đông Hồ prints are pulled:
// the sheet lies face down on the inked block and a hand rubs its back.
//
// 1. Rub. The stylesheet already shows the back of the sheet, the name in
//    blind relief, reversed. Each real step of the loading is a stroke of the
//    hand, and the ink comes through a little further.
// 2. Turn. The hand peels the sheet from the right edge and turns it over,
//    bent, above the inked block; the name lands the right way round, exactly
//    where the page has it.
// 3. The page takes over: the relief presses the name, the seal falls
//    (HeroCanvas), and the corner furniture comes in.
//
// Everything that moves is a transform or an opacity on the compositor, so
// React and the relief can start meanwhile without a jerk.

const root = document.documentElement
const CHROME = ['.chrome-tl', '.chrome-tr', '.chrome-bl', '.chrome-br']
/** Keys that do nothing on their own. */
const SILENT_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn'])

/** Past this the page is not at its top any more, CSS px. */
const SCROLLED = 4

/** The strips are cut this long after the first stroke leaves, ms. */
const CUT_AFTER = 60

const seconds = (s: number) => s * 1000

function div(className: string, ...children: Node[]) {
  const el = document.createElement('div')
  el.className = className
  el.append(...children)
  return el
}

/** Seconds since the visitor first saw the page. */
function sinceFirstPaint() {
  const paint = performance.getEntriesByName('first-contentful-paint')[0]
  return paint ? (performance.now() - paint.startTime) / 1000 : 0
}

/** Never leaves the sheet over the page: if anything fails, it is cleared. */
export function startIntro(sheet: HTMLElement, hero: HTMLElement): Pull {
  try {
    return run(sheet, hero)
  } catch (err) {
    console.error('[pull]', err)
    delete root.dataset.pull
    return { progress() {}, landed: Promise.resolve(), cancel() {} }
  }
}

function run(sheet: HTMLElement, hero: HTMLElement): Pull {
  const built: Element[] = []
  const running: Animation[] = []
  const timers: number[] = []
  let over = false
  let land!: () => void
  const landed = new Promise<void>((r) => (land = r))

  /** Takes the press away; the page under it was complete all along. */
  const clear = () => {
    if (over) return
    over = true
    removeSkip()
    timers.forEach(clearTimeout)
    delete root.dataset.pull
    // Once a session, however it ended. Storage may be blocked.
    try {
      sessionStorage.setItem(PRINTED_KEY, '1')
    } catch {}
    running.forEach((a) => a.cancel())
    built.forEach((el) => el.remove())
    sheet.removeAttribute('style')
    delete sheet.dataset.turning
    delete sheet.dataset.closing
    land()
  }

  /** A step run later, outside startIntro's own guard. */
  const later = (step: () => void, wait: number) =>
    timers.push(
      window.setTimeout(() => {
        try {
          step()
        } catch (err) {
          console.error('[pull]', err)
          clear()
        }
      }, wait),
    )

  const skip = (e: Event) => {
    if (e instanceof KeyboardEvent && SILENT_KEYS.has(e.key)) return
    if (e.type === 'scroll' && scrollY <= SCROLLED) return
    removeSkip()
    timers.forEach(clearTimeout)
    sheet.style.pointerEvents = 'none'
    const fade = sheet.animate({ opacity: [1, 0] }, { duration: seconds(t.skip), easing: 'ease-out', fill: 'forwards' })
    running.push(fade)
    fade.finished.then(clear, () => {})
  }
  // `scroll` covers the scrollbar and the anchors.
  const skipOn = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll', 'resize'] as const
  for (const type of skipOn) addEventListener(type, skip, { capture: true, passive: true })
  function removeSkip() {
    for (const type of skipOn) removeEventListener(type, skip, { capture: true })
  }
  const intro = (progress: Pull['progress'] = () => {}): Pull => ({ progress, landed, cancel: clear })

  // Opened in a background tab, or restored further down: nothing to show.
  if (document.hidden || scrollY > SCROLLED) {
    clear()
    return intro()
  }
  // Too late: the stylesheet is clearing the sheet, or has.
  const since = sinceFirstPaint()
  if (since > t.takeOver) {
    Promise.all(sheet.getAnimations().map((a) => a.finished)).then(clear, clear)
    return intro()
  }
  root.dataset.pull = 'run'

  // ── The block under the sheet, and the ink coming through it ──
  const back = sheet.querySelector<HTMLElement>('.pull-back')!
  const plate = back.querySelector<HTMLElement>('.pull-plate')!
  const blind = plate.querySelector<HTMLElement>('.pull-blind')!
  const name = (kind: string) => {
    const el = blind.cloneNode(true) as HTMLElement
    el.className = `pull-name ${kind}`
    return el
  }
  const side = (kind: string, ...children: Node[]) => div(`pull-side ${kind}`, ...children)
  const meta = () => back.querySelector('.hero-meta')!.cloneNode(true)

  const block = side('pull-block', div('pull-plate', name('pull-type')), meta())
  const passes = ['ghost', 'ink'].map((pass) => {
    const rub = div('pull-rub', div('pull-rub-in', name('pull-through')))
    rub.dataset.pass = pass
    return rub
  })
  const hand = div('pull-hand')
  sheet.prepend(block)
  plate.append(...passes, hand)
  built.push(block, ...passes, hand)

  // ── The sheet cut in strips, ready under the flat one ──
  const cutSheet = () => {
    if (over) return
    const width = sheet.clientWidth
    const strips = width < 768 ? t.strips.narrow : t.strips.wide
    const stripWidth = width / strips
    const front = side('pull-front', ...['.hero-name', '.hero-meta'].map((s) => hero.querySelector(s)!.cloneNode(true)))
    front.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
    front.querySelectorAll('.stamp').forEach((el) => el.remove())
    const through = side('pull-back', div('pull-plate', name('pull-through')), meta())
    const face = (content: Node, slice: number, kind: string) => {
      const inner = div('pull-face-in', content)
      inner.style.width = `${width}px`
      // One pixel in: the face starts one pixel before its strip.
      inner.style.left = `${1 - slice * stripWidth}px`
      const shades = ['left', 'right'].map((edge) => {
        const shade = div('pull-shade')
        shade.dataset.edge = edge
        return shade
      })
      return { el: div(`pull-face ${kind}`, inner, ...shades), shades }
    }
    const turn = div('pull-turn')
    turn.style.perspective = `${Math.round(width * t.perspective)}px`
    const cut = Array.from({ length: strips }, (_, i) => {
      const under = face(through.cloneNode(true), i, 'pull-face-back')
      // Seen from the other side, the strips run the other way.
      const top = face(front.cloneNode(true), strips - 1 - i, 'pull-face-front')
      const el = div('pull-strip', under.el, top.el)
      el.style.width = `${stripWidth}px`
      turn.append(el)
      return { el, under, top }
    })

    // Under the flat sheet until then, held on their first frame, so both sides
    // are painted while the hand rubs.
    const frames = sheetFrames({ width, strips, steps: t.steps, lag: t.lag, ease: cubicBezier(...t.turnEase) })
    const timing = { duration: seconds(t.turn), fill: 'both' } as const
    cut.forEach(({ el, under, top }, i) => {
      running.push(
        el.animate(
          frames[i].map((f) => ({ transform: `translate3d(${f.x.toFixed(2)}px, 0, ${f.z.toFixed(2)}px) rotateY(${-f.angle.toFixed(4)}rad)` })),
          timing,
        ),
      )
      // Between two strips the paper has the angle halfway between theirs.
      for (const [edge, j] of [i - 1, i + 1].entries()) {
        const next = frames[Math.min(strips - 1, Math.max(0, j))]
        const shade = frames[i].map((f, s) => shadeOf((f.angle + next[s].angle) / 2))
        running.push(
          under.shades[edge].animate({ opacity: shade.map((v) => v * t.shadeBack) }, timing),
          // The other side is mirrored: its left edge is this strip's right.
          top.shades[1 - edge].animate({ opacity: shade.map((v) => v * t.shadeFront) }, timing),
        )
      }
    })
    running.forEach((a) => a.pause())
    sheet.insertBefore(turn, back)
    built.push(turn)
  }

  const turnOver = () => {
    if (over) return
    sheet.dataset.turning = ''
    running.forEach((a) => a.play())
    // Rejected when it is cancelled: something else cleared the sheet.
    running[0].finished.then(landSheet, () => {})
  }

  const landSheet = () => {
    if (over) return
    clear()
    // The furniture comes back once the sheet is down.
    CHROME.forEach((s, i) =>
      document.querySelector(s)?.animate(
        { opacity: [0, 1], transform: [`translateY(${s.includes('-t') ? -t.chromeRise : t.chromeRise}px)`, 'none'] },
        { duration: seconds(duration.reveal), delay: seconds(i * duration.stagger), easing: easeCss.reveal, fill: 'backwards' },
      ),
    )
  }

  // ── The rub ──
  const rub = Math.max(t.rub - since, t.rubMin)
  let inked = 0
  const ink = (p: number) => {
    inked = Math.max(inked, p)
    sheet.style.setProperty('--pull-p', String(inked))
  }
  // The count says what is loaded, and only that; the ink may finish without it.
  const digits = sheet.querySelector('.print-run span')!
  const counter = new Spring(presets.default, 0, { delta: 0.2, speed: 1 })
  let last = 0
  let counting = false
  const count = (now: number) => {
    const moving = counter.step(last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60)
    last = now
    digits.textContent = String(Math.round(counter.value)).padStart(3, '0')
    counting = moving && !over
    if (counting) requestAnimationFrame(count)
  }
  const progress = (p: number) => {
    if (over) return
    ink(p)
    counter.setTarget(p * 100)
    if (counting) return
    counting = true
    last = 0
    requestAnimationFrame(count)
  }
  // The strokes are transitions: they need a first position to leave from.
  ink(0)
  void sheet.offsetWidth
  // In a task of its own: the first stroke is on its way by then.
  later(cutSheet, CUT_AFTER)
  // Out of time: one last quick stroke, whatever is left to load.
  later(() => {
    sheet.dataset.closing = ''
    ink(1)
  }, seconds(rub - t.strokeLast))
  later(turnOver, seconds(rub))
  return intro(progress)
}
