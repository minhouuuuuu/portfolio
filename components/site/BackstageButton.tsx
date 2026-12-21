'use client'

import { useEffect, useState } from 'react'
import { restoreBackstage, toggleBackstage } from '@/lib/backstage'

// The Backstage button of the footer (BRIEF §6, ART_DIRECTION §9). For now it
// flips the colour tokens and remembers the choice (lib/backstage.ts); the
// full mode, the B key and the plate turning over come with slice S12 (#14).
// Without JavaScript there is no mode to switch: chrome.css hides it.

export function BackstageButton({ label }: { label: string }) {
  const [on, setOn] = useState(false)

  useEffect(() => {
    setOn(restoreBackstage())
  }, [])

  return (
    <button type="button" className="footer-backstage ui" aria-pressed={on} onClick={() => setOn(toggleBackstage())}>
      {label}
    </button>
  )
}
