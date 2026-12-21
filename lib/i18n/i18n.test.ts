import { describe, expect, it } from 'vitest'
import { alternates, getDictionary, hasLocale, localePath, locales, stripLocale } from '.'

// The shape of a dictionary: every key path, with the type of its leaf.
function shape(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') return [`${prefix}:${typeof value}`]
  if (Array.isArray(value)) return [`${prefix}:array(${value.length})`, ...value.flatMap((v, i) => shape(v, `${prefix}[${i}]`))]
  return Object.keys(value)
    .sort()
    .flatMap((k) => shape((value as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k))
}

function leaves(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') return Object.values(value).flatMap(leaves)
  return []
}

describe('dictionaries', () => {
  it('have the same keys and leaf types in every language', () => {
    const reference = shape(getDictionary('en'))
    for (const lang of locales) expect(shape(getDictionary(lang)), lang).toEqual(reference)
  })

  it('have no empty strings', () => {
    for (const lang of locales) for (const s of leaves(getDictionary(lang))) expect(s.trim(), lang).not.toBe('')
  })
})

describe('contact', () => {
  it('puts the Hanoi time once in the sentence, and no em dash in the copy', () => {
    for (const lang of locales) {
      const c = getDictionary(lang).contact
      expect(c.time.split('{time}'), lang).toHaveLength(2)
      expect(c.timeFallback, lang).not.toContain('{time}')
      for (const s of leaves(c)) expect(s, lang).not.toMatch(/[—–]/)
    }
  })
})

describe('paths', () => {
  it('recognises only the site languages', () => {
    expect(hasLocale('en')).toBe(true)
    expect(hasLocale('fr')).toBe(true)
    expect(hasLocale('vi')).toBe(false)
    expect(hasLocale('styleguide')).toBe(false)
  })

  it('serves English at the root and French under /fr', () => {
    expect(localePath('en', '/')).toBe('/')
    expect(localePath('fr', '/')).toBe('/fr')
    expect(localePath('en', '/work/askar')).toBe('/work/askar')
    expect(localePath('fr', '/work/askar')).toBe('/fr/work/askar')
    expect(() => localePath('en', 'work')).toThrow()
  })

  it('declares every language and x-default on English', () => {
    expect(alternates('fr', '/work')).toEqual({
      canonical: '/fr/work',
      languages: { en: '/work', fr: '/fr/work', 'x-default': '/work' },
    })
  })
})

describe('stripLocale', () => {
  it('gives the path without its language', () => {
    expect(stripLocale('/')).toBe('/')
    expect(stripLocale('/work/askar')).toBe('/work/askar')
    expect(stripLocale('/fr')).toBe('/')
    expect(stripLocale('/fr/')).toBe('/')
    expect(stripLocale('/fr/work/askar')).toBe('/work/askar')
    expect(stripLocale('/french')).toBe('/french')
  })

  it('round-trips with localePath', () => {
    for (const path of ['/', '/work', '/work/askar'])
      for (const lang of locales) expect(stripLocale(localePath(lang, path))).toBe(path)
  })
})
