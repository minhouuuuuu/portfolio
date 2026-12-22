'use client'

import { useEffect, useState } from 'react'
import { play, sound } from '@/lib/sound'
import { Sorts } from '@/components/primitives/Sorts'

// Sound off / on, in the bottom-right corner (BRIEF §Son). Off by default.
// The name stays "Sound" and aria-pressed carries the state; on screen, a
// small square is filled with ink when it is on. Turning it on is what loads
// the synth (lib/sound); the choice is remembered. Without JavaScript the
// button cannot work, so chrome.css hides it.

export function SoundToggle({ label }: { label: string }) {
  const [on, setOn] = useState(false)

  useEffect(() => {
    const off = sound.subscribe(setOn)
    setOn(sound.restore())
    return off
  }, [])

  return (
    <button
      type="button"
      className="sound-toggle press"
      aria-pressed={on}
      data-sound="none"
      data-magnet=""
      onClick={async () => {
        const next = !sound.isOn()
        await sound.setOn(next)
        // A sort to say it works, once the synth is there.
        if (next) play('type')
      }}
    >
      <Sorts>{label}</Sorts>
      <span className="sound-mark" aria-hidden="true" />
    </button>
  )
}
