import { courtRoof } from './map.js'
import * as T from 'three'
import { amphitheatre as court, elevation } from './relief.js'
import { tree, flowers, bench } from './garden.js'
const cream = 0xf0e3d1,
  steel = 0x475458

// Stone seating in the middle, smaller walkable treads on the two outer aisles.
function terraces(out, k) {
  const { x, z, r, depth, count, low, high } = court
  const vertices = [],
    colors = []
  const at = (theta, radius, y) => [x - radius * Math.cos(theta), y, z + radius * Math.sin(theta)]
  const face = (p, q, s, t, color) => {
    const c = new T.Color(color)
    for (const a of [p, s, q, p, t, s]) {
      vertices.push(...a)
      colors.push(c.r, c.g, c.b)
    }
  }
  const slices = 84
  for (let j = 0; j < slices; j++) {
    const a = ((j / slices) * Math.PI) / 2,
      b = (((j + 1) / slices) * Math.PI) / 2
    const end = j < 9 || j >= slices - 9
    for (let i = 0; i < count; i += end ? 1 : 2) {
      const R = r + (depth * i) / count,
        U = R + ((end ? 1 : 2) * depth) / count
      const y = low + 0.045 + ((i + (end ? 1 : 2)) * (high - low)) / count
      const plane = (m, n, h, col) => face(at(a, m, h), at(b, m, h), at(b, n, h), at(a, n, h), col)
      plane(R + 0.042, U, y, end ? 0xbd6346 : (j + i) % 4 ? 0xd5d2ca : 0xcccac3)
      plane(R, R + 0.042, y, end ? 0xf1ab70 : 0xaaa9a7)
      face(at(a, R, y - 0.433), at(b, R, y - 0.433), at(b, R, y), at(a, R, y), end ? 0x8e4736 : 0xa59f97)
      if (j === 0 || j === slices - 1) {
        const side = j === 0 ? a : b
        face(at(side, R, y), at(side, U, y), at(side, U, y - 0.26), at(side, R, y - 0.26), 0xa05242)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const stone = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  stone.receiveShadow = stone.castShadow = true
  out.add(stone)
  for (const radius of [5.75, 6.16]) {
    const ring = new T.Mesh(
      new T.RingGeometry(radius, radius + 0.138, 100),
      new T.MeshLambertMaterial({ color: 0x8a8582 }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.set(x, low + 0.024, z)
    ring.receiveShadow = true
    out.add(ring)
  }
  for (let j = 0; j < 6; j++) {
    const a = 0.195 + j * 0.203 + (j >= 3 ? 0.154 : 0)
    const X = x - 22.6 * Math.cos(a),
      Z = z + 22.6 * Math.sin(a)
    k.frame(X, Z, a)
    k.box(0, 0.134, 0, 3.2, 0.262, 4.21, cream)
    k.box(0, 0.276, 0, 2.97, 0.085, 3.98, 0x71954a)
    for (const d of [-0.89, 0.89]) {
      k.shape('crown', 0, 0.89, d, 2.43, 1.39, 2.37, 0x71384c, d)
      k.shape('crown', -0.26, 1.31, d, 1.67, 0.85, 1.72, 0x8c445f, d)
    }
    k.block(0, 0, 3.18, 4.21, 1.71)
  }
  k.frame()
  // Planters set onto individual treads leave the centre open.
  for (const a of [0.185, Math.PI / 2 - 0.185])
    for (let i = 0; i < 4; i++) {
      const rad = r + 0.75 + i * 1.5
      k.frame(x - rad * Math.cos(a), z + rad * Math.sin(a), a)
      k.level = low + 0.045 + ((i * 3 + 2) * (high - low)) / count
      k.box(0, 0.166, 0, 1.48, 0.75, 1.02, 0xbf5536)
      k.box(0, 0.546, 0, 1.52, 0.105, 1.1, 0xf29963)
      k.shape('crown', 0, 0.86, 0, 1.66, 0.88, 1.15, 0x87bb34)
      k.block(0, 0, 1.53, 1.05, 1.2)
    }
  k.level = undefined
  k.frame()
}

function planter(k, x, z, i) {
  const isTree = i % 2 === 0
  k.cyl(x, 0.16, z, 3.48, 0.32, 3.48, 0xc2b9aa)
  k.cyl(x, 0.346, z, 3.62, 0.123, 3.62, 0xf8ebd9)
  k.cyl(x, 0.409, z, 3.07, 0.054, 3.07, isTree ? 0x84543a : 0x76a343)
  k.ao(x, z, 5.2, 5.2)
  k.block(x, z, 2.88, 2.88, 0.45)
  if (isTree) {
    tree(k, x, z, 0.95 + (i % 3) * 0.063)
    k.cyl(x, 0.934, z, 0.457, 1.11, 0.457, 0xeee5cc)
    if (i % 4 === 2) flowers(k, x, z, 1.98, 1.98, 12, 0.46)
  } else {
    k.shape('crown', x, 1.036, z, 2.97, 1.95, 2.97, 0x80b338, i)
    k.shape('crown', x - 0.09, 1.46, z, 2.31, 1.34, 2.41, 0x9dcc35, i + 0.45)
  }
}
function globe(k, x, z) {
  k.cyl(x, 1.99, z, 0.105, 4, 0.105, steel)
  k.cyl(x, 0.51, z, 0.239, 1, 0.239, steel)
  k.cyl(x, 3.92, z, 0.354, 0.17, 0.354, steel)
  k.light(x, 4.3, z, 0.755, 0xfff3d8)
  k.block(x, z, 0.21, 0.21, 4.46)
}
function arcade(k) {
  // A low red-edged canopy along the north side of the sunken square.
  {
    const { start: x0, end: x1, z, y: h } = courtRoof
    const length = x1 - x0
    k.level = 0
    k.box((x0 + x1) / 2, h, z, length, 0.306, 3.4, 0x864538)
    for (const side of [-1, 1]) {
      k.box((x0 + x1) / 2, h - 0.249, z + side * 1.596, length, 0.35, 0.21, 0xc76246)
      k.box((x0 + x1) / 2, h + 0.185, z + side * 1.596, length, 0.087, 0.21, 0xe58c6c)
    }
    const n = 10
    for (let j = 0; j < n; j++) {
      const x = x0 + (j * length) / n,
        base = elevation(x, z)
      k.box(x, (base + h) / 2, z - 0.98, 0.382, h - base, 0.413, cream)
      k.box(x, h - 0.51, z, 0.38, 0.33, 3.25, cream)
      k.block(x, z - 0.98, 0.41, 0.42, h - base)
      k.box(x + (0.45 * length) / n, h - 0.19, z, 1.6, 0.085, 0.21, 0xfff9d4)
    }
    k.box(x1 - 0.42, (h + court.low) / 2, z - 0.98, 0.38, h - court.low, 0.41, cream)
    k.block(x1 - 0.42, z - 0.98, 0.42, 0.44, h - court.low)
    k.level = undefined
  }
}
export function parkedCar(k, x, z, col, heading = Math.PI / 2) {
  k.frame(x, z, heading)
  k.ao(0, 0, 3.63, 5.75)
  k.block(0, 0, 1.93, 4.46, 1.66)
  k.shape('round', 0, 0.683, 0, 1.94, 0.81, 4.46, col)
  k.shape('round', 0, 1.165, -0.254, 1.658, 0.699, 2.85, 0x3a5361)
  k.box(0, 1.531, -0.34, 1.48, 0.082, 2.15, col)
  for (let s of [-1, 1]) {
    k.box(s * 0.84, 1.22, -0.46, 0.058, 0.61, 0.113, col)
    k.box(s * 0.58, 0.813, 2.23, 0.54, 0.164, 0.031, 0xfff3ce)
    k.box(s * 0.58, 0.813, -2.23, 0.55, 0.18, 0.03, 0xbd2a1e)
    for (let a of [-1, 1]) {
      k.cyl(s * 0.92, 0.36, 1.39 * a, 0.721, 0.245, 0.721, 0x282f37, 0, 0, Math.PI / 2)
      k.cyl(s * 1.049, 0.36, 1.39 * a, 0.423, 0.034, 0.423, 0xb1bbc2, 0, 0, Math.PI / 2)
    }
  }
  k.frame()
}
export function residentialStreet(out, k) {
  terraces(out, k)
  arcade(k)
  for (const x of [470, 494])
    for (let i = 0; i < 8; i++) {
      const z = -220 + i * 7.46
      if (Math.abs(z + 190) > 4.55) planter(k, x, z, i)
      if (i % 3 === 0) globe(k, x, z + 3.14)
    }
  for (const x of [423, 442])
    for (let i = 0; i < 9; i++) {
      const z = -104 + i * 7.71
      if (Math.abs(z + 64) < 4.6 || Math.abs(z + 88) < 4.3 || z > -45) continue
      planter(k, x, z, i)
      if (i % 3 === 0) globe(k, x, z + 3.24)
    }
  // Noticeboard at the head of the street, facing the crossing.
  k.frame(464.55, -211, Math.PI / 2)
  for (const side of [-1, 1]) k.box(2.33 * side, 1.42, 0, 0.093, 2.84, 0.125, steel)
  k.box(0, 1.92, 0, 5.28, 1.86, 0.16, 0x357d91)
  k.box(0, 2.91, 0, 5.54, 0.132, 1.12, cream)
  k.sign(0, 2.545, 0.086, 4.73, 0.41, '学 生 公 寓   ·   信 息 栏', '#fffdf1')
  for (let i = -3; i <= 3; i++) {
    k.box(i * 0.712, 1.706, 0.112, 0.652, 1.01, 0.032, i === 0 ? 0xffe5a3 : 0xfdf4ea)
    for (let j = 0; j < 6; j++)
      k.box(i * 0.712, 2.08 - j * 0.133, 0.138, j ? 0.459 : 0.532, 0.053, 0.016, j ? 0x7c9698 : 0xb3442b)
  }
  k.block(0, 0, 5.3, 0.25, 2.94)
  k.frame()
  for (const x of [448, 456, 503, 512]) tree(k, x, -217, 0.99)
  for (const [x, z] of [
    [440, -165],
    [431, -156],
    [426, -153],
    [503, -186],
    [502, -193],
    [509, -192],
    [414, -96],
    [411, -105],
    [397, -87],
    [488, -114],
    [496, -115],
  ])
    tree(k, x, z, 1.19)
  for (const z of [-216, -174]) {
    bench(k, 467, z, Math.PI / 2)
    bench(k, 497, z, -Math.PI / 2)
  }
  for (const z of [-100, -77, -52]) bench(k, 446, z, -Math.PI / 2)
  for (let i = 0; i < 5; i++) {
    const x = 490 + 3.13 * i
    k.box(x, 0.029, -224.54, 0.117, 0.02, 4.46, 0xf5bf5d)
    if (i !== 2 && i < 4) parkedCar(k, x + 1.54, -224.55, i === 1 ? 0x91adbf : 0xfff7ee)
  }
  k.box(496.28, 0.029, -222.32, 12.68, 0.02, 0.133, 0xf5bf5d)
  for (const x of [468, 470, 472, 474, 487, 489, 491, 493, 495]) {
    k.ball(x, 0.342, -222, 0.76, 0.716, 0.76, 0xc6c0b4)
    k.block(x, -222, 0.71, 0.71, 0.72)
  }
}
