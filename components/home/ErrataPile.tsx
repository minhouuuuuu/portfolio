'use client'

import { useEffect } from 'react'
import { errataPile } from '@/lib/motion'
import { pileState } from '@/lib/motion-pass/math'

// The Errata as sheets of proof paper laid on a pile by hand (D-058). On
// screens tall enough for the sticky stack (home.css), each sheet comes in
// with its lower edge lifted toward the eye and settles flat as it reaches
// its place, its shadow tightening as it lands and its text inking in. The
// sheets under it sink a little and fade, so only their label rows show,
// like index tabs. Everything follows the scroll (ScrollTrigger on the
// Lenis clock), no time is involved.
//
// The script is fetched once the page is idle. Without it, under reduced
// motion and on short screens, the stack is the plain sticky one: the CSS
// steps the tops so the same tabs show, nothing moves in depth. A sheet
// that has landed tells ErrataMarks (`errata:settled`), which then draws
// its correction. Focus inside a covered sheet brings it back on top.

export const SETTLED_EVENT = 'errata:settled'
const QUERY = '(min-width: 48rem) and (min-height: 46rem) and (prefers-reduced-motion: no-preference)'

export function ErrataPile() {
  useEffect(() => {
    const stack = document.querySelector<HTMLElement>('#errata .errata-stack')
    if (!stack) return
    const cards = [...stack.querySelectorAll<HTMLElement>(':scope > .errata-card')]
    const mq = matchMedia(QUERY)
    let teardown: (() => void) | null = null
    let disposed = false
    let idle = 0

    const start = async () => {
      if (disposed || teardown || !mq.matches) return
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (disposed || teardown || !mq.matches) return
      gsap.registerPlugin(ScrollTrigger)

      const progress = cards.map(() => 0)
      const settled = cards.map(() => false)

      /** Where card i sits in the page when it is not stuck, and where it sticks. */
      const natural = (i: number) => {
        const top = stack.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(stack).paddingTop)
        const gap = parseFloat(getComputedStyle(stack).rowGap) || 0
        let y = top
        for (let j = 0; j < i; j++) y += cards[j].offsetHeight + gap
        return y
      }
      const stick = (i: number) => parseFloat(getComputedStyle(cards[i]).top) || 0

      const apply = () => {
        pileState(progress, errataPile).forEach((s, i) => {
          const st = cards[i].style
          st.setProperty('--tilt', s.tilt.toFixed(3))
          st.setProperty('--scale', s.scale.toFixed(4))
          st.setProperty('--ink', s.ink.toFixed(3))
          st.setProperty('--lift', s.lift.toFixed(3))
          cards[i].toggleAttribute('data-covered', s.ink < 1 && progress[i] >= 1)
        })
        progress.forEach((p, i) => {
          if (p < 0.999 || settled[i]) return
          settled[i] = true
          dispatchEvent(new CustomEvent(SETTLED_EVENT, { detail: i }))
        })
      }

      const triggers = cards.map((card, i) =>
        ScrollTrigger.create({
          trigger: card,
          start: () => natural(i) - innerHeight,
          end: () => natural(i) - stick(i),
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progress[i] = self.progress
            apply()
          },
          onRefresh: (self) => {
            progress[i] = self.progress
            apply()
          },
        }),
      )
      stack.dataset.pile = ''
      ScrollTrigger.refresh()

      // A covered sheet that takes the focus comes back on top: the page goes
      // back to where the next sheet was only about to come in.
      const onFocus = (e: FocusEvent) => {
        const i = cards.findIndex((c) => c.contains(e.target as Node))
        if (i < 0 || i === cards.length - 1 || progress[i + 1] === 0) return
        scrollTo({ top: triggers[i + 1].start, behavior: 'instant' })
      }
      stack.addEventListener('focusin', onFocus)

      teardown = () => {
        stack.removeEventListener('focusin', onFocus)
        for (const t of triggers) t.kill()
        delete stack.dataset.pile
        for (const c of cards) {
          for (const v of ['--tilt', '--scale', '--ink', '--lift']) c.style.removeProperty(v)
          c.removeAttribute('data-covered')
        }
      }
    }

    const onIdle = () => {
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => void start(), { timeout: 2000 }) : window.setTimeout(() => void start(), 300)
    }
    const onChange = () => {
      if (mq.matches) void start()
      else {
        teardown?.()
        teardown = null
      }
    }
    if (document.readyState === 'complete') onIdle()
    else addEventListener('load', onIdle, { once: true })
    mq.addEventListener('change', onChange)

    return () => {
      disposed = true
      removeEventListener('load', onIdle)
      mq.removeEventListener('change', onChange)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      clearTimeout(idle)
      teardown?.()
    }
  }, [])

  return null
}
