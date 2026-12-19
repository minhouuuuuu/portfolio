import type { Tier } from '@/lib/relief/tier'
import type { Palette } from './palette'

// What every experiment of the Press Room offers to its player
// (components/lab/ExperimentPlayer.tsx). Each one is a module loaded on
// demand, never on the home (BRIEF §04, D-011).

export interface ExperimentContext {
  palette: Palette
  /** The site's GPU tier: experiments draw fewer particles on 'low'. */
  tier: Tier
  /** Words to draw, where an experiment needs some (the stack, from the CV). */
  words: readonly string[]
}

export interface Experiment {
  pause(): void
  resume(): void
  destroy(): void
}

export type Mount = (host: HTMLElement, context: ExperimentContext) => Promise<Experiment>
