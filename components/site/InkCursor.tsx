'use client'

import { useEffect, useRef, useState } from 'react'
import { inkCursor, spring } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'

// The ink cursor (D-034): an 8 px dot that trails a mouse on the `move`
// spring and opens into a label over anything with `data-cursor`. It exists
// only with a fine pointer that can hover, once the JS has loaded, and never
// under reduced motion, forced colours or more contrast: there, and on touch,
// the system cursor stays. It never stands in for the keyboard focus.

const WANTED = '(hover: hover) and (pointer: fine)'
const UNWANTED = ['(prefers-reduced-motion: reduce)', '(forced-colors: active)', '(prefers-contrast: more)']

function wanted() {
  return matchMedia(WANTED).matches && !UNWANTED.some((q) => matchMedia(q).matches)
}

export function InkCursor() {
  const [enabled, setEnabled] = useState(false)
  const dotRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const queries = [WANTED, ...UNWANTED].map((q) => matchMedia(q))
    const check = () => setEnabled(wanted())
    check()
    for (const q of queries) q.addEventListener('change', check)
    return () => {
      for (const q of queries) q.removeEventListener('change', check)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const dot = dotRef.current!
    const label = labelRef.current!
    const root = document.documentElement
    root.classList.add('ink-cursor-on')

    const x = new Spring(spring.move, 0)
    const y = new Spring(spring.move, 0)
    const open = new Spring(spring.default, 0)
    let labelWidth: number = inkCursor.size
    let shown = false
    let raf = 0
    let last = 0

    const draw = () => {
      const p = open.value
      const w = inkCursor.size + (labelWidth - inkCursor.size) * p
      const h = inkCursor.size + (inkCursor.labelHeight - inkCursor.size) * p
      dot.style.width = `${w}px`
      dot.style.height = `${h}px`
      dot.style.transform = `translate3d(${x.value - w / 2}px, ${y.value - h / 2}px, 0)`
      label.style.opacity = String(Math.max(0, p * 2 - 1))
    }
    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
      last = now
      const moving = [x.step(dt), y.step(dt), open.step(dt)].some(Boolean)
      draw()
      raf = moving ? requestAnimationFrame(frame) : 0
      if (!raf) last = 0
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const setLabel = (text: string | null) => {
      if (text) {
        label.textContent = text
        labelWidth = Math.max(inkCursor.labelHeight, label.scrollWidth + inkCursor.labelHeight)
      }
      open.setTarget(text ? 1 : 0)
      wake()
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        // A touch or a pen on a hybrid device: step aside for the system cursor.
        shown = false
        dot.dataset.visible = 'false'
        root.classList.remove('ink-cursor-on')
        return
      }
      root.classList.add('ink-cursor-on')
      if (!shown) {
        // Appear under the pointer, not slide in from a corner.
        x.snap(e.clientX)
        y.snap(e.clientY)
        shown = true
        dot.dataset.visible = 'true'
      }
      x.setTarget(e.clientX)
      y.setTarget(e.clientY)
      wake()
    }
    const onOver = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]')
      setLabel(target?.dataset.cursor ?? null)
    }
    const onLeave = () => {
      shown = false
      dot.dataset.visible = 'false'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      root.classList.remove('ink-cursor-on')
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={dotRef} className="ink-cursor ui" data-visible="false" aria-hidden="true">
      <span ref={labelRef} />
    </div>
  )
}
