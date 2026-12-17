import { describe, expect, it } from 'vitest'
import { primaryFamily } from './font'

describe('primaryFamily', () => {
  it('keeps only the face the text is set in', () => {
    expect(primaryFamily("'__Fraunces_8f2a1c', '__Fraunces_Fallback_8f2a1c', Georgia, serif")).toBe('"__Fraunces_8f2a1c"')
    expect(primaryFamily('"Newsreader Relief", serif')).toBe('"Newsreader Relief"')
    expect(primaryFamily('serif')).toBe('serif')
    expect(primaryFamily('"serif", Georgia')).toBe('"serif"')
  })
})
