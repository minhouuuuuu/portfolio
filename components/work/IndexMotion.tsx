'use client'

import { useEffect } from 'react'
import type { IndexFilter } from '@/content/work-index'
import { duration, easeCss } from '@/lib/motion'
import { placePicture } from './picture'

// The moving part of the Index (components/work/WorkIndex.tsx). It takes the
// filter links over from the :target fallback, switches the layout between
// List and Grid, and moves every row from where it was to where it lands
// (FLIP: measure, change, measure again, animate the difference). Rows that
// appear fade in. Under reduced motion the change is a short fade of the
// whole list. A live region reads out how many projects are shown.

type View = 'list' | 'grid'

// The filters come as a prop: importing them from content/projects would
// bring every project's text into the client bundle.
export function IndexMotion({ filters, shown, sizes }: { filters: readonly IndexFilter[]; shown: { one: string; other: string }; sizes: string }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.work-index')
    if (!root) return
    const isFilter = (s: string): s is IndexFilter => (filters as readonly string[]).includes(s)
    const status = root.querySelector<HTMLElement>('[data-index-status]')!
    const pills = [...root.querySelectorAll<HTMLAnchorElement>('[data-pill]')]
    const viewButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-view-set]')]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    // The year headings and the rows, never the sections around them: a row
    // inside a moved section would move twice.
    const moving = () => [...root.querySelectorAll<HTMLElement>('.index-year > h2, .index-row')]
    const visible = (el: HTMLElement) => el.getClientRects().length > 0

    const mark = (filter: IndexFilter) => {
      root.dataset.filter = filter
      for (const pill of pills) {
        if (pill.dataset.pill === filter) pill.setAttribute('aria-current', 'true')
        else pill.removeAttribute('aria-current')
      }
    }

    // Every change goes through here: the DOM change itself is `apply`.
    const change = (apply: () => void, announce: boolean) => {
      if (reduced.matches) {
        apply()
        root.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: duration.fadeReduced * 1000, easing: 'linear' })
      } else {
        const before = new Map(
          moving()
            .filter(visible)
            .map((el) => [el, el.getBoundingClientRect()] as const),
        )
        apply()
        const options = { duration: duration.ui * 1000, easing: easeCss.reveal }
        for (const el of moving()) {
          if (!visible(el)) continue
          const was = before.get(el)
          const now = el.getBoundingClientRect()
          if (!was) {
            el.animate([{ opacity: 0 }, { opacity: 1 }], options)
            continue
          }
          const dx = was.left - now.left
          const dy = was.top - now.top
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], options)
        }
      }
      if (announce) {
        const n = [...root.querySelectorAll<HTMLElement>('.index-row')].filter(visible).length
        status.textContent = (n === 1 ? shown.one : shown.other).replace('{n}', String(n))
      }
    }

    // The anchor the page was opened with, if it names a filter.
    const initial = location.hash.slice(1)
    mark(isFilter(initial) ? initial : 'all')

    const onPill = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const filter = (e.currentTarget as HTMLElement).dataset.pill
      if (!filter || !isFilter(filter)) return
      e.preventDefault()
      // Lenis glides to any same-page anchor on a click that reaches the
      // window, prevented or not (anchors: true in ScrollProvider). A filter
      // stays where it is.
      e.stopPropagation()
      if (root.dataset.filter === filter) return
      change(() => mark(filter), true)
      history.replaceState(history.state, '', filter === 'all' ? location.pathname : `#${filter}`)
    }

    const setView = (view: View) => {
      if (view === 'grid') {
        for (const row of root.querySelectorAll<HTMLElement>('.index-row')) {
          const box = row.querySelector<HTMLElement>('.index-media')
          if (box) placePicture(box, row, sizes)
        }
      }
      root.dataset.view = view
      for (const b of viewButtons) b.setAttribute('aria-pressed', String(b.dataset.viewSet === view))
    }
    const onView = (e: MouseEvent) => {
      const view = (e.currentTarget as HTMLElement).dataset.viewSet as View
      if (root.dataset.view !== view) change(() => setView(view), false)
    }

    for (const p of pills) p.addEventListener('click', onPill)
    for (const b of viewButtons) b.addEventListener('click', onView)
    return () => {
      for (const p of pills) p.removeEventListener('click', onPill)
      for (const b of viewButtons) b.removeEventListener('click', onView)
    }
  }, [filters, shown, sizes])

  return null
}
