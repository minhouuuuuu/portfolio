'use client'

import { useEffect, useRef, useState } from 'react'

// A short muted loop that plays only while on screen. Nothing loads before
// it is needed (preload="none"). Under reduced motion it never starts on its
// own: the poster stays, and the button plays it. The button also lets anyone
// stop a loop that would otherwise run past five seconds (WCAG 2.2.2).

export interface PlaneVideoLabels {
  play: string
  pause: string
  /** Read after the verb by screen readers: "Pause video". */
  video: string
}

const english: PlaneVideoLabels = { play: 'Play', pause: 'Pause', video: 'video' }

export function PlaneVideo({
  sources,
  poster,
  label,
  labels = english,
}: {
  sources: { src: string; type: string }[]
  poster: string
  label: string
  labels?: PlaneVideoLabels
}) {
  const ref = useRef<HTMLVideoElement>(null)
  /** Whether the loop should run while on screen: yes by default, no under
   *  reduced motion, and from then on whatever the button last said. */
  const wanted = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    wanted.current = !matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && wanted.current) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.25 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    const video = ref.current
    if (!video) return
    wanted.current = video.paused
    if (wanted.current) video.play().catch(() => {})
    else video.pause()
  }

  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
      </video>
      <button
        type="button"
        className="press ui absolute right-2 bottom-2 z-1 min-h-8 rounded-pill bg-paper-raised px-3 text-ink"
        onClick={toggle}
      >
        {playing ? labels.pause : labels.play}
        <span className="sr-only"> {labels.video}</span>
      </button>
    </>
  )
}
