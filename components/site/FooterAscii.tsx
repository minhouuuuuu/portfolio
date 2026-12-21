'use client'

import { useEffect, useRef } from 'react'
import { glowAt, RAMP, scrambled, stillGrid } from '@/lib/footer/ascii'
import { footerAscii, spring as presets } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'

// The Vietnamese ASCII glow behind the footer's name (slice S11): soft glows
// drawn in ink with vowels of growing weight (lib/footer/ascii.ts). With a
// mouse or a pen, the pointer lights the letters around it, and moving it
// scrambles them; they settle back once it stops. Touch screens and reduced
// motion get the still glow. Plain text in the DOM, one line per row, and
// only the rows the pointer touches are rewritten, a dozen times a second.
//
// Decoration only: aria-hidden, no pointer events of its own, nothing in the
// server HTML (without JavaScript the name stands alone). Paused off screen.

export function FooterAscii() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const area = el.parentElement!
    const interactive = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches

    let cols = 0
    let rows = 0
    let cellW = 0
    let cellH = 0
    let still: Float32Array = new Float32Array(0)
    let energy: Float32Array = new Float32Array(0)
    let lines: HTMLSpanElement[] = []
    let stillRows: string[] = []
    const dirtyRows = new Set<number>()

    const build = () => {
      const probe = document.createElement('span')
      probe.textContent = 'a'.repeat(20)
      // The rows are blocks (chrome.css); the probe must shrink to its text.
      probe.style.display = 'inline-block'
      el.append(probe)
      const pr = probe.getBoundingClientRect()
      probe.remove()
      cellW = pr.width / 20
      cellH = parseFloat(getComputedStyle(el).lineHeight) || pr.height
      const r = el.getBoundingClientRect()
      const c = Math.ceil(r.width / cellW)
      const n = Math.ceil(r.height / cellH)
      if (!c || !n || (c === cols && n === rows)) return
      cols = c
      rows = n
      const aspect = (rows * cellH) / (cols * cellW)
      still = new Float32Array(cols * rows)
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) still[y * cols + x] = glowAt(x, y, cols, rows, aspect)
      energy = new Float32Array(cols * rows)
      stillRows = stillGrid(cols, rows, aspect)
      lines = stillRows.map((text) => {
        const line = document.createElement('span')
        line.textContent = text
        return line
      })
      el.replaceChildren(...lines)
    }

    // ── The pointer ──────────────────────────────────────
    const px = new Spring(presets.move, 0)
    const py = new Spring(presets.move, 0)
    const presence = new Spring(presets.default, 0)
    let lastX = 0
    let lastY = 0
    let speed = 0
    let raf = 0
    let last = 0
    let since = 0
    let tick = 0
    let visible = false

    const render = () => {
      const r2 = footerAscii.radius * footerAscii.radius
      const p = presence.value
      const cx = px.value
      const cy = py.value
      const rowFrom = Math.max(0, Math.floor((cy - footerAscii.radius) / cellH))
      const rowTo = Math.min(rows - 1, Math.ceil((cy + footerAscii.radius) / cellH))
      if (p > 0.01) for (let y = rowFrom; y <= rowTo; y++) dirtyRows.add(y)
      for (const y of dirtyRows) {
        let text = ''
        let live = false
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const dx = (x + 0.5) * cellW - cx
          const dy = (y + 0.5) * cellH - cy
          const d2 = dx * dx + dy * dy
          let lit = d2 < r2 ? footerAscii.glow * p * Math.exp((-3 * d2) / r2) : 0
          // A trace of light would leave a letter off its still glow for good.
          if (lit < 0.01) lit = 0
          if (lit > 0 || energy[i] > 0) live = true
          text += scrambled(still[i] + lit, energy[i], x, y, tick)
        }
        if (lines[y].textContent !== text) lines[y].textContent = text
        if (!live) dirtyRows.delete(y)
      }
    }

    const step = (now: number) => {
      raf = 0
      const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60
      last = now
      let moving = px.step(dt)
      moving = py.step(dt) || moving
      moving = presence.step(dt) || moving
      // Scramble: moving the pointer stirs the cells under it.
      let stirred = false
      const decay = dt / footerAscii.settle
      for (let i = 0; i < energy.length; i++) {
        if (energy[i] > 0) {
          energy[i] = Math.max(0, energy[i] - decay)
          stirred = true
        }
      }
      if (speed > 0) {
        const stir = Math.min(1, speed)
        const reach = footerAscii.radius
        const x0 = Math.max(0, Math.floor((px.value - reach) / cellW))
        const x1 = Math.min(cols - 1, Math.ceil((px.value + reach) / cellW))
        const y0 = Math.max(0, Math.floor((py.value - reach) / cellH))
        const y1 = Math.min(rows - 1, Math.ceil((py.value + reach) / cellH))
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const dx = (x + 0.5) * cellW - px.value
            const dy = (y + 0.5) * cellH - py.value
            const f = 1 - Math.hypot(dx, dy) / reach
            if (f <= 0) continue
            const i = y * cols + x
            energy[i] = Math.max(energy[i], f * stir)
          }
          dirtyRows.add(y)
        }
        speed = Math.max(0, speed - dt * 4)
        stirred = true
      }
      since += dt
      if (since >= 1 / footerAscii.shuffleHz || !stirred) {
        since = 0
        tick++
        render()
      }
      if ((moving || stirred || dirtyRows.size) && visible) raf = requestAnimationFrame(step)
      else last = 0
    }
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(step)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (presence.target === 0) {
        // Coming in: the glow starts where the pointer is.
        px.snap(x)
        py.snap(y)
      } else {
        speed = Math.min(1.5, speed + Math.hypot(x - lastX, y - lastY) / 40)
      }
      lastX = x
      lastY = y
      px.setTarget(x)
      py.setTarget(y)
      presence.setTarget(1)
      wake()
    }
    const onLeave = () => {
      presence.setTarget(0)
      wake()
    }

    let built = false
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting)
        if (visible && !built) {
          built = true
          // Measured in the web font, not in the fallback it replaces.
          const cs = getComputedStyle(el)
          document.fonts
            .load(`${cs.fontSize} ${cs.fontFamily.split(',')[0]}`, RAMP.join(''))
            .catch(() => [])
            .then(build)
        }
        if (visible) wake()
      },
      { rootMargin: '25% 0px' },
    )
    io.observe(el)
    let resizeTimer = 0
    const ro = new ResizeObserver(() => {
      if (!built) return
      clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(build, 150)
    })
    ro.observe(el)
    if (interactive) {
      area.addEventListener('pointermove', onMove, { passive: true })
      area.addEventListener('pointerleave', onLeave)
    }

    return () => {
      io.disconnect()
      ro.disconnect()
      clearTimeout(resizeTimer)
      cancelAnimationFrame(raf)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <div ref={ref} className="footer-ascii mono" aria-hidden="true" />
}
