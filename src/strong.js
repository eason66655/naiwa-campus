import { front, glass, nameplate, iron, clay, red, stone } from './facades.js'
import { panel, condenser } from './residence.js'
import { strongFlights, westAxis, W } from './map.js'
import { bike, tree } from './garden.js'
import { parkedCar } from './residentialStreet.js'

const ash = 0x9da6a6,
  silver = 0xc9d3d3,
  shale = 0x54616b,
  dark = 0x294556

// The brick spine separates the recessed ribbon windows and the projecting lab grid.
function labs(k, H) {
  const x = 21.9
  glass(k, x, 2.74, 0.12, 30.4, 5.46, 23, dark)
  // Keep the first bay recessed so the ramp can turn onto the shared landing.
  for (let j = 1; j <= 20; j++) {
    const u = 6.95 + j * 1.496
    panel(k, u, 2.83, 0.81, 0.56, 5.66, 1.64, red)
    k.block(u, 0.84, 0.56, 1.58, 5.65)
  }
  panel(k, x, 5.94, 0.74, 31.11, 0.89, 1.62, red)
  for (const y of [7.97, 31.81, 35.87]) {
    glass(k, x, y, 0.36, 30.05, 3.17, 24, 0x658496)
    panel(k, x, y + 1.94, 0.49, 30.45, 0.76, 1.11, y === 35.87 ? clay : stone)
    k.box(x, y - 1.52, 0.81, 30.5, 0.19, 1.21, ash)
    for (let j = 0; j <= 5; j++) k.box(x + (j - 2.5) * 5.96, y, 0.82, 0.32, 3.15, 0.93, stone)
    k.range = 134
    for (let r = 0; r < 4; r++) k.box(x, y - 1.34 + r * 0.17, 1.34, 30.16, 0.083, 0.08, shale)
    k.range = 0
  }
  for (let f = 0; f < 5; f++) {
    const y = 9.98 + 4 * f
    panel(k, x, y + 0.54, 0.31, 30, 1.23, 0.81, red)
    glass(k, x, y + 2.45, 0.29, 30, 2.65, 25, f % 2 ? 0x4e6b7e : 0x53758a)
    k.box(x, y + 1.21, 0.7, 30.24, 0.14, 0.83, stone)
    k.box(x, y + 3.85, 0.7, 30.24, 0.31, 1.04, stone)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 5.96
      k.range = 155
      k.box(u + 1.28, y + 0.22, 1.05, 2.38, 0.12, 0.92, shale)
      condenser(k, u + 0.7, y + 0.63, 1.02)
      if ((j + f) % 3) condenser(k, u + 1.81, y + 0.63, 1.02)
      k.box(u + 2.37, y + 1.31, 0.91, 0.068, 2.48, 0.096, silver)
      k.range = 0
    }
  }
  for (let j = 0; j <= 5; j++) k.box(x + (j - 2.5) * 5.96, 19.94, 1.03, 0.84, 20.47, 1.36, stone)
  for (let y of [9.85, 29.94]) k.box(x, y, 1.03, 30.97, 0.58, 1.45, stone)
  panel(k, 38.65, H / 2, 0.76, 3.7, H, 1.59, clay)
  k.block(38.65, 0.8, 3.7, 1.6, H)
  for (let f = 1; f <= 8; f++) glass(k, 37.97, 3.74 + 4 * f, 1.61, 0.91, 2.87, 1, dark)
}
function eastWing(k, H) {
  panel(k, -22.15, 2.94, 0.16, 36.48, 5.88, 0.34, red)
  glass(k, -25.4, 2.88, 0.4, 19.7, 4.71, 12, dark)
  for (let j = -2; j <= 2; j++) panel(k, -25.4 + 4 * j, 2.96, 0.56, 0.51, 5.92, 1.07, clay)
  for (let f = 0; f < 8; f++) {
    const y = 7.86 + 4 * f
    glass(k, -21.3, y, 0.12, 31.97, 2.89, 24, 0x557486)
    panel(k, -21.3, y - 1.83, 0.23, 32.4, 0.89, 0.53, f === 0 ? red : stone)
    k.box(-21.3, y - 1.41, 0.42, 32.37, 0.17, 0.77, ash)
    for (let i = -2; i <= 2; i++) k.box(-21.3 + i * 6.42, y, 0.43, 0.19, 3.99, 0.68, shale)
    k.range = 145
    for (let i = 0; i < 4; i++) k.box(-21.3, y - 1.24 + i * 0.22, 0.8, 32.1, 0.07, 0.085, shale)
    k.range = 0
  }
  for (const x of [-38.77, -5.68]) panel(k, x, H / 2, 0.47, 3.32, H, 1.05, clay)
  k.block(-22.39, 0.49, 36.16, 1, H)
  panel(k, -21.13, H - 0.38, 0.49, 32.69, 1.01, 1.08, clay)
  for (const x of [-14.26, -6.1]) {
    glass(k, x, 3.57, 1.08, 1.24, 3.89, 1, dark)
    k.box(x, 3.57, 1.17, 1.28, 0.083, 0.08, iron)
  }
  condenser(k, -14.22, 3.66, 1.44)
  for (const x of [-13.32, -13.1]) k.box(x, 3.52, 0.6, 0.082, 4.18, 0.09, stone)
  // Raised service apron beside the entrance, with a continuous steel guard.
  k.box(-10.89, 0.72, 1.45, 10.88, 1.44, 2.78, ash)
  k.box(-10.89, 1.46, 1.45, 10.88, 0.08, 2.79, stone)
  k.block(-10.89, 1.45, 10.88, 2.78, 2.56)
  k.range = 116
  for (let i = 0; i <= 48; i++) {
    const d = i % 8 ? 0.029 : 0.079
    k.cyl(-5.49 - i * 0.224, 2.03, 2.74, d, 1.09, d, silver)
  }
  for (const y of [1.58, 2.51, 2.58]) k.box(-10.87, y, 2.74, 10.85, 0.054, 0.054, silver)
  k.range = 0
}
function entry(k, H) {
  panel(k, 2.96, H / 2 + 3.28, 0.72, 4.65, H - 4.38, 1.51, clay)
  nameplate(k, '强能楼', 2.96, H - 1.19, 1.54, 2.8)
  for (const u of [-2.04, 6.04]) {
    panel(k, u, H / 2 + 2.67, 0.42, u < 0 ? 5.32 : 1.54, H - 4.56, 1.02, red)
    glass(k, u, 21.67, 0.97, 1.09, 31.21, 1, dark)
    for (let j = 0; j <= 7; j++) k.box(u, 6.36 + j * 4, 1.15, 1.16, 0.46, 0.25, stone)
  }
  k.box(0, 3.67, 0.14, 10.66, 4.4, 0.39, iron)
  glass(k, 0, 3.49, 0.38, 9.43, 3.99, 8, dark)
  for (const s of [-1, 1]) {
    panel(k, s * 4.94, 3, 0.62, 0.73, 6, 1.28, red)
    k.block(s * 4.94, 0.62, 0.73, 1.28, 6)
    k.box(s * 2.39, 3.51, 0.57, 0.17, 4, 0.22, silver)
    for (let j = 0; j < 2; j++) {
      k.box(s * 0.19, 2.86, 0.64 + j * 0.086, 0.048, 0.71, 0.085, 0xe6d098)
      k.cyl(s * (1.37 + j * 2.13), 5.35, 2.1, 0.32, 0.067, 0.32, 0xfff2c5)
    }
    k.box(s * 2.39, 2.58, 0.57, 4.6, 0.079, 0.06, 0xbddfe5)
  }
  k.box(0, 5.58, 1.78, 11.25, 0.39, 3.78, ash)
  k.box(0, 5.36, 1.94, 11.18, 0.053, 3.32, stone)
  k.box(0, 5.81, 3.64, 11.31, 0.14, 0.15, silver)
  k.sign(0, 7.41, 1.64, 4.45, 0.9, '强 能 楼', '#fff4db', '', 'STKaiti')
  k.block(0, 0.31, 9.56, 0.63, 5.29)
  for (const { offset: x = 0, width: w, landing: l, steps, run, rise: h, ramp, openSide } of strongFlights) {
    k.box(x, h / 2 - 0.04, l / 2, w, h - 0.08, l, ash)
    k.box(x, h - 0.04, l / 2, w, 0.08, l, stone)
    if (ramp) {
      const a = Math.atan2(h, run)
      k.box(x, h / 2 - 0.83, l + run / 2, w, 1.63, Math.hypot(h, run), ash, 0, a)
      k.box(x, h / 2 - 0.051, l + run / 2, w, 0.1, Math.hypot(h, run), stone, 0, a)
    } else
      for (let i = 0; i < steps; i++) {
        const y = h * (1 - i / steps),
          z = l + ((i + 0.5) * run) / steps
        k.box(x, y / 2, z, w, y, run / steps, ash)
        k.box(x, y - 0.029, z, w, 0.058, run / steps + 0.039, 0xd6d4ce)
        k.box(x, y - 0.066, z + 0.21, w, 0.026, 0.031, shale)
      }
    for (const s of [-1, 1]) {
      const u = x + (s * w) / 2
      for (const r of [0.16, 0.95, 1.05]) {
        if (s !== openSide) k.beam([u, h + r, 0.51], [u, h + r, l], 0.059, silver, 'tube')
        k.beam([u, h + r, l], [u, r, l + run], 0.062, silver, 'tube')
      }
      k.range = 100
      const posts = ramp ? 36 : 24
      for (let i = 0; i <= posts; i++) {
        const v = 0.65 + ((run + l - 0.65) * i) / posts,
          y = h * Math.min(1, (l + run - v) / run)
        if (s === openSide && v < l) continue
        const d = i % 6 ? 0.032 : 0.085
        k.cyl(u, y + 0.51, v, d, 1.09, d, silver)
      }
      k.range = 0
    }
  }
}
function flank(k, w, H, i) {
  const end = i === 1 ? -1 : 1,
    span = w - 17,
    mid = -end * 5.7
  panel(k, end * (w / 2 - 6.31), H / 2, 0.27, 12.4, H, 0.65, red)
  for (let f = 0; f < 9; f++) {
    const y = 4.22 * f + 2.27
    glass(k, mid, y, 0.21, span, 3.03, Math.round(span / 1.7), f ? 0x4b6879 : dark)
    k.box(mid, y - 1.93, 0.39, span, 1.05, 0.88, stone)
    glass(k, end * (w / 2 - 6.31), y, 0.68, 10.1, 0.82, 6, dark)
  }
  for (let j = 0; j <= Math.round(span / 6); j++) {
    const x = mid + span * (j / Math.round(span / 6) - 0.5)
    panel(k, x, H / 2, 0.62, 0.91, H, 1.26, j % 2 ? clay : red)
    k.block(x, 0.58, 1.01, 1.32, H)
  }
  k.block(0, 0.36, w, 0.78, H)
}
export function strong(k, b, w, H, i) {
  if (i) return flank(k, w, H, i)
  eastWing(k, H)
  labs(k, H)
  entry(k, H)
  for (const u of [-26, 2, 32]) {
    panel(k, u, H + 1.36, -5.46, 6.43, 2.52, 6.17, clay)
    k.box(u, H + 2.69, -5.46, 6.94, 0.23, 6.72, stone)
    for (let j = -2; j <= 2; j++) k.box(u, H + 1.26 + j * 0.21, -2.32, 4.81, 0.14, 0.21, shale)
  }
  forecourt(k)
  front(k, b)
}
function forecourt(k) {
  for (let j = 0; j < 2; j++) bike(k, ...W(79.7 + j * 2.14, 117.7), westAxis - 0.16)
  k.frame(0, 0, westAxis)
  k.box(29, 0.044, 115.67, 18.2, 0.044, 13.8, 0x687581)
  for (let j = 0; j <= 5; j++) k.box(21.3 + j * 3.02, 0.073, 116, 0.104, 0.023, 5.2, 0xfdf9dc)
  k.box(28.85, 0.079, 118.57, 15.19, 0.026, 0.112, 0xfdf9dc)
  for (const [n, col] of [
    [0, 0xf7f8f3],
    [2, 0x354551],
    [3, 0xb6c0c4],
  ])
    parkedCar(k, ...W(22.81 + n * 3.02, 116), col, westAxis + Math.PI)
  k.frame(0, 0, westAxis)
  for (let j = -4; j <= 4; j++) k.box(70 + 0.75 * j, 0.065, 105.5, 0.45, 0.036, 7.03, 0xfffae4)
  for (const z of [111.04, 111.38]) k.box(82, 0.058, z, 55, 0.04, 0.18, 0xaa7965)
  // Tapered planted bank along the parking approach. The retaining wall follows its diagonal.
  for (let i = 0; i < 20; i++) {
    const x = 38 + i,
      d = 7.5 - i * 0.235,
      z = 110.73 + d / 2
    k.box(x, 0.34, z, 1, 0.64, d, 0x94b957)
    k.block(x, z, 1, d + 0.22, 0.85)
  }
  for (const [x, z, a, len] of [
    [47.5, 110.71, 0, 20.14],
    [47.5, 116, 0.231, 20.61],
    [37.53, 114.49, Math.PI / 2, 7.54],
    [57.51, 112.14, Math.PI / 2, 3.08],
  ]) {
    k.box(x, 0.424, z, len, 0.82, 0.25, stone, a)
    k.box(x, 0.864, z, len + 0.08, 0.084, 0.36, 0xf4f0df, a)
  }
  tree(k, 45, 113.8, 0.98)
  for (const x of [39.5, 50.5, 55.1]) k.shape('rock', x, 0.88, 112.13, 1.75, 1.18, 1.89, 0x72a445)
  for (const x of [48, 87, 104]) {
    k.cyl(x, 3.62, 98.74, 0.14, 7.24, 0.14, shale)
    k.cyl(x, 0.58, 98.74, 0.29, 1.16, 0.29, iron)
    k.beam([x, 6.57, 98.74], [x, 7.64, 100.45], 0.12, shale, 'tube')
    k.box(x, 7.61, 100.61, 0.36, 0.16, 1.12, shale)
    k.box(x, 7.51, 100.7, 0.29, 0.052, 0.9, 0xfff7c8)
    k.block(x, 98.74, 0.3, 0.3, 7.27)
  }
}
