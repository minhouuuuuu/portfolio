'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { lockScroll } from '@/lib/scroll-lock'
import { play } from '@/lib/sound'
import { Sorts } from '@/components/primitives/Sorts'

// The menu: a drawer on the right edge. When it opens, the page slides left
// by the drawer's width and the drawer is revealed where the page was, as if
// it had been lying under it (D-046). chrome.css moves both on the same
// curve, from the dialog's [open] state, and they leave by the same path.
// A modal <dialog> gives the focus trap, Esc, the inert page behind and the
// return of focus to the button. The links are server-rendered children.
// The paper rustles as it opens and closes (lib/sound, a no-op while muted).

export function Menu({ labels, children }: { labels: { open: string; close: string; title: string }; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const releaseRef = useRef<(() => void) | null>(null)
  const [expanded, setExpanded] = useState(false)

  const release = useCallback(() => {
    if (releaseRef.current) play('paper')
    releaseRef.current?.()
    releaseRef.current = null
  }, [])

  const close = useCallback(() => {
    // Unlock first: a same-page anchor scrolls as the drawer leaves.
    release()
    dialogRef.current?.close()
  }, [release])

  useEffect(() => {
    const dialog = dialogRef.current!
    // Esc closes the dialog natively; this catches every way it closes.
    const onClose = () => {
      release()
      setExpanded(false)
    }
    dialog.addEventListener('close', onClose)
    return () => {
      dialog.removeEventListener('close', onClose)
      release()
    }
  }, [release])

  const open = () => {
    const dialog = dialogRef.current!
    if (dialog.open) return
    releaseRef.current = lockScroll()
    dialog.showModal()
    setExpanded(true)
    play('paper')
  }

  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    const dialog = e.currentTarget
    // Following a link closes the drawer; the navigation goes on.
    if ((e.target as Element).closest('a')) return close()
    // A click on the dimmed page, left of the drawer, closes it too.
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      if (!inside) close()
    }
  }

  // The hovered link rises out of the paper, lit from the pointer: the light
  // falls on the side of the letters facing it, the shadow on the other
  // (chrome.css). Only the direction is written here, -1 to 1 on each axis.
  const onPointerMove = (e: PointerEvent<HTMLDialogElement>) => {
    if (e.pointerType === 'touch') return
    const link = (e.target as Element).closest<HTMLElement>('.menu-link')
    if (!link) return
    const r = link.getBoundingClientRect()
    const dx = (r.left + r.width / 2 - e.clientX) / (r.width / 2)
    const dy = (r.top + r.height / 2 - e.clientY) / (r.height / 2)
    const len = Math.max(1, Math.hypot(dx, dy))
    link.style.setProperty('--lamp-x', (dx / len).toFixed(3))
    link.style.setProperty('--lamp-y', (dy / len).toFixed(3))
  }

  // A modal dialog lets Tab leave for the browser's own toolbar after its last
  // link; the drawer keeps the focus going round inside instead.
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')]
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <button
        type="button"
        className="chrome-tr menu-toggle ui"
        data-sound="none"
        aria-haspopup="dialog"
        aria-controls="site-menu"
        aria-expanded={expanded}
        data-magnet=""
        onClick={open}
      >
        <Sorts>{labels.open}</Sorts>
      </button>
      <dialog ref={dialogRef} id="site-menu" className="menu-drawer" aria-label={labels.title} onClick={onDialogClick} onKeyDown={onKeyDown} onPointerMove={onPointerMove}>
        {/* Outside the scrolling body, so it stays where "Menu" was. */}
        <button type="button" className="menu-close ui" data-sound="none" data-magnet="" onClick={close}>
          <Sorts>{labels.close}</Sorts>
        </button>
        <div className="menu-drawer-body">{children}</div>
      </dialog>
    </>
  )
}
