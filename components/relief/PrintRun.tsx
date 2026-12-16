'use client'

import type { RefObject } from 'react'
import { printRunDelay, spring as presets } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import type { Stage } from '@/lib/relief/types'

// The Print run (D-012): a mono counter in a corner of the hero, driven by
// the real loading steps, while the name stays readable in ink. It only shows
// when loading takes longer than `printRunDelay`.

const STEPS: Record<Stage, number> = { chunk: 30, tier: 40, fonts: 55, heightmap: 85, frame: 100 }

export function PrintRunCounter({ elRef }: { elRef: RefObject<HTMLParagraphElement | null> }) {
  return (
    <p ref={elRef} className="print-run mono" aria-hidden="true" data-visible="false">
      PRINT RUN <span>000</span>/100
    </p>
  )
}

export interface PrintRun {
  stage(stage: Stage): void
  end(): void
}

export function createPrintRun(el: HTMLElement, show: boolean): PrintRun {
  const digits = el.querySelector('span')!
  const counter = new Spring(presets.default, 0, { delta: 0.2, speed: 1 })
  let target = 0
  let raf = 0
  let last = 0
  let done = false
  const timer = show
    ? window.setTimeout(() => {
        if (!done) el.dataset.visible = 'true'
      }, printRunDelay * 1000)
    : 0

  const tick = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
    last = now
    const moving = counter.step(dt)
    digits.textContent = String(Math.round(counter.value)).padStart(3, '0')
    raf = moving ? requestAnimationFrame(tick) : 0
  }

  return {
    stage(stage) {
      target = Math.max(target, STEPS[stage])
      counter.setTarget(target)
      if (!raf) {
        last = 0
        raf = requestAnimationFrame(tick)
      }
    },
    end() {
      done = true
      clearTimeout(timer)
      el.dataset.visible = 'false'
    },
  }
}
