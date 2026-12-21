import { describe, expect, it } from 'vitest'
import { EARTH_MEAN_RADIUS_KM, greatCircle, greatCirclePoint, haversineKm } from './distance'
import { drawRoute, MAX_ROUTE_POINTS } from './route'

const strasbourg = { lat: 48.5833, lon: 7.75 }
const hanoi = { lat: 21.0283, lon: 105.8542 }

describe('haversineKm', () => {
  it('is zero from a point to itself', () => {
    expect(haversineKm(hanoi, hanoi)).toBe(0)
  })

  it('gives a degree of the equator as 2πR / 360', () => {
    expect(haversineKm({ lat: 0, lon: 0 }, { lat: 0, lon: 1 })).toBeCloseTo((2 * Math.PI * EARTH_MEAN_RADIUS_KM) / 360, 6)
  })

  it('gives half the circumference between antipodes', () => {
    expect(haversineKm({ lat: 10, lon: 20 }, { lat: -10, lon: -160 })).toBeCloseTo(Math.PI * EARTH_MEAN_RADIUS_KM, 3)
  })

  it('gives a pole-to-equator quarter circle', () => {
    expect(haversineKm({ lat: 90, lon: 0 }, { lat: 0, lon: 123 })).toBeCloseTo((Math.PI / 2) * EARTH_MEAN_RADIUS_KM, 6)
  })

  it('is symmetric', () => {
    expect(haversineKm(strasbourg, hanoi)).toBe(haversineKm(hanoi, strasbourg))
  })

  // Reference: 8,841 km, the great-circle distance between the city centres
  // on the mean sphere (PRD: "≈ 8 840 km en haversine avec le rayon moyen").
  it('puts Strasbourg 8,841 km from Hanoi', () => {
    expect(Math.round(haversineKm(strasbourg, hanoi))).toBe(8841)
  })

  it('Paris to London is about 344 km', () => {
    expect(haversineKm({ lat: 48.8566, lon: 2.3522 }, { lat: 51.5074, lon: -0.1278 })).toBeCloseTo(343.6, 0)
  })
})

describe('great circle', () => {
  it('starts at a and ends at b', () => {
    const start = greatCirclePoint(strasbourg, hanoi, 0)
    const end = greatCirclePoint(strasbourg, hanoi, 1)
    expect(start.lat).toBeCloseTo(strasbourg.lat, 9)
    expect(start.lon).toBeCloseTo(strasbourg.lon, 9)
    expect(end.lat).toBeCloseTo(hanoi.lat, 9)
    expect(end.lon).toBeCloseTo(hanoi.lon, 9)
  })

  it('splits the distance evenly', () => {
    const pts = greatCircle(strasbourg, hanoi, 8)
    const legs = pts.slice(1).map((p, i) => haversineKm(pts[i], p))
    for (const leg of legs) expect(leg).toBeCloseTo(haversineKm(strasbourg, hanoi) / 8, 6)
  })

  it('bends north of the straight line on the map, as great circles do', () => {
    const mid = greatCirclePoint(strasbourg, hanoi, 0.5)
    expect(mid.lat).toBeGreaterThan((strasbourg.lat + hanoi.lat) / 2)
  })

  it('refuses a curve with no segment', () => {
    expect(() => greatCircle(strasbourg, hanoi, 0)).toThrow(RangeError)
  })
})

describe('drawRoute', () => {
  const drawing = drawRoute(strasbourg, hanoi)

  it(`keeps the line under ${MAX_ROUTE_POINTS} points`, () => {
    expect(drawing.points.length).toBeLessThanOrEqual(MAX_ROUTE_POINTS)
    expect(drawing.d.match(/[ML]/g)?.length).toBe(drawing.points.length)
    expect(() => drawRoute(strasbourg, hanoi, { segments: MAX_ROUTE_POINTS })).toThrow(RangeError)
  })

  it('runs from Strasbourg on the left to Hanoi on the right, inside the frame', () => {
    const [first, last] = [drawing.points[0], drawing.points[drawing.points.length - 1]]
    expect(first[0]).toBeLessThan(last[0])
    // Hanoi is far south of Strasbourg: lower on the drawing.
    expect(last[1]).toBeGreaterThan(first[1])
    for (const [x, y] of drawing.points) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(drawing.width)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(drawing.height)
    }
  })
})
