// Exact euclidean distance transform (Felzenszwalb & Huttenlocher, "Distance
// Transforms of Sampled Functions", 2012), turned into a signed field the way
// tiny-sdf does: antialiased coverage moves the edge by less than a pixel.
//
// No DOM, no imports: this file also runs inside a Web Worker.

const INF = 1e20

/**
 * Signed distance, in pixels, from each pixel centre to the glyph edge:
 * negative inside (coverage above 0.5), positive on the paper. A pixel half
 * covered sits on the edge at 0. On a hard edge the two pixels on either side
 * read -1 and +1, so the zero crossing falls between them.
 */
export function signedDistanceField(alpha: ArrayLike<number>, width: number, height: number): Float32Array {
  const n = width * height
  const outer = new Float64Array(n)
  const inner = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const a = alpha[i]
    outer[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, 0.5 - a) ** 2
    inner[i] = a >= 1 ? INF : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2
  }

  const size = Math.max(width, height)
  const f = new Float64Array(size)
  const z = new Float64Array(size + 1)
  const v = new Uint32Array(size)
  const d = new Float64Array(size)
  transform2d(outer, width, height, f, z, v, d)
  transform2d(inner, width, height, f, z, v, d)

  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) out[i] = Math.sqrt(outer[i]) - Math.sqrt(inner[i])
  return out
}

/** Squared distance transform in place: columns, then rows. */
function transform2d(
  grid: Float64Array,
  width: number,
  height: number,
  f: Float64Array,
  z: Float64Array,
  v: Uint32Array,
  d: Float64Array,
) {
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) f[y] = grid[y * width + x]
    transform1d(f, height, z, v, d)
    for (let y = 0; y < height; y++) grid[y * width + x] = d[y]
  }
  for (let y = 0; y < height; y++) {
    const row = y * width
    for (let x = 0; x < width; x++) f[x] = grid[row + x]
    transform1d(f, width, z, v, d)
    for (let x = 0; x < width; x++) grid[row + x] = d[x]
  }
}

/** Lower envelope of the parabolas rooted at each sample of `f`. */
function transform1d(f: Float64Array, n: number, z: Float64Array, v: Uint32Array, d: Float64Array) {
  let k = 0
  v[0] = 0
  z[0] = -INF
  z[1] = INF
  for (let q = 1; q < n; q++) {
    let s: number
    do {
      const r = v[k]
      s = (f[q] - f[r] + q * q - r * r) / (2 * q - 2 * r)
    } while (s <= z[k] && --k > -1)
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }
  k = 0
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++
    const r = v[k]
    d[q] = (q - r) * (q - r) + f[r]
  }
}
