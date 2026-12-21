import { haversineKm, type LatLon } from '@/lib/geo/distance'
import type { Source } from './projects'

// The Route (BRIEF §06): the two cities, and the milestones between them as
// the CV of December 2026 gives them. Dates and places only; the words are in
// lib/i18n (route.milestones). Nothing here may be added without a line of the
// CV behind it (D-007).

export type PlaceId = 'strasbourg' | 'hanoi' | 'france'

export interface City extends LatLon {
  timeZone: string
}

/** City centres, from the cities' published coordinates (48°35′N 7°45′E, 21°01′42″N 105°51′15″E). */
export const cities = {
  strasbourg: { lat: 48.5833, lon: 7.75, timeZone: 'Europe/Paris' },
  hanoi: { lat: 21.0283, lon: 105.8542, timeZone: 'Asia/Ho_Chi_Minh' },
} as const satisfies Record<'strasbourg' | 'hanoi', City>

/** Strasbourg to Hanoi as the crow flies, whole km. Computed, never typed. */
export const routeKm = Math.round(haversineKm(cities.strasbourg, cities.hanoi))

export interface Milestone {
  id: 'mmi' | 'bdr' | 'viettel' | 'izhak' | 'hanoi'
  /** When it started: a year, and a month (1-12) when the CV gives one. */
  year: number
  month?: number
  /** Where. BDR Thermea's line of the CV names the country only. */
  place: PlaceId
  /** The clock it runs on. */
  zone: 'strasbourg' | 'hanoi'
  source: Source
}

export const milestones: readonly Milestone[] = [
  {
    id: 'mmi',
    year: 2021,
    month: 9,
    place: 'strasbourg',
    zone: 'strasbourg',
    source: { doc: 'cv-2026-12', at: 'Education: BUT MMI, University of Strasbourg, Sept 2021 - Sept 2024' },
  },
  {
    id: 'bdr',
    year: 2022,
    month: 9,
    place: 'france',
    zone: 'strasbourg',
    source: { doc: 'cv-2026-12', at: 'BDR Thermea France, Sept 2022 - July 2024' },
  },
  {
    id: 'viettel',
    year: 2024,
    month: 4,
    place: 'hanoi',
    zone: 'hanoi',
    source: { doc: 'cv-2026-12', at: 'Viettel Network, Hanoi, Apr - May 2024' },
  },
  {
    id: 'izhak',
    year: 2024,
    month: 9,
    place: 'strasbourg',
    zone: 'strasbourg',
    source: { doc: 'cv-2026-12', at: 'Izhak Interact, Strasbourg, Sept 2024 - Sept 2026; Ynov Strasbourg, Sept 2024 - Oct 2026' },
  },
  {
    id: 'hanoi',
    year: 2026,
    place: 'hanoi',
    zone: 'hanoi',
    source: { doc: 'cv-2026-12', at: 'header: Based in Hanoi - available immediately' },
  },
]
