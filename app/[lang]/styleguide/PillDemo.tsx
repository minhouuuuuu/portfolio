'use client'

import { useState } from 'react'
import { Pill, PillGroup } from '@/components/primitives/Pill'

// Pills as toggle buttons, one selected at a time. The Index will use the
// link form, which works without JavaScript; this one only shows the states.

export function PillDemo({ sets }: { sets: { label: string; count: number }[] }) {
  const [selected, setSelected] = useState(0)
  return (
    <PillGroup label="Token sets">
      {sets.map((set, i) => (
        <Pill
          key={set.label}
          label={set.label}
          count={set.count}
          countLabel="tokens"
          selected={i === selected}
          onClick={() => setSelected(i)}
        />
      ))}
      <Pill label="Disabled" count={0} countLabel="tokens" disabled />
    </PillGroup>
  )
}
