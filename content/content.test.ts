import { describe, expect, it } from 'vitest'
import { locales } from '@/lib/i18n/config'
import { formatFigure, pages, projects, proofs, type Figure } from './projects'
import { byYear, filterCounts } from './work-index'
import { stats } from './site'
import { caseStudies } from './case-studies'
import { errata, splitTitle } from './errata'
import { notes } from './lab'

const allFigures: Figure[] = [...stats, ...projects.flatMap((p) => p.figures)]

describe('projects', () => {
  it('have unique, URL-safe slugs', () => {
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  })

  it('put the six Proofs in the order of D-067', () => {
    expect(proofs.map((p) => p.slug)).toEqual(['askar', 'brasserie-licorne', 'our-future', 'wattwiller', 'salpa', 'art'])
    expect(proofs.map((p) => p.proof)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('follow the sitemap’s templates and filters', () => {
    const table = Object.fromEntries(projects.map((p) => [p.slug, `${p.template} ${p.types.join('+')}`]))
    expect(table).toEqual({
      art: 'short personal',
      wattwiller: 'full client',
      askar: 'full client',
      'brasserie-licorne': 'full client',
      salpa: 'short client',
      'our-future': 'full personal+engineering',
      filedrop: 'full engineering',
      'epic-saas': 'row engineering',
      grilli: 'row archive',
    })
    expect(pages.every((p) => p.template !== 'row')).toBe(true)
  })

  it('link every public project to its live site', () => {
    for (const p of projects) {
      if (p.slug === 'our-future') expect(p.url, 'private app').toBeNull()
      else expect(p.url, p.slug).toMatch(/^https:\/\//)
    }
  })

  it('have text in every language, and alt text on every image', () => {
    for (const p of projects) {
      for (const lang of locales) {
        expect(p.role[lang], p.slug).not.toBe('')
        expect(p.summary[lang], p.slug).not.toBe('')
        for (const m of p.media) expect(m.alt[lang], m.src).not.toBe('')
      }
    }
  })

  it('date their content', () => {
    for (const p of projects) expect(Number.isNaN(Date.parse(p.updated)), p.slug).toBe(false)
  })
})

describe('figures', () => {
  it('each carry a source', () => {
    for (const f of allFigures) {
      expect(['cv-2026-12', 'case-study', 'decision']).toContain(f.source.doc)
      expect(f.source.at.trim()).not.toBe('')
    }
  })

  it('are formatted for each language', () => {
    const rows = projects.find((p) => p.slug === 'brasserie-licorne')!.figures[0]
    expect(formatFigure(rows, 'en')).toBe('50,000+')
    expect(formatFigure(rows, 'fr')).toBe('50 000+')
    const share = projects.find((p) => p.slug === 'askar')!.figures[0]
    expect(formatFigure(share, 'en')).toBe('40–60%')
    expect(formatFigure(share, 'fr')).toBe('40–60 %')
  })

  it('keep the three stats of D-007', () => {
    expect(stats.map((s) => formatFigure(s, 'en'))).toEqual(['4', '~60', '9'])
  })
})

describe('case studies', () => {
  it('exist for every full-template project, and only for those', () => {
    const full = pages.filter((p) => p.template === 'full').map((p) => p.slug).sort()
    expect(caseStudies.map((c) => c.slug).sort()).toEqual(full)
  })

  it('have text in every language', () => {
    for (const c of caseStudies) {
      for (const lang of locales) {
        expect(c.brief[lang].length, c.slug).toBe(c.brief.en.length)
        for (const para of c.brief[lang]) expect(para.trim(), c.slug).not.toBe('')
        expect(c.forWho[lang].trim(), c.slug).not.toBe('')
        for (const point of [...c.craft, ...c.engineering, ...c.leftOut]) {
          expect(point.title[lang].trim(), c.slug).not.toBe('')
          expect(point.body[lang].trim(), c.slug).not.toBe('')
          if (point.code) expect(point.code.note[lang].trim(), c.slug).not.toBe('')
        }
      }
    }
  })
})

describe('the Index', () => {
  it('counts each filter, and each row once under All', () => {
    expect(filterCounts()).toEqual({ all: 17, client: 4, personal: 2, engineering: 3, lab: 8, archive: 1 })
  })

  it('groups the projects by year, newest first, the Proofs in their order', () => {
    expect(byYear().map((g) => [g.year, g.entries.map((p) => p.slug)])).toEqual([
      [2026, ['askar', 'our-future', 'donut', 'flow-globe', 'flow-field', 'ascii-fluid', 'physics-particles', 'piano', 'ink-diffusion', 'typeset']],
      [2025, ['brasserie-licorne', 'salpa', 'filedrop']],
      [2024, ['wattwiller', 'art']],
      [2023, ['epic-saas', 'grilli']],
    ])
  })
})

describe('the Errata', () => {
  it('are the brief’s four, in its order', () => {
    expect(errata.map((e) => e.id)).toEqual(['deleted-lines', 'decorative-map', 'lazymotion', 'security-test'])
  })

  it('mark a phrase of their title, in every language', () => {
    for (const e of errata)
      for (const lang of locales) {
        const [, phrase] = splitTitle(e, lang)
        expect(phrase, `${e.id} ${lang}`).toBe(e.mark.phrase[lang])
        for (const step of ['thought', 'happened', 'learned'] as const) expect(e[step][lang].length, `${e.id} ${step} ${lang}`).toBeGreaterThan(0)
      }
  })

  it('link to a case study or a Lab note that exists', () => {
    for (const e of errata) {
      if (e.source === 'case') expect(caseStudies.map((c) => `/work/${c.slug}`)).toContain(e.href)
      else expect(notes.map((n) => `/lab#${n.id}`)).toContain(e.href)
    }
  })
})
