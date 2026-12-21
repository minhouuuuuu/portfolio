import { greatCircle, type LatLon } from './distance'

// The drawing of the Route (BRIEF §06): one great-circle line on a minimal
// projection, and a faint graticule behind it. No coastline: the old site's
// decorative map cost 1,881 SVG nodes and most of its blocking time (AUDIT),
// so the whole figure stays a handful of elements and the line at most
// MAX_ROUTE_POINTS points.

/** Most points the route line may have (BRIEF §06: ≤ 200 nodes). */
export const MAX_ROUTE_POINTS = 200

export interface RouteDrawing {
  width: number
  height: number
  /** The line, as an SVG path. */
  d: string
  /** Its points in the SVG's units, first to last. */
  points: readonly (readonly [number, number])[]
  /** Every `step`° of latitude and longitude across the frame, one path. */
  graticule: string
}

export interface DrawOptions {
  /** Straight pieces along the curve. */
  segments?: number
  /** Width of the drawing in SVG units; the height follows the projection. */
  width?: number
  /** Margin around the line, as a share of its extent. */
  pad?: number
  /** Graticule spacing, degrees. */
  step?: number
}

const round = (n: number) => Math.round(n * 10) / 10

/**
 * The great circle from `a` to `b` on an equirectangular projection whose
 * standard parallel is the middle of the frame, so shapes near the route keep
 * roughly their proportions. Longitudes are taken as they come: the route
 * must not cross the antimeridian (Strasbourg to Hanoi doesn't).
 */
export function drawRoute(a: LatLon, b: LatLon, { segments = 64, width = 1000, pad = 0.1, step = 10 }: DrawOptions = {}): RouteDrawing {
  if (segments + 1 > MAX_ROUTE_POINTS) throw new RangeError(`at most ${MAX_ROUTE_POINTS} points`)
  const curve = greatCircle(a, b, segments)

  const lats = curve.map((p) => p.lat)
  const lons = curve.map((p) => p.lon)
  let [south, north] = [Math.min(...lats), Math.max(...lats)]
  let [west, east] = [Math.min(...lons), Math.max(...lons)]
  const padLat = (north - south) * pad
  const padLon = (east - west) * pad
  south -= padLat
  north += padLat
  west -= padLon
  east += padLon

  const k = Math.cos((((north + south) / 2) * Math.PI) / 180)
  const scale = width / ((east - west) * k)
  const height = round((north - south) * scale)
  const project = (p: LatLon) => [round((p.lon - west) * k * scale), round((north - p.lat) * scale)] as const

  const points = curve.map(project)
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')

  const lines: string[] = []
  for (let lon = Math.ceil(west / step) * step; lon <= east; lon += step) {
    const [x] = project({ lat: north, lon })
    lines.push(`M${x} 0V${height}`)
  }
  for (let lat = Math.ceil(south / step) * step; lat <= north; lat += step) {
    const [, y] = project({ lat, lon: west })
    lines.push(`M0 ${y}H${width}`)
  }

  return { width, height, d, points, graticule: lines.join('') }
}
