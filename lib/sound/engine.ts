import { play, type SoundName } from './index'
import { delegated, master, voices, type GrainLayer, type Layer, type NoiseLayer, type ToneLayer } from './voices'

// The synth, imported only once the visitor turns the sound on (lib/sound).
// It builds every voice from ./voices at the moment it is asked for, starting
// at the context's current time, so the sound leaves with the frame that
// asked for it. It also listens, by delegation, for the controls and links
// every page has.

export interface Engine {
  play(name: SoundName, gain: number): void
  /** Stops all output at once (sound off, tab hidden). */
  suspend(): void
  resume(): void
}

/** Below this a gain is silence; exponential ramps cannot reach 0. */
const FLOOR = 1e-4

export function createEngine(ctx: AudioContext): Engine {
  const out = ctx.createGain()
  out.gain.value = master.gain
  out.connect(ctx.destination)

  const noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * master.noiseSeconds), ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  /** A gain node shaped by the layer's envelope, starting at t. Returns it and the end time. */
  const envelope = (t: number, l: Layer, scale: number, dest: AudioNode) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(Math.max(FLOOR, l.gain * scale), t + l.attack)
    g.gain.exponentialRampToValueAtTime(FLOOR, t + l.attack + l.decay)
    g.connect(dest)
    return { g, end: t + l.attack + l.decay + 0.02 }
  }

  const noiseBurst = (t: number, dur: number, filter: BiquadFilterType, hz: readonly [number, number], q: number, dest: AudioNode) => {
    const src = ctx.createBufferSource()
    src.buffer = noise
    const f = ctx.createBiquadFilter()
    f.type = filter
    f.Q.value = q
    f.frequency.setValueAtTime(hz[0], t)
    if (hz[1] !== hz[0]) f.frequency.exponentialRampToValueAtTime(hz[1], t + dur)
    src.connect(f).connect(dest)
    src.start(t, Math.random() * (master.noiseSeconds - Math.min(dur, master.noiseSeconds / 2)))
    src.stop(t + dur)
  }

  const layer = {
    noise(t: number, l: NoiseLayer, gain: number, k: number) {
      const { g, end } = envelope(t, l, gain, out)
      noiseBurst(t, end - t, l.filter, [l.hz[0] * k, l.hz[1] * k], l.q, g)
    },
    tone(t: number, l: ToneLayer, gain: number, k: number) {
      const { g, end } = envelope(t, l, gain, out)
      const osc = ctx.createOscillator()
      osc.type = l.wave
      osc.frequency.setValueAtTime(l.hz[0] * k, t)
      if (l.hz[1] !== l.hz[0]) osc.frequency.exponentialRampToValueAtTime(l.hz[1] * k, end)
      osc.connect(g)
      osc.start(t)
      osc.stop(end)
    },
    grains(t: number, l: GrainLayer, gain: number, k: number) {
      for (let i = 0; i < l.count; i++) {
        const at = t + Math.random() * l.spread
        const { g, end } = envelope(at, l, gain * (0.4 + Math.random() * 0.6), out)
        noiseBurst(at, end - at, 'bandpass', [l.hz * k, l.hz * k], l.q, g)
      }
    },
  }

  const engine: Engine = {
    play(name, gain) {
      if (ctx.state !== 'running') void ctx.resume()
      const v = voices[name]
      const t = ctx.currentTime
      for (const l of v.layers) {
        const k = 1 + (Math.random() * 2 - 1) * v.jitter
        const at = t + (l.delay ?? 0)
        if (l.kind === 'noise') layer.noise(at, l, gain, k)
        else if (l.kind === 'tone') layer.tone(at, l, gain, k)
        else layer.grains(at, l, gain, k)
      }
    },
    suspend: () => void ctx.suspend(),
    resume: () => void ctx.resume(),
  }

  // Delegation: the same events that move the controls on screen.
  const silent = (el: Element) => !!el.closest('[data-sound="none"]')
  const control = (t: EventTarget | null) => (t instanceof Element ? t.closest(delegated.press) : null)
  window.addEventListener(
    'pointerdown',
    (e) => {
      const el = control(e.target)
      if (el && e.button === 0 && !silent(el)) play('type')
    },
    { passive: true, capture: true },
  )
  // Keyboard presses arrive as clicks without a pointer (detail 0).
  window.addEventListener(
    'click',
    (e) => {
      const el = control(e.target)
      if (el && e.detail === 0 && !silent(el)) play('type')
    },
    { capture: true },
  )
  let hovered: Element | null = null
  window.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return
      const card = e.target.closest(delegated.card)
      const el = card ?? e.target.closest(delegated.link)
      if (el === hovered) return
      hovered = el
      if (!el || silent(el)) return
      if (card) play('brush')
      else play('type', delegated.linkGain)
    },
    { passive: true },
  )

  return engine
}
