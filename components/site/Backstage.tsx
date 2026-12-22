'use client'

import { useEffect, useState } from 'react'
import { Sorts } from '@/components/primitives/Sorts'
import { BACKSTAGE_EVENT, configureBackstage, ignoresKey, isBackstage, loadBackstageTools, toggleBackstage, type BackstageLabels } from '@/lib/backstage'

// Backstage on the normal path is only this: key B, the words of the HUD,
// and the button. The rest loads the first time it turns on (lib/backstage.ts).

/** Key B toggles Backstage, unless the focus is in a text field. */
export function BackstageKey({ labels }: { labels: BackstageLabels }) {
  useEffect(() => {
    configureBackstage(labels)
    // Back in Backstage after a reload: the colours are on already, the HUD comes now.
    if (isBackstage()) void loadBackstageTools()
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'b' || e.key === 'B') && !ignoresKey(e)) toggleBackstage()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [labels])
  return null
}

/** The switch, pressed while Backstage is on. */
export function BackstageToggle({ label, className }: { label: string; className?: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const sync = () => setOn(isBackstage())
    sync()
    addEventListener(BACKSTAGE_EVENT, sync)
    return () => removeEventListener(BACKSTAGE_EVENT, sync)
  }, [])
  return (
    <button type="button" className={className} aria-pressed={on} aria-keyshortcuts="B" data-backstage-toggle="" data-magnet="" onClick={toggleBackstage}>
      <Sorts>{label}</Sorts>
    </button>
  )
}
