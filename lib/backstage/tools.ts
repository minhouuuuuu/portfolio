import { backstageHud, duration, ease, inkCursor, pressScale, proofPrint, spring, type SpringPreset } from '@/lib/motion'
import { currentStage, type Stage } from '@/lib/stage/stage'
import { BACKSTAGE_EVENT, isBackstage, type BackstageLabels } from '../backstage'

// What Backstage adds on top of its stylesheet (tokens.css): the HUD in the
// top right corner and, over an animated element, a label with the values it
// moves by, read from lib/motion.ts. Loaded only once Backstage turns on
// (lib/backstage.ts). Both are pictures of the page's state, not content:
// they stay out of the accessibility tree.

const fmtSpring = (name: string, p: SpringPreset) => `spring.${name} · damping ${p.damping} · response ${p.response}s`
const fmtEase = (name: keyof typeof ease, seconds: number) => `ease.${name} (${ease[name].join(', ')}) · ${seconds}s`

/** Selector, label key in the dictionary, config. The first match wins. */
export function motionEntries(): [string, string, string][] {
  return [
    ['[data-backstage-toggle]', 'flip', fmtEase('page', duration.page)],
    ['.hero-press', 'hold', fmtSpring('release', spring.release)],
    ['.stamp', 'seal', fmtSpring('seal', spring.seal)],
    ['.hero', 'light', fmtSpring('light', spring.light)],
    ['.menu-toggle, .menu-close', 'menu', fmtEase('page', duration.drawer)],
    ['[data-plane]', 'proof', `resolve ${proofPrint.resolve}s · ${fmtSpring('release', spring.release)}`],
    ['.index-row', 'thumb', fmtSpring('move', spring.move)],
    ['.index-pill, .index-view', 'filter', fmtEase('reveal', duration.ui)],
    ['[data-ink]', 'reveal', `ease steps(16) · ${duration.reveal}s · stagger ${duration.stagger}s`],
    ['.press', 'press', `${duration.press}s · scale ${pressScale}`],
    ['.ink-line', 'link', fmtEase('reveal', duration.ui)],
  ]
}

const CSS = `
.backstage-hud,.backstage-label{position:fixed;z-index:var(--z-overlay);pointer-events:none;font-family:var(--font-mono);font-size:11px;line-height:1.45;font-variant-numeric:tabular-nums;color:var(--color-ink);background:var(--color-paper);border:1px solid var(--color-seal)}
.backstage-hud{top:calc(var(--chrome-y) + 44px);right:var(--spacing-margin);margin:0;padding:8px 10px;display:grid;grid-template-columns:auto auto;column-gap:16px;white-space:nowrap}
.backstage-hud dt{color:var(--color-ink-muted)}
.backstage-hud dd{margin:0;text-align:right;color:var(--color-seal)}
.backstage-label{top:0;left:0;padding:4px 8px;white-space:nowrap;opacity:0;transition:opacity var(--motion-micro) ease-out}
.backstage-label[data-on]{opacity:1}
.backstage-label b{font-weight:400;color:var(--color-seal)}
@media (max-width:47.99rem){.backstage-hud{top:auto;bottom:calc(var(--chrome-y) + 72px)}}
@media (prefers-reduced-motion:reduce){.backstage-label{transition:none}}
`

interface Mounted {
  stop(): void
}

function heapMb(): string | null {
  const m = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
  return m ? `${(m.usedJSHeapSize / 1048576).toFixed(1)} MB` : null
}

function mountHud(words: BackstageLabels): Mounted {
  const hud = document.createElement('dl')
  hud.className = 'backstage-hud'
  hud.setAttribute('aria-hidden', 'true')
  const rows = (['fps', 'stage', 'drawCalls', 'triangles', 'textures', 'heap', 'tier'] as const).map((k) => {
    const dt = document.createElement('dt')
    dt.textContent = words[k]
    const dd = document.createElement('dd')
    dd.textContent = words.none
    hud.append(dt, dd)
    return [k, dd] as const
  })
  const cell = Object.fromEntries(rows) as Record<(typeof rows)[number][0], HTMLElement>
  document.body.append(hud)

  let stage: Stage | null = null
  let frames = 0
  let since = performance.now()
  let raf = 0
  const tick = (now: number) => {
    frames++
    const span = now - since
    if (span >= backstageHud.refresh * 1000) {
      cell.fps.textContent = ((frames * 1000) / span).toFixed(0)
      frames = 0
      since = now
      currentStage()?.then((s) => (stage = s), () => null)
      const s = stage?.stats()
      cell.stage.textContent = s ? `${s.fps.toFixed(0)} fps · ${s.running ? 'run' : 'idle'}` : words.none
      cell.drawCalls.textContent = s ? String(s.drawCalls) : words.none
      cell.triangles.textContent = s ? String(s.triangles) : words.none
      cell.textures.textContent = s ? String(s.textures) : words.none
      cell.heap.textContent = heapMb() ?? words.none
      cell.tier.textContent = stage ? `${stage.decision.tier} · dpr ${s?.dpr ?? ''}` : words.none
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return {
    stop() {
      cancelAnimationFrame(raf)
      hud.remove()
    },
  }
}

function mountLabels(words: BackstageLabels): Mounted {
  const entries = motionEntries()
  const all = entries.map((e) => e[0]).join(', ')
  const label = document.createElement('div')
  label.className = 'backstage-label'
  label.setAttribute('aria-hidden', 'true')
  document.body.append(label)
  let current: Element | null = null

  const show = (target: EventTarget | null, x: number, y: number) => {
    const hit = target instanceof Element ? target.closest(all) : null
    if (!hit) {
      current = null
      delete label.dataset.on
      return
    }
    if (hit !== current) {
      current = hit
      const [, key, config] = entries.find(([sel]) => hit.matches(sel))!
      label.replaceChildren(Object.assign(document.createElement('b'), { textContent: words.motion[key] ?? key }), ` · ${config}`)
    }
    // Kept inside the viewport, beside the pointer or under the focused element.
    const w = label.offsetWidth
    const h = label.offsetHeight
    const left = Math.max(4, Math.min(x + backstageHud.offset, innerWidth - w - 4))
    const top = Math.max(4, Math.min(y + backstageHud.offset, innerHeight - h - 4))
    label.style.transform = `translate3d(${left}px, ${top}px, 0)`
    label.dataset.on = ''
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') show(e.target, e.clientX, e.clientY + inkCursor.size)
  }
  const onFocus = (e: FocusEvent) => {
    const el = e.target instanceof Element ? e.target : null
    const r = el?.getBoundingClientRect()
    show(el, r ? r.left - backstageHud.offset : 0, r ? r.bottom : 0)
  }
  const onLeave = () => show(null, 0, 0)
  addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('focusin', onFocus)
  document.addEventListener('pointerleave', onLeave)
  return {
    stop() {
      removeEventListener('pointermove', onMove)
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('pointerleave', onLeave)
      label.remove()
    },
  }
}

let started = false

/** Mounts the tools whenever Backstage is on, for the rest of the visit. */
export function startTools(getLabels: () => BackstageLabels | null) {
  if (started) return
  started = true
  const style = document.createElement('style')
  style.textContent = CSS
  document.head.append(style)
  let mounted: Mounted[] = []
  const sync = () => {
    const words = getLabels()
    if (isBackstage() && words && !mounted.length) mounted = [mountHud(words), mountLabels(words)]
    else if (!isBackstage()) {
      for (const m of mounted) m.stop()
      mounted = []
    }
  }
  addEventListener(BACKSTAGE_EVENT, sync)
  sync()
}
