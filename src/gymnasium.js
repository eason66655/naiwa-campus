import { half } from './map.js'

const brick = 0xae5947,
  pier = 0xbf674f,
  shade = 0x814234,
  glazing = 0x315367
const metal = 0xe0e6eb,
  concrete = 0xd4cbc0,
  rail = 0xf8f1df

function steps(k, x, z, width, count, tread, height) {
  const length = count * tread
  if (x !== 0) k.block(x, z + length / 2, width + 0.5, length, height)
  for (let i = 0; i < count; i++) {
    const y = (1 - i / count) * height
    k.box(x, y / 2, z + (i + 0.5) * tread, width, y, tread + 0.006, concrete)
    k.box(x, y - 0.027, z + (i + 1) * tread, width, 0.055, 0.066, rail)
  }
  for (const f of x === 0 ? [-0.5, 0.5] : [-0.5, 0, 0.5]) {
    const X = x + f * width
    for (let i = 0; i <= count; i += 4)
      k.cyl(X, height * (1 - i / count) + 0.49, z + i * tread, 0.068, 1.04, 0.068, metal)
    k.beam([X, height + 1, z], [X, 1, z + length], 0.086, rail, 'box')
    if (f) k.beam([X, height, z], [X, 0.08, z + length], 0.33, brick, 'box')
  }
}

// The entrance steps face the hall approach. The long louvred side faces the causeway.
export function gymnasium(k, b) {
  const w = b.w,
    d = b.d,
    H = 18.6,
    front = d / 2,
    side = w / 2
  k.frame(b.x, b.z, b.a)
  k.box(0, 9, -1.5, w - 4, 18, d - 6, shade)
  k.box(0, H, 0, w + 4.6, 2.86, d + 5.4, 0xbac5cf)
  k.box(0, H + 1.43, 0, w + 4.7, 0.24, d + 5.55, metal)
  k.box(0, H + 1.6, 0, w + 3.88, 0.15, d + 4.72, 0xafbcc9)
  for (let s of [-1, 1]) {
    k.beam([s * (side + 2), H + 1.71, front + 2], [-s * (side + 2), H + 1.71, -front - 2], 0.27, rail, 'box')
    k.box(s * 17.5, 20.76, -front + 5, 7, 2.4, 7, brick)
    k.box(s * 17.5, 22, -front + 5, 7.2, 0.22, 7.2, metal)
    k.box(s * (side - 3.4), 8.7, front - 4, 6.8, 17.4, 8, pier)
    for (let f of [1.9, 4.56]) {
      k.box(s * (side - f), 8.3, front + 0.02, 0.89, 13.8, 0.13, glazing)
      for (let i = 0; i < 5; i++) k.box(s * (side - f), 3.1 + i * 2.6, front + 0.13, 0.95, 0.098, 0.16, metal)
    }
    for (let x of [8.1, 12.3, 16.6]) k.box(s * x, 11.3, front - 0.16, 0.94, 12.6, 1.65, pier)
    k.box(s * 16, 2.51, front + 1, 0.76, 5.04, 0.71, brick)
  }
  k.box(0, 7.9, front - 4.42, 35, 14.7, 0.24, glazing)
  for (let i = -6; i <= 6; i++) k.box(i * 2.41, 7.76, front - 4.13, 0.11, 14, 0.2, metal)
  k.box(0, 4.67, front - 1, 37, 0.94, 6.2, brick)
  k.box(0, 5.18, front - 1, 37, 0.22, 6.32, concrete)
  k.box(0, 14.07, front - 1.1, 36.6, 6.62, 0.24, shade)
  for (let i = 0; i < 15; i++) k.box(0, 10.96 + i * 0.43, front - 0.82, 36.6, 0.177, 0.41, brick)
  k.sign(0, 13.8, front + 0.13, 11.9, 3.4, '体  育  馆', '#fffdf7')
  for (const s of [-1, 1]) k.block(s * 13, 0.62 + front, 11.1, 3.2, 5.3)
  k.box(0, 7.38, front, 9, 4.17, 0.21, glazing)
  for (let i = -3; i <= 3; i++) k.box(i * 1.48, 7.38, front + 0.14, 0.082, 4.17, 0.112, metal)
  k.sign(0, 9.91, front + 0.21, 6.64, 0.85, '室 内 篮 球 场', '#ffffff', '#216182')
  steps(k, 0, front + 2.14, 14.9, 28, 0.366, 5.28)
  for (let s of [-1, 1]) {
    k.box(s * 12.84, 6.22, front + 2.02, 10.6, 0.08, 0.09, rail)
    for (let i = 0; i <= 10; i++) k.cyl(s * (7.56 + i * 1.06), 5.71, front + 2.02, 0.064, 1.01, 0.064, metal)
  }
  // Secondary flight runs parallel to the side seen from the bridge.
  k.box(side + 2.42, 4.85, -28, 5, 0.55, 8, concrete)
  k.block(side + 2.42, -28, 5, 8, 5.1)
  for (const z of [-31.6, -24.45]) k.box(side + 4.65, 2.41, z, 0.56, 4.82, 0.52, brick)
  for (let z = -32; z <= -24; z++) k.cyl(side + 4.84, 5.61, z, 0.069, 1, 0.069, metal)
  k.box(side + 4.84, 6.1, -28, 0.078, 0.089, 8, rail)
  steps(k, side + 2.57, -24, 4.64, 28, 0.344, 5.12)
  // Tall brick fins, recessed galleries and continuous horizontal sun shades.
  for (let s of [-1, 1]) {
    k.frame(b.x, b.z, b.a + s * half)
    k.box(0, 8.7, side - 2, d, 17.4, 0.26, brick)
    for (let level of [2.4, 7.35, 13.36]) {
      k.box(0, level, side - 1.83, d - 6, level > 10 ? 6.9 : 3.7, 0.14, glazing)
      k.box(0, level - 1.96, side - 1.1, d, 0.35, 1.92, brick)
    }
    for (let i = -6; i <= 6; i++) k.box(i * 4.52, 8.62, side - 0.83, 0.81, 17.28, 1.76, pier)
    for (let f of [-1, 1]) {
      k.box(f * (front - 2.28), 8.66, side - 0.9, 4.7, 17.32, 2.03, pier)
      k.box(f * (front - 2.23), 8.31, side + 0.14, 0.78, 13.73, 0.13, glazing)
    }
    for (let i = 0; i < 16; i++) k.box(0, 10.15 + i * 0.439, side - 0.27, d - 9, 0.214, 0.51, brick)
    for (let y of [4.82, 5.58, 5.9, 8.93, 9.34, 9.76])
      k.box(0, y, side - 0.38, d - 9, 0.092, 0.139, y < 6 ? metal : pier)
    for (let x = -26; x <= 26; x++) k.cyl(x, 5.35, side - 0.4, 0.052, 1.17, 0.052, metal)
    k.box(-s * 8, 2.31, side - 0.81, 6.22, 4.6, 1.13, 0x203b48)
    k.ao(0, side, d * 1.26, 5)
  }
  k.frame(b.x, b.z, b.a + Math.PI)
  k.box(0, 8.72, front - 1.52, w - 0.33, 17.44, 3, brick)
  for (let x = -18; x <= 18; x += 4) k.box(x, 9, front, 0.94, 13, 0.14, glazing)
  k.frame()
}
