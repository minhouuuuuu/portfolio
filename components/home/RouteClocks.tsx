'use client'

import { useEffect, useState } from 'react'
import { clockTime, utcOffset } from '@/lib/geo/time'

// The Route's two clocks, Strasbourg then Hanoi. The page is prerendered, so
// the server sends a placeholder of the same width (tabular figures) and the
// offsets of the build; both are set on mount, then every minute.

interface Zone {
  id: 'strasbourg' | 'hanoi'
  city: string
  timeZone: string
  offset: string
}

export function RouteClocks({ label, timeIn, zones }: { label: string; timeIn: string; zones: Zone[] }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setNow(new Date())
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  return (
    <div role="group" aria-label={label} className="route-clocks">
      {zones.map((z, i) => (
        <p key={z.id} className="m-0 grid gap-1" data-clock={z.id}>
          <span className="ui">
            {i > 0 ? <span aria-hidden="true">→ </span> : null}
            {z.city}
          </span>
          <span className="mono">
            <span className="sr-only">
              {timeIn} {z.city}{' '}
            </span>
            <time>{now ? clockTime(z.timeZone, now) : '--:--'}</time> {now ? utcOffset(z.timeZone, now) : z.offset}
          </span>
        </p>
      ))}
    </div>
  )
}
