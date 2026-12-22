'use client'

import { useEffect } from 'react'
import { duration, proofMarks } from '@/lib/motion'
import { SETTLED_EVENT } from './ErrataPile'

// The printer's corrections of the Errata, drawn as their card enters
// (ProofMark, home.css). Marks already on screen when the page becomes
// interactive stay drawn, as the server sent them; those below the fold are
// undrawn, then each stroke draws itself in vermilion as its title comes
// into view, the deleatur's loop after its line. When the cards are laid on
// a pile (ErrataPile), a mark waits until its sheet has landed: a printer
// corrects a proof lying flat. Under reduced motion nothing is undrawn: the
// marks are just there.

export function ErrataMarks() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const marks = [...document.querySelectorAll<HTMLElement>('#errata [data-mark]')].filter((el) => el.getBoundingClientRect().top > innerHeight)
    if (!marks.length) return

    for (const el of marks) el.dataset.mark = 'armed'
    let batch = 0
    let batchFrame = 0

    const cardOf = (el: HTMLElement) => [...document.querySelectorAll('#errata .errata-card')].findIndex((c) => c.contains(el))
    const settled = new Set<number>()
    const piled = () => document.querySelector('#errata .errata-stack')?.hasAttribute('data-pile') ?? false

    const draw = (el: HTMLElement) => {
      if (el.dataset.mark !== 'armed') return
      // Marks entering in the same frame (a jump, a fast scroll) follow each other.
      const wait = batch++ * proofMarks.perCard
      if (!batchFrame) batchFrame = requestAnimationFrame(() => ((batch = 0), (batchFrame = 0)))
      for (const path of el.querySelectorAll<SVGPathElement>('path')) {
        const part = Number(path.dataset.part ?? 0)
        path.style.setProperty('--mark-delay', `${wait + part * proofMarks.followOn}s`)
      }
      el.dataset.mark = 'on'
      // Whatever happens to the transition, the mark ends up drawn.
      window.setTimeout(() => (el.dataset.mark = ''), (wait + proofMarks.followOn + duration.reveal) * 1000 + 300)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          // On the pile, the sheet's landing draws it (below).
          if (piled() && !settled.has(cardOf(el))) continue
          io.unobserve(el)
          draw(el)
        }
      },
      { rootMargin: '0px 0px -20% 0px' },
    )
    for (const el of marks) io.observe(el)

    const onSettled = (e: Event) => {
      const i = (e as CustomEvent<number>).detail
      settled.add(i)
      for (const el of marks) if (cardOf(el) === i) (io.unobserve(el), draw(el))
    }
    addEventListener(SETTLED_EVENT, onSettled)

    return () => {
      removeEventListener(SETTLED_EVENT, onSettled)
      io.disconnect()
      cancelAnimationFrame(batchFrame)
      for (const el of marks) el.dataset.mark = ''
    }
  }, [])

  return null
}
