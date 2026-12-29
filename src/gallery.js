import * as T from 'three'
import { gallery, parallelPath, roofHalf, roofOffset, bankOffset } from './map.js'
import { canvas } from './art.js'

const red = 0xb53b2f,
  beam = 0x94342a,
  shadow = 0x712e28,
  rim = 0xf4efe0
const half = roofHalf,
  deck = roofOffset - half,
  eave = 3.13,
  ridge = 3.65
const post = half - 0.4

// Tile flutes run from the ridge down to the eaves. The pattern wraps by distance, even on bends.
function roofing() {
  const map = canvas(256, 256, (c, w, h) => {
    c.fillStyle = '#468759'
    c.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 32) {
      const roll = c.createLinearGradient(x, 0, x + 32, 0)
      for (const [at, color] of [
        [0, '#315e47'],
        [0.1, '#3e7856'],
        [0.26, '#77a866'],
        [0.37, '#4e8b58'],
        [0.54, '#356e51'],
        [0.71, '#477f56'],
        [1, '#56935e'],
      ])
        roll.addColorStop(at, color)
      c.fillStyle = roll
      c.fillRect(x, 0, 32, h)
    }
    for (let y = 0; y < h; y += 32) {
      c.fillStyle = '#1f432954'
      c.fillRect(0, y, w, 1.8)
      c.fillStyle = '#f7ffe61a'
      c.fillRect(0, y + 2, w, 2)
    }
  })
  map.wrapS = T.RepeatWrapping
  return map
}

// Sweep all the cross-sections over shared stations so there are no gaps on the inside bend.
// Separate near and far faces, with continuous fascia, eaves, gutters and joint covers.
export function galleryWalk(parent, k) {
  const pos = [],
    colors = [],
    geometry = new T.BufferGeometry(),
    normals = []
  const paths = new Map()
  const path = (d) => {
    if (!paths.has(d)) paths.set(d, parallelPath(gallery, d))
    return paths.get(d)
  }
  const vertex = (i, d, h) => {
    const [x, z] = path(d)[i]
    return [x, h, z]
  }
  const point = new T.Vector3(),
    origin = new T.Vector3(),
    tangent = new T.Vector3(),
    shade = new T.Color()
  function band(x1, y1, x2, y2, color) {
    shade.setHex(color)
    for (let i = 1; i < gallery.length; i++) {
      const a = vertex(i - 1, x1, y1),
        b = vertex(i, x1, y1),
        c = vertex(i - 1, x2, y2),
        d = vertex(i, x2, y2)
      point.fromArray(b).sub(origin.fromArray(a)).cross(tangent.fromArray(c).sub(origin)).normalize()
      for (const p of [a, b, c, c, b, d]) {
        pos.push(...p)
        colors.push(shade.r, shade.g, shade.b)
        normals.push(point.x, point.y, point.z)
      }
    }
  }
  function beamAlong(x, y, width, h, color) {
    const l = x - width * 0.5,
      r = x + width * 0.5,
      top = y + h * 0.5,
      bottom = y - h * 0.5
    band(l, top, r, top, color)
    band(r, top, r, bottom, color)
    band(r, bottom, l, bottom, color)
    band(l, bottom, l, top, color)
    // Seal the exposed ends of the parapet and trim without protruding into the entry.
    for (const i of [0, gallery.length - 1]) {
      const a = vertex(i, l, top),
        b = vertex(i, r, top),
        c = vertex(i, l, bottom),
        d = vertex(i, r, bottom)
      point.fromArray(b).sub(origin.fromArray(a)).cross(tangent.fromArray(c).sub(origin)).normalize()
      for (const p of [a, b, c, c, b, d]) {
        pos.push(...p)
        colors.push(shade.r, shade.g, shade.b)
        normals.push(point.x, point.y, point.z)
      }
    }
  }
  const distance = [0]
  for (let i = 1; i < gallery.length; i++) {
    const [x, z] = gallery[i],
      [a, b] = gallery[i - 1]
    distance.push(distance.at(-1) + Math.hypot(x - a, z - b))
  }
  const length = distance.at(-1),
    bays = Math.round(length / 4.25)
  // Use equal spans instead of the variable tessellation of the road spline.
  function station(offset, n) {
    const d = (length * n) / bays
    let i = 1
    while (i < distance.length - 1 && distance[i] < d) i++
    const t = (d - distance[i - 1]) / (distance[i] - distance[i - 1])
    const [x, z] = path(offset)[i - 1],
      [a, b] = path(offset)[i]
    return [x + (a - x) * t, z + (b - z) * t, Math.atan2(a - x, b - z)]
  }
  const roofPos = [],
    roofUv = []
  band(-deck, 0.026, deck, 0.026, 0xccc4b7)
  for (let n = 0; n <= bays; n++) {
    const [x, z, yaw] = station(0, n)
    k.frame(x, z, yaw)
    k.box(0, 0.027, 0, deck * 2, 0.006, 0.014, 0xb4ada0)
  }
  k.frame()
  for (const side of [-1, 1]) {
    const mid = side * roofOffset
    // Shallow pitched canopy with a narrow pale ridge and unbroken eaves.
    for (const s of [-1, 1]) {
      const edge = mid + s * half
      for (let i = 1; i < gallery.length; i++) {
        for (const [j, v] of [
          [i - 1, 0],
          [i, 0],
          [i - 1, 1],
          [i - 1, 1],
          [i, 0],
          [i, 1],
        ]) {
          roofPos.push(...vertex(j, v ? edge : mid, v ? eave : ridge))
          roofUv.push(distance[j] / 1.36, v)
        }
      }
      band(mid, ridge - 0.063, edge, eave - 0.063, 0xe8e5cd)
      beamAlong(edge, eave - 0.038, 0.072, 0.123, rim)
      beamAlong(edge, eave + 0.025, 0.087, 0.036, 0x356850)
      beamAlong(mid + s * post, eave - 0.072, 0.159, 0.2, beam)
      beamAlong(mid + s * post, eave - 0.172, 0.179, 0.04, shadow)
      beamAlong(mid + s * 0.67, ridge - 0.314, 0.082, 0.085, 0xa76c4f)
    }
    beamAlong(mid, ridge + 0.012, 0.156, 0.079, 0xe7e8c8)
    beamAlong(mid, ridge - 0.137, 0.12, 0.15, beam)
    // A low parapet caps the retaining wall. No guardrail between walkers and the road.
    const outer = side * (bankOffset - 0.33)
    beamAlong(outer, 0.168, 0.77, 0.36, 0xaaa59d)
    beamAlong(outer, 0.355, 0.79, 0.074, 0xd4cfc2)
    beamAlong(outer, 0.633, 0.29, 0.51, 0xb0a89f)
    beamAlong(outer, 0.913, 0.38, 0.085, 0xe5decd)
    beamAlong(side * deck, 0.03, 0.14, 0.048, 0xa89786)
    beamAlong(side * (deck + 0.15), 0.033, 0.16, 0.046, 0xd5b79c)
    for (let i = 1; i < gallery.length; i++) {
      const [x, z] = path(outer)[i],
        [a, b] = path(outer)[i - 1]
      k.frame((x + a) / 2, (z + b) / 2, Math.atan2(x - a, z - b))
      k.block(0, 0, 0.66, Math.hypot(x - a, z - b) + 0.08, 0.96)
    }
    for (let n = 0; n <= bays; n++) {
      const end = n === 0 || n === bays
      const [x, z, yaw] = station(mid, n)
      k.frame(x, z, yaw)
      for (const s of [-1, 1]) {
        const dx = s * post
        k.cyl(dx, 1.555, 0, 0.208, 3.11, 0.208, red)
        k.cyl(dx, 0.094, 0, 0.264, 0.188, 0.264, 0x8e362d)
        k.cyl(dx, 2.932, 0, 0.254, 0.102, 0.254, beam)
        k.block(dx, 0, 0.222, 0.222, eave)
        k.ao(dx, 0, 1.22, 1.17, 0.062)
        k.beam([0, ridge - 0.126, 0], [s * half, eave - 0.125, 0], 0.106, beam, 'box')
        if (end) k.beam([0, ridge - 0.034, 0], [s * half, eave - 0.031, 0], 0.152, rim, 'box')
      }
      k.box(0, 3.056, 0, 2 * post + 0.18, 0.149, 0.155, beam)
      k.box(0, 3.299, 0, 0.104, 0.35, 0.114, shadow)
    }
    k.frame()
  }
  const panels = new T.BufferGeometry()
  panels.setAttribute('position', new T.Float32BufferAttribute(roofPos, 3))
  panels.setAttribute('uv', new T.Float32BufferAttribute(roofUv, 2))
  panels.computeVertexNormals()
  const tiles = new T.Mesh(panels, new T.MeshLambertMaterial({ map: roofing(), side: T.DoubleSide }))
  tiles.castShadow = tiles.receiveShadow = true
  tiles.name = '长廊双坡绿顶'
  parent.add(tiles)
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.receiveShadow = mesh.castShadow = true
  mesh.name = '体育馆长廊'
  parent.add(mesh)
}
