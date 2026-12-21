import { describe, expect, it, vi } from 'vitest'
import { createSound, play, SOUND_KEY, soundGap, soundNames, type SoundDeps } from './index'
import { delegated, voiceLength, voices } from './voices'

function setup(over: Partial<SoundDeps> = {}) {
  const store = new Map<string, string>()
  const engine = { play: vi.fn(), suspend: vi.fn(), resume: vi.fn() }
  let clock = 0
  let hidden = false
  let visibility: (() => void) | null = null
  let gesture: (() => void) | null = null
  const deps: SoundDeps = {
    storage: () => ({
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => void store.set(k, v),
      removeItem: (k) => void store.delete(k),
    }),
    createContext: vi.fn(() => ({}) as AudioContext),
    load: vi.fn(async () => ({ createEngine: () => engine })),
    now: () => clock,
    reducedMotion: () => false,
    hidden: () => hidden,
    onVisibility: (fn) => {
      visibility = fn
      return () => {}
    },
    onGesture: (fn) => {
      gesture = fn
      return () => (gesture = null)
    },
    ...over,
  }
  const s = createSound(deps)
  return {
    s,
    deps,
    engine,
    store,
    tick: (ms: number) => (clock += ms),
    hide: (h: boolean) => {
      hidden = h
      visibility?.()
    },
    gesture: () => gesture?.(),
  }
}

describe('sound', () => {
  it('is off by default and loads nothing', () => {
    const { s, deps, engine } = setup()
    expect(s.isOn()).toBe(false)
    expect(s.play('paper')).toBe(false)
    expect(deps.createContext).not.toHaveBeenCalled()
    expect(deps.load).not.toHaveBeenCalled()
    expect(engine.play).not.toHaveBeenCalled()
  })

  it('the shared play() is a safe no-op until enabled', () => {
    for (const name of soundNames) expect(play(name)).toBe(false)
  })

  it('loads the synth on the first activation, once, and remembers the choice', async () => {
    const { s, deps, engine, store } = setup()
    await s.setOn(true)
    expect(deps.createContext).toHaveBeenCalledTimes(1)
    expect(deps.load).toHaveBeenCalledTimes(1)
    expect(store.get(SOUND_KEY)).toBe('on')
    expect(s.play('type', 0.5)).toBe(true)
    expect(engine.play).toHaveBeenCalledWith('type', 0.5)
    await s.setOn(false)
    expect(store.has(SOUND_KEY)).toBe(false)
    expect(engine.suspend).toHaveBeenCalled()
    expect(s.play('type')).toBe(false)
    await s.setOn(true)
    expect(deps.load).toHaveBeenCalledTimes(1)
    expect(engine.resume).toHaveBeenCalled()
  })

  it('creates the audio context synchronously, inside the gesture', () => {
    const { s, deps } = setup()
    void s.setOn(true)
    expect(deps.createContext).toHaveBeenCalledTimes(1)
  })

  it('restores a remembered choice but waits for a gesture to load', async () => {
    const { s, deps, store, gesture } = setup()
    store.set(SOUND_KEY, 'on')
    const seen: boolean[] = []
    s.subscribe((on) => seen.push(on))
    expect(s.restore()).toBe(true)
    expect(seen).toEqual([true])
    expect(deps.load).not.toHaveBeenCalled()
    gesture()
    expect(deps.createContext).toHaveBeenCalledTimes(1)
    await vi.waitFor(() => expect(s.play('seal')).toBe(true))
  })

  it('stays off when nothing was remembered', () => {
    const { s, deps } = setup()
    expect(s.restore()).toBe(false)
    expect(deps.load).not.toHaveBeenCalled()
  })

  it('throttles repeats of one sound, more under reduced motion', async () => {
    let reduced = false
    const { s, tick } = setup({ reducedMotion: () => reduced })
    await s.setOn(true)
    expect(s.play('type')).toBe(true)
    expect(s.play('type')).toBe(false)
    expect(s.play('paper')).toBe(true)
    tick(soundGap.type)
    expect(s.play('type')).toBe(true)
    reduced = true
    tick(soundGap.type)
    expect(s.play('type')).toBe(false)
    tick(soundGap.reduced)
    expect(s.play('type')).toBe(true)
  })

  it('goes silent while the tab is hidden', async () => {
    const { s, engine, hide } = setup()
    await s.setOn(true)
    hide(true)
    expect(engine.suspend).toHaveBeenCalled()
    expect(s.play('paper')).toBe(false)
    hide(false)
    expect(engine.resume).toHaveBeenCalled()
    expect(s.play('paper')).toBe(true)
  })

  it('survives a storage that throws', async () => {
    const boom = () => {
      throw new Error('denied')
    }
    for (const storage of [boom, () => ({ getItem: boom, setItem: boom, removeItem: boom })]) {
      const { s } = setup({ storage })
      expect(s.restore()).toBe(false)
      await s.setOn(true)
      expect(s.isOn()).toBe(true)
      await s.setOn(false)
      expect(s.isOn()).toBe(false)
    }
  })
})

describe('voices', () => {
  it('has a voice for every name, short, quiet and without loops', () => {
    for (const name of soundNames) {
      const v = voices[name]
      expect(v.layers.length).toBeGreaterThan(0)
      // Every sound ends on its own well under a second.
      expect(voiceLength(v)).toBeLessThan(0.5)
      for (const l of v.layers) {
        expect(l.gain).toBeGreaterThan(0)
        expect(l.gain).toBeLessThanOrEqual(0.5)
        expect(l.attack).toBeGreaterThan(0)
      }
    }
  })

  it('never repeats a sound faster than 20 times a second', () => {
    for (const name of soundNames) expect(soundGap[name]).toBeGreaterThanOrEqual(50)
    expect(delegated.linkGain).toBeLessThan(1)
  })
})
