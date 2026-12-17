'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/primitives/Button'
import type { SpringPreset } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'

// Every spring preset driving a dot across the same track, with the spring the
// relief uses. Pressing again while they move sends them back from where they
// are: the motion is interruptible. Under reduced motion they jump.

export function SpringReplay({ presets }: { presets: { name: string; preset: SpringPreset }[] }) {
  const dots = useRef<(HTMLSpanElement | null)[]>([])
  const springs = useRef(presets.map((p) => new Spring(p.preset, 0)))
  const frame = useRef(0)
  const [atEnd, setAtEnd] = useState(false)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const draw = () => {
    springs.current.forEach((s, i) => {
      const dot = dots.current[i]
      const track = dot?.parentElement
      if (!dot || !track) return
      const reach = track.clientWidth - dot.offsetWidth
      dot.style.transform = `translateX(${s.value * reach}px)`
    })
  }

  const replay = () => {
    const target = atEnd ? 0 : 1
    setAtEnd(!atEnd)
    cancelAnimationFrame(frame.current)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      springs.current.forEach((s) => s.snap(target))
      draw()
      return
    }
    springs.current.forEach((s) => s.setTarget(target))
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      let moving = false
      for (const s of springs.current) moving = s.step(dt) || moving
      draw()
      if (moving) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  return (
    <div className="grid gap-4">
      <div>
        <Button variant="outline" onClick={replay}>
          {atEnd ? 'Send back' : 'Replay'}
        </Button>
      </div>
      <ul className="grid gap-3" aria-label="Spring presets on a track">
        {presets.map((p, i) => (
          <li key={p.name} className="grid grid-cols-[8rem_1fr] items-center gap-4">
            <span className="mono text-ink-muted">{p.name}</span>
            <span className="relative block h-4 border-b border-rule">
              <span
                ref={(el) => {
                  dots.current[i] = el
                }}
                className="absolute top-1 left-0 block size-3 rounded-pill bg-ink"
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
