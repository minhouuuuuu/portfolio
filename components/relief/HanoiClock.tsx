'use client'

import { useEffect, useState } from 'react'

/**
 * The time in Hanoi as HH:MM, ticking on the minute; null until mounted. The
 * pages are prerendered, so the server cannot know it.
 */
export function useHanoiTime(): string | null {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone: 'Asia/Ho_Chi_Minh',
    })
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setTime(format.format(new Date()))
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  return time
}

// The server sends a placeholder of the same width (tabular figures).
export function HanoiClock({ label }: { label: string }) {
  const time = useHanoiTime()
  return (
    <span className="mono">
      <span className="sr-only">{label} </span>
      <span aria-hidden="true">HAN </span>
      <time>{time ?? '--:--'}</time> GMT+7
    </span>
  )
}

/**
 * The time in a sentence, "It's {time} in Hanoi." Until the time is known
 * (and without JavaScript) the sentence is the fallback, which needs none.
 */
export function HanoiSentence({ template, fallback, className }: { template: string; fallback: string; className?: string }) {
  const time = useHanoiTime()
  if (!time) return <p className={className}>{fallback}</p>
  const [before, after] = template.split('{time}')
  return (
    <p className={className}>
      {before}
      <time className="tabular-nums">{time}</time>
      {after}
    </p>
  )
}
