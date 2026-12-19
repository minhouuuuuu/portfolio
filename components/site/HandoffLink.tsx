'use client'

import NextLink from 'next/link'
import { useRef, type ComponentProps } from 'react'
import { track } from '@/lib/analytics'
import { startHandoff } from '@/lib/handoff'

// A link to a case study whose card's media flies to the next page
// (lib/handoff.ts). `onNavigate` only fires for client navigations, so a
// new tab or a modified click opens the page plainly. Its event carries no
// element: the click before it keeps the link.

export function HandoffLink({ slug, onClick, ...props }: ComponentProps<typeof NextLink> & { slug: string }) {
  const clicked = useRef<HTMLAnchorElement | null>(null)
  return (
    <NextLink
      {...props}
      onClick={(e) => {
        clicked.current = e.currentTarget
        onClick?.(e)
      }}
      onNavigate={() => {
        track({ name: 'case_study_open', slug })
        const box = clicked.current?.closest('article')?.querySelector<HTMLElement>('[data-plane]') ?? null
        startHandoff(slug, box)
      }}
    />
  )
}
