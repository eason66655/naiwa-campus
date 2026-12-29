import * as T from 'three'
import { Kit } from './art.js'
import { services, half } from './map.js'
import { elevation } from './relief.js'
import { bike, bench } from './garden.js'
import { parkedCar } from './residentialStreet.js'

const paper = 0xfff5dd,
  graphite = 0x294653,
  tile = 0xf5f3e9,
  silver = 0xbfcfd2,
  sea = 0x11796f,
  orange = 0xf28838,
  blue = 0x2778b5,
  green = 0x5c9e4c
// Service bays face out from existing ground floors. A continuous lintel keeps
// the new storefronts below the balcony slabs. All stock is near-distance detail.
function canopy(k, site, color, sign, accent = paper) {
  const { width: w, anchor, a } = site
  k.frame(...anchor, a)
  k.level = elevation(...anchor)
  k.range = 115
  k.ao(0, 1.16, w * 1.36, 6.18)
  k.box(0, 1.45, 0.625, w, 2.93, 0.202, 0x27475a)
  k.box(0, 0.106, 1, w, 0.191, 0.95, silver)
  k.box(0, 3.72, 1.19, w + 0.22, 0.18, 2.72, graphite)
  k.box(0, 3.64, 1.18, w, 0.091, 2.63, tile)
  k.box(0, 3.25, 2.45, w + 0.21, 0.854, 0.223, color)
  k.box(0, 2.822, 2.47, w + 0.3, 0.044, 0.26, accent)
  k.sign(0, 3.254, 2.57, Math.min(w - 1, 7.48), 0.807, sign, '#fffbe2')
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.12)
    k.box(x, 1.8, 0.92, 0.24, 3.6, 1.02, paper)
    k.box(x, 1.27, 1.47, 0.179, 2.54, 0.1, color)
    k.beam([x, 2.55, 1.28], [x, 3.65, 2.47], 0.073, silver, 'box')
    k.box(w * 0.31 * s, 3.526, 1.67, w * 0.19, 0.112, 0.37, 0xfff7be)
    for (let i = 0; i < 3; i++)
      k.box(s * (w / 2 - 1.05 - i * 0.24), 3.256, 2.584, 0.105, 0.4, 0.035, accent, 0, 0, -0.42)
  }
  k.block(0, 0.86, w, 1.13, 2.82)
  k.range = 64
}
function parcel(k, out) {
  const site = services.parcel
  canopy(k, site, blue, '学 四   ·   校 园 快 递 站', 0xffcb57)
  // Staffed counter and open shelving.
  for (let row = 0; row < 4; row++) {
    const y = 0.27 + 0.64 * row
    k.box(-5.95, y, 1.05, 5.34, 0.078, 0.59, paper)
    for (let i = 0; i < 9; i++) {
      if ((row * 7 + i) % 6 === 0) continue
      const w = 0.42 + ((i * 3 + row) % 4) * 0.033,
        h = 0.208 + ((i * 7 + row * 3) % 7) * 0.045
      const x = -8.31 + i * 0.58
      k.box(x, y + 0.038 + h / 2, 1.098, w, h, 0.443, [0xc0844a, 0xf1bf75, 0xe8d1ab, 0x97b2bc][(i + row) % 4])
      k.box(x - 0.08, y + 0.038 + h / 2, 1.326, 0.085, h, 0.01, 0xe7ca99)
      k.box(x + 0.061, y + h * 0.54, 1.33, 0.134, 0.083, 0.016, tile)
    }
  }
  for (const x of [-8.61, -6.81, -5.01, -3.23]) k.box(x, 1.43, 1.29, 0.079, 2.83, 0.08, graphite)
  for (const i of [-1, 1]) k.box(i * 2.56, 1.49, 1, 0.18, 3.02, 0.83, silver)
  k.sign(0, 2.47, 0.75, 3.68, 0.53, '自 助 取 件　→', '#faffee', '#296ea3')
  k.box(-0.44, 0.53, 1.75, 4.02, 1.08, 0.94, blue)
  k.box(-0.44, 1.113, 1.75, 4.18, 0.115, 1.08, paper)
  k.block(-0.44, 1.77, 4.18, 0.99, 1.32)
  k.sign(-0.42, 0.616, 2.233, 2.41, 0.432, '查 询 取 件 码', '#fff9de')
  k.box(-1.76, 1.413, 1.953, 0.51, 0.47, 0.51, 0xeab772)
  k.box(-1.73, 1.425, 1.96, 0.089, 0.492, 0.516, 0xffd89f)
  k.box(-1.44, 1.33, 2.049, 0.34, 0.306, 0.43, 0xbe8146)
  k.box(0.72, 1.452, 1.87, 0.17, 0.62, 0.18, graphite)
  k.shape('round', 0.72, 1.702, 1.922, 0.99, 0.754, 0.155, graphite, 0, -0.17)
  k.sign(0.72, 1.718, 2.076, 0.821, 0.451, '领 取 号 码', '#ede8c3', '#177e86')
  // The blue and yellow locker banks share all doors except the moving parcel compartment.
  for (let bank = 0; bank < 2; bank++) {
    const x = bank ? 7.41 : 4.41
    k.box(x, 1.32, 1.12, 2.96, 2.58, 0.79, graphite)
    k.sign(
      x,
      2.686,
      1.6,
      2.91,
      0.412,
      bank ? 'B   取 件 柜' : 'A   寄 件 柜',
      '#fffef8',
      bank ? '#b96622' : '#206bb6',
    )
    for (let r = 0; r < 5; r++)
      for (let c = -1; c <= 1; c++) {
        if (bank && r === 2 && c === -1) continue
        const u = x + c * 0.963,
          y = 0.38 + r * 0.457
        const front = bank ? ((c + r) % 3 ? 0xffae36 : 0xffc454) : (c + r) % 3 ? 0x2c8ec4 : 0x55b1d1
        k.box(u, y, 1.535, 0.928, 0.423, 0.074, front)
        k.box(u + 0.332, y, 1.58, 0.141, 0.047, 0.025, graphite)
        k.box(u - 0.335, y + 0.105, 1.58, 0.148, 0.079, 0.024, paper)
      }
  }
  k.block(5.94, 1.49, 6, 0.28, 2.62)
  k.box(2.36, 0.644, 1.66, 0.618, 1.29, 0.42, graphite)
  k.box(2.36, 1.458, 1.69, 0.747, 0.924, 0.428, blue)
  k.box(2.36, 1.57, 1.92, 0.502, 0.445, 0.056, 0x98e3e5)
  k.block(2.36, 1.77, 0.76, 0.41, 1.91)
  k.box(6.445, 1.292, 1.524, 0.891, 0.44, 0.048, 0x172939)
  const hinge = new T.Group(),
    door = new Kit(hinge)
  door.box(0.465, 0, 0, 0.928, 0.423, 0.084, orange)
  door.sign(0.465, 0.008, 0.05, 0.612, 0.265, 'B-07', '#572900')
  door.box(0.807, 0, 0.064, 0.094, 0.055, 0.044, graphite)
  door.flush()
  const [x, z] = k.at(5.982, 1.576)
  hinge.position.set(x, k.level + 1.296, z)
  out.add(hinge)
  let angle = 0
  return (dt, p, opened) => {
    hinge.visible = Math.hypot(p.x - x, p.z - z) < 95
    angle += (Number(opened) - angle) * (1 - Math.exp(-dt * 8))
    hinge.rotation.y = site.a - angle * 1.66
  }
}
function water(k) {
  canopy(k, services.water, 0x237fae, '学三 · 饮用水站', 0x6de4ce)
  for (let j = 0; j < 3; j++) {
    const y = 0.18 + 0.81 * j
    k.box(-2.24, y, 1.19, 2.12, 0.092, 0.85, 0xacccd5)
    for (let i = 0; i < 4; i++) {
      const x = -2.982 + i * 0.49
      k.cyl(x, y + 0.349, 1.205, 0.434, 0.561, 0.434, (i + j) % 2 ? 0x55b4dd : 0x3694c6)
      k.cyl(x, y + 0.65, 1.205, 0.172, 0.187, 0.172, 0x156ba3)
      for (const q of [0.131, 0.476]) k.cyl(x, y + q, 1.205, 0.452, 0.063, 0.452, 0x92d6ea)
      k.cyl(x, y + 0.31, 1.205, 0.44, 0.126, 0.44, 0xc4e8ef)
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.16 + 1.22 * i
    k.shape('round', x, 1.284, 1.2, 1.194, 2.48, 0.88, tile)
    k.box(x, 1.387, 1.651, 0.864, 1.08, 0.097, graphite)
    k.box(x, 0.41, 1.648, 1.079, 0.658, 0.057, blue)
    k.box(x, 1.817, 1.76, 0.245, 0.096, 0.208, silver)
    k.cyl(x, 1.724, 1.849, 0.081, 0.133, 0.081, 0x71c7c7)
    k.box(x, 2.235, 1.658, 0.569, 0.214, 0.053, 0x288c99)
    k.box(x, 0.886, 1.78, 0.882, 0.099, 0.29, 0xc6d7df)
    k.light(x + 0.368, 2.25, 1.666, 0.067, 0x36d29a)
  }
  k.block(0, 1.54, 6.91, 0.54, 2.6)
  k.sign(-2.194, 2.422, 1.46, 2.01, 0.469, '桶 装 水', '#fffdf8', '#267eb2')
}
function clinic(k) {
  canopy(k, services.clinic, sea, '医 务 室', 0xa1edc3)
  for (const side of [-1, 1]) {
    const x = side * 3.57
    k.box(x, 1.82, 0.752, 3.61, 2.14, 0.181, 0x87bdc1)
    k.box(x, 1.015, 0.85, 3.61, 0.6, 0.064, 0xd4e6dd)
    for (const i of [-1, 0, 1]) k.box(x + 1.68 * i, 1.855, 0.876, 0.088, 2.19, 0.093, tile)
    for (let i = 0; i < 5; i++) k.box(x, 2.72 - i * 0.082, 0.895, 3.37, 0.045, 0.099, 0xf3ebe2, 0, 0.202)
    k.box(x, 0.744, 1.021, 3.77, 0.11, 0.615, 0xb4cabe)
    k.box(x, 0.359, 0.908, 3.67, 0.656, 0.22, 0x3b937d)
    k.box(side * 0.798, 1.425, 1.18, 1.638, 2.846, 0.181, 0x6fa2ac)
    k.box(side * 0.798, 1.03, 1.282, 1.632, 0.246, 0.054, 0xe4e8df)
    k.cyl(side * 0.178, 1.301, 1.381, 0.059, 0.827, 0.06, tile)
    for (let i = 0; i < 2; i++) k.box(side * (1.565 - i * 1.55), 1.42, 1.283, 0.097, 2.84, 0.067, tile)
    k.box(side * 2.53, 3.247, 2.59, 0.415, 0.145, 0.044, tile)
    k.box(side * 2.53, 3.247, 2.59, 0.145, 0.415, 0.044, tile)
  }
  k.sign(-3.64, 1.68, 0.971, 1.476, 0.753, '值 班 窗 口', '#f9ffec', '#107764')
  k.box(3.53, 1.576, 0.916, 1.63, 1.535, 0.198, 0x1d7979)
  k.sign(3.53, 2.089, 1.021, 1.47, 0.326, '健 康 专 栏')
  for (let i = -1; i <= 1; i++) {
    k.box(3.53 + i * 0.47, 1.456, 1.019, 0.408, 0.776, 0.036, i ? 0xffe49b : paper)
    for (let j = 0; j < 4; j++)
      k.box(3.53 + i * 0.47, 1.686 - 0.142 * j, 1.047, 0.292, 0.048, 0.044, j ? 0x6fa2ac : 0xde6c4b)
  }
  k.box(5.78, 2.23, 1.808, 0.086, 1.14, 1.205, sea)
  for (const s of [-1, 1]) {
    k.box(5.78 + 0.063 * s, 2.23, 1.808, 0.062, 0.77, 0.249, tile)
    k.box(5.78 + 0.063 * s, 2.23, 1.808, 0.062, 0.25, 0.77, tile)
  }
  k.box(0, 0.035, 2.11, 3.31, 0.035, 1.322, 0x64908d)
}
function market(k) {
  const site = services.mart
  k.frame(...site.anchor, site.a)
  k.level = elevation(...site.anchor)
  k.range = 115
  k.block(0, 0.79, site.width, 0.8, 3.57)
  k.box(0, 1.69, 0.475, site.width, 3.45, 0.32, graphite)
  k.box(0, 3.236, 1.154, site.width, 0.882, 0.382, paper)
  k.box(0, 3.626, 1.37, site.width, 0.126, 0.06, 0xe05a31)
  k.box(0, 2.848, 1.37, site.width, 0.124, 0.06, 0x80bc33)
  k.sign(0, 3.246, 1.369, 4.332, 0.731, '便 利 超 市', '#435f32')
  k.sign(3.092, 3.166, 1.366, 1.714, 0.274, 'SUPERMARKET', '#4f6745')
  k.range = 64
  for (const s of [-1, 1]) {
    k.box(s * 0.831, 1.452, 0.842, 1.53, 2.87, 0.156, 0x3c6672)
    k.box(s * 0.831, 1.162, 0.936, 1.52, 0.15, 0.08, 0xf6c462)
    k.cyl(s * 0.164, 1.439, 1.043, 0.081, 0.812, 0.082, paper)
    k.box(s * 2.928, 1.642, 0.835, 2.552, 2.453, 0.075, graphite)
    for (let j = 0; j < 4; j++) {
      const y = 0.462 + j * 0.505
      k.box(s * 2.92, y, 1.025, 2.44, 0.099, 0.37, tile)
      for (let i = 0; i < 9; i++) {
        const c = [0x4a9b60, 0x6ebbc1, 0xf8b533, 0xf37435, paper][(j + Math.floor(i / 3)) % 5]
        const x = (1.91 + i * 0.254) * s
        k.cyl(x, y + 0.244, 1, c === paper ? 0.14 : 0.186, 0.397, 0.18, c)
        k.cyl(x, y + 0.422, 1, 0.143, 0.083, 0.143, 0xece3bf)
        k.cyl(x, y + 0.226, 1, 0.19, 0.129, 0.19, 0xffffff)
      }
    }
    k.sign(s * 2.918, 2.592, 0.967, 2.286, 0.395, s > 0 ? '面 包 零 食' : '冷 藏 饮 品', '#fff7d3', '#bc492b')
  }
  k.box(0, 0.061, 1.91, 3.41, 0.035, 1.14, sea)
}
export function lifeStreet(out, k) {
  const locker = parcel(k, out)
  water(k)
  clinic(k)
  market(k)
  k.range = 0
  k.level = undefined
  k.frame()
  // Keep the pedestrian approach centred on the pickup window.
  for (let j = 0; j < 6; j++) {
    const x = 540.98 + j * 3.1
    k.box(x, 0.036, -127.89, 0.097, 0.023, 5.38, 0xfffbdd)
    if (j !== 1 && j !== 3 && j !== 5) parkedCar(k, x + 1.51, -127.95, [0x62879b, 0, 0xece3d6, 0, 0x28516a][j], 0)
  }
  k.box(548.73, 0.036, -130.49, 15.61, 0.021, 0.117, paper)
  k.box(530, 0.039, -130.49, 19.32, 0.023, 0.09, 0xf7b042)
  for (let i = 0; i < 5; i++) bike(k, 516.55 + 0.895 * i, -129.76, 1.07)
  bench(k, 518.28, -133.47)
  bench(k, 500.41, -68.718)
  for (const x of [516.1, 515.14, 514.18]) bike(k, x, -66.1, 1.24)
  for (const [x, z] of [
    [541.73, -132.21],
    [520.27, -132.21],
    [499.37, -70.76],
    [514.19, -70.76],
  ]) {
    k.cyl(x, 0.354, z, 1.03, 0.616, 1.03, 0xaa623e)
    k.cyl(x, 0.661, z, 1.093, 0.129, 1.093, paper)
    k.ao(x, z, 1.8, 1.67)
    for (let i = 0; i < 7; i++)
      k.shape(
        'crown',
        x + Math.cos(i * 2.39) * 0.31,
        1.067,
        z + Math.sin(i * 2.39) * 0.31,
        0.443,
        1.27,
        0.442,
        i % 2 ? green : 0x85c653,
        i * 2.39,
        0.46,
      )
    k.block(x, z, 1, 1, 1.44)
  }
  return locker
}
