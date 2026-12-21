import { describe, expect, it } from 'vitest'
import { getDictionary, locales } from '@/lib/i18n'
import { haversineKm } from '@/lib/geo/distance'
import { cities, milestones, routeKm } from './route'

describe('route', () => {
  it('shows the distance the module computes', () => {
    expect(routeKm).toBe(Math.round(haversineKm(cities.strasbourg, cities.hanoi)))
  })

  it('lists the milestones in order, each once, each from the CV', () => {
    const keys = milestones.map((m) => m.year * 12 + (m.month ?? 1))
    expect(keys).toEqual([...keys].sort((a, b) => a - b))
    expect(new Set(milestones.map((m) => m.id)).size).toBe(milestones.length)
    for (const m of milestones) expect(m.source.doc).toBe('cv-2026-12')
  })

  it('has words for every milestone and place, in every language', () => {
    for (const lang of locales) {
      const t = getDictionary(lang).route
      for (const m of milestones) {
        expect(t.milestones[m.id].title, `${lang} ${m.id}`).toBeTruthy()
        expect(t.places[m.place], `${lang} ${m.place}`).toBeTruthy()
      }
    }
  })

  it('has no dashes in its copy', () => {
    for (const lang of locales) expect(JSON.stringify(getDictionary(lang).route)).not.toMatch(/[—–]/)
  })
})
