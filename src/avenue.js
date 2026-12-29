import * as T from 'three'
import { drape } from './relief.js'
import { galleryWalk } from './gallery.js'
import { paved, lakeDrive, hallDrive, dormDrive, gallery, circleCenter, N, northAxis, courts } from './map.js'
import { tree, flowers, lamp, meshFence } from './garden.js'
import { rand, canvas } from './art.js'

function asphalt() {
  const t = canvas(512, 512, (c, w, h) => {
    const light = c.createLinearGradient(0, 0, w, 0)
    for (const [u, shade] of [
      [0, '#83878a'],
      [0.04, '#9b9fa3'],
      [0.26, '#97999b'],
      [0.5, '#9fa3a4'],
      [0.74, '#97999b'],
      [0.96, '#9b9fa3'],
      [1, '#83878a'],
    ])
      light.addColorStop(u, shade)
    c.fillStyle = light
    c.fillRect(0, 0, w, h)
    let seed = 1283
    const sample = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let i = 0; i < 25000; i++) {
      c.fillStyle = i % 2 ? 'rgba(6,32,43,.10)' : 'rgba(255,246,211,.14)'
      c.fillRect(sample() * w, sample() * h, 1 + (i % 3) * 0.5, 1.4)
    }
  })
  t.wrapT = T.RepeatWrapping
  return new T.MeshLambertMaterial({ map: t })
}

// A continuous ribbon prevents visible joints around bends. Leave the stone walks at both sides.
function ribbon(parent, points, width, offset, y, paint) {
  const vertices = [],
    idx = [],
    uv = []
  let along = 0
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i],
      lo = points[Math.max(0, i - 1)],
      hi = points[Math.min(i + 1, points.length - 1)]
    const dx = hi[0] - lo[0],
      dz = hi[1] - lo[1],
      len = Math.hypot(dx, dz)
    for (let d of [offset - width / 2, offset + width / 2])
      vertices.push(x + (d * dz) / len, y, z - (d * dx) / len)
    if (i) along += Math.hypot(x - lo[0], z - lo[1])
    uv.push(0, along / 8, 1, along / 8)
    const a = 2 * i
    if (i) idx.push(a - 2, a, a - 1, a - 1, a, a + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  drape(geo)
  const mesh = new T.Mesh(geo, paint)
  mesh.receiveShadow = true
  parent.add(mesh)
}
function marker(k, x, z, a, lines) {
  k.frame(x, z, a)
  k.cyl(0, 1.78, 0, 0.12, 3.56, 0.12, 0x274958)
  k.block(0, 0, 0.18, 0.18, 3.56)
  for (const [i, line] of lines.entries()) {
    k.box(0, 3.27 - i * 0.62, 0, 3.52, 0.6, 0.16, i ? 0x155967 : 0x14766d)
    k.sign(0, 3.27 - i * 0.62, 0.095, 3.17, 0.55, line, '#fffdeb')
  }
  k.frame()
}
// The first court sits in a separate enclosure alongside the lotus pond.
function courtside(k) {
  const [x, z, w, d] = courts.reduce((a, b) => (a[1] < b[1] ? a : b))
  const mat = meshFence
  for (let j = 0; j < 4; j++) {
    k.frame(x, z, j * Math.PI * 0.5)
    const span = j % 2 ? d + 3 : w + 3
    const edge = j % 2 ? (w + 3) / 2 : (d + 3) / 2
    const count = j % 2 ? 10 : 6
    for (let i = 0; i <= count; i++) {
      const q = span * (i / count - 0.5)
      k.cyl(q, 2.22, edge, 0.11, 4.44, 0.11, 0x1a5e58)
      if (i === count || (!j && i === 2)) continue
      const width = span / count,
        u = q + width / 2
      for (let y of [0.18, 2.17, 4.35]) k.box(u, y, edge, width, 0.058, 0.062, 0x18685b)
      k.shape('plane', u, 2.24, edge, width, 4.2, 1, 0xffffff, 0, 0, 0, mat)
      k.block(u, edge, 0.02 + width, 0.084, 4.4)
    }
  }
  k.frame()
  for (const [a, b, h] of [
    [376, -461, 1.26],
    [397, -459, 1.29],
    [371, -446, 1.18],
    [392, -445, 1.34],
  ]) {
    if (k.space.clear(a, b, 1.65)) tree(k, a, b, h)
  }
  for (const a of [-35, -22, -11, 12]) {
    const [x, z] = N(a, 402)
    if (k.space.clear(x, z, 1.2)) tree(k, x, z, 0.81)
  }
}
export function avenue(out, k) {
  const roadMat = asphalt(),
    edgeMat = new T.MeshLambertMaterial({ color: 0xf4e6c4 })
  // Keep the gym forecourt paved right up to the open road.
  for (const [width, ...points] of paved) {
    const front = points[0]
    if (front === lakeDrive[0]) points.splice(0, points.indexOf(gallery.at(-1)))
    if (front === hallDrive[0]) points.pop()
    ribbon(out, points, width - 2.4, 0, 0.014, roadMat)
    if ([lakeDrive, hallDrive, dormDrive].some((line) => line[0] === front)) {
      for (const s of [-1, 1]) ribbon(out, points, 0.091, s * 3.58, 0.023, edgeMat)
    }
  }
  galleryWalk(out, k)
  courtside(k)
  // Only a few scattered trees beside the courts. No second row or woodland on the causeway.
  let sinceTree = 0,
    side = 1
  for (let i = 1; i < lakeDrive.length; i++) {
    const [x, z] = lakeDrive[i],
      [U, V] = lakeDrive[i - 1]
    if (z < -445 || z > -247) continue
    const len = Math.hypot(x - U, z - V)
    sinceTree += len
    if (sinceTree < 14 || [-349, -306, -269].some((cross) => Math.abs(z - cross) < 7)) continue
    sinceTree = 0
    const X = x + (side * 8 * (z - V)) / len,
      Z = z - (side * 8 * (x - U)) / len
    if (k.space.clear(X, Z, 2)) {
      tree(k, X, Z, 1.1 + rand() * 0.25)
      if (side === -1) lamp(k, X - (2.7 * (x - U)) / len, Z - (2.7 * (z - V)) / len)
    }
    side *= -1
  }
  // Low steel railing next to the ponds, with clear openings for side paths.
  for (let side of [-1, 1]) {
    let lastPost = []
    for (let i = 1; i < lakeDrive.length; i++) {
      const [x, z] = lakeDrive[i],
        [U, V] = lakeDrive[i - 1],
        d = Math.hypot(x - U, z - V)
      if (!(side === 1 && z > -438 && z < -365)) {
        let lastPost = []
        continue
      }
      const X = x + (side * 4.92 * (z - V)) / d,
        Z = z - (side * 4.92 * (x - U)) / d
      k.cyl(X, 0.52, Z, 0.12, 1.04, 0.12, 0xf8edce)
      if (lastPost.length) {
        const [l, m] = lastPost
        for (const y of [0.29, 0.68, 1]) k.beam([l, y, m], [X, y, Z], y === 1 ? 0.102 : 0.064, 0x396274)
        k.frame((X + l) / 2, (Z + m) / 2, Math.atan2(X - l, Z - m))
        k.block(0, 0, 0.13, Math.hypot(X - l, Z - m), 1.07)
        k.frame()
      }
      lastPost = [X, Z]
    }
  }
  const [cx, cz] = circleCenter
  k.cyl(cx, 0.12, cz, 17, 0.24, 17, 0xe4ca9d)
  k.cyl(cx, 0.24, cz, 16.44, 0.17, 16.44, 0x80bb45)
  for (let i = -7; i <= 7; i++) k.block(cx, cz + i * 1.1, 2 * Math.sqrt(8.25 ** 2 - (i * 1.1) ** 2), 1.13, 0.44)
  for (let i = 0; i < 36; i++) {
    const x = cx + 6.62 * Math.cos((i * Math.PI) / 18),
      z = cz + 6.62 * Math.sin((i * Math.PI) / 18)
    k.shape('crown', x, 0.58, z, 1.85, 1.21, 1.86, 0x5ca437, i)
    flowers(k, x, z, 1.4, 1.45, 6, 0.81)
  }
  tree(k, cx, cz, 1.7, true)
  // Pedestrian crossings and direction signs are gameplay landmarks.
  for (const [x, z, a] of [
    [...N(-21, 394), northAxis + Math.PI / 2],
    [368, -354, 0.5],
    [427, -246, 0.52],
    [482, -230, Math.PI / 2],
  ]) {
    k.frame(x, z, a)
    for (let i = -4; i <= 4; i++) k.box(i * 0.76, 0.027, 0, 0.43, 0.007, 3, 0xfff2da)
    k.frame()
  }
  marker(k, ...N(-9, 385), northAxis - Math.PI / 2, ['宿舍区　→', '教学区　→'])
  marker(k, ...N(-61, 343), northAxis, ['大礼堂　↑', '图书馆　↑'])
  marker(k, ...N(-61, 231), northAxis + Math.PI, ['大礼堂　↗', '体育馆　↑'])
  marker(k, 395, -452, Math.PI - 0.4, ['宿舍区　↑', '教学区　↑'])
  marker(k, 349, -383, Math.PI, ['学一公寓　↑', '田径场　→'])
  marker(k, 426, -234, Math.PI + 0.4, ['宿舍区　←', '教学区经环岛　→'])
  marker(k, 466, -223, Math.PI, ['学一公寓　→', '学四公寓　↑'])
  marker(k, 505, -238, -Math.PI / 2, ['体育馆　↑', '大礼堂　↑'])
  // Paved entrance opposite the north dorms, with bollards and service steps.
  for (let j = 0; j < 8; j++) k.box(480, 0.021, -240 + j * 0.9, 14, 0.022, 0.1, 0xe1c9a7)
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) k.cyl(480 + s * 7, 0.41, -236 - j * 2.7, 0.24, 0.82, 0.24, 0x486270)
}
