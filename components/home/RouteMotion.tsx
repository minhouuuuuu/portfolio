'use client'

import { useEffect } from 'react'
import { cubicBezier } from '@/lib/easing'
import { ease, routeMotion } from '@/lib/motion'

// The moving part of the Route. Wide screens, motion allowed: once the page
// is idle the section is pinned (position: sticky, home.css) and its length
// becomes the sideways travel of the milestones; a ScrollTrigger reads the
// scroll from there and moves the milestones, draws the line, counts the km
// and lights the clock of the current milestone's city. The scroll is the
// page's own (Lenis or native), so wheel, trackpad, keys and anchors cross
// the section as they cross any other; the scrubber below it moves the same
// scroll, by finger or keyboard. Phones and reduced motion keep the server's
// column; on phones the line and the km run once when the map comes in.

const PINNED = '(min-width: 48rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)'
const REDUCED = '(prefers-reduced-motion: reduce)'

type Teardown = () => void

export function RouteMotion({ lang, stops }: { lang: string; stops: string[] }) {
  useEffect(() => {
    const section = document.getElementById('route')
    const track = section?.querySelector<HTMLElement>('[data-route-track]')
    const line = section?.querySelector<SVGPathElement>('[data-route-line]')
    const head = section?.querySelector<SVGCircleElement>('[data-route-head]')
    const kmEl = section?.querySelector<HTMLElement>('[data-route-km]')
    const scrub = section?.querySelector<HTMLInputElement>('[data-route-scrub]')
    const map = section?.querySelector<HTMLElement>('.route-drawing')
    if (!section || !track || !line || !head || !kmEl || !scrub || !map) return

    const items = [...track.children] as HTMLElement[]
    const last = items.length - 1
    const total = Number(section.dataset.km)
    const format = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB')
    const length = line.getTotalLength()
    const pinned = matchMedia(PINNED)
    const reduced = matchMedia(REDUCED)

    // The line, its moving end and the counter, at a share p of the way.
    let shownKm = -1
    const draw = (p: number) => {
      line.style.strokeDashoffset = String(1 - p)
      const pt = line.getPointAtLength(p * length)
      head.setAttribute('cx', pt.x.toFixed(1))
      head.setAttribute('cy', pt.y.toFixed(1))
      const km = Math.round(p * total)
      if (km !== shownKm) kmEl.textContent = format.format((shownKm = km))
    }

    // The milestone in front, its city's clock, and the scrubber.
    let current = -1
    let dragging = false
    const mark = (p: number) => {
      if (!dragging) scrub.value = String(Math.round(p * 1000))
      const i = Math.round(p * last)
      if (i === current) return
      current = i
      items.forEach((li, j) => li.toggleAttribute('data-active', j === i))
      section.dataset.zone = items[i].dataset.zone
      scrub.setAttribute('aria-valuetext', stops[i])
    }

    const reset = () => {
      draw(1)
      items.forEach((li) => li.removeAttribute('data-active'))
      section.dataset.zone = 'hanoi'
      current = -1
    }

    // ── Pinned: wide screens, motion allowed ────────────────────────────
    const mountPinned = async (): Promise<Teardown> => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      gsap.registerPlugin(ScrollTrigger)

      let travel = 0
      const measure = () => {
        travel = Math.max(0, track.scrollWidth - track.clientWidth)
        const length = innerHeight + Math.max(travel * routeMotion.scrollPerPx, innerHeight * (routeMotion.minScreens - 1))
        section.style.setProperty('--route-length', `${Math.round(length)}px`)
      }

      // The section grows by the length of the pin. If it is above the
      // screen, the page scrolls by as much in the same frame, so what is on
      // screen doesn't move (no layout shift).
      // The browser's scroll anchoring may already make that correction, at
      // once or at the next layout, and Safari makes none: so the scroll is
      // corrected only by what an element below has really moved, now and
      // again on the next frame.
      const before = section.getBoundingClientRect()
      const below = section.nextElementSibling ?? document.querySelector('footer')
      const belowTop = below?.getBoundingClientRect().top ?? 0
      const settle = () => {
        const moved = (below?.getBoundingClientRect().top ?? belowTop) - belowTop
        if (Math.abs(moved) > 0.5) scrollTo({ top: scrollY + moved, behavior: 'instant' })
      }
      section.dataset.route = 'pinned'
      measure()
      if (before.bottom <= 0) {
        settle()
        requestAnimationFrame(settle)
      }

      const render = (p: number) => {
        track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px, 0, 0)`
        draw(p)
        mark(p)
      }
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => render(self.progress),
      })

      let frame = 0
      const onResize = () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          measure()
          ScrollTrigger.refresh()
        })
      }
      const ro = new ResizeObserver(onResize)
      ro.observe(track)
      addEventListener('resize', onResize)

      // The scrubber moves the page, not the milestones: whatever moves the
      // scroll (wheel, keys, scrubber) moves everything the same way.
      const scrollToShare = (p: number) => {
        const top = section.getBoundingClientRect().top + scrollY
        scrollTo({ top: top + p * (section.offsetHeight - innerHeight), behavior: 'instant' })
      }
      const onInput = () => scrollToShare(scrub.valueAsNumber / 1000)
      // Keys go milestone to milestone rather than by a thousandth.
      const onKey = (e: KeyboardEvent) => {
        const from = Math.round((scrub.valueAsNumber / 1000) * last)
        const to: Record<string, number> = {
          ArrowRight: from + 1,
          ArrowUp: from + 1,
          PageDown: from + 1,
          ArrowLeft: from - 1,
          ArrowDown: from - 1,
          PageUp: from - 1,
          Home: 0,
          End: last,
        }
        if (!(e.key in to)) return
        e.preventDefault()
        const i = Math.min(last, Math.max(0, to[e.key]))
        scrub.value = String(Math.round((i / last) * 1000))
        scrollToShare(i / last)
      }
      const onDown = () => (dragging = true)
      const onUp = () => (dragging = false)
      scrub.addEventListener('input', onInput)
      scrub.addEventListener('keydown', onKey)
      scrub.addEventListener('pointerdown', onDown)
      addEventListener('pointerup', onUp)
      addEventListener('pointercancel', onUp)

      ScrollTrigger.refresh()

      return () => {
        trigger.kill()
        ro.disconnect()
        cancelAnimationFrame(frame)
        removeEventListener('resize', onResize)
        scrub.removeEventListener('input', onInput)
        scrub.removeEventListener('keydown', onKey)
        scrub.removeEventListener('pointerdown', onDown)
        removeEventListener('pointerup', onUp)
        removeEventListener('pointercancel', onUp)
        const height = section.getBoundingClientRect().height
        const above = section.getBoundingClientRect().bottom <= 0
        delete section.dataset.route
        section.style.removeProperty('--route-length')
        track.style.transform = ''
        const shrunk = height - section.getBoundingClientRect().height
        if (above && shrunk) scrollTo({ top: scrollY - shrunk, behavior: 'instant' })
        reset()
        ScrollTrigger.refresh()
      }
    }

    // ── Column: phones. The line and the km run once, as the map comes in.
    const mountColumn = (): Teardown => {
      if (reduced.matches || map.getBoundingClientRect().top < innerHeight) return () => {}
      draw(0)
      const curve = cubicBezier(...ease.reveal)
      let raf = 0
      const run = () => {
        const start = performance.now()
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1000 / routeMotion.countUp)
          draw(curve(t))
          if (t < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      }
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return
          io.disconnect()
          run()
        },
        // Any part of the map in the lower three quarters of the screen: a
        // fast flick still crosses that band in some frame.
        { rootMargin: '0px 0px -25% 0px' },
      )
      io.observe(map)
      return () => {
        io.disconnect()
        cancelAnimationFrame(raf)
        draw(1)
      }
    }

    let teardown: Teardown | null = null
    let pending = false
    let disposed = false
    let idleId = 0

    const mount = () => {
      if (disposed || pending) return
      teardown?.()
      teardown = null
      if (!pinned.matches) {
        teardown = mountColumn()
        return
      }
      pending = true
      mountPinned()
        .then((stop) => {
          pending = false
          if (disposed) stop()
          else if (pinned.matches) teardown = stop
          else {
            // The screen changed while GSAP was loading.
            stop()
            mount()
          }
        })
        // The column is complete on its own: a failed chunk changes nothing.
        .catch((err) => {
          pending = false
          console.error('[route]', err)
        })
    }

    const onIdle = () => {
      idleId = typeof requestIdleCallback === 'function' ? requestIdleCallback(mount, { timeout: 2000 }) : window.setTimeout(mount, 200)
    }
    if (pinned.matches) {
      if (document.readyState === 'complete') onIdle()
      else addEventListener('load', onIdle, { once: true })
    } else mount()

    pinned.addEventListener('change', mount)

    return () => {
      disposed = true
      pinned.removeEventListener('change', mount)
      removeEventListener('load', onIdle)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId)
      clearTimeout(idleId)
      teardown?.()
    }
  }, [lang, stops])

  return null
}
