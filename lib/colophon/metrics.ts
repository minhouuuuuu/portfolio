// The live figures of the Colophon (BRIEF §07): the frame rate, the LCP and
// the JavaScript this visit has loaded, measured in the visitor's browser.
// Pure functions here; the component (components/home/PrintedAt.tsx) feeds
// them from requestAnimationFrame, web-vitals and the Resource Timing API.

/** A frame rate counter over windows of `windowMs`. */
export interface FrameWindow {
  start: number
  last: number
  frames: number
}

/** A gap this long between two frames means the loop was paused (tab hidden,
 *  section off screen): the window starts over instead of counting it. */
export const FRAME_GAP_MS = 500

/** One measurement per second. */
export const FPS_WINDOW_MS = 1000

/**
 * Adds a frame at time `now` (ms). Returns the new window, and the frame rate
 * once the window is complete.
 */
export function tickFrame(w: FrameWindow | null, now: number, windowMs = FPS_WINDOW_MS): { window: FrameWindow; fps: number | null } {
  if (!w || now - w.last > FRAME_GAP_MS) return { window: { start: now, last: now, frames: 0 }, fps: null }
  const frames = w.frames + 1
  const elapsed = now - w.start
  if (elapsed >= windowMs) return { window: { start: now, last: now, frames: 0 }, fps: Math.round((frames * 1000) / elapsed) }
  return { window: { start: w.start, last: now, frames }, fps: null }
}

/** The part of a resource timing entry the weight needs. */
export interface ScriptEntry {
  name: string
  initiatorType: string
  /** Bytes of the body as sent, so compressed. 0 for cross-origin scripts. */
  encodedBodySize: number
}

/**
 * Bytes of JavaScript this page has loaded, compressed, as the server sent
 * them. Counts each URL once; a cached script still reports its size.
 */
export function scriptBytes(entries: readonly ScriptEntry[]): number {
  const seen = new Map<string, number>()
  for (const e of entries) {
    const path = e.name.split(/[?#]/)[0]
    if (e.initiatorType === 'script' || /\.m?js$/.test(path)) seen.set(e.name, Math.max(seen.get(e.name) ?? 0, e.encodedBodySize))
  }
  let total = 0
  for (const bytes of seen.values()) total += bytes
  return total
}

/** KB as in QA.md: 1 KB = 1024 bytes. */
export function toKB(bytes: number): number {
  return bytes / 1024
}

/** A whole number in the page's language: "1,128" or "1 128". */
export function formatWhole(value: number, lang: string): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }).format(Math.round(value))
}
