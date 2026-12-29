import { half } from './map.js'

// The low auditorium opens onto the library lane. Its two taller wings meet
// behind the flat roof. Coordinates here are relative to the doorway axis.
const brick = 0xb85e49,
  deep = 0x8b4039,
  sill = 0xffecda,
  mullion = 0xdbe2db
const dark = 0x263e4b,
  glass = 0x315e73,
  eaves = 0x8397a1
function curtainWall(k, width, bays, floors, start, finish) {
  const dh = (finish - start) / floors,
    dx = width / bays
  const mid = (start + finish) / 2
  k.box(0, mid, 0, width, finish - start, 0.2, glass)
  for (let j = 0; j < floors; j++) {
    const y = start + dh * j
    k.box(0, y + 0.46 * dh, 0.105, width, 0.8 * dh, 0.06, j % 3 ? 0x477e91 : 0x467286)
    k.box(0, y + 0.71 * dh, 0.14, width, 0.09, 0.14, mullion)
    k.box(0, y, 0.17, width, 0.29, 0.33, sill)
  }
  k.box(0, finish, 0.15, width, 0.3, 0.41, sill)
  for (let i = 0; i <= bays; i++) {
    const x = dx * i - width / 2
    k.box(x, mid, 0.17, i % 3 ? 0.12 : 0.62, finish - start, 0.31, i % 3 ? mullion : sill)
  }
}

function crown(k, x, z, w, d) {
  k.box(x, 33.45, z, w, 0.33, d, 0x9d9084)
  for (const s of [-1, 1]) {
    k.box(x, 37.15, z + s * (d / 2 - 0.42), w, 1.28, 0.79, brick)
    k.box(x + s * (w / 2 - 0.42), 37.15, z, 0.79, 1.28, d, brick)
    k.box(x, 34.06, z + s * (d / 2 - 1.1), w, 0.78, 0.17, sill)
    for (let j = 0; j <= 6; j++) {
      const X = x + (w - 1.2) * (j / 6 - 0.5)
      k.box(X, 35.12, z + s * (d / 2 - 0.45), 0.74, 3.35, 0.74, j === 0 || j === 6 ? brick : sill)
    }
  }
}

function verticalName(k, x, y, z) {
  for (let i = 0; i < 3; i++) {
    const h = y - 2.63 * i
    const letter = '大礼堂'[i]
    k.sign(x, h, z + 0.045, 2.95, 3.05, letter, '#fff8e9')
  }
}

export function auditorium(k, b) {
  const old = k.range
  k.range = 580
  const X = b.w / 2,
    Z = b.d / 2
  const face = (x = 0, z = 0, a = 0) => k.frame(b.x + x * b.c + z * b.s, b.z - x * b.s + z * b.c, b.a + a)
  face()
  k.box(0, 6.44, 0, b.w, 12.88, b.d, brick)
  k.box(0, 0.28, 0, b.w + 0.17, 0.56, b.d + 0.17, deep)
  k.box(0, 12.97, 0, b.w + 0.19, 0.21, b.d + 0.19, 0xc5b3a2)
  k.box(7.5, 13.12, 7.5, b.w - 16, 0.22, b.d - 16, 0x988c83)
  k.box(8, 13.31, 7.5, 0.25, 0.5, b.d - 16, 0xb9a797)
  for (let i = 0; i < 7; i++) {
    const x = 6 + i * 1.46
    k.box(x, 13.95, 24, 1.3, 1.51, 1.3, mullion)
    k.box(x, 13.95, 24.67, 1.04, 1.16, 0.08, 0x657887)
  }

  // High western and southern wings, with the open brick frame above the roof.
  k.box(0, 23.2, -Z + 7.5, b.w, 20.5, 15, brick)
  k.box(-X + 7.5, 23.2, 7.5, 15, 20.5, b.d - 15, brick)
  crown(k, 0, -Z + 7.5, b.w, 15)
  face(-X + 7.5, 7.5, -half)
  crown(k, 0, 0, b.d - 15, 15)
  face(3, -Z + 15)
  curtainWall(k, 51, 15, 5, 13.4, 32.2)
  face(-X + 15, 3, half)
  curtainWall(k, 36, 12, 5, 13.4, 32.2)

  // End tower and the low, glazed frontage facing the library.
  face(0, Z)
  k.ao(0, 0, b.w * 1.25, 6)
  k.box(-X + 7.5, 35.3, -2.3, 15, 4.92, 4.6, brick)
  for (let i = 0; i < 7; i++) {
    const y = 6.24 + i * 4.18
    k.box(-31.4, y, 0.05, 8.8, 2.32, 0.14, deep)
    k.box(-31.4, y, 0.15, 7.6, 1.86, 0.09, glass)
    k.box(-31.4, y - 0.99, 0.26, 8.76, 0.16, 0.39, sill)
    k.box(-31.4, y, 0.25, 0.15, 1.89, 0.14, mullion)
  }
  k.box(-26.4, 18, 0.12, 1.41, 36, 0.32, deep)
  verticalName(k, 35.9, 10.42, 0.26)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = s * (13.8 + 2.38 * i)
      k.box(x, 8.51, 0.06, 1.04, 5.5, 0.15, deep)
      k.box(x, 8.54, 0.16, 0.67, 5.19, 0.09, dark)
    }
  }
  for (let x of [25.3, 27.7, 30.1]) k.box(x, 8.55, 0.09, 0.77, 5.41, 0.21, dark)
  curtainWall(k, 22.6, 9, 1, 5.8, 10.97)
  // A run of recessed paired glass doors under a continuous tied canopy.
  k.box(0, 2.03, 0.07, 42, 4.06, 0.2, deep)
  for (let j = -3; j <= 3; j++) {
    const x = j * 5.93
    k.box(x, 1.95, 0.21, 5.46, 3.89, 0.26, dark)
    for (const s of [-1, 1]) {
      k.box(x + s * 1.12, 1.6, 0.38, 2.15, 3.08, 0.13, glass)
      k.box(x + s * 1.12, 2.06, 0.466, 2.02, 1.97, 0.05, 0x659ba9)
      k.box(x + s * 1.12, 1.05, 0.488, 2.1, 0.09, 0.055, sill)
      k.box(x + s * 0.2, 1.31, 0.56, 0.077, 0.74, 0.13, 0xe1d7ab)
    }
    k.box(x, 3.5, 0.34, 4.48, 0.54, 0.1, 0x62929c)
    k.box(x + 2.93, 2.14, 0.27, 0.64, 4.28, 0.66, brick)
    k.beam([x, 5.91, 0.04], [x, 4.33, 3.94], 0.078, eaves, 'tube')
    k.light(x, 4.08, 1.92, 0.28, 0xffefae)
  }
  k.box(0, 4.31, 2.01, 43.9, 0.17, 4.12, 0x65949f)
  k.box(0, 4.19, 2.01, 44, 0.15, 4.14, 0xd5e4df)
  for (let i = -14; i <= 14; i++) k.box(i * 1.56, 4.39, 2, 0.075, 0.14, 4.19, sill)
  k.box(0, 4.24, 4.14, 44.12, 0.32, 0.18, dark)
  k.box(0, 4.98, 0.38, 10.7, 1.19, 0.16, 0x743536)
  k.sign(0, 4.98, 0.49, 9.96, 1.16, '大　礼　堂', '#ffe093', '', 'STKaiti')
  for (let i = -3; i <= 3; i++) {
    const x = i * 5.93
    k.box(x, 4.02, 1.3, 1.83, 0.16, 0.49, dark)
    k.box(x, 3.99, 1.3, 1.65, 0.18, 0.41, 0xffedb7)
  }
  // Each pair of doors is numbered under the canopy.
  for (let i = -3; i <= 3; i++) k.sign(i * 5.93, 3.52, 0.43, 1.42, 0.46, '0' + (i + 4), '#fff3cd')
  for (let j = -8; j <= 8; j++) k.box(j * 2.6, 0.041, 2.31, 0.095, 0.014, 4.39, 0xac9783)
  k.ao(0, 1.12, 58, 6)

  // Short face seen from the north gate. Tall narrow reveals break the brick wall.
  face(X, 0, half)
  k.box(-21.57, 9.71, 0.08, 12.9, 1.28, 0.2, dark)
  k.box(-15.52, 5.56, 0.09, 1.01, 8.19, 0.21, dark)
  k.box(-15.52, 4.52, 0.21, 0.84, 6.13, 0.055, glass)
  k.box(-21.99, 9.03, 0.15, 11.94, 0.12, 0.31, deep)
  k.box(-21.98, 6.18, 0.12, 11.95, 0.065, 0.28, deep)
  for (let i = 0; i < 6; i++) k.box(-5 + i * 2.2, 6.54, 0.12, 0.82, 8.64, 0.27, dark)
  face(X, 10, half)
  curtainWall(k, 4.57, 3, 3, 1.21, 11.13)
  face(X, -23.5, half)
  for (let i = 1; i <= 7; i++) k.box(0, 3.35 + i * 3.88, 0.08, 9, 0.91, 0.24, dark)
  k.box(0, 35.34, -2.35, 15, 4.89, 4.74, brick)

  // The broad window grid and inset ground floor are visible from the gym and bridge.
  for (const side of [true, false]) {
    const span = side ? b.d : b.w
    if (side) face(-X, 0, -half)
    else face(0, -Z, Math.PI)
    k.ao(0, 0, span * 1.18, 5)
    curtainWall(k, span - 16, side ? 15 : 18, 6, 11.1, 32.14)
    for (const s of [-1, 1]) {
      const x = s * (span / 2 - 4)
      k.box(x, 35.5, -2, 8, 4.4, 4, brick)
      for (let i = 0; i < 6; i++) {
        k.box(x, 12.95 + i * 3.5, 0.058, 4.85, 1.89, 0.19, deep)
        k.box(x, 12.95 + i * 3.5, 0.19, 3.68, 1.64, 0.1, glass)
        k.box(x, 12.07 + i * 3.5, 0.24, 4.8, 0.12, 0.27, sill)
      }
    }
    const step = (span - 16) / 5
    for (let i = -2; i <= 2; i++) {
      let x = i * step
      k.box(x, 7.65, 0.05, step - 1.3, 3.24, 0.16, deep)
      k.box(x, 7.67, 0.14, step - 1.79, 2.79, 0.11, glass)
      k.box(x, 6.23, 0.21, step - 1.48, 0.23, 0.43, sill)
      k.box(x, 2.2, 0.068, step - 1.04, 4.4, 0.17, dark)
      for (let j = -1; j <= 1; j++)
        k.box(x + (j * (step - 1.5)) / 3, 2.17, 0.19, (step - 1.5) / 3 - 0.16, 4.19, 0.11, glass)
    }
    if (side) {
      for (let i = 0; i < 7; i++) k.box(-18 + i * 1.72, 5.36, 0.24, 0.72, 10.72, 0.43, brick)
      verticalName(k, span / 2 - 3.7, 9.87, 0.32)
    }
  }
  k.frame()
  k.range = old
}
