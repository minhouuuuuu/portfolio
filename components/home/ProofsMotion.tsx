'use client'

import { useEffect } from 'react'
import { landHandoff, returning, settled } from '@/lib/handoff'
import { createParallaxLoop } from '@/lib/proofs/parallax'

// The moving part of the Proofs. The parallax list (lib/proofs/parallax.ts)
// starts at once, so that a sheet coming back from a case study (by Back, or
// by the loop at its end) lands on its card where the card will stay. That
// landing comes next, and the card's link then takes the focus. Once the
// page is idle, the print (lib/proofs/print.ts) joins on the shared stage,
// where the tier allows WebGL. Under reduced motion, nothing moves: the
// photos are the DOM's, in place, and a return is a cross-fade.

export function ProofsMotion() {
  useEffect(() => {
    const cards = [...document.querySelectorAll<HTMLElement>('[data-proof]')]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const wideQuery = matchMedia('(min-width: 48rem)')
    const fine = matchMedia('(hover: hover) and (pointer: fine)')

    let stopParallax = reduced.matches ? null : createParallaxLoop(cards, wideQuery.matches)

    const back = returning()
    if (back) {
      const card = cards.find((c) => c.dataset.proof === back)
      const box = card?.querySelector<HTMLElement>('[data-plane]')
      const link = card?.querySelector<HTMLElement>('[data-handoff-title]') ?? null
      if (box) landHandoff(back, 'out', box, { title: link, focus: link })
    }
    if (reduced.matches) return

    let disposed = false
    let mounting = false
    let teardown: (() => void) | null = null
    let idleId = 0

    const mount = async () => {
      const [{ loadStage }, print] = await Promise.all([import('@/lib/stage/stage'), import('@/lib/proofs/print'), settled()])
      if (disposed) return
      // Without WebGL, the parallax loop above is the whole of it.
      const stage = await loadStage().catch(() => null)
      if (disposed || !stage) return
      const items = cards.map((card) => {
        const box = card.querySelector<HTMLElement>('[data-plane]')
        return { card, slug: card.dataset.proof!, box: box?.querySelector('img') ? box : null }
      })
      const remove = await print.mountProofs(stage, items, { wall: wideQuery.matches, hover: fine.matches })
      if (disposed) remove()
      else teardown = remove
    }

    const start = () => {
      if (teardown || mounting || disposed) return
      mounting = true
      mount()
        .catch((err) => console.error('[proofs]', err))
        .finally(() => (mounting = false))
    }
    // Crossing 768 px moves the cards from the stack to the wall.
    const onWide = () => {
      stopParallax?.()
      stopParallax = createParallaxLoop(cards, wideQuery.matches)
      if (!teardown) return
      teardown()
      teardown = null
      start()
    }
    wideQuery.addEventListener('change', onWide)

    const onIdle = () => {
      idleId = typeof requestIdleCallback === 'function' ? requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 200)
    }
    if (document.readyState === 'complete') onIdle()
    else addEventListener('load', onIdle, { once: true })

    return () => {
      disposed = true
      wideQuery.removeEventListener('change', onWide)
      removeEventListener('load', onIdle)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId)
      clearTimeout(idleId)
      teardown?.()
      stopParallax?.()
    }
  }, [])

  return null
}
