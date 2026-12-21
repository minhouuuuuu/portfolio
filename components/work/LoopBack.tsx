'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'
import { startHandoff, startReturn } from '@/lib/handoff'
import { loopBack } from '@/lib/motion'

// The loop at the end of a case study (D-048, D-055). The runway's
// progress, 0 when it enters the screen and 1 at its end, goes to CSS as
// --loop: the next project's picture grows and an ink bar fills. Reaching
// the end by a scroll gesture (wheel, touch or pointer) arms a short commit,
// shown by the bar; then the picture and the title fly to the next case
// study's hero, the route changing under the veil (lib/handoff.ts). Reading
// goes on from one project to the next, and the last leads to the first.
//
// It never navigates on the keyboard's scroll: a key press cancels, and the
// title link above does the same in one click. Scrolling back up or Escape
// cancels too. After a Back that restores the scroll at the end, nothing
// happens until the reader has scrolled up past `rearm`. Under reduced
// motion, the runway is hidden (work.css) and only the links remain.

type Router = ReturnType<typeof useRouter>

/** Leaves for the next project's card: the runway's picture and title fly there. */
function loopTo(next: string, href: string, router: Router) {
  const runway = document.querySelector<HTMLElement>(`[data-loop="${next}"]`)
  if (runway?.dataset.loopState === 'left') return
  if (runway) runway.dataset.loopState = 'left'
  const box = runway?.querySelector<HTMLElement>('[data-plane]') ?? null
  const title = runway?.querySelector<HTMLElement>('[data-handoff-title]') ?? null
  startReturn(next, box, title, () => router.push(href, { scroll: false }), true)
}

/** Goes on to the next case study: the runway's picture and title fly to its hero. */
function continueTo(next: string, href: string, router: Router) {
  const runway = document.querySelector<HTMLElement>(`[data-loop="${next}"]`)
  if (runway?.dataset.loopState === 'left') return
  if (runway) runway.dataset.loopState = 'left'
  const box = runway?.querySelector<HTMLElement>('[data-plane]') ?? null
  const title = runway?.querySelector<HTMLElement>('[data-handoff-title]') ?? null
  startHandoff(next, box, title, () => router.push(href), false)
}

/** The plain link to the same place, in one click (any input, any motion setting). */
export function LoopLink({ next, href, className, children }: { next: string; href: string; className?: string; children: ReactNode }) {
  const router = useRouter()
  return (
    <NextLink
      href={href}
      className={className}
      onNavigate={(e) => {
        e.preventDefault()
        loopTo(next, href, router)
      }}
    >
      {children}
    </NextLink>
  )
}

export function LoopBack({ next, href }: { next: string; href: string }) {
  const router = useRouter()

  useEffect(() => {
    const runway = document.querySelector<HTMLElement>(`[data-loop="${next}"]`)
    if (!runway || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const left = () => runway.dataset.loopState === 'left'
    const go = () => continueTo(next, href, router)

    let gestureAt = -Infinity
    let armed = false
    let commit = 0
    let raf = 0

    const cancel = () => {
      if (!commit) return
      clearTimeout(commit)
      commit = 0
      armed = false
      if (!left()) delete runway.dataset.loopState
    }
    const progress = () => {
      const r = runway.getBoundingClientRect()
      return Math.max(0, Math.min(1, (innerHeight - r.top) / r.height))
    }
    const frame = () => {
      raf = 0
      const p = progress()
      runway.style.setProperty('--loop', p.toFixed(4))
      if (p < loopBack.rearm) armed = true
      if (commit && p < loopBack.end - 0.02) cancel()
      const fresh = performance.now() - gestureAt < loopBack.gesture * 1000
      if (!commit && armed && fresh && p >= loopBack.end && !left()) {
        runway.dataset.loopState = 'commit'
        commit = window.setTimeout(() => {
          commit = 0
          go()
        }, loopBack.commit * 1000)
      }
    }
    const onScroll = () => {
      raf ||= requestAnimationFrame(frame)
    }
    const onGesture = () => {
      gestureAt = performance.now()
      onScroll()
    }
    const onKey = (e: KeyboardEvent) => {
      gestureAt = -Infinity
      if (commit || e.key === 'Escape') cancel()
    }
    const onHidden = () => document.hidden && cancel()

    const gestures = ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown'] as const
    for (const g of gestures) addEventListener(g, onGesture, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onHidden)
    frame()

    return () => {
      for (const g of gestures) removeEventListener(g, onGesture)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onHidden)
      cancelAnimationFrame(raf)
      clearTimeout(commit)
    }
  }, [next, href, router])

  return null
}
