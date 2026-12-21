'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { track } from '@/lib/analytics'
import { loaders } from '@/lib/lab/registry'
import { paperPalette } from '@/lib/lab/palette'
import { labTier } from '@/lib/lab/tier'
import type { Experiment } from '@/lib/lab/types'
import { TIERS, type Tier } from '@/lib/relief/tier'

// An experiment on its page (/lab/[slug]). Until the visitor presses Start it
// is a still: nothing of it is loaded, as on the home and the Press Room's
// wall (D-011). Start loads its module, asks the GPU tier, and mounts it over
// the still. It pauses out of view and in a hidden tab. Only one experiment
// runs at a time on the site: starting one stops the other. If it fails, the
// still stays, with a sentence that says so.

type State = 'idle' | 'loading' | 'running' | 'failed'

interface Labels {
  start: string
  stop: string
  running: string
  stopped: string
  failed: string
  tierNote: string
}

/** The experiment running on the site, if any. */
let current: { stop: () => void } | null = null

export function ExperimentPlayer({
  slug,
  needs,
  words,
  labels,
  autostart = false,
  children,
}: {
  slug: string
  needs: Tier
  words: readonly string[]
  labels: Labels
  /** Start once on screen, without a click. */
  autostart?: boolean
  /** The still, rendered by the server. */
  children: ReactNode
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stopRef = useRef<HTMLButtonElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const experimentRef = useRef<Experiment | null>(null)
  // This player's entry in the one-at-a-time registry.
  const tokenRef = useRef({ stop: () => {} })
  const [state, setState] = useState<State>('idle')
  const [status, setStatus] = useState('')
  const [slow, setSlow] = useState(false)
  // A start nobody asked for leaves the focus where it is.
  const autoRef = useRef(false)

  const teardown = () => {
    experimentRef.current?.destroy()
    experimentRef.current = null
    hostRef.current?.replaceChildren()
  }

  const stop = () => {
    teardown()
    if (current === tokenRef.current) current = null
    setState('idle')
    setSlow(false)
    setStatus(labels.stopped)
  }

  const start = async () => {
    const host = hostRef.current
    if (!host || state === 'loading' || state === 'running') return
    current?.stop()
    tokenRef.current.stop = stop
    current = tokenRef.current
    setState('loading')
    try {
      const [{ mount }, tier] = await Promise.all([loaders[slug](), labTier()])
      const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim()
      experimentRef.current = await mount(host, { palette: paperPalette(mono || undefined), tier, words })
      setSlow(TIERS.indexOf(tier) < TIERS.indexOf(needs))
      setState('running')
      setStatus(labels.running)
      track({ name: 'lab_run', slug })
    } catch (error) {
      console.warn(`[lab] ${slug} could not start`, error)
      teardown()
      setState('failed')
      setStatus(labels.failed)
    }
  }

  // Focus follows the control that replaces the one pressed.
  useEffect(() => {
    if (state === 'running' && !autoRef.current) stopRef.current?.focus()
  }, [state])

  const startNow = useRef(start)
  startNow.current = start
  useEffect(() => {
    const host = hostRef.current
    if (!autostart || !host) return
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || saveData) return
    let io: IntersectionObserver | null = null
    let idle = 0
    const watch = () => {
      io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return
        io?.disconnect()
        autoRef.current = true
        void startNow.current()
      }, { threshold: 0.25 })
      io.observe(host)
    }
    const afterLoad = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(watch, { timeout: 2000 }) : window.setTimeout(watch, 200)
    }
    if (document.readyState === 'complete') afterLoad()
    else addEventListener('load', afterLoad, { once: true })
    return () => {
      removeEventListener('load', afterLoad)
      window.cancelIdleCallback?.(idle)
      clearTimeout(idle)
      io?.disconnect()
    }
  }, [autostart])

  // Out of view or in a hidden tab, the experiment rests.
  useEffect(() => {
    const host = hostRef.current
    if (state !== 'running' || !host) return
    let visible = true
    const sync = () => {
      const on = visible && document.visibilityState === 'visible'
      if (on) experimentRef.current?.resume()
      else experimentRef.current?.pause()
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    io.observe(host)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [state])

  // Leaving the page stops it.
  useEffect(
    () => () => {
      experimentRef.current?.destroy()
      experimentRef.current = null
      if (current === tokenRef.current) current = null
    },
    [],
  )

  const live = state === 'running'
  return (
    <figure className="m-0 grid gap-3">
      <div className="frame">
        <div className="lab-stage relative aspect-[16/10] max-h-[80svh] w-full overflow-hidden rounded-card bg-paper" data-state={state}>
          <div className="lab-still absolute inset-0">{children}</div>
          <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />
          {live ? null : (
            <div className="absolute inset-0 grid place-items-center">
              <button
                ref={startRef}
                type="button"
                onClick={() => {
                  autoRef.current = false
                  void start()
                }}
                disabled={state === 'loading'}
                className="press ui inline-flex min-h-10 items-center rounded-pill bg-ink px-5 text-paper-raised not-disabled:hover:bg-ink-muted disabled:opacity-60"
              >
                {labels.start}
              </button>
            </div>
          )}
        </div>
      </div>
      <figcaption className="flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p className="ui m-0 text-ink-muted" aria-live="polite">
          {status}
          {slow ? ` ${labels.tierNote}` : null}
        </p>
        {live ? (
          <button ref={stopRef} type="button" onClick={() => {
            autoRef.current = false
            stop()
            requestAnimationFrame(() => startRef.current?.focus())
          }} className="press ui inline-flex min-h-10 items-center rounded-pill border border-control-border px-5 not-disabled:hover:border-ink">
            {labels.stop}
          </button>
        ) : null}
      </figcaption>
    </figure>
  )
}
