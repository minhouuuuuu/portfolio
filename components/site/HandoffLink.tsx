'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, type ComponentProps } from 'react'
import { track } from '@/lib/analytics'
import { startHandoff } from '@/lib/handoff'

// A link to a case study whose media and title fly to the next page
// (lib/handoff.ts). `onNavigate` only fires for client navigations, so a
// new tab or a modified click opens the page plainly, and without JS the
// link is a link. Its event carries no element: the click before it keeps
// the link. The route changes once the page has stepped away.
//
// The media is the `data-plane` of the link's scope (`data-handoff-scope`,
// else its card), the title the link's `data-handoff-title`.

export function HandoffLink({ slug, onClick, ...props }: ComponentProps<typeof NextLink> & { slug: string }) {
  const router = useRouter()
  const clicked = useRef<HTMLAnchorElement | null>(null)
  return (
    <NextLink
      {...props}
      onClick={(e) => {
        clicked.current = e.currentTarget
        onClick?.(e)
      }}
      onNavigate={(e) => {
        track({ name: 'case_study_open', slug })
        const a = clicked.current
        const href = a?.getAttribute('href')
        if (!a || !href) return
        e.preventDefault()
        const scope = a.closest<HTMLElement>('[data-handoff-scope]') ?? a.closest('article')
        const box = scope?.querySelector<HTMLElement>('[data-plane]') ?? null
        const title = a.matches('[data-handoff-title]') ? a : a.querySelector<HTMLElement>('[data-handoff-title]')
        startHandoff(slug, box, title, () => router.push(href), !!a.closest('[data-proof]'))
      }}
    />
  )
}
