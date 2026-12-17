'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/primitives/Button'

// Switches the page to the Backstage palette, from the button or the B key
// (ART_DIRECTION §9). Only the tokens change here; the full mode, with its
// HUD, wireframes and saved choice, comes with the site in Phase 4.

function typing(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

export function ThemeToggle() {
  const [backstage, setBackstage] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    if (backstage) root.dataset.theme = 'backstage'
    else delete root.dataset.theme
    return () => {
      delete root.dataset.theme
    }
  }, [backstage])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'b' || e.metaKey || e.ctrlKey || e.altKey || e.repeat || typing(e.target)) return
      setBackstage((on) => !on)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <Button variant="outline" aria-pressed={backstage} onClick={() => setBackstage((on) => !on)}>
      Backstage{' '}
      <kbd className="mono rounded-kbd border border-control-border px-1 normal-case">B</kbd>
    </Button>
  )
}
