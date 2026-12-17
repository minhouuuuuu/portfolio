'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { spring as presets, stampDrop } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import type { Mount, ReliefHandle, Stage, VariantId } from '@/lib/relief/types'
import { createPrintRun, PrintRunCounter } from './PrintRun'
import { PrototypeOverlay, type OverlayOption } from './PrototypeOverlay'

// The client island of the hero. The name is already on screen in ink (server
// HTML, the LCP element); this loads the engine only after the page has
// loaded and gone idle, or at the first interaction, whichever comes first.

const loaders: Record<VariantId, () => Promise<{ mount: Mount }>> = {
  a: () => import('@/lib/relief/variants/a'),
  b: () => import('@/lib/relief/variants/b'),
  c: () => import('@/lib/relief/variants/c'),
}

const PRINTED_KEY = 'relief:printed'

function dropStamp(hero: HTMLElement) {
  const el = hero.querySelector<HTMLElement>('.stamp')
  if (!el) return
  const s = new Spring(presets.seal, 0)
  s.setTarget(1)
  let last = 0
  let t = 0
  const tick = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
    last = now
    t += dt
    const moving = s.step(dt)
    const p = s.value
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
  options,
  labels,
}: {
  variant: VariantId
  settings?: Record<string, string>
  /** Shows the prototype panel (lab pages only). */
  options?: OverlayOption[]
  /** `cursor` is the ink cursor's label over the hero once it can be pressed. */
  labels: { hold: string; tilt: string; cursor: string }
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const counterRef = useRef<HTMLParagraphElement>(null)
  const pressRef = useRef<HTMLButtonElement>(null)
  const handleRef = useRef<ReliefHandle | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [tilt, setTilt] = useState<'hidden' | 'offer' | 'on'>('hidden')
  const getHandle = useCallback(() => handleRef.current, [])

  useEffect(() => setHydrated(true), [])

  useEffect(() => {
    if (!hydrated) return
    const canvas = canvasRef.current!
    const hero = canvas.closest<HTMLElement>('.hero')!
    const name = hero.querySelector<HTMLElement>('.hero-name')!
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const firstVisit = !sessionStorage.getItem(PRINTED_KEY)
    if (!firstVisit) hero.dataset.stamp = 'down'

    let disposed = false
    let started = false
    let idleId = 0

    const start = async () => {
      if (started || disposed) return
      started = true
      removeTriggers()
      performance.mark('relief:start')
      const press = firstVisit && !reducedMotion
      const printRun = createPrintRun(counterRef.current!, press)
      let frameDrawn: () => void = () => {}
      const firstFrame = new Promise<void>((r) => (frameDrawn = r))
      const onStage = (stage: Stage) => {
        printRun.stage(stage)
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
        const handle = await mount({ canvas, hero, name, pressButton: pressRef.current, reducedMotion, onStage, onSlow })
        if (disposed || tooSlow) return handle?.destroy()
        if (!handle) return stepAside()
        handleRef.current = handle
        hero.dataset.cursor = labels.cursor
        for (const [key, value] of Object.entries(settings ?? {})) handle.set(key, value)
        // Measurement scripts drive the engine through this (?debug only).
        if (new URLSearchParams(location.search).has('debug')) (window as unknown as { __relief: ReliefHandle }).__relief = handle
        await firstFrame
        await handle.play(press ? 'press' : 'fade')
        if (disposed || tooSlow) return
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
    if (document.readyState === 'complete') onIdle()
    else window.addEventListener('load', onIdle, { once: true })

    return () => {
      disposed = true
      removeTriggers()
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId)
      clearTimeout(idleId)
      handleRef.current?.destroy()
      handleRef.current = null
      delete hero.dataset.cursor
    }
  }, [hydrated, variant, settings, labels.cursor])

  return (
    <>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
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
      {hydrated && options ? <PrototypeOverlay getHandle={getHandle} options={options} /> : null}
    </>
  )
}
