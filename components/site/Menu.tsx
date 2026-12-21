'use client'

import { useCallback, useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { lockScroll } from '@/lib/scroll-lock'
import { play } from '@/lib/sound'

// The menu: a sheet of paper laid over the page from the top, where the
// trigger is. A modal <dialog> gives the focus trap, Esc and the return of
// focus to the button; chrome.css animates it in and out on the same path.
// The links are server-rendered children. The sheet rustles as it comes in
// and as it leaves (lib/sound, a no-op while the sound is off).

export function Menu({ labels, children }: { labels: { open: string; close: string; title: string }; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const releaseRef = useRef<(() => void) | null>(null)

  const release = useCallback(() => {
    if (releaseRef.current) play('paper')
    releaseRef.current?.()
    releaseRef.current = null
  }, [])

  const close = useCallback(() => {
    // Unlock first: a same-page anchor scrolls as the sheet leaves.
    release()
    dialogRef.current?.close()
  }, [release])

  useEffect(() => {
    const dialog = dialogRef.current!
    // Esc closes the dialog natively; this catches every way it closes.
    dialog.addEventListener('close', release)
    return () => {
      dialog.removeEventListener('close', release)
      release()
    }
  }, [release])

  const open = () => {
    const dialog = dialogRef.current!
    if (dialog.open) return
    releaseRef.current = lockScroll()
    dialog.showModal()
    play('paper')
  }

  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    const dialog = e.currentTarget
    // Following a link closes the sheet; the navigation goes on.
    if ((e.target as Element).closest('a')) return close()
    // A click on the backdrop, below the sheet, closes it too.
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      if (!inside) close()
    }
  }

  // A modal dialog lets Tab leave for the browser's own toolbar after its last
  // link; the sheet keeps the focus going round inside instead.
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
      <button type="button" className="chrome-tr menu-toggle ui" data-sound="none" aria-haspopup="dialog" aria-controls="site-menu" onClick={open}>
        {labels.open}
      </button>
      <dialog ref={dialogRef} id="site-menu" className="menu-sheet" aria-label={labels.title} onClick={onDialogClick} onKeyDown={onKeyDown}>
        <button type="button" className="menu-close ui" data-sound="none" onClick={close}>
          {labels.close}
        </button>
        {children}
      </dialog>
    </>
  )
}
