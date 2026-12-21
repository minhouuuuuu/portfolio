import { describe, expect, it } from 'vitest'
import { FLOOR, glowAt, letterFor, RAMP, scrambled, stillGrid } from './ascii'

describe('the Vietnamese ASCII ramp', () => {
  it('goes from blank paper to the most loaded vowel', () => {
    expect(letterFor(0)).toBe(' ')
    expect(letterFor(FLOOR - 0.01)).toBe(' ')
    expect(letterFor(FLOOR)).toBe('a')
    expect(letterFor(1)).toBe('ư')
    expect(letterFor(Number.NaN)).toBe(' ')
  })

  it('uses every letter of the ramp, in order', () => {
    const seen: string[] = []
    for (let i = 0; i <= 1000; i++) {
      const l = letterFor(i / 1000)
      if (l !== ' ' && seen[seen.length - 1] !== l) seen.push(l)
    }
    expect(seen).toEqual([...RAMP])
  })
})

describe('the still glow', () => {
  it('stays between 0 and 1 and fills the grid', () => {
    const rows = stillGrid(120, 30, 0.6)
    expect(rows).toHaveLength(30)
    for (const r of rows) expect(Array.from(r)).toHaveLength(120)
    for (let y = 0; y < 30; y++) for (let x = 0; x < 120; x++) {
      const g = glowAt(x, y, 120, 30, 0.6)
      expect(g).toBeGreaterThanOrEqual(0)
      expect(g).toBeLessThanOrEqual(1)
    }
  })

  it('has both paper and letters', () => {
    const text = stillGrid(120, 30, 0.6).join('')
    expect(text).toContain(' ')
    expect(text).toMatch(/[ơưu]/)
  })
})

describe('the scramble', () => {
  it('is the still letter when the cell is calm', () => {
    expect(scrambled(0.5, 0, 3, 4, 7)).toBe(letterFor(0.5))
  })

  it('changes with the tick when stirred, and never blanks a lit cell', () => {
    const letters = new Set<string>()
    for (let t = 0; t < 40; t++) letters.add(scrambled(0.5, 1, 3, 4, t))
    expect(letters.size).toBeGreaterThan(3)
    expect(letters.has(' ')).toBe(false)
  })
})
