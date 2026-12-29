import { rand, pick, tau, canvas } from './art.js'
import * as T from 'three'
import { stairs, treadHeight } from './relief.js'
import {
  half,
  bounds,
  buildings,
  roads,
  inside,
  track,
  fenceRuns,
  courts,
  plazas,
  stops,
  N,
  W,
  extent,
  northAxis,
  westAxis,
  within,
  sculpture,
} from './map.js'
const bark = 0x935836,
  ink = 0x174557,
  metal = 0x274758,
  gold = 0xffc253
export const meshFence = new T.MeshLambertMaterial({
  side: T.DoubleSide,
  transparent: true,
  depthWrite: false,
  map: canvas(512, 512, (c, w, h) => {
    c.strokeStyle = '#185849'
    c.lineWidth = 1.8
    for (let i = -w; i <= 2 * w; i += 20) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i + w, h)
      c.moveTo(i, 0)
      c.lineTo(i - w, h)
      c.stroke()
    }
  }),
})
export function tree(k, x, z, s = 1, flower = false) {
  k.block(x, z, 0.51 * s, 0.51 * s, 4 * s)
  k.ao(x, z, 6 * s, 5.5 * s)
  k.shape('stem', x, 1.55 * s, z, 0.53 * s, 3.1 * s, 0.53 * s, bark)
  let hue = pick([0x78b941, 0x93cb40, 0x53a44c, 0x65b93c])
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5 + 0.38,
      u = Math.cos(a),
      v = Math.sin(a),
      y = (3.42 + rand() * 1.4) * s
    k.beam([x, (1.24 + rand() * 0.9) * s, z], [x + u * 1.41 * s, y, z + v * 1.41 * s], 0.26 * s, bark)
    k.shape(
      'crown',
      x + u * 1.38 * s,
      y + 0.38 * s,
      z + v * 1.38 * s,
      3.8 * s,
      2.54 * s,
      3.45 * s,
      flower ? pick([0xff7ea4, 0xff9ac0, 0xe74f80]) : hue,
      a,
      0.2,
      rand() * 0.66,
    )
  }
  k.shape('crown', x, 5.35 * s, z, 4.21 * s, 2.95 * s, 4.55 * s, flower ? 0xff91bd : 0x95cc43, 0.5)
}
export function palm(k, x, z, h) {
  k.ao(x, z, 4.1, 4)
  k.block(x, z, 0.43, 0.43, h)
  k.shape('stem', x, h / 2, z, 0.42, h, 0.42, 0x956444)
  for (let i = 0; i < 9; i++)
    k.cyl(x, h * 0.88 - h * 0.086 * i, z, 0.375 + i * 0.007, 0.068, 0.375 + i * 0.007, 0x72402b)
  for (let j = 0; j < 13; j++) {
    const col = pick([0x39a338, 0x6ac036, 0x269855, 0x74be2e])
    k.shape(j < 8 ? 'palm' : 'palmHigh', x, h, z, 1, 1, 1, col, half - j * 2.4, 0, 0.23 * Math.sin(j))
  }
}
export function flowers(k, x, z, w, d, count = 20, y = 0.08) {
  k.range = 47
  for (let j = 0; j < count; j++) {
    const X = x + (rand() - 0.5) * w,
      Z = z + (rand() - 0.5) * d,
      H = y + 0.18 + rand() * 0.23
    k.shape('rock', X, y + 0.13, Z, 0.52, 0.43, 0.54, pick([0x55a938, 0x8ed93a, 0x2c9140]), rand(), rand(), 1)
    let col = pick([0xff5586, 0xff8cab, 0xff4773, 0xffba27, 0xffefc2])
    k.shape('crown', X, H, Z, 0.2, 0.17, 0.21, col)
    k.shape('rock', X, H + 0.079, Z, 0.097, 0.087, 0.1, 0xffe259)
  }
  k.range = 0
}
function border(k, x, z, w, d) {
  k.ao(x, z, w + 1.4, d + 1.44)
  k.box(x, 0.102, z, w, 0.198, d, 0xf6dfbc)
  k.box(x, 0.195, z, w - 0.26, 0.07, d - 0.26, 0x78be44)
  for (let i = 0; i < Math.ceil(w * d * 0.61); i++) {
    let h = rand() * 0.65 + 0.52
    k.shape(
      'crown',
      x + (rand() - 0.5) * (w - 0.8),
      0.34,
      z + (rand() - 0.5) * (d - 0.78),
      1.35,
      h,
      1.42,
      pick([0xa4d72c, 0x7fc839, 0x4eb737]),
      rand(),
      0.25,
    )
  }
  k.block(x, z, w, d, 0.63)
}
export function lamp(k, x, z, banner = 0) {
  k.ao(x, z, 1.64, 1.6)
  k.block(x, z, 0.32, 0.32, 4.6)
  k.shape('stem', x, 0.39, z, 0.41, 0.78, 0.41, metal)
  k.cyl(x, 2.24, z, 0.142, 3.64, 0.142, metal)
  for (let y of [0.8, 3.55, 3.9]) k.cyl(x, y, z, 0.22, 0.1, 0.22, gold)
  for (let s of [-1, 0, 1]) {
    let X = x + 0.41 * s,
      H = s ? 3.98 : 4.36
    k.beam([x, 3.51, z], [X, H, z], 0.085, ink)
    k.cyl(X, H, z, 0.24, 0.13, 0.24, metal)
    k.light(X, H + 0.2, z, 0.37, 0xfff7cc)
  }
  if (banner) {
    k.box(x, 3.46, z + 0.49 * banner, 0.06, 0.06, 1.2, gold)
    const Z = z + 0.56 * banner
    k.box(x, 2.54, Z, 0.038, 1.8, 0.91, banner > 0 ? 0xc84124 : 0x086d70)
    k.box(x, 1.68, Z, 0.06, 0.085, 0.92, gold)
    k.range = 62
    const txt = banner > 0 ? '崇实鼎新' : '修德强能'
    for (let j = 0; j < 4; j++)
      for (const side of [-1, 1])
        k.sign(
          x + side * 0.033,
          3.09 - j * 0.36,
          Z,
          0.4,
          0.36,
          txt[j],
          '#fff4b9',
          '',
          'STKaiti',
          false,
          side * half,
        )
    k.range = 0
  }
}
export function bench(k, x, z, a = 0) {
  k.frame(x, z, a)
  k.block(0, 0, 2, 0.67, 1)
  k.ao(0, 0, 3, 1.4)
  for (let i = 0; i < 4; i++) k.box(0, 0.48, i * 0.152 - 0.22, 2.18, 0.093, 0.137, 0xdb8542)
  for (let i of [0, 1]) k.box(0, 0.78 + i * 0.225, -0.28, 2.18, 0.19, 0.087, 0xee9b48)
  for (let s of [-1, 1]) {
    k.box(0.83 * s, 0.24, 0, 0.11, 0.48, 0.52, ink)
    k.box(0.83 * s, 0.74, -0.23, 0.085, 0.74, 0.08, ink)
  }
  k.frame()
}

// The reading tablet sits beside the open ground-floor passage under Xiude's bridge.
function scholar(k) {
  k.frame(...W(199.35, -8.14), westAxis)
  const marble = 0xfff6df,
    grey = 0xddd7c9
  k.block(0, 0, 4.32, 1.14, 2.93)
  k.box(0, 0.16, 0, 4.32, 0.32, 1.14, 0xaca394)
  k.box(0, 0.32, 0, 4.42, 0.067, 1.19, grey)
  k.box(0.79, 1.16, 0, 1.93, 1.62, 0.35, 0xe1d9c6)
  for (let j = 0; j < 4; j++) {
    k.sign(1.42, 1.7 - j * 0.357, 0.183, 0.28, 0.296, '温故知新'[j], '#433a32', '', 'STKaiti')
    k.sign(0.86, 1.7 - j * 0.357, 0.183, 0.28, 0.296, '学而不厌'[j], '#706650', '', 'STKaiti')
  }
  k.cyl(-0.98, 0.44, 0, 1.07, 0.21, 0.85, grey)
  k.shape('stem', -0.98, 1.24, 0, 0.94, 1.56, 0.69, marble)
  k.shape('crown', -0.98, 2.03, 0, 1.01, 0.97, 0.66, marble)
  for (let s of [-1, 1]) {
    k.shape('stem', -0.98 + s * 0.398, 1.75, 0.132, 0.39, 1.08, 0.48, grey, 0, 0, s * 0.11)
    k.beam([-0.98 + s * 0.41, 1.91, 0.28], [-0.98 + s * 0.06, 2.13, 0.4], 0.27, marble)
    k.beam([-0.98 + s * 0.16, 2.28, 0.31], [-0.98 - s * 0.08, 1.6, 0.354], 0.079, grey)
  }
  k.ball(-0.98, 2.59, 0.04, 0.54, 0.65, 0.536, marble)
  k.ball(-0.98, 2.91, -0.055, 0.31, 0.27, 0.29, grey)
  k.shape('cone', -0.98, 2.26, 0.32, 0.36, 0.47, 0.24, grey, 0, 0, Math.PI)
  k.box(-0.98, 2.58, 0.308, 0.07, 0.132, 0.071, marble)
  k.ao(0, 0, 7, 2.82)
  k.frame()
}
function xiudeGarden(k) {
  k.frame(0, 0, westAxis)
  for (const s of [-1, 1]) {
    for (let u of [101, 110, 130]) {
      const v = s * 17.9
      if (k.space.clear(...W(u, v), 1.8)) {
        border(k, u, v, 2.42, 2.48)
        tree(k, u, v, 1.03)
      }
    }
    for (let j = 0; j < 5; j++) {
      const v = s * (16 + 4.63 * j)
      k.box(142, 0.02, v, 4.39, 0.01, 0.09, 0xfffada)
      if (j % 2 === 0) tree(k, 147.16, v, 1)
    }
    const u = s > 0 ? 176 : 179
    border(k, u, s * 11.36, 13.18, 5.68)
    for (const i of [-4.2, 4.2]) tree(k, u + i, s * 11.36, 1.36, i < 0 && s > 0)
    flowers(k, u, s * 9.16, 12.36, 1.16, 50, 0.33)
    for (let x of [170.35, 182.5, 203.32]) {
      const z = s * 6.87
      k.box(x, 0.47, z, 2.73, 0.167, 0.65, 0xddd6c4)
      for (let d of [-1, 1]) k.box(x + 0.99 * d, 0.23, z, 0.17, 0.46, 0.55, 0xa29588)
      k.block(x, z, 2.73, 0.69, 0.55)
      k.ao(x, z, 3.72, 1.44)
    }
    for (let j = 0; j < 8; j++) k.box(167 + j * 6.2, 0.026, s * 5, 0.008, 0.008, 9.86, 0xaa9380)
    k.box(189, 0.027, s * 5.24, 50, 0.01, 0.174, 0xbd9f7b)
  }
  border(k, 199.21, -11.83, 6.34, 5.75)
  tree(k, 197.49, -12.78, 1.48)
  tree(k, 201.02, -10.93, 1.32)
  palm(k, 199.23, -13.46, 6.71)
  flowers(k, 199.21, -9.36, 5.74, 0.72, 27, 0.25)
  scholar(k)
}
export function bike(k, x, z, a) {
  k.frame(x, z, a)
  k.block(0, 0, 1.65, 0.39, 1)
  k.ao(0, 0, 2.14, 0.96)
  for (let s of [-1, 1]) {
    k.shape('ring', s * 0.55, 0.37, 0, 0.72, 0.72, 0.84, metal)
    k.beam([s * 0.55, 0.37, 0], [s * 0.36, 0.87, 0], 0.055, 0xf7b72e)
    k.beam([s * 0.55, 0.37, 0], [0, 0.36, 0], 0.053, 0xf7b72e)
    k.beam([s * 0.36, 0.87, 0], [0, 0.36, 0], 0.067, 0xff7a20)
  }
  k.box(0, 0.86, 0, 0.71, 0.066, 0.055, gold)
  k.box(-0.37, 0.95, 0, 0.29, 0.09, 0.17, ink)
  k.box(0.4, 1.03, 0, 0.053, 0.37, 0.054, metal)
  k.box(0.4, 1.23, 0, 0.054, 0.06, 0.49, ink)
  k.frame()
}
function signs(k, x, z, a) {
  k.frame(x, z, a)
  k.ao(0, 0, 2.6, 1.1)
  k.block(0, 0, 0.24, 0.25, 3.2)
  k.cyl(0, 1.55, 0, 0.14, 3.1, 0.14, metal)
  k.ball(0, 3.14, 0, 0.21, 0.21, 0.21, gold)
  for (const [i, t] of ['修德楼   ↑', '田径场   ←', '图书馆   ←'].entries()) {
    k.box(0, 2.72 - i * 0.52, 0, 2.19, 0.48, 0.19, i === 1 ? 0xdb6124 : 0x106567)
    k.sign(0, 2.72 - i * 0.52, 0.103, 1.93, 0.423, t)
  }
  k.frame()
}
export function garden(k, gear) {
  k.frame(0, 0, westAxis)
  for (let side of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const x = 7 + j * 14
      if (Math.abs(x - 121) < 9 || Math.abs(x - 76) < 7) continue
      const z = side * 13.4
      border(k, x, z, 8.3, 3.2)
      flowers(k, x, z - side * 1.34, 8, 0.64, 56, 0.28)
      if (j % 3 === 1) palm(k, x, z, 8 + rand() * 2)
      else tree(k, x, z, 1.28 + rand() * 0.34, j % 4 === 2)
      lamp(k, x - 3.1, side * 10, side)
    }
  }
  signs(k, ...W(30, -9.84), westAxis - half)
  for (let i = 0; i < 5; i++) bike(k, ...W(45 + i * 0.81, -12.2), westAxis + 1.17)
  for (let s of [-1, 1]) for (let i of [31, 56, 101]) bench(k, ...W(i, s * 11.7), westAxis + (s > 0 ? Math.PI : 0))
  k.frame(...sculpture, -half)
  k.ao(0, 0, 6, 6)
  k.block(0, 0, 3.1, 3.1, 4.31)
  k.cyl(0, 0.24, 0, 4, 0.48, 4, 0x426070)
  k.cyl(0, 0.64, 0, 2.9, 0.42, 2.9, 0xab4932)
  const old = k
  k = gear
  for (let i = 0; i < 12; i++) {
    let a = (i * tau) / 12
    k.box(1.61 * Math.sin(a), 1.61 * Math.cos(a), 0, 0.39, 0.52, 0.38, gold, 0, 0, -a)
  }
  k.shape('ring', 0, 0, 0, 3.25, 3.25, 6, 0xff9c18)
  k.shape('ring', 0, 0, 0, 2.18, 2.18, 3, 0x22a39f, 0.7, 0.46)
  k.ball(0, 0, 0, 0.89, 0.89, 0.89, gold)
  k = old
  k.frame()
  for (let i = 0; i < 5; i++) k.box(270, 0.12 + i * 0.24, -109 + i * 0.42, 27, 0.3, 3.58 - i * 0.56, 0xe9c59e)
  k.block(270, -108, 27, 3.7, 1.38)
  for (let x of [246, 294]) {
    for (let z of [-103, -91, -67, -56]) {
      tree(k, x, z, 1.38, z === -67)
      flowers(k, x, z, 3.8, 2.7, 50)
    }
    bench(k, x, -75, x === 246 ? half : -half)
  }
  for (const section of fenceRuns) {
    for (let i = 0; i < section.length; i++) {
      const [x, z] = section[i]
      if (!i || i === section.length - 1) {
        k.cyl(x, 1.9, z, 0.19, 3.8, 0.19, 0x17584a)
        k.cyl(x, 0.22, z, 0.34, 0.44, 0.34, 0xb3b9ad)
        k.cyl(x, 3.83, z, 0.22, 0.1, 0.22, 0xf2e2bb)
      } else k.cyl(x, 1.8, z, 0.099, 3.6, 0.099, 0x206957)
      if (!i) continue
      const [a, b] = section[i - 1],
        length = Math.hypot(a - x, b - z)
      k.frame((x + a) / 2, (z + b) / 2, Math.atan2(b - z, x - a))
      k.block(0, 0, length + 0.14, 0.14, 3.64)
      for (const y of [0.21, 1.86, 3.59]) k.box(0, y, 0, length, 0.063, 0.081, 0x1c5d4e)
      k.shape('plane', 0, 1.9, 0, length, 3.38, 1, 0xffffff, 0, 0, 0, meshFence)
      k.frame()
    }
  }
  for (const dir of [-1, 1]) {
    const x = track.x + dir * 5.82,
      z = track.z + dir * 91.5
    k.box(x, 1.8, z, 0.14, 3.6, 0.14, metal)
    k.block(x, z, 0.14, 0.14, 3.6)
    k.box(x, 2.92, z, 3.47, 0.88, 0.12, 0x196453)
    k.sign(
      x,
      2.92,
      z + dir * 0.074,
      3.13,
      0.61,
      '田 径 场',
      '#fffbeb',
      '',
      'Microsoft YaHei',
      false,
      dir > 0 ? 0 : Math.PI,
    )
  }
  // Grandstand facing the track and four lighting towers.
  k.frame(track.x - 63.5, track.z, half)
  for (let j = 0; j < 8; j++) {
    k.box(0, 0.23 + j * 0.23, 3.7 - j * 0.91, 61, 0.48 + j * 0.46, 0.93, 0xdfd7c2)
    for (let i = -4; i <= 4; i++)
      k.box(i * 6.6, 0.54 + j * 0.46, 3.61 - j * 0.91, 5.5, 0.18, 0.63, j % 3 ? 0x4291aa : 0xf5874b)
  }
  k.block(0, 0.25, 61, 7.5, 4)
  for (let i = -3; i <= 3; i++) {
    k.box(i * 9.5, 4.4, -3, 0.38, 8.8, 0.4, 0x237281)
    k.beam([i * 9.5, 6.1, -3], [i * 9.5, 8.7, 3], 0.17, 0xeaf8fc)
  }
  for (let i = -3; i < 3; i++) {
    for (let j = 0; j < 12; j++) {
      const a = j / 12 - 0.5,
        b = (j + 1) / 12 - 0.5
      const y = 8.48 + 6 * a * a,
        Y = 8.48 + 6 * b * b
      k.box(
        (i + 0.5 + (a + b) / 2) * 9.5,
        (y + Y) / 2,
        0,
        Math.hypot(9.5 / 12, Y - y) + 0.02,
        0.12,
        11,
        0xfff3d8,
        0,
        0,
        Math.atan2(Y - y, 9.5 / 12),
      )
    }
    k.beam([i * 9.5, 8.45, -3], [i * 9.5, 10, 5.36], 0.13, 0xf4f9ec)
  }
  k.box(0, 1.53, 4.24, 34, 1.2, 0.12, 0xb4342a)
  k.sign(0, 1.53, 4.33, 24, 1.07, '广东机电职业技术学院   田径场', '#fff8df')
  k.frame()
  for (let s of [-1, 1])
    for (let t of [-1, 1]) {
      const x = track.x + s * 48,
        z = track.z + t * 76
      k.cyl(x, 9.5, z, 0.52, 19, 0.52, 0x8b999d)
      k.block(x, z, 0.52, 0.52, 19)
      k.box(x, 18.2, z, 5.56, 2.1, 0.42, metal)
      for (let i = -2; i <= 2; i++)
        for (let h of [17.73, 18.69]) k.box(x + i, h, z - t * 0.27, 0.82, 0.79, 0.18, 0xfff9cf)
    }
  for (let b of buildings) {
    if (b.wings || b.id === 'workshop' || b.id === 'food') continue
    k.frame(b.x, b.z, b.a)
    for (let i of [-1, 1]) {
      let x = i * b.w * 0.385,
        z = b.d * 0.5 + 1.57
      if (b.id === 'd3' && i < 0) continue
      if (b.id === 'food1' && i > 0) x += 4.35
      let [X, Z] = k.at(x, z)
      if (!k.space.clear(X, Z, 1.14) || (Math.abs(Z) < 10 && X < 40)) continue
      border(k, x, z, 2.62, 1.36)
      flowers(k, x, z, 2.5, 1.23, 17, 0.29)
    }
  }
  k.frame()
  const clearings = [[track.x, track.z, track.w, track.d, 0], ...courts.map((c) => [...c, 0]), ...plazas]
  for (const st of stairs) {
    const { start, end, z, count } = st,
      dx = (end - start) / count
    k.level = 0
    clearings.push([(end + start) * 0.5, z, end - start + 4, 7, 0])
    for (let j = 0; j < count; j++) {
      const x = start + (j + 0.5) * dx,
        y = treadHeight(st, j)
      k.box(x, y - 0.255, z, dx + 0.009, 0.51, 4.18, 0xd9cebb)
      k.box(x - dx / 2 + 0.043, y + 0.003, z, 0.084, 0.009, 4.16, j % 12 === 0 ? 0xf0c058 : 0xb7aa9e)
      for (let s of [-1, 1]) {
        const edge = z + s * 2.04
        k.block(x, edge, dx + 0.008, 0.086, 1.2)
        if (j % 2 === 0) k.cyl(x, y + 0.48, edge, 0.055, 1.04, 0.055, 0x566769)
        if (j + 1 < count)
          k.beam([x, y + 1, edge], [x + dx, treadHeight(st, j + 1) + 1, edge], 0.072, 0x365657, 'box')
      }
    }
    k.level = undefined
  }
  // Sparse flowering shrubs on the slope and shade trees between accommodation blocks.
  for (const [x, z, r] of [
    [331, -21, 1],
    [362, -22.5, 1.08],
    [383, -6, 0.97],
    [399, 5, 1.1],
    [386, 19, 1.2],
    [350, -178, 1],
    [343, -148, 1.17],
    [352, -110, 1.22],
    [374, -149, 1.16],
    [425, -149, 1.33],
    [411, -108, 1.13],
    [397, -83, 1.21],
    [510, -214, 1.08],
    [344, -28, 1.25],
    [377, -30, 1.27],
    [512, -238, 1.13],
    [451, -238, 1.13],
    [318, 24, 1.04],
  ]) {
    if (k.space.clear(x, z, 1.7)) tree(k, x, z, r)
  }
  for (let i = 0; i < 12; i++) {
    const x = 328 + 1.31 * i,
      z = -144 - 1.4 * Math.sin(i * 0.51)
    k.shape('crown', x, 0.51, z, 1.73, 1.25, 1.61, i % 3 === 0 ? 0x8e4564 : 0x619841)
  }
  function reserved(x, z, r) {
    const [u, v] = N.local(x, z)
    if (Math.abs(u) < 27 && v < 202) return true
    if (u > -66 && u < 83 && v > 149 && v < 231) return true
    const [wx, wz] = W.local(x, z)
    if (wx > 2 && wx < 45 && wz > -117 && wz < -18) return true
    if (wx > 30 && wx < 110 && wz > 85 && wz < 123) return true
    if (u > -140 && u < -47 && v > 227 && v < 354) return true
    // The sports hall forecourt and the raised lakeside road have open views.
    if (v > 369 && v < 413 && Math.abs(u) < 75) return true
    if (x > 415 && x < 518 && z > -244 && z < -36) return true
    if (z < -438 && z > -609 && x > 279 && x < 443) return true
    if (z >= -438 && z < -227 && x > 332 && x < 451) return true
    if (Math.hypot(x - 302, z + 139) < 22) return true
    if (clearings.some((p) => within(x, z, ...p, r))) return true
    if (
      buildings.some(
        (b) =>
          within(x, z, b.x, b.z, b.w, b.d, b.a, r + 3.7) ||
          within(x, z, b.door[0] + b.s * 11, b.door[1] + b.c * 11, 10, 29, b.a, r),
      )
    )
      return true
    return stops.some((p) => Math.hypot(x - p.x, z - p.z) < r + 4)
  }
  const segments = []
  for (const [w, ...pts] of roads)
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [X, Z] = pts[i],
        len = Math.hypot(X - x, Z - z)
      segments.push({ x, z, w, len, u: (X - x) / len, v: (Z - z) / len })
    }
  function offRoad(x, z, r) {
    for (const l of segments) {
      const a = x - l.x,
        b = z - l.z,
        d = Math.max(0, Math.min(l.len, a * l.u + b * l.v))
      if ((a - d * l.u) ** 2 + (b - d * l.v) ** 2 < (r + l.w / 2) ** 2) return false
    }
    return true
  }
  for (const l of segments) {
    for (let j = 7; j < l.len - 2; j += 23)
      for (let s of [-1, 1]) {
        const d = s * (l.w / 2 + 2.9)
        const x = l.x + l.u * j - l.v * d,
          z = l.z + l.v * j + l.u * d
        if (reserved(x, z, 1.6) || !offRoad(x, z, 1.8) || !k.space.clear(x, z, 4.1)) continue
        if (s === -1 && j % 32 > 10) {
          lamp(k, x, z)
          if (l.len > 55) bench(k, x + l.u * 2, z + l.v * 2, Math.atan2(-l.v * s, l.u * s))
        } else {
          tree(k, x, z, 1.08 + rand() * 0.29, rand() < 0.11)
          if (rand() < 0.38) flowers(k, x, z, 3, 2.24, 19)
        }
      }
  }
  // Keep lawns open between small groves. Canopies never sit in the gate sightline.
  for (let i = 0; i < 1860; i++) {
    const x = extent.left + rand() * (extent.right - extent.left),
      z = extent.top + rand() * (extent.bottom - extent.top)
    if (!inside(x, z) || reserved(x, z, 4) || !offRoad(x, z, 4.7) || !k.space.clear(x, z, 7.3)) continue
    tree(k, x, z, 0.96 + rand() * 0.68, rand() < 0.06)
    if (rand() < 0.46)
      for (let j = 0; j < 5; j++)
        k.shape(
          'crown',
          x + rand() * 4 - 2,
          0.65,
          z + rand() * 4 - 2,
          2.1,
          1.64,
          2.31,
          pick([0x8eca31, 0x59ab3c]),
          rand(),
        )
  }
  for (let j = 0; j < bounds.length; j++) {
    const [x, z] = bounds[j],
      [a, b] = bounds[(j + 1) % bounds.length],
      d = Math.hypot(a - x, b - z)
    k.frame((x + a) / 2, (z + b) / 2, Math.atan2(a - x, b - z))
    for (let i = -d / 2; i < d / 2; i += 2) {
      const length = Math.min(2, d / 2 - i)
      k.box(0, 0.15, i + length / 2, 0.37, 0.68, length + 0.008, 0xdfc59f)
      for (let h of [0.72, 1.19]) k.box(0, h, i + length / 2, 0.098, 0.09, length + 0.02, ink)
    }
    for (let i = -d / 2; i < d / 2; i += 3.48) {
      k.box(0, 0.71, i, 0.23, 1.42, 0.23, 0xffe9c7)
      if (j === 13 && Math.abs(i) < 19) continue
      if (j >= 18 && j <= 21 && Math.abs(i % 21) > 7) continue
      k.shape('crown', 10, 2.7, i, 10, 7 + rand() * 10, 10, pick([0x44844b, 0x6caa4a, 0x81ba4c]), rand())
    }
    for (let i = -d / 2; i < d / 2; i += 46) {
      const p = k.at(160, i)
      if (
        inside(...p) ||
        bounds.some(([a, b]) => Math.hypot(p[0] - a, p[1] - b) < 80) ||
        segments.some((l) => Math.hypot(l.x - p[0], l.z - p[1]) < 106)
      )
        continue
      k.shape('crown', 160, -4, i, 123, 51 + rand() * 131, 151, pick([0x579989, 0x639a88, 0x7aa777]), rand())
    }
  }
  k.frame(...N(0, 0), northAxis)
  k.box(0, -0.04, -66, 33, 0.06, 93, 0x8a969d)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 15; j++) {
      const z = -41 - j * 5.12
      k.shape('crown', s * 21, 0.5, z, 11, 9, 10, pick([0x719b39, 0x598d37, 0x75ad56]), rand())
      k.box(s * 5.8, 0.002, z, 0.14, 0.018, 2.42, 0xfff3d9)
    }
  }
  for (let j = -5; j <= 5; j++) k.box(21 * j, 4.5, -94, 1.67, 9, 2.01, 0xb8bcb6)
  k.box(0, 9.1, -94, 228, 1.06, 5.4, 0x95a5ab)
  k.box(0, 9.87, -94, 228, 0.69, 5.9, 0xe1ded3)
  // The library lane has a clear sightline to the hall and a short parking strip.
  k.frame(...N(-69, 281), northAxis)
  k.box(0, 0.012, 0, 8, 0.022, 113, 0x8b9092)
  for (const s of [-1, 1]) {
    k.box(s * 3.84, 0.028, 0, 0.085, 0.007, 113, 0xe8e2d2)
    for (let j = 0; j < 8; j++) {
      k.box(0, 0.029, s * (5 + 6.8 * j), 0.13, 0.007, 2.5, 0xfff9e9)
      k.box(6.84, 0.028, s * (6 + 2.81 * j), 5.15, 0.008, 0.092, 0xfff6dd)
    }
    k.box(9.4, 0.028, s * 15.85, 0.1, 0.008, 19.78, 0xfff6dd)
    for (const z of [s * 12, s * 26]) {
      border(k, 12.3, z, 2.7, 6.18)
      flowers(k, 12.3, z, 2.45, 6, 32, 0.31)
      lamp(k, 10.34, z)
    }
    border(k, -6.33, s * 27, 3.18, 6.08)
    flowers(k, -6.33, s * 27, 2.89, 5.7, 32, 0.31)
  }
  for (let i = -4; i <= 4; i++) k.box(i * 0.82, 0.029, 0, 0.42, 0.008, 3.81, 0xfffbe6)
  k.frame()
  xiudeGarden(k)
  k.frame(...N(0, 0), northAxis)
  // Palm beds frame the approach, keeping the central stairs and both vehicle lanes clear.
  for (const s of [-1, 1]) {
    for (const y of [159, 178, 197]) {
      border(k, 34 * s, y, 4.9, 5.1)
      palm(k, 34 * s, y, 8.4)
      flowers(k, 34 * s, y - 1.61, 4.26, 1.33, 28, 0.19)
    }
    for (let j = 0; j < 7; j++) k.box(35 * s, 0.029, 172 + 7 * j, 29, 0.019, 0.26, 0xb48468)
    for (const x of [24, 38]) {
      border(k, s * x, 221.2, 12.18, 5.2)
      flowers(k, s * x, 219.78, 11, 1.34, 53, 0.28)
      if (x === 38) tree(k, x * s, 221.55, 1.11)
      for (let j = -4; j <= 4; j++)
        k.shape('crown', s * x + j * 1.24, 0.76, 221.3, 2.25, 1.66, 2.13, j % 2 ? 0x609044 : 0x82b446, j)
    }
  }
  k.frame()
}
