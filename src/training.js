import { strong } from './strong.js'
import { panel, condenser } from './residence.js'
import {
  front,
  glass,
  fins,
  entrance,
  nameplate,
  terrace,
  red,
  clay,
  cream,
  stone,
  iron,
  teal,
} from './facades.js'

// The west-facing ends of the three training colleges are visible from the west gate.
function tower(k, w, H, side) {
  const x = (w / 2 - 4.76) * side
  panel(k, x, H * 0.5 + 1, 0.41, 9.54, H + 2, 1.6, red)
  glass(k, x - side * 3.24, H * 0.5, 1.29, 1.44, H, 1, 0x33414b)
  for (let f = 0; f < 5; f++) glass(k, x + side * 0.87, 2.68 + f * 4.29, 1.27, 4.75, 0.84, 4, 0x344d5e, stone)
  k.box(x, H + 2, 0.51, 9.72, 0.21, 1.71, stone)
}
function teachingEnd(k, b, w, H) {
  const cnc = b.id === 'cnc',
    electric = b.id === 'info'
  tower(k, w, H, -1)
  glass(k, 4.82, H / 2, 0.01, w - 9.8, H - 0.54, 18, 0x30556d)
  for (let j = 1; j < 5; j++) k.box(4.77, j * 4.3, 0.34, w - 9.72, 0.33, 0.9, stone)
  const width = w - 15
  if (electric) {
    panel(k, w * 0.28, 12, 0.69, w * 0.44, 16, 1.06, clay)
    for (let i = 0; i < 6; i++) glass(k, 5.82 + i * 3.1, 11.7, 1.24, 1.94, 13, 1)
    for (let j = 1; j <= 3; j++) k.box(13.8, j * 4.32 + 0.17, 1.34, 20, 0.62, 0.23, cream)
    panel(k, -4.6, 17.6, 0.51, 9, 9.92, 1.2, red)
    k.box(0, 19.4, 0.98, w, 1.72, 0.45, cream)
    nameplate(k, '电气技术学院', -9.2, 17.42, 0.98, 1.6)
  } else {
    const x = 7.35
    panel(k, x, 8.96, 0.78, width, 9.33, 1.05, red)
    for (let a = 0; a < 7; a++) {
      const u = x - width / 2 + 1.68 + a * 2.27
      for (const y of [6.57, 10.84]) glass(k, u, y, 1.32, 1.01, 3.18, 1, 0x324553)
    }
    glass(k, 14.66, 8.92, 1.36, 8.71, 7.51, 4, 0x456473)
    fins(k, 14.66, 8.95, 1.62, 9.14, 7.65, 10, cream, 0.48)
    k.box(14.66, 8.65, 1.81, 9.77, 0.62, 0.24, red)
    for (let j = 0; j < 4; j++) k.box(-6.44 + j * 8.96, 2.23, 0.94, 0.52, 4.46, 0.69, cream)
    if (cnc) {
      k.box(7.48, 14.35, 0.8, width, 0.33, 1.47, stone)
      for (const u of [-6.37, 6, 19.82]) k.box(u, 16.22, 0.77, 0.37, 3.97, 0.56, stone)
      k.box(5.31, 18.18, 0.53, w - 10.83, 0.3, 1.22, red)
      for (let i = 0; i < 17; i++) k.box(-10.3 + i * 1.94, 17.49, 0.98, 0.34, 0.44, 1.6, iron)
    } else {
      panel(k, 4.62, 19.4, 0.78, w - 9.06, 4.56, 1.23, clay)
      for (let i = 0; i < 13; i++) glass(k, -10.65 + i * 2.35, 19.45, 1.47, 1.16, 3.24, 1, 0x3e5668)
      for (const x of [1.14, 5.69, 10.22]) condenser(k, x, 9.35, 1.7)
    }
    nameplate(k, cnc ? '先进制造技术学院' : '电子与通信学院', -5.97, 12.82, 1.43, cnc ? 1.07 : 1.22)
  }
  entrance(k, b.name, 0, 7.44)
}
function flank(k, b, w, H, face) {
  const width = w - 5.72,
    count = Math.floor(width / 4.12)
  glass(k, 0, H * 0.5, 0.03, width, H - 0.55, count * 2, 0x3b5e69)
  for (let j = 0; j < 5; j++) {
    const y = 4.3 * j
    k.box(0, y + 0.61, 0.17, w, 1.18, 0.6, j === 4 || face === 2 ? red : stone)
    k.box(0, y + 3.89, 0.27, width, 0.52, 0.72, clay)
    if (j > 0 && face !== 2) {
      k.range = 103
      for (let i = 0; i < count; i += 3) condenser(k, ((i + 0.5) / count - 0.5) * width, y + 1.62, 0.43)
      k.range = 0
    }
  }
  for (let i = 0; i <= count; i++) {
    const x = width * (i / count - 0.5)
    k.box(x, H * 0.5, 0.29, 0.46, H, 0.81, face === 2 || i % 4 === 0 ? red : cream)
  }
  if (b.id === 'cnc') {
    panel(k, -w * 0.27, 10.61, 0.47, w * 0.44, 12.9, 0.74, red)
    for (let i = 0; i < 8; i++)
      for (let f = 0; f < 3; f++) glass(k, -w * 0.45 + i * w * 0.05, 6.5 + 4.3 * f, 0.88, w * 0.03, 2.94, 1)
    fins(k, 9, 19.24, 0.48, 22, 3.36, 19)
  } else if (b.id === 'info') {
    for (let x = -w * 0.37; x < w * 0.4; x += 3.1) k.box(x, 10.7, 0.82, 1.72, 21.42, 0.88, clay)
  } else if (b.id === 'elect') {
    fins(k, -w * 0.13, 15.19, 0.71, w * 0.59, 11.84, 28, cream)
    panel(k, w * 0.3, 13.02, 0.72, w * 0.27, 16.86, 0.51, red)
    for (let j = 1; j < 5; j++) glass(k, w * 0.3, 2.17 + 4.31 * j, 1, w * 0.22, 2.89, 6)
  }
}
function automotive(k, b, w, H, i) {
  if (i === 1) {
    // White screen facing the west gate.
    k.box(0, 12.91, 0.36, w, 17.38, 0.76, cream)
    glass(k, 5, 12.84, 0.79, w - 12, 16.63, 14, 0x765d56)
    for (let f = 1; f < 5; f++) k.box(5, f * 4.31 + 0.39, 0.87, w - 11.94, 0.79, 0.21, clay)
    fins(k, 5, 12.94, 1.14, w - 11.51, 17.51, 28, cream, 0.98)
    nameplate(k, '汽车学院', -w / 2 + 4.73, 14.33, 0.84, 1.44, '#a43529')
    glass(k, 1.5, 2.1, 0.04, 21, 3.97, 9)
    return
  }
  if (i !== 0) {
    flank(k, b, w, H, i)
    return
  }
  // A curved lower curtain wall, with red open rectangular bays above the entrance.
  const r = 50,
    arc = 0.64
  k.box(0, H / 2, 0.15, w, H, 0.58, cream)
  glass(k, 0, 13.3, 0.47, w - 5, 13.02, 38, 0x214961)
  for (let i = 0; i < 23; i++) {
    const a = ((i - 11) * arc) / 11.5
    const x = r * Math.sin(a),
      z = r * Math.cos(a) - 38.95
    const depth = 0.58 + z * 0.128
    const w1 = 2 * r * Math.tan(arc / 23)
    const position = k.at(x, depth)
    k.frame(...position, b.a + Math.atan(0.128 * Math.tan(a)))
    glass(k, 0, 3.21, 0, w1, 6.43, 2, i % 5 === 0 ? 0x397ea4 : 0x1a527e)
    k.box(0, 3.43, 0.14, w1, 0.084, 0.16, iron)
    k.box(0, 6.4, 0.03, w1, 0.16, 0.36, cream)
    front(k, b)
  }
  for (const y of [7.57, 16.84, 21.12]) k.box(0, y, 0.99, w - 0.36, 1.15, 1.39, cream)
  for (let i = 0; i < 9; i++) {
    const x = -27.5 + i * 5.77
    panel(k, x, 14.1, 1.19, 5.77, 5.16, 1.32, red)
    glass(k, x, 14.2, 1.88, 4.05, 3.52, 2, 0x1c4764)
  }
  for (let i = 0; i < 9; i++) k.box((i - 4) * 7.58, 18.84, 0.83, 0.66, 3.91, 1.24, stone)
  for (let s of [-1, 1]) k.box(s * (w / 2 - 0.48), 11, 1, 1, 22, 1.12, cream)
  k.box(0, 2.47, 2.15, 10.47, 4.9, 0.43, stone)
  glass(k, 0, 1.93, 2.4, 8.77, 3.81, 6, 0x234154, stone)
  k.sign(0, 4.42, 2.42, 6.46, 1.03, '汽 车 学 院', '#bd3124', '', 'STKaiti')
  k.sign(0, 22.83, 0.21, 36, 2.18, '广 东 机 电 职 业 技 术 学 院', '#bf2838')
  for (let j = -5; j <= 5; j++) k.box(j * 3.12, 22.31, 0, 0.08, 1.75, 0.07, steel)
}
const steel = 0x7c939e
export function training(k, b) {
  const H = b.n * (b.id === 'workshop' ? 4.22 : 4.3)
  k.frame(b.x, b.z, b.a)
  // Model the four wings individually so the central void remains open from above.
  for (let i = 0; i < 4; i++) {
    const w = front(k, b, i)
    panel(k, 0, H / 2, -4.82, w, H, 9.63, clay)
    k.box(0, H + 0.09, -4.78, w, 0.19, 9.7, 0x92837b)
    k.box(0, H + 0.59, 0, w, 1.1, 0.36, red)
    k.box(0, H + 1.16, 0, w, 0.095, 0.46, stone)
    for (let f = 1; f < b.n; f++) k.box(0, (H * f) / b.n + 0.45, -10.18, w - 19, 0.94, 1.09, cream)
    if (b.id === 'auto') automotive(k, b, w, H, i)
    else if (b.id === 'workshop') strong(k, b, w, H, i)
    else if (!i) teachingEnd(k, b, w, H)
    else flank(k, b, w, H, i)
    k.ao(0, 0.61, w * 1.29, 4.6)
  }
}

export function market(k, b) {
  k.frame(b.x, b.z, b.a)
  panel(k, 0, 4.65, 0, b.w, 9.3, b.d, clay)
  terrace(k, b, 9.3)
  for (let i = 0; i < 4; i++) {
    const w = front(k, b, i)
    glass(k, 0, 6.57, 0.12, w - 1.6, 2.88, Math.round(w / 1.6))
    glass(k, 0, 1.97, 0.12, w - 1.6, 3.88, Math.round(w / 1.8), teal)
    for (let j = -3; j <= 3; j++) k.box(j * w * 0.14, 4.34, 0.19, 0.41, 8.7, 0.39, cream)
    if (i) continue
    k.box(0, 4.25, 0.58, w, 1.16, 1.44, 0x167777)
    k.sign(0, 4.27, 1.32, 7, 1.05, '生 活 超 市', '#fff6d1')
    for (const s of [-1, 1])
      for (let l = 0; l < 15; l++) {
        const x = s * (3.69 + l * 0.79)
        const col = l % 2 ? cream : 0xf9a538
        k.box(x, 3.29, 1.15, 0.8, 0.15, 1.99, col, 0.0, 0.23)
        k.box(x, 2.99, 2.08, 0.8, 0.38, 0.11, col)
      }
    glass(k, 0, 1.75, 0.51, 5.18, 3.5, 4, 0x244050, stone)
  }
}
