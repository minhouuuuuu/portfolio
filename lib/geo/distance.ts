// Distances on the globe, for the Route (BRIEF §06). The km shown on the
// home come from here, computed from coordinates, never typed in.

export interface LatLon {
  /** Degrees north. */
  lat: number
  /** Degrees east. */
  lon: number
}

/** Mean radius of the Earth, km (IUGG, R1 of the GRS 80 ellipsoid). */
export const EARTH_MEAN_RADIUS_KM = 6371.0088

const rad = (deg: number) => (deg * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

/**
 * Great-circle distance between two points, km, by the haversine formula on
 * a sphere of the mean radius. The sphere is off by up to 0.5 % from the
 * ellipsoid, which is far below what a counter in whole km can show.
 */
export function haversineKm(a: LatLon, b: LatLon, radius = EARTH_MEAN_RADIUS_KM): number {
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  // min() keeps rounding from pushing asin past its domain near antipodes.
  return 2 * radius * Math.asin(Math.min(1, Math.sqrt(h)))
}

/**
 * The point a fraction `f` of the way from `a` to `b` along the great circle
 * (spherical interpolation). f = 0 gives a, f = 1 gives b.
 */
export function greatCirclePoint(a: LatLon, b: LatLon, f: number): LatLon {
  const d = haversineKm(a, b, 1)
  if (d === 0) return { ...a }
  const sa = Math.sin((1 - f) * d) / Math.sin(d)
  const sb = Math.sin(f * d) / Math.sin(d)
  const [lat1, lon1, lat2, lon2] = [rad(a.lat), rad(a.lon), rad(b.lat), rad(b.lon)]
  const x = sa * Math.cos(lat1) * Math.cos(lon1) + sb * Math.cos(lat2) * Math.cos(lon2)
  const y = sa * Math.cos(lat1) * Math.sin(lon1) + sb * Math.cos(lat2) * Math.sin(lon2)
  const z = sa * Math.sin(lat1) + sb * Math.sin(lat2)
  return { lat: deg(Math.atan2(z, Math.hypot(x, y))), lon: deg(Math.atan2(y, x)) }
}

/** `segments + 1` points along the great circle, both ends included. */
export function greatCircle(a: LatLon, b: LatLon, segments: number): LatLon[] {
  if (!Number.isInteger(segments) || segments < 1) throw new RangeError('segments must be a positive integer')
  return Array.from({ length: segments + 1 }, (_, i) => greatCirclePoint(a, b, i / segments))
}
