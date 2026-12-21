// The site's sounds (BRIEF §Son, ART_DIRECTION §10). Off by default. This
// module ships with the chrome, so it stays tiny: it keeps the on/off state,
// remembers it, and forwards play() to the synth (./engine), which is only
// imported once the visitor turns the sound on. Until then play() does
// nothing, so any feature can call it without checking.
//
// Sound and image on the same frame: call play() from the event or the rAF
// tick that starts the visual, never from a timer after it.

import type { Engine } from './engine'

export type SoundName = 'paper' | 'brush' | 'press' | 'release' | 'seal' | 'type'

export const soundNames = ['paper', 'brush', 'press', 'release', 'seal', 'type'] as const satisfies readonly SoundName[]

/** localStorage key; the value is 'on' or absent. */
export const SOUND_KEY = 'sound'

/**
 * The shortest gap between two plays of one sound, ms. A sort clacks at most
 * ~20 times a second, nothing repeats on its own, and nothing loops (no beat
 * near 0.2 Hz). Under reduced motion every sound waits `reduced` instead.
 */
export const soundGap = {
  paper: 250,
  brush: 120,
  press: 120,
  release: 120,
  seal: 400,
  type: 50,
  reduced: 350,
} as const satisfies Record<SoundName | 'reduced', number>

export interface SoundDeps {
  storage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
  /** Called synchronously inside the gesture that turns the sound on (Safari). */
  createContext: () => AudioContext | null
  load: () => Promise<{ createEngine: (ctx: AudioContext) => Engine }>
  now: () => number
  reducedMotion: () => boolean
  hidden: () => boolean
  /** Runs fn when the tab is hidden or shown again; returns a cleanup. */
  onVisibility: (fn: () => void) => () => void
  /** Runs fn once, at the next pointerdown or keydown; returns a cleanup. */
  onGesture: (fn: () => void) => () => void
}

export interface Sound {
  /** Plays a sound now, if the sound is on and ready. Returns whether it did. */
  play(name: SoundName, gain?: number): boolean
  isOn(): boolean
  /** Call from a click or key handler: the audio context starts inside it. */
  setOn(on: boolean): Promise<void>
  /** Reads the remembered choice. If it is on, the synth wakes at the next gesture. */
  restore(): boolean
  subscribe(fn: (on: boolean) => void): () => void
}

export function createSound(deps: SoundDeps): Sound {
  let on = false
  let engine: Engine | null = null
  let loading: Promise<void> | null = null
  let disarm: (() => void) | null = null
  const last = new Map<SoundName, number>()
  const listeners = new Set<(on: boolean) => void>()

  const notify = () => listeners.forEach((fn) => fn(on))

  const wake = () => {
    disarm?.()
    disarm = null
    if (engine) {
      engine.resume()
      return Promise.resolve()
    }
    if (loading) return loading
    const ctx = deps.createContext()
    if (!ctx) return Promise.resolve()
    loading = deps
      .load()
      .then(({ createEngine }) => {
        engine = createEngine(ctx)
        deps.onVisibility(() => {
          if (deps.hidden()) engine?.suspend()
          else if (on) engine?.resume()
        })
        if (!on) engine.suspend()
      })
      .catch((err) => {
        // No sound is not an error the visitor needs to see.
        loading = null
        console.error('[sound]', err)
      })
    return loading
  }

  return {
    play(name, gain = 1) {
      if (!on || !engine || deps.hidden()) return false
      const now = deps.now()
      const gap = deps.reducedMotion() ? Math.max(soundGap.reduced, soundGap[name]) : soundGap[name]
      const prev = last.get(name)
      if (prev !== undefined && now - prev < gap) return false
      last.set(name, now)
      engine.play(name, gain)
      return true
    },
    isOn: () => on,
    async setOn(next) {
      if (next === on) return
      on = next
      try {
        const storage = deps.storage()
        if (on) storage?.setItem(SOUND_KEY, 'on')
        else storage?.removeItem(SOUND_KEY)
      } catch {
        // Private mode: the choice lasts for this page only.
      }
      notify()
      if (on) await wake()
      else {
        disarm?.()
        disarm = null
        engine?.suspend()
      }
    },
    restore() {
      let saved = false
      try {
        saved = deps.storage()?.getItem(SOUND_KEY) === 'on'
      } catch {}
      if (saved && !on) {
        on = true
        notify()
        // Browsers only start audio after a gesture: wait for the first one.
        disarm = deps.onGesture(() => void wake())
      }
      return on
    },
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}

const browser: SoundDeps = {
  storage: () => {
    try {
      return window.localStorage
    } catch {
      return null
    }
  },
  createContext: () => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    return AC ? new AC({ latencyHint: 'interactive' }) : null
  },
  load: () => import('./engine'),
  now: () => performance.now(),
  reducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  hidden: () => typeof document !== 'undefined' && document.hidden,
  onVisibility: (fn) => {
    document.addEventListener('visibilitychange', fn)
    return () => document.removeEventListener('visibilitychange', fn)
  },
  onGesture: (fn) => {
    const types = ['pointerdown', 'keydown'] as const
    const once = () => {
      off()
      fn()
    }
    const off = () => types.forEach((t) => window.removeEventListener(t, once, true))
    types.forEach((t) => window.addEventListener(t, once, true))
    return off
  },
}

export const sound = createSound(browser)

/** Plays a site sound. A no-op while the sound is off or still loading. */
export const play = (name: SoundName, gain?: number) => sound.play(name, gain)
