'use client'

import { useEffect, useRef } from 'react'
import { spring, workIndex } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import { placePicture } from './picture'

// The picture that trails the pointer over the Index's list (BRIEF §/work).
// It follows on the `move` spring, leans with the pointer's horizontal speed,
// as a print held by one corner would, and sits in the case studies' raised
// frame. Only with a mouse, in the List layout, and never under reduced
// motion, more contrast or forced colours. It is decoration: hidden from
// assistive tech. Each picture is made at its first hover, from the sources
// the server wrote on its row (picture.ts), so a touch screen loads none.

const WANTED = '(hover: hover) and (pointer: fine)'
const UNWANTED = ['(prefers-reduced-motion: reduce)', '(forced-colors: active)', '(prefers-contrast: more)']

export function IndexThumb() {
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.work-index')
    const box = boxRef.current
    if (!root || !box) return
    const queries = [WANTED, ...UNWANTED].map((q) => matchMedia(q))
    const allowed = () => queries[0].matches && !queries.slice(1).some((q) => q.matches)

    const x = new Spring(spring.move, 0)
    const y = new Spring(spring.move, 0)
    const shown = new Spring(spring.default, 0)
    let active: string | null = null
    let raf = 0
    let last = 0

    const draw = () => {
      const tilt = Math.max(-workIndex.tiltMax, Math.min(workIndex.tiltMax, x.velocity * workIndex.tiltGain))
      const s = 0.92 + 0.08 * shown.value
      box.style.opacity = String(shown.value)
      box.style.transform = `translate3d(${x.value + workIndex.thumbOffset}px, ${y.value}px, 0) translateY(-50%) rotate(${tilt}deg) scale(${s})`
    }
    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
      last = now
      const still = [x.step(dt), y.step(dt), shown.step(dt)].every((m) => !m)
      draw()
      raf = still ? 0 : requestAnimationFrame(frame)
      if (!raf) last = 0
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const show = (slug: string | null) => {
      // Marked on every call: the pictures mount after the first hover.
      for (const img of box.querySelectorAll<HTMLElement>('[data-thumb-slug]')) img.dataset.on = String(img.dataset.thumbSlug === slug)
      if (slug === active) return
      active = slug
      shown.setTarget(slug ? 1 : 0)
      wake()
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || root.dataset.view !== 'list' || !allowed()) return show(null)
      const row = (e.target as Element).closest<HTMLElement>('.index-row[data-thumb]')
      const slug = row?.dataset.thumb ?? null
      if (row && slug) {
        box.dataset.armed = 'true'
        let frame = box.querySelector<HTMLElement>(`[data-thumb-slug="${slug}"]`)
        if (!frame) {
          frame = document.createElement('div')
          frame.className = 'index-thumb-img'
          frame.dataset.thumbSlug = slug
          box.append(frame)
          placePicture(frame, row, `${workIndex.thumbWidth}px`)
        }
      }
      // From nothing, the picture appears where the pointer is, without sliding in.
      if (slug && !active && shown.value < 0.01) {
        x.snap(e.clientX)
        y.snap(e.clientY)
      }
      x.setTarget(e.clientX)
      y.setTarget(e.clientY)
      show(slug)
      wake()
    }
    const onLeave = () => show(null)
    // The rows move under a still pointer when the page scrolls.
    const onScroll = () => show(null)

    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div ref={boxRef} className="index-thumb" aria-hidden="true" style={{ width: workIndex.thumbWidth, opacity: 0 }}>
    </div>
  )
}
