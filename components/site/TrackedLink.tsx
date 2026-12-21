'use client'

import type { ComponentPropsWithoutRef } from 'react'
import { track, type AnalyticsEvent } from '@/lib/analytics'

// A plain <a> to a file or another site that reports one analytics event
// when followed, the CV downloads for one (lib/analytics.ts).

export function TrackedLink({ event, onClick, ...props }: ComponentPropsWithoutRef<'a'> & { event: AnalyticsEvent }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        track(event)
        onClick?.(e)
      }}
    />
  )
}
