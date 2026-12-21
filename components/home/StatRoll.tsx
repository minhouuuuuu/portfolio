'use client'

import { useEffect } from 'react'

// The rolling counter of the Colophon's stats (BRIEF §07). The figures are in
// the server HTML at their real value and never count up from 0. A figure
// still below the fold once the page is interactive is lowered under its
// baseline (home.css, data-roll="armed"), then rolls up into place when it
// enters the viewport, the next one a stagger later. Under reduced motion it
// fades in instead. Without JS nothing is armed: the figures are plain text.

export function StatRoll({ root }: { root: string }) {
  useEffect(() => {
    const figures = [...document.querySelectorAll<HTMLElement>(`#${root} [data-roll]`)]
    const below = figures.filter((el) => el.getBoundingClientRect().top > innerHeight)
    if (!below.length) return
    for (const el of below) el.dataset.roll = 'armed'

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          ;(e.target as HTMLElement).dataset.roll = 'on'
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    for (const el of below) io.observe(el)
    return () => {
      io.disconnect()
      for (const el of below) el.dataset.roll = ''
    }
  }, [root])
  return null
}
