'use client'

import Image from 'next/image'
import { useState, useSyncExternalStore, type CSSProperties } from 'react'

// The old site and the new one, one over the other, split by a line the
// visitor moves (BRIEF §07). Both pictures are real captures at 1440 × 900.
// The control is a native range input stretched over the pictures: arrows,
// Page Up/Down, Home and End work, screen readers hear "{n}% old site", and a
// press anywhere moves the line there. Its thumb is as wide as the handle, so
// it can be grabbed on touch screens, and `touch-action: pan-y` leaves the
// vertical swipe to the page. The line follows the value with no easing, so
// there is nothing to reduce. Without JS the split stays at the middle and
// the input is not rendered: an input that moves nothing would only confuse.

const START = 50

const noop = () => () => {}

export function ImageCompare({
  before,
  after,
  t,
}: {
  before: { src: string; alt: string }
  after: { src: string; alt: string }
  t: { label: string; value: string; caption: string; hint: string }
}) {
  const [split, setSplit] = useState(START)
  const hydrated = useSyncExternalStore(noop, () => true, () => false)
  const sizes = '(min-width: 48rem) 50vw, 100vw'

  return (
    <figure className="m-0 grid gap-3">
      <div className="compare relative overflow-hidden rounded-card bg-paper-raised" style={{ '--split': split } as CSSProperties}>
        <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover object-left-top" />
        <div className="compare-before absolute inset-0">
          <Image src={before.src} alt={before.alt} fill sizes={sizes} className="object-cover object-left-top" />
        </div>
        <span aria-hidden="true" className="compare-handle" />
        {hydrated ? (
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={split}
            onChange={(e) => setSplit(Number(e.currentTarget.value))}
            aria-label={t.label}
            aria-valuetext={t.value.replace('{n}', String(split))}
            className="compare-input"
          />
        ) : null}
      </div>
      <figcaption className="ui text-ink-muted">
        {t.caption}
        {hydrated ? ` ${t.hint}` : null}
      </figcaption>
    </figure>
  )
}
