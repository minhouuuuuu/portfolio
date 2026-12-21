'use client'

import { useEffect, useRef } from 'react'
import { footerStretch } from '@/lib/motion'
import type { FooterRelief } from '@/lib/relief/footer'

// The footer's client side, apart from the stretch (StretchName) and the
// ASCII glow (FooterAscii):
//
// - The bottom corners of the chrome ("See all work", the Hanoi clock) step
//   aside while the big letters pass under them, where they could not be
//   read, and come back once the letters have gone by (chrome.css).
// - The wordmark in relief on the shared canvas (lib/relief/footer.ts),
//   loaded after the page has loaded and gone idle, once the footer comes
//   near. Reduced motion, the low tier and no WebGL keep the ink letters.

export function FooterStage() {
  const markerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const footer = markerRef.current!.closest<HTMLElement>('.site-footer')!
    const name = footer.querySelector<HTMLElement>('.stretch-name')!
    const root = document.documentElement
    let disposed = false

    // ── The bottom corners ───────────────────────────────
    let frame = 0
    const corners = () => [...document.querySelectorAll<HTMLElement>('.chrome-bl, .chrome-br')]
    const check = () => {
      frame = 0
      const r = name.getBoundingClientRect()
      // The top of the capitals, not the empty top of the line box.
      const inkTop = r.top + parseFloat(getComputedStyle(name).fontSize) * 0.3
      // Faded corners keep their box (visibility, not display).
      let bandTop = innerHeight
      for (const el of corners()) bandTop = Math.min(bandTop, el.getBoundingClientRect().top)
      const under = inkTop < innerHeight && r.bottom > bandTop - 8
      if (under) root.dataset.footerUnder = ''
      else delete root.dataset.footerUnder
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    let watching = false
    const near = new IntersectionObserver((entries) => {
      const on = entries.some((e) => e.isIntersecting)
      if (on === watching) return
      watching = on
      if (on) {
        addEventListener('scroll', schedule, { passive: true })
        addEventListener('resize', schedule)
        schedule()
      } else {
        removeEventListener('scroll', schedule)
        removeEventListener('resize', schedule)
        delete root.dataset.footerUnder
      }
    })
    near.observe(name)

    // ── The relief ───────────────────────────────────────
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let relief: FooterRelief | null = null
    let idleId = 0
    let started = false
    const start = async () => {
      if (started || disposed) return
      started = true
      try {
        const { mountFooterRelief } = await import('@/lib/relief/footer')
        if (disposed) return
        const letters = [...name.querySelectorAll<HTMLElement>('.stretch-name-letter')]
        const handle = await mountFooterRelief({
          view: name,
          letters,
          lengths: footerStretch.lengths,
          bands: footerStretch.bands,
          onReady: () => (footer.dataset.relief = 'ready'),
          onLost: () => {
            relief = null
            footer.dataset.relief = 'off'
          },
        })
        if (disposed) return handle?.destroy()
        if (!handle) {
          footer.dataset.relief = 'off'
          return
        }
        relief = handle
        if (new URLSearchParams(location.search).has('debug')) (window as unknown as { __footerRelief: FooterRelief }).__footerRelief = handle
      } catch (err) {
        // The ink letters are complete on their own.
        console.error('[footer relief]', err)
        footer.dataset.relief = 'off'
      }
    }
    // After the load, when the browser is idle, and only if the footer is near.
    const approach = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        approach.disconnect()
        idleId = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => start(), { timeout: 1500 }) : window.setTimeout(start, 200)
      },
      { rootMargin: '100% 0px' },
    )
    const onLoad = () => approach.observe(name)
    if (!reduced) {
      if (document.readyState === 'complete') onLoad()
      else addEventListener('load', onLoad, { once: true })
    }

    return () => {
      disposed = true
      near.disconnect()
      approach.disconnect()
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      removeEventListener('load', onLoad)
      cancelAnimationFrame(frame)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId)
      clearTimeout(idleId)
      relief?.destroy()
      relief = null
      delete footer.dataset.relief
      delete root.dataset.footerUnder
    }
  }, [])

  return <span ref={markerRef} hidden />
}
