import { SplitText } from 'gsap/SplitText'
import { duration, magnet, magnetSpring, press3d, rise } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import { settled } from '@/lib/handoff'
import { magnetOffset, pressTilt, type Box } from './math'

// The motion pass of the site pages (D-058), loaded once the page is idle
// (components/site/SiteMotion.tsx), so none of it weighs on the LCP.
//
// - Rise: titles and display lines rise into place out of their own line,
//   as sorts pushed up into the chase. SplitText cuts them into masked
//   lines; each line comes up 50 ms after the one above.
// - Ink: large serif paragraphs soak in with the Foreword's ink (home.css).
// - Uncover: a framed picture is uncovered from the bottom, as a sheet
//   peeled off the plate.
// - Magnet: controls marked `data-magnet` lean toward a mouse on a spring,
//   their label further than their shape, and fall back on release.
// - Press: a Lab poster gives a little under the pointer, the side under it
//   sinking, as a card on a soft blanket.
//
// What is on screen when the page becomes interactive stays as it is; only
// what is still below the fold is armed. After its reveal an element goes
// back to the server's DOM. One delegated listener serves every control.

const RISE = [
  'main :is(h1, h2, h3).serif',
  'main p.serif.text-h2',
  // Eyebrows: "05 — Errata".
  'main p.ui.text-ink-muted:has(> span.mono:first-child)',
].join(',')
const INK = 'main p.serif'
const UNCOVER = 'main .frame > :first-child, main .lab-poster > img'
/** Never touched: elements with motion of their own, or text a client component updates. */
const SKIP =
  '[data-ink], [data-handoff-title], [data-handoff-target], [data-plane], .sr-only, .index-title, .hero, [aria-hidden="true"], :has(a, button, [data-metric], [data-handoff-title])'
const SKIP_INSIDE = '.hero, [data-plane], .errata-card, .menu-drawer, [data-handoff-target], .loop-runway'

type Kind = 'rise' | 'ink' | 'uncover'
interface Item {
  kind: Kind
  split: SplitText | null
  done: boolean
}

export interface MotionPass {
  /** Arms what the page holds. `fresh`: the page was just rendered by a
   *  client navigation, so what is on screen has not been seen yet. */
  scan(fresh: boolean): void
  stop(): void
}

export function startMotionPass(): MotionPass {
  const items = new Map<HTMLElement, Item>()
  const timers = new Set<number>()
  const fine = matchMedia('(hover: hover) and (pointer: fine)')

  // ── Reveals ────────────────────────────────────────────────────────────

  const finish = (el: HTMLElement) => {
    const item = items.get(el)
    if (!item) return
    item.split?.revert()
    item.split = null
    items.delete(el)
    io.unobserve(el)
    delete el.dataset.rise
    delete el.dataset.uncover
    if (item.kind === 'ink') delete el.dataset.ink
  }

  const later = (fn: () => void, s: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      fn()
    }, s * 1000)
    timers.add(id)
  }

  const splitInto = (el: HTMLElement, kind: Kind) => {
    if (kind === 'rise') {
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'rise-line', tag: 'span', aria: 'none' })
      el.dataset.rise = 'armed'
      return split
    }
    const split = SplitText.create(el, { type: 'lines', linesClass: 'ink-line-split', tag: 'span', aria: 'none' })
    for (const line of split.lines) (line as HTMLElement).dataset.ink = 'armed'
    el.dataset.ink = 'split'
    return split
  }

  const arm = (el: HTMLElement, kind: Kind) => {
    if (items.has(el)) return
    const item: Item = { kind, split: null, done: false }
    items.set(el, item)
    if (kind === 'uncover') el.dataset.uncover = 'armed'
    else item.split = splitInto(el, kind)
    io.observe(el)
  }

  const reveal = (el: HTMLElement) => {
    const item = items.get(el)
    if (!item || item.done) return
    item.done = true
    if (item.kind === 'uncover') {
      el.dataset.uncover = 'on'
      later(() => finish(el), duration.reveal + 0.2)
      return
    }
    const lines = (item.split?.lines ?? []) as HTMLElement[]
    lines.forEach((line, i) => {
      line.style.setProperty(item.kind === 'rise' ? '--rise-delay' : '--ink-delay', `${i * rise.stagger}s`)
      if (item.kind === 'rise') line.dataset.riseOn = ''
      else line.dataset.ink = 'on'
    })
    if (item.kind === 'rise') el.dataset.rise = 'on'
    // The animations end on the server's layout: revert once they are over.
    later(() => finish(el), duration.reveal + lines.length * rise.stagger + 0.1)
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) reveal(e.target as HTMLElement)
    },
    { rootMargin: rise.rootMargin },
  )

  const candidates = (selector: string, skip = SKIP) =>
    [...document.querySelectorAll<HTMLElement>(selector)].filter((el) => !el.matches(skip) && !el.parentElement?.closest(SKIP_INSIDE))

  // What is far from the screen is cut later, a few elements per idle slice
  // and only once a page change has landed (lib/handoff.ts): cutting a whole
  // page at once held the main thread for 150 ms, during the flight.
  let queue: [HTMLElement, Kind][] = []
  let idle = 0
  const onScreen = (r: DOMRect) => r.bottom > 0 && r.top < innerHeight
  const pump = () => {
    idle = 0
    void settled().then(() => {
      if (idle || !queue.length) return
      const slice = (deadline?: IdleDeadline) => {
        idle = 0
        const until = performance.now() + (deadline ? Math.max(0, deadline.timeRemaining() - 2) : 6)
        while (queue.length && performance.now() < until) {
          const [el, kind] = queue.shift()!
          // Scrolled to meanwhile: it is seen as it is.
          if (el.isConnected && !items.has(el) && !onScreen(el.getBoundingClientRect())) arm(el, kind)
        }
        if (queue.length) idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(slice, { timeout: 500 }) : window.setTimeout(slice, 50)
      }
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(slice, { timeout: 500 }) : window.setTimeout(slice, 50)
    })
  }
  const cancelIdle = () => {
    if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
    clearTimeout(idle)
    idle = 0
  }

  const scan = (fresh: boolean) => {
    for (const [el] of items) if (!el.isConnected) (items.delete(el), io.unobserve(el))
    cancelIdle()
    queue = []
    const found: [HTMLElement, Kind][] = []
    const seen = new Set<HTMLElement>()
    for (const el of candidates(RISE)) (seen.add(el), found.push([el, 'rise']))
    for (const el of candidates(INK)) if (!seen.has(el)) found.push([el, 'ink'])
    for (const el of candidates(UNCOVER, '[data-handoff-target]')) found.push([el, 'uncover'])
    // Every box is read before anything is cut: one layout, not one per element.
    const rects = found.map(([el]) => el.getBoundingClientRect())
    found.forEach(([el, kind], i) => {
      const r = rects[i]
      if (!fresh) {
        // The first page: what is on screen or above it has been seen.
        if (r.top > innerHeight) queue.push([el, kind])
      } else if (r.bottom > -innerHeight * 0.25 && r.top < innerHeight * 1.25) {
        // Rendered by a client navigation and about to be painted: armed now.
        arm(el, kind)
      } else queue.push([el, kind])
    })
    for (const [host] of pulls) if (!host.isConnected) pulls.delete(host)
    if (queue.length) pump()
  }

  // A new width breaks the lines elsewhere: what has not come in yet is cut again.
  let resizeTimer = 0
  const onResize = () => {
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      for (const [el, item] of items) {
        if (item.done || !item.split) continue
        item.split.revert()
        item.split = splitInto(el, item.kind)
      }
    }, rise.resplit * 1000)
  }
  addEventListener('resize', onResize)

  // ── Magnet and press ───────────────────────────────────────────────────

  interface Pull {
    host: HTMLElement
    shape: HTMLElement | null
    label: HTMLElement | null
    tilt: HTMLElement | null
    springs: Spring[]
  }
  const pulls = new Map<HTMLElement, Pull>()
  const moving = new Set<Pull>()
  let active: Pull | null = null
  let frame = 0
  let last = 0

  const pullOf = (host: HTMLElement): Pull => {
    let p = pulls.get(host)
    if (!p) {
      const tilt = host.querySelector<HTMLElement>(':scope > .lab-poster')
      const shape = tilt ? null : host.dataset.magnet === 'shape' ? host : host.querySelector<HTMLElement>('[data-magnet-shape]')
      const label = tilt ? null : host.querySelector<HTMLElement>('[data-magnet-label]')
      p = { host, shape, label, tilt, springs: [0, 1, 2, 3].map(() => new Spring(magnetSpring.follow)) }
      pulls.set(host, p)
    }
    return p
  }

  const write = (p: Pull) => {
    const [sx, sy, lx, ly] = p.springs.map((s) => s.value)
    if (p.tilt) {
      const still = sx === 0 && sy === 0
      p.tilt.style.transform = still ? '' : `perspective(${press3d.perspective}px) rotateX(${sx.toFixed(3)}deg) rotateY(${sy.toFixed(3)}deg)`
      return
    }
    const px = (x: number, y: number) => (x === 0 && y === 0 ? '' : `${x.toFixed(2)}px ${y.toFixed(2)}px`)
    if (p.shape) p.shape.style.translate = px(sx, sy)
    // Without a shape that moves, the label carries the whole pull.
    if (p.label) p.label.style.translate = p.shape ? px(lx, ly) : px(sx + lx, sy + ly)
  }

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    for (const p of moving) {
      let still = true
      for (const s of p.springs) if (s.step(dt)) still = false
      write(p)
      if (still) moving.delete(p)
    }
    frame = moving.size ? requestAnimationFrame(tick) : 0
  }
  const run = (p: Pull) => {
    moving.add(p)
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  const release = (p: Pull) => {
    for (const s of p.springs) {
      s.setPreset(magnetSpring.release)
      s.setTarget(0)
    }
    run(p)
  }

  /** The host's place at rest: its box, less what the magnet moved it. */
  const restBox = (p: Pull): Box => {
    const r = p.host.getBoundingClientRect()
    const [sx, sy] = p.shape === p.host ? [p.springs[0].value, p.springs[1].value] : [0, 0]
    return { left: r.left - sx, top: r.top - sy, width: r.width, height: r.height }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !fine.matches || reduced.matches) return
    const target = e.target as Element
    const host = target.closest<HTMLElement>('[data-magnet]:not(:disabled)') ?? target.closest<HTMLElement>('article:has(> .lab-poster)')
    const p = host ? pullOf(host) : null
    if (active && active !== p) release(active)
    active = p
    if (!p) return
    const box = restBox(p)
    const [a, b, c, d] = p.springs
    if (p.tilt) {
      const { rx, ry } = pressTilt(box, e.clientX, e.clientY, press3d.maxDeg)
      a.setTarget(rx)
      b.setTarget(ry)
    } else {
      const o = magnetOffset(box, e.clientX, e.clientY, magnet)
      a.setTarget(o.shape[0])
      b.setTarget(o.shape[1])
      c.setTarget(o.label[0])
      d.setTarget(o.label[1])
    }
    for (const s of p.springs) s.setPreset(magnetSpring.follow)
    run(p)
  }
  const onLeaveWindow = (e: PointerEvent) => {
    if (e.relatedTarget || !active) return
    release(active)
    active = null
  }
  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerout', onLeaveWindow, { passive: true })

  return {
    scan,
    stop() {
      cancelIdle()
      queue = []
      io.disconnect()
      removeEventListener('resize', onResize)
      clearTimeout(resizeTimer)
      for (const id of timers) clearTimeout(id)
      for (const el of [...items.keys()]) finish(el)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerout', onLeaveWindow)
      cancelAnimationFrame(frame)
      for (const p of pulls.values()) {
        for (const s of p.springs) s.snap(0)
        write(p)
      }
      pulls.clear()
      moving.clear()
    },
  }
}
