'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react'
import { track } from '@/lib/analytics'
import { copyFeedback } from '@/lib/motion'

// The Contact's email (slice S10). A real mailto: link, so it works without
// JavaScript and in a new tab. A plain click copies the address instead,
// gives a little under the finger (`press`), draws a check, and a polite live
// region says so. If the clipboard is missing or refuses, the mail app opens.

export interface CopyEmailLabels {
  copy: string
  copied: string
  announce: string
  mailApp: string
}

const noop = () => () => {}

export function CopyEmail({ email, labels }: { email: string; labels: CopyEmailLabels }) {
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const href = `mailto:${email}`
  // False in the server HTML and until hydration: only then does a click copy.
  const live = useSyncExternalStore(noop, () => true, () => false)

  useEffect(() => () => clearTimeout(timer.current), [])

  // The pill hugs the label it shows: both widths are measured once the
  // fonts are in, and home.css eases between them.
  const stateRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const state = stateRef.current
    if (!state) return
    const [idle, done] = [state.querySelector<HTMLElement>('.copy-email-idle'), state.querySelector<HTMLElement>('.copy-email-done')]
    if (!idle || !done) return
    const measure = () => {
      state.style.setProperty('--w-idle', `${idle.offsetWidth}px`)
      state.style.setProperty('--w-done', `${done.offsetWidth}px`)
    }
    measure()
    let cancelled = false
    void document.fonts?.ready.then(() => !cancelled && measure())
    return () => {
      cancelled = true
    }
  }, [labels.copy, labels.copied])

  const onCopy = (e: MouseEvent<HTMLAnchorElement>) => {
    // A new tab, a new window or a download keep the link's own behaviour.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const clipboard = navigator.clipboard
    if (!clipboard?.writeText) return track({ name: 'contact_click', method: 'mailto' })
    e.preventDefault()
    // Cleared first, so a second copy is announced again.
    setMessage('')
    clipboard.writeText(email).then(
      () => {
        track({ name: 'contact_click', method: 'copy' })
        setCopied(true)
        setMessage(labels.announce)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => {
          setCopied(false)
          setMessage('')
        }, copyFeedback.hold * 1000)
      },
      () => {
        track({ name: 'contact_click', method: 'mailto' })
        window.location.href = href
      },
    )
  }

  return (
    <div className="grid justify-items-start gap-4">
      <a href={href} className="copy-email press" data-magnet="" data-copied={copied ? '' : undefined} data-cursor={copied ? labels.copied : labels.copy} onClick={onCopy}>
        <span className="copy-email-address serif">{email}</span>
        <span ref={stateRef} className="copy-email-state ui" aria-hidden="true" data-magnet-shape="">
          <span className="copy-email-idle">{labels.copy}</span>
          <span className="copy-email-done">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
              <path d="M2.5 8.5l3.5 3.5 7.5-8" pathLength={1} />
            </svg>
            {labels.copied}
          </span>
        </span>
        {live ? <span className="sr-only"> ({labels.copy})</span> : null}
      </a>
      <p className="sr-only" aria-live="polite" data-copy-status>
        {message}
      </p>
      <a href={href} className="ui ink-line [--ink-rest:transparent]" onClick={() => track({ name: 'contact_click', method: 'mailto' })}>
        {labels.mailApp}
      </a>
    </div>
  )
}
