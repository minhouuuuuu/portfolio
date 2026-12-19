'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { landHandoff, startReturn } from '@/lib/handoff'

// The hero media of a case study, where a Proof's sheet lands
// (lib/handoff.ts), with the title on the page's <h1>, which then takes
// the focus. Leaving by the browser's Back lifts them again: the popstate
// comes before Next renders the previous page, so the hero is still here to
// be copied, and the address is already the one Back goes to: only a return
// to the home, where the card is, lifts it.

export function HandoffTarget({ slug, home, children }: { slug: string; home: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = () => ref.current?.querySelector<HTMLElement>('[data-plane]') ?? null
    const title = () => document.querySelector<HTMLElement>('h1[data-handoff-title]')
    const target = box()
    if (target) landHandoff(slug, 'in', target, { title: title(), focus: title() })
    const onPop = () => {
      if (location.pathname === home) startReturn(slug, box(), title())
    }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [slug, home])

  return (
    <div ref={ref} data-handoff-target={slug}>
      {children}
    </div>
  )
}
