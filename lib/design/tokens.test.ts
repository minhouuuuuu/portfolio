import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { backstage, color, type } from './tokens'

// Tailwind reads the tokens from app/(relief)/tokens.css, the styleguide and
// the contrast tests from tokens.ts. These checks keep the two the same.
const css = readFileSync(new URL('../../app/(relief)/tokens.css', import.meta.url), 'utf8')

/** The body of the first rule whose selector contains `selector`. */
function block(selector: string): string {
  const start = css.indexOf(selector)
  expect(start, `${selector} in tokens.css`).toBeGreaterThanOrEqual(0)
  const open = css.indexOf('{', start)
  return css.slice(open + 1, css.indexOf('}', open))
}

function declared(body: string, name: string): string | undefined {
  return body.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim()
}

describe('tokens.css matches tokens.ts', () => {
  const theme = block('@theme {')

  it('declares every colour with the same value', () => {
    for (const [name, value] of Object.entries(color)) expect(declared(theme, `--color-${name}`), name).toBe(value)
  })

  it('declares the Backstage palette with the same values', () => {
    const body = block("[data-theme='backstage']")
    for (const [name, value] of Object.entries(backstage)) expect(declared(body, `--color-${name}`), name).toBe(value)
  })

  it('declares every text step with its size, leading and tracking', () => {
    for (const [name, t] of Object.entries(type)) {
      expect(declared(theme, `--text-${name}`), name).toBe(t.size)
      expect(declared(theme, `--text-${name}--line-height`), name).toBe(t.leading)
      expect(declared(theme, `--text-${name}--letter-spacing`), name).toBe(t.tracking)
    }
  })

  it('leaves no default Tailwind colour usable', () => {
    expect(theme).toMatch(/--color-\*:\s*initial;/)
  })
})

describe('type scale', () => {
  it('never sets the serif under 20 px (ART_DIRECTION §5)', () => {
    for (const t of Object.values(type)) {
      if (t.family !== 'display') continue
      const min = parseFloat(t.size.match(/clamp\(([\d.]+)rem/)?.[1] ?? t.size)
      expect(min * 16).toBeGreaterThanOrEqual(20)
    }
  })
})
