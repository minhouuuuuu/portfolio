'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { MotionPass } from '@/lib/motion-pass/run'

// Loads the motion pass of the site (lib/motion-pass/run.ts, D-058) once
// the page has loaded and the browser is idle, never before the LCP. On the
// first page it only arms what is below the fold; after a client navigation
// the new page is armed whole, in the commit that renders it, before it is
// painted. Under reduced motion nothing loads; turning it on later stops it.

export function SiteMotion() {
  const pathname = usePathname()
  const pass = useRef<MotionPass | null>(null)
  const first = useRef(true)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false
    let idle = 0

    const start = async () => {
      if (disposed || pass.current || reduced.matches) return
      const [{ startMotionPass }] = await Promise.all([import('@/lib/motion-pass/run'), document.fonts.ready])
      if (disposed || pass.current || reduced.matches) return
      pass.current = startMotionPass()
      pass.current.scan(false)
    }
    const stop = () => {
      pass.current?.stop()
      pass.current = null
    }
    const onIdle = () => {
      idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(() => void start(), { timeout: 2000 }) : window.setTimeout(() => void start(), 300)
    }
    const onPreference = () => (reduced.matches ? stop() : void start())

    if (document.readyState === 'complete') onIdle()
    else addEventListener('load', onIdle, { once: true })
    reduced.addEventListener('change', onPreference)
    return () => {
      disposed = true
      removeEventListener('load', onIdle)
      reduced.removeEventListener('change', onPreference)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      clearTimeout(idle)
      stop()
    }
  }, [])

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    pass.current?.scan(true)
  }, [pathname])

  return null
}
