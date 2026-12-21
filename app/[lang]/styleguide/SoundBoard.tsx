'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/primitives/Button'
import { play, sound, soundNames, type SoundName } from '@/lib/sound'

// One button per site sound, to judge them by ear (D-037). Pressing one turns
// the sound on, like the toggle in the corner, then plays it. The rows say
// where the site plays it and how it is made (lib/sound/voices.ts).

export function SoundBoard({ rows }: { rows: Record<SoundName, { where: string; recipe: string; length: number }> }) {
  const [on, setOn] = useState(false)

  useEffect(() => {
    const off = sound.subscribe(setOn)
    setOn(sound.restore())
    return off
  }, [])

  const audition = async (name: SoundName) => {
    if (!sound.isOn()) await sound.setOn(true)
    play(name)
  }

  return (
    <div className="grid gap-6">
      <p className="m-0 max-w-[60ch]">
        Sound is {on ? 'on' : 'off'}. Pressing a sound turns it on; the toggle next to the clock turns it off.
      </p>
      <ul className="grid gap-4">
        {soundNames.map((name) => (
          <li key={name} className="grid gap-x-6 gap-y-1 border-t border-rule pt-4 md:grid-cols-[10rem_1fr]">
            <div>
              <Button variant="outline" data-sound="none" onClick={() => audition(name)}>
                {name}
              </Button>
            </div>
            <div className="grid gap-1">
              <p className="m-0">{rows[name].where}</p>
              <p className="text-small m-0 text-ink-muted">
                {rows[name].recipe} <span className="mono">{Math.round(rows[name].length * 1000)} ms</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
