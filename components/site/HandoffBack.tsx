'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { cameFromHome, startReturn } from '@/lib/handoff'

// Back to the Proofs, by the path the picture came: the hero and the title
// fly back to the card. Arrived from the home, it goes back in history, so
// the home returns at the scroll it was left at; arrived from elsewhere, it
// opens the home at the card. Without JS, it is a link to the card.

export function HandoffBack({ slug, href, className, children }: { slug: string; href: string; className?: string; children: ReactNode }) {
  const router = useRouter()
  return (
    <NextLink
      href={href}
      className={className}
      onNavigate={(e) => {
        e.preventDefault()
        const box = document.querySelector<HTMLElement>(`[data-handoff-target="${slug}"] [data-plane]`)
        const title = document.querySelector<HTMLElement>('h1[data-handoff-title]')
        const back = cameFromHome(slug)
        startReturn(slug, box, title, () => (back ? router.back() : router.push(href, { scroll: false })), !back)
      }}
    >
      {children}
    </NextLink>
  )
}
