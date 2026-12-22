import { describe, expect, it } from 'vitest'
import { engineSettings, hero, HERO_SETUPS } from './hero'

describe('hero setup', () => {
  it('uses the raking light, letterpress and Fraunces (D-029)', () => {
    expect(hero).toBe(HERO_SETUPS.raking)
    expect(engineSettings(hero)).toEqual({ finish: 'letterpress', diep: '1' })
  })

  it('keeps the typeset setup ready, with its proof under the type', () => {
    expect(engineSettings(HERO_SETUPS.typeset)).toEqual({ finish: 'letterpress', diep: '1', proof: '1' })
  })

  it('turns false options into the empty value the engine reads as off', () => {
    expect(engineSettings({ ...HERO_SETUPS.typeset, diep: false, proof: false })).toEqual({ finish: 'letterpress', diep: '', proof: '' })
  })
})
