'use client'

import { useEffect, type ReactNode } from 'react'
import { scroll } from '@/lib/motion'
import { isScrollLocked, onScrollLock } from '@/lib/scroll-lock'

// Smooth scroll for the whole site. Nothing here runs before the page has
// loaded: Lenis and GSAP are fetched once the browser is idle after `load`, or
// at the first interaction, so they never compete with the LCP (budget §9).
// Until then, and always under reduced motion, the scroll is the browser's.
//
// GSAP's ticker drives Lenis, and Lenis feeds ScrollTrigger, so one clock
// moves both (BRIEF §8). Sections that animate on scroll import gsap and
// ScrollTrigger themselves; the module cache shares this instance.

type Teardown = () => void

async function startSmoothScroll(): Promise<Teardown> {
  const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
    import('lenis'),
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  gsap.registerPlugin(ScrollTrigger)

  const lenis = new Lenis({
    lerp: scroll.lerp,
    wheelMultiplier: scroll.wheelMultiplier,
    // Same-page anchor links glide; the browser still updates the hash and
    // moves the focus start point to the target.
    anchors: true,
    // Leaving for another page drops any inertia left from the wheel.
    stopInertiaOnNavigate: true,
  })
  const raf = (time: number) => lenis.raf(time * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  ScrollTrigger.refresh()

  // An open overlay (the menu) holds the page still behind it.
  const setLocked = (locked: boolean) => (locked ? lenis.stop() : lenis.start())
  if (isScrollLocked()) lenis.stop()
  const offLock = onScrollLock(setLocked)

  // A page change (lib/handoff.ts) holds the wheel and moves the scroll
  // itself. The glide Lenis still runs belongs to the old page: end it, so the
  // handoff's own scroll is the last word. Stopped and started in one go: only
  // that ends it for sure (its overflow: hidden is never painted). A scrollTo
  // to where the page is does nothing when that is already the glide's target,
  // as at the end of the loop, and the glide then dragged the next case study
  // down to its own end.
  const onHold = () => {
    if (lenis.isStopped) return
    lenis.stop()
    lenis.start()
  }
  addEventListener('handoff:hold', onHold)

  return () => {
    offLock()
    removeEventListener('handoff:hold', onHold)
    gsap.ticker.remove(raf)
    lenis.destroy()
  }
}

export function ScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const triggers = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const
    let teardown: Teardown | null = null
    let pending: Promise<void> | null = null
    let idleId = 0
    let disposed = false

    const start = () => {
      unschedule()
      if (pending || teardown || disposed || reduced.matches) return
      pending = startSmoothScroll()
        .then((stop) => {
          if (disposed || reduced.matches) stop()
          else teardown = stop
        })
        // Native scroll is complete on its own: a failed chunk changes nothing.
        .catch((err) => console.error('[scroll]', err))
        .finally(() => (pending = null))
    }
    const stop = () => {
      teardown?.()
      teardown = null
    }

    const onIdle = () => {
      idleId =
        typeof requestIdleCallback === 'function'
          ? requestIdleCallback(start, { timeout: 2000 })
          : window.setTimeout(start, 200)
    }
    function unschedule() {
      for (const t of triggers) window.removeEventListener(t, start)
      window.removeEventListener('load', onIdle)
    }
    const schedule = () => {
      for (const t of triggers) window.addEventListener(t, start, { once: true, passive: true })
      if (document.readyState === 'complete') onIdle()
      else window.addEventListener('load', onIdle, { once: true })
    }

    // The preference can change while the page is open.
    const onPreference = () => (reduced.matches ? stop() : start())
    reduced.addEventListener('change', onPreference)
    if (!reduced.matches) schedule()

    return () => {
      disposed = true
      unschedule()
      reduced.removeEventListener('change', onPreference)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId)
      clearTimeout(idleId)
      stop()
    }
  }, [])

  return children
}
