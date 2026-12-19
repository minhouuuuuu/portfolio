'use client'

import { useEffect } from 'react'
import { landHandoff, returning } from '@/lib/handoff'

// The moving part of the Proofs. On a page arrived at by Back from a case
// study, it lands the returning sheet on its card first (lib/handoff.ts).
// Then, once the page is idle, it brings the print and the parallax
// (lib/proofs/print.ts) on the shared stage, or the parallax alone where the
// tier allows no WebGL. Under reduced motion, nothing moves: the photos are
// the DOM's, in place.

export function ProofsMotion() {
  useEffect(() => {
    const cards = [...document.querySelectorAll<HTMLElement>('[data-proof]')]
    const back = returning()
    if (back) {
      const card = cards.find((c) => c.dataset.proof === back)
      const box = card?.querySelector<HTMLElement>('[data-plane]')
      if (box) landHandoff(back, 'out', box)
    }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const wideQuery = matchMedia('(min-width: 48rem)')
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    if (reduced.matches) return

    let disposed = false
    let mounting = false
    let teardown: (() => void) | null = null
    let idleId = 0

    const mount = async () => {
      const [{ loadStage }, print] = await Promise.all([import('@/lib/stage/stage'), import('@/lib/proofs/print')])
      if (disposed) return
      const wall = wideQuery.matches
      const stage = await loadStage().catch(() => null)
      if (disposed) return
      if (!stage) {
        teardown = print.createParallaxLoop(cards, wall)
        return
      }
      const items = cards.map((card) => {
        const box = card.querySelector<HTMLElement>('[data-plane]')
        return { card, slug: card.dataset.proof!, box: box?.querySelector('img') ? box : null }
      })
      const remove = await print.mountProofs(stage, items, { wall, hover: fine.matches })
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
    }
  }, [])

  return null
}
