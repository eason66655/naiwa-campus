import { stairLevel } from './map.js'
// Local XZ survey sketch, in game metres. Heights are art estimates from the campus panoramas.
// Each row gives z, start and end of the grass bank, western terrace, eastern terrace.
// Steps face northeast. Keep the southeast and northwest edges as continuous ramps.
export const amphitheatre = { x: 473, z: -143, r: 13.5, depth: 6, count: 12, low: 5.1, high: 7.38 }
const rows = [
  [-312, 378, 444, 0, 0],
  [-286, 378, 444, 5.1, 5.1],
  [-235, 378, 444, 5.1, 5.1],
  [-232, 378, 444, 5.1, 5.1],
  [-224, 345, 377, 5.1, 5.1],
  [-211, 338, 374, 5.1, 5.1],
  [-207, 332, 374, 5.1, 5.1],
  [-173, 321, 374, 5.1, 5.1],
  [-168, 319, 352, 5.63, 5.1],
  [-161, 319, 352, 6.36, 5.1],
  [-147, 319, 347, 7.38, 5.1],
  ...Array.from({ length: 14 }, (_, i) => [-143 + i * 1.5, 316 - i * 0.6, 347, 7.38, 5.1]),
  [-120, 307, 347, 7.38, 5.1],
  [-111, 305, 347, 7.38, 6.57],
  [-105, 302, 339, 7.38, 7.38],
  [-86, 298, 331, 7.38, 7.38],
  [-46, 298, 331, 7.38, 7.38],
  [-38, 298, 331, 6.94, 6.4],
  [-25, 298, 322, 6.4, 6.4],
  [37, 298, 322, 6.4, 6.4],
  [51, 298, 322, 5, 3.7],
  [112, 298, 322, 0, 0],
]
const X = [
  296,
  298,
  302,
  307,
  314,
  319,
  322,
  327,
  331,
  333,
  339,
  345,
  347,
  348,
  350,
  352,
  363,
  374,
  377,
  378,
  410,
  428,
  430,
  436,
  440,
  444,
  448,
  450,
  ...Array.from({ length: 14 }, (_, i) => 453.5 + 1.5 * i),
  479,
  487,
  495,
  498,
  508,
  577,
  580,
  582,
  603,
  681,
]
const Z = rows.map((r) => r[0])
const clamp = (t) => Math.min(1, Math.max(0, t))
const heights = rows.map(([z, foot, top, west, east]) =>
  X.map((x) => {
    const slope = clamp((x - foot) / (top - foot))
    const a = amphitheatre
    const radius = Math.hypot(Math.max(0, a.x - x), Math.max(0, z - a.z))
    const radial = clamp((radius - a.r) / a.depth)
    const bench = east + (west - east) * radial * clamp((495 - x) / 16)
    // Keep the eastern corner on its own pad, clear of the stair court.
    const far = z >= -133 && z <= -86 ? clamp((x - 580) / 2) : 0
    return ((1 - far) * bench + far * 6.8) * slope * clamp((681 - x) / 78)
  }),
)
function cell(axis, x) {
  let i = 0
  while (i < axis.length - 2 && axis[i + 1] < x) i++
  return i
}
export function elevation(x, z) {
  if (x <= X[0] || z <= Z[0] || x >= X.at(-1) || z >= Z.at(-1)) return 0
  const i = cell(X, x),
    j = cell(Z, z),
    a = heights[j],
    b = heights[j + 1]
  const u = (x - X[i]) / (X[i + 1] - X[i]),
    v = (z - Z[j]) / (Z[j + 1] - Z[j])
  return (1 - Math.max(u, v)) * a[i] + Math.min(u, v) * b[i + 1] + (u > v ? (u - v) * a[i + 1] : (v - u) * b[i])
}

export function grade(x, z, yaw) {
  const dx = Math.sin(yaw) * 0.65,
    dz = Math.cos(yaw) * 0.65
  return Math.atan2(
    elevation(x + dx, z + dz) -
      elevation(x - dx, z - dz) +
      stairLevel(x + dx, z + dz, true) -
      stairLevel(x - dx, z - dz, true),
    1.3,
  )
}

// Split only at the terrain facets. UVs and pavement thickness interpolate at every cut,
// so thin stripes, asphalt, kerbs and grass stay parallel even across long diagonal roads.
function split(poly, dist) {
  const low = [],
    high = []
  let a = poly.at(-1),
    da = dist(a)
  for (const b of poly) {
    const db = dist(b)
    if (da * db < 0) {
      const t = da / (da - db),
        p = a.map((n, i) => n + t * (b[i] - n))
      low.push(p)
      high.push(p)
    }
    if (db <= 0) low.push(b)
    if (db >= 0) high.push(b)
    a = b
    da = db
  }
  return [low, high]
}
function strips(poly, axis, k, draw) {
  const coords = poly.map((p) => p[k])
  const lo = Math.min(...coords),
    hi = Math.max(...coords)
  for (const value of axis) {
    if (value <= lo || value >= hi) continue
    const [a, b] = split(poly, (p) => p[k] - value)
    if (a.length >= 3) draw(a)
    poly = b
  }
  if (poly.length >= 3) draw(poly)
}
export function drape(geo) {
  const { position, uv } = geo.attributes,
    idx = geo.index?.array
  const pos = [],
    tex = []
  function emit(poly) {
    for (let i = 2; i < poly.length; i++) {
      for (const [x, y, z, u, v] of [poly[0], poly[i - 1], poly[i]]) {
        pos.push(x, y + elevation(x, z), z)
        tex.push(u, v)
      }
    }
  }
  for (let i = 0; i < (idx?.length ?? position.count); i += 3) {
    const tri = [0, 1, 2].map((n) => {
      const j = idx ? idx[i + n] : i + n
      return [position.getX(j), position.getY(j), position.getZ(j), uv.getX(j), uv.getY(j)]
    })
    if (
      tri.every((p) => p[0] <= X[0]) ||
      tri.every((p) => p[2] <= Z[0]) ||
      tri.every((p) => p[2] >= Z.at(-1)) ||
      tri.every((p) => p[0] >= X.at(-1))
    ) {
      emit(tri)
      continue
    }
    strips(tri, X, 0, (col) =>
      strips(col, Z, 2, (poly) => {
        const x = poly.reduce((n, p) => n + p[0], 0) / poly.length,
          z = poly.reduce((n, p) => n + p[2], 0) / poly.length
        if (x < X[0] || x > X.at(-1) || z < Z[0] || z > Z.at(-1)) return emit(poly)
        const a = cell(X, x),
          b = cell(Z, z)
        for (const part of split(
          poly,
          (p) => (p[0] - X[a]) * (Z[b + 1] - Z[b]) - (p[2] - Z[b]) * (X[a + 1] - X[a]),
        ))
          emit(part)
      }),
    )
  }
  geo.setIndex(null)
  geo.deleteAttribute('normal')
  geo.setAttribute('position', new position.constructor(pos, 3))
  geo.setAttribute('uv', new uv.constructor(tex, 2))
  geo.computeVertexNormals()
  return geo
}
// The slopes remain continuous under the steps. Match the local walking height to each tread.
export const stairs = [
  { start: 321, end: 345, z: -128, count: 36 },
  { start: 339, end: 373, z: -188, count: 24 },
]
export function treadHeight(stair, i) {
  const x = stair.start + ((stair.end - stair.start) * (i + 1)) / stair.count
  return elevation(x, stair.z) + 0.074
}
export function walkingLevel(x, z) {
  const rise = stairLevel(x, z)
  if (rise) return rise + elevation(x, z)
  const base = elevation(x, z)
  const a = amphitheatre
  if (x <= a.x && z >= a.z) {
    const u = (Math.hypot(a.x - x, z - a.z) - a.r) / a.depth
    if (u >= 0 && u < 1) {
      const angle = Math.atan2(z - a.z, a.x - x)
      const stride = Math.min(angle, Math.PI / 2 - angle) < (Math.PI * 9) / 168 ? 1 : 2
      return a.low + 0.045 + (stride * (1 + Math.floor((u * a.count) / stride)) * (a.high - a.low)) / a.count
    }
  }
  for (const st of stairs)
    if (Math.abs(z - st.z) < 2.07 && x >= st.start && x < st.end) {
      const i = Math.min(st.count - 1, Math.floor(((x - st.start) * st.count) / (st.end - st.start)))
      return Math.max(base, treadHeight(st, i))
    }
  return base
}
