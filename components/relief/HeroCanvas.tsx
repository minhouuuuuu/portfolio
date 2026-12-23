'use client'

import { useEffect, useRef, useState } from 'react'
import { spring as presets, stampDrop } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import { PRINTED_KEY } from '@/lib/pull/boot'
import { pageSteps } from '@/lib/pull/api'
import { settled } from '@/lib/handoff'
import { play } from '@/lib/sound'
import type { Mount, ReliefHandle, Stage, VariantId } from '@/lib/relief/types'
import { createPrintRun, PrintRunCounter, STEPS } from './PrintRun'

// The client island of the hero. The name is already on screen in ink (server
// HTML, the LCP element); this loads the engine only after the page has
// loaded and gone idle, or at the first interaction, whichever comes first.

const loaders: Record<VariantId, () => Promise<{ mount: Mount }>> = {
  a: () => import('@/lib/relief/variants/a'),
  b: () => import('@/lib/relief/variants/b'),
  c: () => import('@/lib/relief/variants/c'),
}

function dropStamp(hero: HTMLElement) {
  const el = hero.querySelector<HTMLElement>('.stamp')
  if (!el) return
  const s = new Spring(presets.seal, 0)
  s.setTarget(1)
  let last = 0
  let t = 0
  let landed = false
  const tick = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
    last = now
    t += dt
    const moving = s.step(dt)
    const p = s.value
    // The knock on the frame the seal first touches the paper.
    if (!landed && p >= 1) {
      landed = true
      play('seal')
    }
    const scale = stampDrop.fromScale + (1 - stampDrop.fromScale) * p
    const rot = stampDrop.fromRotate + (stampDrop.toRotate - stampDrop.fromRotate) * p
    el.style.opacity = String(Math.min(1, t / stampDrop.appear))
    el.style.transform = `rotate(${rot}deg) scale(${scale})`
    if (moving) requestAnimationFrame(tick)
    else {
      el.style.opacity = ''
      hero.dataset.stamp = 'down'
    }
  }
  requestAnimationFrame(tick)
}

export function HeroCanvas({
  variant,
  settings,
  labels,
}: {
  variant: VariantId
  settings?: Record<string, string>
  /** `cursor` is the ink cursor's label over the hero once it can be pressed. */
  labels: { hold: string; tilt: string; cursor: string }
}) {
  const counterRef = useRef<HTMLParagraphElement>(null)
  const pressRef = useRef<HTMLButtonElement>(null)
  const handleRef = useRef<ReliefHandle | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [tilt, setTilt] = useState<'hidden' | 'offer' | 'on'>('hidden')

  useEffect(() => setHydrated(true), [])

  useEffect(() => {
    if (!hydrated) return
    const hero = counterRef.current!.closest<HTMLElement>('.hero')!
    const name = hero.querySelector<HTMLElement>('.hero-name')!
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    // The press of a first visit started at the first paint, and may have
    // landed already (lib/pull): the relief still has to press the name.
    const pull = window.__pull
    const firstVisit = !!pull || !sessionStorage.getItem(PRINTED_KEY)
    if (!firstVisit) hero.dataset.stamp = 'down'

    let disposed = false
    let started = false
    let idleId = 0
    // Resolves once nothing covers the hero any more.
    const uncovered = pull?.landed ?? Promise.resolve()

    const start = async () => {
      if (started || disposed) return
      started = true
      removeTriggers()
      // Back from a case study, the home arrives under a flying picture:
      // the relief starts once it has landed (lib/handoff.ts).
      await settled()
      if (disposed) return
      performance.mark('relief:start')
      const press = firstVisit && !reducedMotion
      const printRun = createPrintRun(counterRef.current!, press && !pull, pull ? pageSteps.loaded * 100 : 0)
      // Still loading once the sheet is down: the count goes on in the hero.
      if (pull) void uncovered.then(() => !disposed && printRun.show())
      let frameDrawn: () => void = () => {}
      const firstFrame = new Promise<void>((r) => (frameDrawn = r))
      const onStage = (stage: Stage) => {
        printRun.stage(stage)
        pull?.progress(STEPS[stage] / 100)
        if (stage === 'frame') {
          // The canvas has drawn the inked name where the text is: swap.
          hero.dataset.relief = 'ready'
          performance.mark('relief:ready')
          frameDrawn()
        }
      }
      // The relief is off (low tier, failure, or too slow to animate): the
      // server-rendered ink name stays, and the seal is simply there.
      const stepAside = () => {
        hero.dataset.relief = 'off'
        hero.dataset.stamp = 'down'
        delete hero.dataset.cursor
        printRun.end()
      }
      let tooSlow = false
      const onSlow = () => {
        tooSlow = true
        handleRef.current?.destroy()
        handleRef.current = null
        stepAside()
      }
      try {
        const { mount } = await loaders[variant]()
        onStage('chunk')
        const handle = await mount({ hero, name, pressButton: pressRef.current, reducedMotion, onStage, onSlow })
        if (disposed || tooSlow) return handle?.destroy()
        if (!handle) return stepAside()
        handleRef.current = handle
        hero.dataset.cursor = labels.cursor
        for (const [key, value] of Object.entries(settings ?? {})) handle.set(key, value)
        // Measurement scripts drive the engine through this (?debug only).
        if (new URLSearchParams(location.search).has('debug')) (window as unknown as { __relief: ReliefHandle }).__relief = handle
        await firstFrame
        // The relief presses the name once the sheet is down.
        await uncovered
        await handle.play(press ? 'press' : 'fade')
        if (disposed || tooSlow) return
        delete window.__pull
        printRun.end()
        if (press) {
          dropStamp(hero)
          sessionStorage.setItem(PRINTED_KEY, '1')
        } else {
          hero.dataset.stamp = 'down'
        }
        if (matchMedia('(hover: none)').matches && 'DeviceOrientationEvent' in window && !reducedMotion) setTilt('offer')
      } catch (err) {
        // Any failure leaves the server-rendered ink name, which is complete.
        console.error('[relief]', err)
        stepAside()
      }
    }

    const triggers = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const
    const onIdle = () => {
      idleId = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => start(), { timeout: 1500 }) : window.setTimeout(start, 200)
    }
    function removeTriggers() {
      for (const t of triggers) window.removeEventListener(t, start)
      window.removeEventListener('load', onIdle)
    }
    for (const t of triggers) window.addEventListener(t, start, { once: true, passive: true })
    // The press's count is the relief loading: it starts at once then. The
    // name is painted already, so the LCP is behind us.
    if (pull) void start()
    else if (document.readyState === 'complete') onIdle()
    else window.addEventListener('load', onIdle, { once: true })

    return () => {
      disposed = true
      removeTriggers()
      pull?.cancel()
      delete window.__pull
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId)
      clearTimeout(idleId)
      handleRef.current?.destroy()
      handleRef.current = null
      delete hero.dataset.cursor
    }
  }, [hydrated, variant, settings, labels.cursor])

  return (
    <>
      <PrintRunCounter elRef={counterRef} />
      {hydrated ? (
        <button ref={pressRef} type="button" className="hero-press ui">
          {labels.hold}
        </button>
      ) : null}
      {tilt === 'offer' ? (
        <button
          type="button"
          className="hero-light ui"
          onClick={async () => {
            const ok = await handleRef.current?.enableTilt()
            setTilt(ok ? 'on' : 'hidden')
          }}
        >
          {labels.tilt}
        </button>
      ) : null}
    </>
  )
}
