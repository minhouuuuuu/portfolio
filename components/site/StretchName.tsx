'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { cubicBezier } from '@/lib/easing'
import { footerStretch } from '@/lib/motion'

// The name in the footer, set across the whole width, whose capitals stretch
// down as the page reaches its end (D-NEXT-footer). A letter that stretches
// is drawn three times, clipped in chrome.css: the glyph above its band,
// which stays put; the band, a thin row where every edge is vertical
// (lib/motion.ts), scaled down from its top edge into straight bars; and the
// glyph below the band, moved down by the same length. The serifs, bowls and
// accents keep their shape. Only transforms move, under one
// custom property, --stretch, and the footer reserves the room they need.
//
// The server sends the name fully stretched, as it is at the end of the
// page: that is what shows without JavaScript and under reduced motion.
// With JavaScript the stretch follows the scroll, through ScrollTrigger,
// which Lenis drives (ScrollProvider). GSAP is fetched only when the footer
// comes near.

const easeStretch = cubicBezier(...footerStretch.ease)

export function StretchName({ name }: { name: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let teardown: (() => void) | null = null
    let disposed = false

    const set = (progress: number) => el.style.setProperty('--stretch', String(easeStretch(progress)))

    // The same range as the trigger below, read once, so the name is right
    // from the first frame, before GSAP is in.
    const progressNow = () => {
      const start = el.getBoundingClientRect().top + scrollY - innerHeight
      const end = document.documentElement.scrollHeight - innerHeight
      if (end <= start) return 1
      return Math.min(1, Math.max(0, (scrollY - start) / (end - start)))
    }

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (disposed || reduced.matches) return
      gsap.registerPlugin(ScrollTrigger)
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: () => ScrollTrigger.maxScroll(window),
        onUpdate: (self) => set(self.progress),
        // A page too short to scroll into the footer shows it at its end.
        onRefresh: (self) => set(self.end <= self.start ? 1 : self.progress),
      })
      // The footer stays mounted across pages, and the page under it changes
      // height: the range follows.
      let frame = 0
      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => trigger.refresh())
      })
      ro.observe(document.body)
      teardown = () => {
        cancelAnimationFrame(frame)
        ro.disconnect()
        trigger.kill()
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        start().catch((err) => console.error('[footer]', err))
      },
      { rootMargin: '100% 0px' },
    )

    const run = () => {
      if (reduced.matches) return
      set(progressNow())
      io.observe(el)
    }
    const stop = () => {
      io.disconnect()
      teardown?.()
      teardown = null
      el.style.removeProperty('--stretch')
    }
    const onPreference = () => {
      stop()
      run()
    }

    reduced.addEventListener('change', onPreference)
    run()
    return () => {
      disposed = true
      reduced.removeEventListener('change', onPreference)
      stop()
    }
  }, [])

  const upper = name.normalize('NFC').toLocaleUpperCase('vi')
  let index = 0
  const vars = {
    '--stretch-max-wide': footerStretch.maxEm,
    '--stretch-max-narrow': footerStretch.maxEmNarrow,
    '--stretch-reserve-wide': footerStretch.reserveEm,
    '--stretch-reserve-narrow': footerStretch.reserveEmNarrow,
  } as CSSProperties

  return (
    <p ref={ref} className="stretch-name" style={vars}>
      <span className="sr-only" lang="vi">
        {name}
      </span>
      <span className="stretch-name-word" aria-hidden="true">
        {Array.from(upper).map((char, i) => {
          if (char === ' ') return <span key={i} className="stretch-name-space" />
          const length = footerStretch.lengths[index++ % footerStretch.lengths.length]
          const band = footerStretch.bands[char]
          // A letter with no clean band, or no length, stays as it is.
          if (!band || !length) return <span key={i} className="stretch-name-letter">{char}</span>
          const style = {
            '--stretch-length': length,
            '--band-top': band.center + band.height / 2,
            '--band': band.height,
          } as CSSProperties
          return (
            <span key={i} className="stretch-name-letter" data-stretch="" style={style}>
              <span>{char}</span>
              <span className="stretch-name-band">{char}</span>
              <span className="stretch-name-foot">{char}</span>
            </span>
          )
        })}
      </span>
    </p>
  )
}
