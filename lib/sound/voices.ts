import type { SoundName } from './index'

// How each sound is made (D-NEXT-sound). No samples: every voice is a few
// layers of filtered noise or a short oscillator, each with a fast attack and
// an exponential decay to silence. Gains are linear, before the master.
// Loaded with the synth only, once the sound is on.

interface Envelope {
  /** Seconds after the trigger before the layer starts. */
  delay?: number
  /** Seconds to reach `gain`. */
  attack: number
  /** Seconds from `gain` down to silence. */
  decay: number
  gain: number
}

/** White noise through one filter whose frequency glides from hz[0] to hz[1]. */
export interface NoiseLayer extends Envelope {
  kind: 'noise'
  filter: 'bandpass' | 'highpass' | 'lowpass'
  hz: readonly [number, number]
  q: number
}

/** An oscillator gliding from hz[0] to hz[1]. */
export interface ToneLayer extends Envelope {
  kind: 'tone'
  wave: 'sine' | 'triangle'
  hz: readonly [number, number]
}

/** `count` tiny noise clicks scattered at random over `spread` seconds: the crackle of paper fibres. */
export interface GrainLayer extends Envelope {
  kind: 'grains'
  count: number
  spread: number
  hz: number
  q: number
}

export type Layer = NoiseLayer | ToneLayer | GrainLayer

export interface Voice {
  layers: readonly Layer[]
  /** Each play moves every frequency by a random ± share of itself, so repeats differ. */
  jitter: number
}

export const master = {
  gain: 0.7,
  /** Seconds of noise in the shared buffer; layers start at a random offset in it. */
  noiseSeconds: 1,
} as const

export const voices: Record<SoundName, Voice> = {
  // A sheet sliding over another: a band of noise sinking from bright to
  // dull as it slows, with fibres crackling along the way. Menu, page change.
  paper: {
    jitter: 0.1,
    layers: [
      { kind: 'noise', filter: 'bandpass', hz: [2600, 900], q: 0.6, attack: 0.04, decay: 0.38, gain: 0.16 },
      { kind: 'grains', count: 9, spread: 0.32, hz: 5200, q: 1.5, attack: 0.001, decay: 0.012, gain: 0.12 },
    ],
  },
  // A fingertip on paper, very short and quiet. Hovering a card.
  brush: {
    jitter: 0.12,
    layers: [{ kind: 'noise', filter: 'bandpass', hz: [3800, 2600], q: 1, attack: 0.012, decay: 0.09, gain: 0.06 }],
  },
  // The platen coming down on the plate: a low thump that drops in pitch,
  // and a dull felt contact. The hold on the hero.
  press: {
    jitter: 0.05,
    layers: [
      { kind: 'tone', wave: 'sine', hz: [110, 52], attack: 0.004, decay: 0.26, gain: 0.5 },
      { kind: 'noise', filter: 'lowpass', hz: [500, 200], q: 0.7, attack: 0.002, decay: 0.05, gain: 0.18 },
    ],
  },
  // The paper lifting off the inked plate: a soft, rising breath and a few
  // fibres letting go.
  release: {
    jitter: 0.08,
    layers: [
      { kind: 'noise', filter: 'highpass', hz: [1400, 2600], q: 0.5, attack: 0.035, decay: 0.16, gain: 0.06 },
      { kind: 'grains', count: 3, spread: 0.1, hz: 4500, q: 1.5, attack: 0.001, decay: 0.01, gain: 0.05 },
    ],
  },
  // The seal landing: a short wooden knock over a low body.
  seal: {
    jitter: 0.04,
    layers: [
      { kind: 'tone', wave: 'sine', hz: [150, 70], attack: 0.002, decay: 0.16, gain: 0.45 },
      { kind: 'noise', filter: 'bandpass', hz: [1800, 1400], q: 3, attack: 0.001, decay: 0.03, gain: 0.22 },
    ],
  },
  // A metal sort knocked against its neighbours: a hard click, a short ring
  // and a small wooden body. Buttons, filters, links, the Typeset relief.
  type: {
    jitter: 0.08,
    layers: [
      { kind: 'noise', filter: 'highpass', hz: [3000, 3000], q: 0.7, attack: 0.0005, decay: 0.008, gain: 0.15 },
      { kind: 'tone', wave: 'triangle', hz: [1500, 1380], attack: 0.001, decay: 0.045, gain: 0.07 },
      { kind: 'tone', wave: 'sine', hz: [420, 400], attack: 0.001, decay: 0.03, gain: 0.05 },
    ],
  },
}

/** Seconds from the trigger to silence. */
export function voiceLength(v: Voice): number {
  return Math.max(...v.layers.map((l) => (l.delay ?? 0) + (l.kind === 'grains' ? l.spread : 0) + l.attack + l.decay))
}

/**
 * The sounds the synth plays by itself once it is on, by event delegation,
 * so the components that render these elements need not know about sound.
 * An element (or an ancestor) with `data-sound="none"` makes its own sound or none.
 */
export const delegated = {
  /** Pressing a control: a sort. */
  press: 'button, [role="button"], [data-pill]',
  /** Hovering with a mouse: cards brush the paper, links tick quietly. */
  card: 'article a[href], .index-row a[href]',
  link: 'a[href]',
  linkGain: 0.4,
} as const
