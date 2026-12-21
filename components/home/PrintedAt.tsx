'use client'

import { useEffect, useRef, useState } from 'react'
import { formatWhole, scriptBytes, tickFrame, toKB, type FrameWindow } from '@/lib/colophon/metrics'

// "Printed at 60 fps" (BRIEF §07): the frame rate, the LCP and the JavaScript
// of this visit, measured in the visitor's browser. The server HTML holds the
// last lab run (content/site.ts labMetrics), which is also what a browser
// without JS keeps. Nothing here runs before the page's `load` and an idle
// moment, and web-vitals (≈ 2 KB gzip, its own chunk) is only fetched once the
// section comes near the viewport: never on the way to the LCP. The frame
// counter runs only while the section is on screen; requestAnimationFrame
// stops by itself in a hidden tab. The figures are not a live region: they
// change every second and would talk over everything else.

interface Labels {
  printedAt: string
  fps: string
  lcp: string
  js: string
  ms: string
  kb: string
  lab: string
  live: string
  labTag: string
}

interface Figures {
  fps: number | null
  lcp: number | null
  js: number | null
}

export function PrintedAt({ lang, lab, t }: { lang: string; lab: { fps: number; lcpMs: number; jsKB: number }; t: Labels }) {
  const ref = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState<Figures>({ fps: null, lcp: null, js: null })
  const measuring = live.fps !== null

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let disposed = false
    let raf = 0
    let frames: FrameWindow | null = null
    let started = false
    let io: IntersectionObserver | null = null
    let po: PerformanceObserver | null = null
    let idle = 0

    const set = (patch: Partial<Figures>) => !disposed && setLive((f) => ({ ...f, ...patch }))

    const loop = (now: number) => {
      const r = tickFrame(frames, now)
      frames = r.window
      if (r.fps !== null) set({ fps: r.fps })
      raf = requestAnimationFrame(loop)
    }
    const stopLoop = () => {
      cancelAnimationFrame(raf)
      raf = 0
      frames = null
    }

    const readScripts = () => {
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      const bytes = scriptBytes(entries)
      if (bytes > 0) set({ js: toKB(bytes) })
    }

    const start = () => {
      started = true
      readScripts()
      if (typeof PerformanceObserver !== 'undefined') {
        po = new PerformanceObserver(readScripts)
        try {
          po.observe({ type: 'resource' })
        } catch {
          po = null
        }
      }
      import('@/lib/colophon/vitals')
        .then(({ onLCP }) => onLCP((m) => set({ lcp: m.value }), { reportAllChanges: true }))
        .catch(() => {})
    }

    const watch = () => {
      if (disposed) return
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (!started) start()
            if (!raf) raf = requestAnimationFrame(loop)
          } else stopLoop()
        },
        { rootMargin: '25% 0px' },
      )
      io.observe(el)
    }

    // After `load`, then an idle moment: the LCP is long past.
    const afterLoad = () => {
      // Safari before 26 has no requestIdleCallback.
      const ric: (cb: () => void) => number = window.requestIdleCallback
        ? (cb) => window.requestIdleCallback(cb, { timeout: 2000 })
        : (cb) => window.setTimeout(cb, 200)
      idle = ric(watch)
    }
    if (document.readyState === 'complete') afterLoad()
    else window.addEventListener('load', afterLoad, { once: true })

    return () => {
      disposed = true
      window.removeEventListener('load', afterLoad)
      window.cancelIdleCallback?.(idle)
      window.clearTimeout(idle)
      stopLoop()
      io?.disconnect()
      po?.disconnect()
    }
  }, [])

  const tag = (value: number | null) => (measuring && value === null ? ` ${t.labTag}` : '')

  return (
    <div ref={ref} className="grid gap-4 border-t border-rule pt-4">
      <dt className="ui text-ink-muted">{t.printedAt}</dt>
      <dd className="m-0 grid gap-4">
        <p className="serif m-0 text-h3">
          <span className="tabular-nums" data-metric="fps" data-live={live.fps !== null ? '' : undefined}>
            {formatWhole(live.fps ?? lab.fps, lang)}
          </span>{' '}
          {t.fps}
        </p>
        <dl className="m-0 grid grid-cols-2 gap-4">
          <div className="grid gap-1">
            <dt className="ui text-ink-muted">{t.lcp}</dt>
            <dd className="m-0 font-mono tabular-nums" data-metric="lcp" data-live={live.lcp !== null ? '' : undefined}>
              {formatWhole(live.lcp ?? lab.lcpMs, lang)} {t.ms}
              {tag(live.lcp)}
            </dd>
          </div>
          <div className="grid gap-1">
            <dt className="ui text-ink-muted">{t.js}</dt>
            <dd className="m-0 font-mono tabular-nums" data-metric="js" data-live={live.js !== null ? '' : undefined}>
              {formatWhole(live.js ?? lab.jsKB, lang)} {t.kb}
              {tag(live.js)}
            </dd>
          </div>
        </dl>
        {/* The other note sits invisible in the same cell (home.css), so the
            swap never changes the height of the page: the footer reads it. */}
        <p className="printed-note ui m-0 text-ink-muted" data-metric="note" data-other={measuring ? t.lab : t.live}>
          <span>{measuring ? t.live : t.lab}</span>
        </p>
      </dd>
    </div>
  )
}
