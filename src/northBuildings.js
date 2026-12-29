import { flights } from './map.js'
import { panel, condenser } from './residence.js'
import {
  glass,
  fins,
  front,
  entrance,
  terrace,
  nameplate,
  flight,
  clay,
  red,
  stone,
  iron,
  cream,
} from './facades.js'

const ruby = 0xbd2037,
  steel = 0x526775
function library(k, b) {
  const { w, d } = b,
    H = 33.5
  const f = flights.find((f) => f.b === b)
  k.frame(b.x, b.z, b.a)
  k.box(0, H / 2, 0, w - 0.4, H, d - 0.36, 0x81483d)
  k.box(0, H - 0.42, 0, w + 5, 0.85, d + 4.45, ruby)
  k.box(0, H + 0.083, 0, w + 4.8, 0.17, d + 4.24, 0xc8c1bc)
  k.box(0, H - 0.99, 0, w + 4.6, 0.29, d + 4, 0x882039)
  for (const s of [-1, 1]) {
    panel(k, s * 30, H + 1.08, -8, 5.57, 2.14, 5.72)
    k.box(s * 30, H + 2.21, -8, 5.79, 0.14, 5.89, cream)
    for (let j = 0; j < 6; j++) k.box(s * 31, H + 0.51, -1 + 2.26 * j, 18, 0.16, 2, 0x547792, 0, -0.18)
  }
  for (let side = 0; side < 4; side++) {
    const width = front(k, b, side)
    if (side === 0) {
      // Two projecting reading stacks flank the recessed entrance and horizontal metal screens.
      for (const s of [-1, 1]) {
        const x = s * 28.46,
          l = 35.44
        panel(k, x, 2.85, 0.07, l, 5.7, 0.65, 0x984436)
        for (let i = -1.5; i <= 1.5; i++) {
          const u = x + i * 7.79
          k.box(u, 2.29, 0.51, 6.46, 4.76, 0.82, stone)
          k.box(u, 2.03, 0.95, 5.42, 4.08, 0.09, 0x46373a)
          glass(k, u, 1.81, 1.01, 4.6, 3.5, 4, 0x254253)
        }
        k.box(x, 18.89, 0.71, l, 26.47, 1.92, iron)
        glass(k, x, 18.98, 1.735, l, 26.62, 32, 0x44879d)
        for (let j = 0; j < 7; j++) {
          const y = 6.44 + j * 3.39
          k.box(x, y - 0.85, 2.23, l + 0.38, 0.23, 2.74, 0x738088)
          k.box(x, y, 2.31, l + 0.4, 1.48, 2.56, 0xe6e5db)
          k.box(x, y + 0.74, 2.42, l + 0.51, 0.11, 2.56, cream)
          k.box(x, y + 1.17, 1.87, l, 0.12, 0.22, iron)
        }
        k.box(x, 29.16, 1.91, l, 0.12, 0.17, iron)
        k.box(s * 10.61, 19.04, 0.87, 0.36, 26.98, 2.07, steel)
      }
      glass(k, 0, 18.8, -0.05, 21.26, 27.49, 14, 0x357890, steel)
      for (let j = 0; j < 19; j++) k.box(0, 11.87 + j * 0.85, 0.65, 21.33, 0.23, 1.48, iron, 0, 0.15)
      for (const y of [8.39, 10.68, 28.45, 31.3]) k.box(0, y, 0.14, 21.4, 0.19, 0.28, stone)
      k.box(0, 6.27, 0.21, 7.77, 4.04, 0.5, stone)
      glass(k, 0, 6.19, 0.46, 6.8, 3.66, 4, 0x294358, steel)
      k.sign(0, 9.53, 0.32, 7.82, 1.95, '图 书 馆', '#ff8862', '', 'STKaiti')
      for (const s of [-1, 1]) k.box(s * 0.17, 5.91, 0.67, 0.08, 0.89, 0.06, cream)
      for (let i = 0; i < 10; i++) {
        const x = (i - 4.5) * 6.27
        k.sign(x, H + 2.57, 0.07, 5.79, 5.72, '广东机电职业技术学院'[i], '#c21d2a')
        for (const a of [-1, 1]) {
          k.box(x + a * 2.04, H + 2.28, -0.05, 0.061, 4.41, 0.09, steel)
          k.beam([x + a * 2.04, H + 4.38, -0.14], [x + a * 2.04, H, -2.65], 0.08, steel, 'box')
        }
      }
    } else if (side === 2) {
      glass(k, 0, 17, 0, 89, 30, 32, 0x264155)
      for (let i = 0; i < 32; i++) k.box(0, 4 + i * 0.79, 0.3, 31, 0.21, 0.77, steel)
      for (const s of [-1, 1]) {
        fins(k, s * 29, 16.56, 0.71, 24.8, 28.25, 12, cream, 1.86)
        k.box(s * 44, 16, 0, 5, 32, 1.44, ruby)
      }
      k.box(0, 31.43, 0.5, width, 3.4, 1.73, ruby)
      glass(k, 0, 2.5, 0.25, 20, 4.89, 8)
    } else {
      panel(k, 0, 2.67, 0, width, 5.34, 0.56)
      glass(k, 0, 18.77, 0, width - 0.27, 27.02, 28, 0x477b90)
      for (let j = 0; j < 7; j++) k.box(0, 6.44 + j * 3.39, 0.28, width, 1.55, 1.74, stone)
      for (let a = -4; a <= 4; a++) glass(k, a * 5.41, 2.26, 0.32, 4.47, 3.99, 3, 0x234558)
    }
    k.ao(0, 0.72, width * 1.32, 6)
  }
  flight(k, f)
}

// Central court. The glass office facade faces the gate, the stair faces the library.
function office(k, b) {
  const H = 25.8
  for (let i = 0; i < 4; i++) {
    const w = front(k, b, i)
    panel(k, 0, H / 2, -4.52, w, H, 8.74, clay)
    // Open-air galleries seen from the opposite wing.
    k.box(0, H / 2, -9, w, H, 0.33, 0x60545a)
    for (let j = 0; j < b.n; j++) {
      k.box(0, j * 4.3 + 0.6, -9.8, w, 1.12, 1.7, cream)
      k.box(0, j * 4.3 + 1.26, -10.64, w, 0.13, 0.09, iron)
    }
    if (i === 0) {
      glass(k, 0, 13, 0.02, w - 5, 24, 21, 0x315567)
      for (let j = 1; j < 6; j++) k.box(0, j * 4.3, 0.13, w, 1.02, 0.79, stone)
      for (const s of [-1, 1]) {
        const x = s * 14.45
        panel(k, x, 13.87, 0, 7.8, 27.8, 1.57, red)
        for (let f = 0; f < 6; f++) glass(k, x, f * 4.17 + 2.1, 0.82, 4.7, 1, 4, 0x355474)
        for (let j = 1; j < 6; j++) k.box(s * 6.91, j * 4.3 - 0.62, 0.71, 7.07, 0.3, 1.08, cream)
      }
      nameplate(k, '崇实楼', -10.88, 20, 1.02, 2.12)
      entrance(k, b.name, 2.8, 8.95, false)
    } else {
      for (let j = 0; j < 6; j++) {
        const l = w - 6,
          y = 2.1 + 4.28 * j
        glass(k, 0, y, 0.03, l, 3.07, Math.round(w / 2.3), j % 2 ? 0x3c647e : 0x335a71, steel)
        k.box(0, y - 1.83, 0.19, l, 0.98, 0.55, j === 0 || j === 3 || j === 4 ? cream : clay)
      }
      for (const s of [-1, 1]) panel(k, s * (w / 2 - 2), 13.01, 0.11, 4, 26.42, 0.57, red)
      if (i === 3) {
        for (let j = 0; j < 4; j++) {
          k.box(19 + j * 2.83, 12.96, 0.75, 2.15, 24.84, 1.66, 0xde9247)
          for (let f = 0; f < 6; f++) glass(k, 19 + j * 2.83, 2.32 + 4.24 * f, 1.62, 1.38, 2.54, 1)
        }
        nameplate(k, '崇实楼', -27.8, 19, 0.55, 2.46)
      }
    }
    k.box(0, H + 0.3, -4.55, w + 0.18, 0.68, 9.36, stone)
    k.box(0, H + 0.88, -0.12, w, 0.82, 0.49, red)
  }
  flight(
    k,
    flights.find((f) => f.b === b),
  )
}

function block(k, b) {
  const tall = b.id === 'innovate',
    h = tall ? 4.07 : 4.25,
    H = h * b.n
  k.frame(b.x, b.z, b.a)
  panel(k, 0, H / 2, 0, b.w - 0.08, H, b.d - 0.08, clay)
  terrace(k, b, H)
  for (let i = 0; i < 4; i++) {
    const w = front(k, b, i),
      l = w - (tall ? 13 : 10)
    for (let s of [-1, 1]) {
      const u = s * (w / 2 - 3.12)
      panel(k, u, H / 2, 0.19, 6.12, H, 1.18, red)
      for (let f = 0; f < b.n; f++) glass(k, u, (f + 0.55) * h, 0.83, 3.78, 1.03, 3, 0x324a59)
      k.box(u, H + 2.03, 0.22, 0.69, 4.11, 1.21, red)
    }
    k.box(0, H + 4, 0.14, w - 5.61, 0.71, 0.98, red)
    for (let j = -2; j <= 2; j++) k.box((j * l) / 5, H + 3.93, -2.48, 0.34, 0.38, 5.32, red)
    glass(k, 0, H * 0.51, 0.08, l, H - 0.63, Math.round(l / 1.9), 0x35546d)
    for (let j = 0; j < b.n; j++) {
      const y = h * (j + 0.5)
      const accent = tall ? j > 4 : j > 0
      k.box(0, y - h * 0.42, 0.35, l, 0.97, 0.62, accent ? cream : clay)
      k.box(0, y + 0.81, 0.22, l, 0.09, 0.13, iron)
      if (!tall)
        for (let a = -4; a <= 4; a++) {
          k.range = 102
          if ((a + j) % 3 === 0) condenser(k, (a * l) / 9, y - 0.71, 0.56)
          k.range = 0
        }
    }
    const count = Math.round(l / 4.3)
    for (let j = 0; j <= count; j++) {
      const x = (j / count - 0.5) * l
      k.box(x, H * 0.53, 0.34, tall ? 0.42 : 0.67, H * 0.94, 0.82, cream)
    }
    if (tall) {
      // Off-centre nested red and pale bays, with an exposed roof truss.
      for (const s of [-1, 1]) {
        const w0 = l * 0.53
        const x = s * l * 0.108
        const y = s > 0 ? H - 8.82 : 10.02
        const col = s > 0 ? cream : red
        k.box(x, y, 1.07, w0, 12.96, 1.24, col)
        for (let f = -1; f <= 1; f++)
          for (let j = -2; j <= 2; j++)
            glass(k, x + j * w0 * 0.19, y + f * 4.13, 1.74, w0 * 0.16, 2.8, 3, 0x315670)
      }
    } else if (i === 3 || i === 2) {
      const x = -l * 0.13
      panel(k, x, 4.49, 0.78, l * 0.58, 9.02, 2.13, red)
      for (let j = -2; j <= 2; j++)
        for (let f = 0; f < 2; f++) glass(k, x + j * l * 0.105, 2.09 + h * f, 1.91, l * 0.087, 2.89, 2)
    }
    if (i === 0) {
      nameplate(k, b.name, -w / 2 + 3.08, H - 3.74, 1.03, 2.32)
      entrance(k, b.name, 0, 9.1)
    }
    if (i === 1) nameplate(k, b.name, w / 2 - 3.08, H - 3.74, 1.03, 2.32)
    k.ao(0, 1, w * 1.2, 5)
  }
}
export const northModels = { library, office, westhall: block, innovate: block }
