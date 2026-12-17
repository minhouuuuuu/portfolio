import type { VariantId } from './types'

// The hero chosen at the end of Phase 2 (D-029). Both setups are type-checked;
// the commented line below the export switches the site to the other one.

export type DisplayFace = 'fraunces' | 'newsreader'

export interface HeroSetup {
  variant: VariantId
  display: DisplayFace
  finish: 'letterpress' | 'blind'
  /** The nacre glints that only catch a low light. */
  diep: boolean
  /** Typeset only: the faint print of the name under the type. */
  proof?: boolean
}

export const HERO_SETUPS = {
  /** A: the name pressed into the paper, under a raking light. */
  raking: { variant: 'a', display: 'fraunces', finish: 'letterpress', diep: true },
  /** C: the same relief set in Vietnamese type. */
  typeset: { variant: 'c', display: 'newsreader', finish: 'letterpress', diep: true, proof: true },
} as const satisfies Record<string, HeroSetup>

export const hero: HeroSetup = HERO_SETUPS.raking
// To set the name in type, use this line instead, and in app/(relief)/layout.tsx
// preload Newsreader instead of Fraunces (next/font only takes literal options):
// export const hero: HeroSetup = HERO_SETUPS.typeset

/** The setup as engine options, in the form `ReliefHandle.set` takes. */
export function engineSettings(setup: HeroSetup): Record<string, string> {
  const settings: Record<string, string> = { finish: setup.finish, diep: setup.diep ? '1' : '' }
  if (setup.proof !== undefined) settings.proof = setup.proof ? '1' : ''
  return settings
}
