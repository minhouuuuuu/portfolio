// What the inline intro (lib/pull/main.ts) and the page's own script share.
// The intro starts at the first paint, before React; the hero finds it here
// once hydrated, if this document was a first visit.

export interface Pull {
  /** How much of the page's loading is done, 0 to 1. Never goes back. */
  progress(p: number): void
  /** The sheet is down, or cleared away: the page is in view. */
  landed: Promise<void>
  /** The page is going away. */
  cancel(): void
}

declare global {
  interface Window {
    /** Set by the intro, removed once the relief has pressed the name. */
    __pull?: Pull
  }
}

/** What the page itself is worth on the count, before the relief's own steps
 *  (components/relief/PrintRun.tsx), which start at `loaded`. */
export const pageSteps = { painted: 0.1, fonts: 0.2, loaded: 0.3 } as const
