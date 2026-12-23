'use client'

import { useSyncExternalStore } from 'react'
import { introScript } from '@/lib/pull/inline'

// The press intro, inline after its sheet (D-065). It only means something in
// the HTML of a full page load, so only the server writes it: as a client
// component it is not copied into the page's data, and the browser's build
// drops the string along with this branch.

const never = () => () => {}

export function PullScript() {
  // True on the server and while hydrating what it sent, false for a home
  // rendered by a navigation, where a script would not run anyway.
  const inHtml = useSyncExternalStore(never, () => false, () => true)
  if (!inHtml) return null
  const code = typeof window === 'undefined' ? introScript : ''
  return <script id="pull-script" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />
}
