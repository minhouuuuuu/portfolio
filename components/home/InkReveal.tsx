'use client'

import { useEffect } from 'react'
import { duration } from '@/lib/motion'

// The ink reveal of the Foreword (BRIEF §02). Text that is already on screen
// when the page becomes interactive stays as it is; text below the fold is
// covered by the ink mask (home.css) until it enters the viewport, then each
// of its lines soaks in, 50 ms after the one above. Lines come from GSAP's
// SplitText, fetched once the page is idle; if a block comes into view
// before that, it soaks in as one piece. Under reduced motion the mask is a
// plain fade. After the reveal, SplitText is reverted: the DOM is the
// server's again.

type Split = { lines: Element[]; revert(): void }

export function InkReveal({ root }: { root: string }) {
  useEffect(() => {
    const blocks = [...document.querySelectorAll<HTMLElement>(`#${root} [data-ink]`)]
    const below = blocks.filter((el) => el.getBoundingClientRect().top > innerHeight)
    if (!below.length) return

    const splits = new Map<HTMLElement, Split>()
    const done = new Set<HTMLElement>()
    let disposed = false
    for (const el of below) el.dataset.ink = 'armed'

    const finish = (el: HTMLElement) => {
      splits.get(el)?.revert()
      splits.delete(el)
      el.dataset.ink = ''
    }

    const reveal = (el: HTMLElement) => {
      if (done.has(el)) return
      done.add(el)
      const split = splits.get(el)
      const parts = split?.lines.length ? (split.lines as HTMLElement[]) : [el]
      if (split) el.dataset.ink = 'split'
      parts.forEach((part, i) => {
        part.style.setProperty('--ink-delay', `${i * duration.stagger}s`)
        part.dataset.ink = 'on'
      })
      const last = parts[parts.length - 1]
      const end = () => finish(el)
      last.addEventListener('animationend', end, { once: true })
      last.addEventListener('transitionend', end, { once: true })
      // Whatever happens to the animation, the text ends up plain.
      window.setTimeout(end, (duration.reveal + parts.length * duration.stagger) * 1000 + 300)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          reveal(e.target as HTMLElement)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    for (const el of below) io.observe(el)

    // Lines, once the page is idle and the fonts that set them are in.
    const splitLines = async () => {
      const [{ SplitText }] = await Promise.all([import('gsap/SplitText'), document.fonts.ready])
      for (const el of below) {
        if (disposed || done.has(el)) continue
        // `aria: 'none'`: the lines are plain blocks around the same text, so
        // it reads as before; the default would put aria-label on a <p>.
        const split = SplitText.create(el, { type: 'lines', linesClass: 'ink-line-split', aria: 'none' }) as unknown as Split
        for (const line of split.lines) (line as HTMLElement).dataset.ink = 'armed'
        el.dataset.ink = 'split'
        splits.set(el, split)
      }
    }
    // A new width breaks the lines elsewhere: blocks not yet revealed go back
    // to soaking in whole.
    const onResize = () => {
      for (const [el, split] of splits) {
        if (done.has(el)) continue
        split.revert()
        splits.delete(el)
        el.dataset.ink = 'armed'
      }
    }
    addEventListener('resize', onResize)

    const idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => void splitLines(), { timeout: 2000 }) : window.setTimeout(() => void splitLines(), 300)

    return () => {
      disposed = true
      io.disconnect()
      removeEventListener('resize', onResize)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      clearTimeout(idle)
      for (const el of blocks) finish(el)
    }
  }, [root])

  return null
}
