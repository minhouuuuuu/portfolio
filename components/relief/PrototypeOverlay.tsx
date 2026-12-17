'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { EngineStats, ReliefHandle } from '@/lib/relief/types'

// Measuring overlay of the Phase 2 prototypes. `O` shows and hides it.

export interface OverlayOption {
  key: string
  label: string
  values: { value: string; label: string }[]
  initial: string
}

interface Weights {
  engine: number
  page: number
  gpuTable: number
}

function readWeights(): Weights {
  const start = performance.getEntriesByName('relief:start')[0]?.startTime ?? Infinity
  let engine = 0
  let page = 0
  let gpuTable = 0
  for (const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) {
    const size = e.encodedBodySize
    if (e.name.includes('/gpu-benchmarks/')) gpuTable += size
    else if (/\.js(\?|$)/.test(e.name)) {
      page += size
      if (e.startTime >= start) engine += size
    }
  }
  return { engine, page, gpuTable }
}

const kb = (b: number) => `${(b / 1024).toFixed(1)} KB`

export function PrototypeOverlay({
  getHandle,
  options,
}: {
  getHandle: () => ReliefHandle | null
  options: OverlayOption[]
}) {
  const [open, setOpen] = useState(true)
  const [stats, setStats] = useState<EngineStats | null>(null)
  const [weights, setWeights] = useState<Weights | null>(null)
  const [lcp, setLcp] = useState<string>('…')
  const [readyMs, setReadyMs] = useState<number | null>(null)
  const [choice, setChoice] = useState<Record<string, string>>(() => Object.fromEntries(options.map((o) => [o.key, o.initial])))
  const [continuous, setContinuous] = useState(false)
  const pathname = usePathname()

  // Phones have no O key, and the panel would cover the hero: start closed
  // there, behind the toggle that also shows the frame rate.
  useEffect(() => {
    if (matchMedia('(max-width: 640px)').matches) setOpen(false)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'o' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      setOpen((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const po = new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1) as PerformanceEntry & { element?: Element | null }
      if (last) setLcp(`${Math.round(last.startTime)} ms · ${last.element?.tagName.toLowerCase() ?? '?'}`)
    })
    po.observe({ type: 'largest-contentful-paint', buffered: true })
    const id = window.setInterval(() => {
      setStats(getHandle()?.stats() ?? null)
      setWeights(readWeights())
      const ready = performance.getEntriesByName('relief:ready')[0]
      if (ready) setReadyMs(ready.startTime)
    }, 500)
    return () => {
      po.disconnect()
      clearInterval(id)
    }
  }, [getHandle])

  const pick = (key: string, value: string) => {
    setChoice((c) => ({ ...c, [key]: value }))
    if (key === 'font') {
      const hero = document.querySelector<HTMLElement>('.hero')
      if (hero) {
        if (value === 'fraunces') delete hero.dataset.display
        else hero.dataset.display = value
      }
      // Wait for the face to be used, then rasterise the name again.
      requestAnimationFrame(() => getHandle()?.refresh())
    } else {
      getHandle()?.set(key, value)
    }
  }

  const tierHref = (tier: string) => {
    if (typeof window === 'undefined') return `?tier=${tier}`
    const p = new URLSearchParams(window.location.search)
    p.set('tier', tier)
    return `?${p}`
  }

  return (
    <>
      <button type="button" className="overlay-toggle mono" aria-expanded={open} aria-controls="proto-overlay" onClick={() => setOpen((v) => !v)}>
        {open ? 'hide stats' : `stats${stats?.running ? ` · ${stats.fps.toFixed(0)} fps` : ''}`}
      </button>
      <aside id="proto-overlay" className="overlay mono" hidden={!open} aria-label="Prototype measurements">
        <div className="row">
          {(['a', 'b', 'c'] as const).map((v) => {
            // A is the hero of the site, on the home (D-029).
            const href = v === 'a' ? '/' : `/lab/hero-${v}`
            return (
              <a key={v} href={href} aria-current={pathname === href ? 'page' : undefined}>
                {v.toUpperCase()}
              </a>
            )
          })}
          <span style={{ marginLeft: 'auto', alignSelf: 'center' }}>O toggles</span>
        </div>
        <dl>
          <dt>fps</dt>
          <dd>{stats ? (stats.running ? `${stats.fps.toFixed(0)} avg · ${stats.fpsMin.toFixed(0)} min` : 'idle') : '–'}</dd>
          <dt>cpu/frame</dt>
          <dd>{stats ? `${stats.frameMs.toFixed(2)} ms` : '–'}</dd>
          <dt>draws</dt>
          <dd>{stats?.drawCalls ?? '–'}</dd>
          <dt>api</dt>
          <dd>{stats?.api ?? 'none'}</dd>
          <dt>gpu</dt>
          <dd>{stats ? (stats.gpu ?? stats.renderer).slice(0, 40) : '–'}</dd>
          <dt>tier</dt>
          <dd>{stats ? `${stats.tier} (${stats.tierSource})` : 'low or pending'}</dd>
          <dt>dpr</dt>
          <dd>{stats ? `${stats.dpr} · ${stats.canvas.join('×')}` : '–'}</dd>
          <dt>field</dt>
          <dd>{stats ? `${stats.field.join('×')} · ${stats.rasterMs.toFixed(0)}+${stats.sdfMs.toFixed(0)} ms${stats.sdfInWorker ? ' (worker)' : ''}` : '–'}</dd>
          <dt>LCP</dt>
          <dd>{lcp}</dd>
          <dt>relief ready</dt>
          <dd>{readyMs ? `${Math.round(readyMs)} ms` : '–'}</dd>
          <dt>engine JS</dt>
          <dd>{weights ? kb(weights.engine) : '–'}</dd>
          <dt>page JS</dt>
          <dd>{weights ? kb(weights.page) : '–'}</dd>
          <dt>gpu table</dt>
          <dd>{weights ? kb(weights.gpuTable) : '–'}</dd>
          {stats?.extra
            ? Object.entries(stats.extra).map(([k, v]) => (
                <div key={k} style={{ display: 'contents' }}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))
            : null}
        </dl>
        {options.map((o) => (
          <div key={o.key} className="row" role="group" aria-label={o.label}>
            {o.values.map((v) => (
              <button key={v.value} type="button" aria-pressed={choice[o.key] === v.value} onClick={() => pick(o.key, v.value)}>
                {v.label}
              </button>
            ))}
          </div>
        ))}
        <div className="row">
          <button
            type="button"
            aria-pressed={continuous}
            onClick={() => {
              setContinuous(!continuous)
              getHandle()?.setContinuous(!continuous)
            }}
          >
            continuous
          </button>
          {(['low', 'mid', 'high'] as const).map((t) => (
            <a key={t} href={tierHref(t)}>
              {t}
            </a>
          ))}
        </div>
      </aside>
    </>
  )
}
