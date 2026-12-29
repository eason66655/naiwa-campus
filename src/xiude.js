import { W, westAxis, half, xiudeSteps } from './map.js'
import { panel, condenser, sash } from './residence.js'

// Elevations use the west entrance axis. The modules below face local +Z.
// The public facade spans two different ground-level wings with an open stair in between.
const tile = 0xbc5d46,
  shadow = 0x883a30,
  stone = 0xfff2d8,
  concrete = 0xbcb6a7
const glass = 0x325b70,
  sky = 0x548599,
  metal = 0xa4acac,
  ink = 0x293d47
const pitch = xiudeSteps.rise
function bay(k, x, y, w, h, z, split = 2) {
  k.box(x, y, z, w, h, 0.16, ink)
  k.shape('box', x, y, z + 0.09, w - 0.15, h - 0.16, 0.06, glass, 0, 0, 0, sash)
  k.box(x, y + 0.29 * h, z + 0.13, w - 0.13, h * 0.31, 0.055, sky)
  k.box(x, y + 0.12 * h, z + 0.16, w, 0.069, 0.08, metal)
  for (let i = 1; i < split; i++) k.box(x + w * (i / split - 0.5), y, z + 0.15, 0.064, h, 0.096, metal)
  k.box(x, y - h / 2, z + 0.128, w + 0.1, 0.125, 0.28, concrete)
}
function fins(k, center, y, width, h, count, depth) {
  for (let j = 0; j <= count; j++) k.box(center + width * (j / count - 0.5), y, depth / 2, 0.195, h, depth, stone)
}
function stair(k) {
  const { start, end, landing, from, to, rise, count } = xiudeSteps
  const run = (end - start) / count,
    dy = rise / count
  k.frame(...W(0, 0), westAxis)
  for (let j = 0; j < count; j++) {
    const u = start + run * (j + 0.5),
      y = dy * (j + 1)
    k.box(u, y / 2, 5, run + 0.009, y, 10, j % 4 === 0 ? 0xb5a797 : 0xc8bbac)
    k.box(u - run / 2 + 0.046, y + 0.004, 5, 0.082, 0.012, 9.98, 0xf2e2c9)
    k.box(u - run / 2 - 0.005, y - 0.115, 5, 0.01, 0.036, 9.92, 0x91847b)
  }
  k.box((end + landing) * 0.5, rise * 0.5, 5, landing - end, rise, 10, 0xded4c5)
  for (const v of [from, 5, to]) {
    const wall = v !== 5
    for (let j = 0; j <= count; j++) {
      const x = start + j * run,
        y = j * dy
      if (wall && j < count) k.box(x + run / 2, (y + 0.46) / 2, v, run + 0.012, y + 0.46, 0.205, stone)
      if (j % 4 === 0) k.cyl(x, y + 0.55, v, 0.065, 1.1, 0.065, metal)
    }
    for (let h of [0.57, 1.08]) {
      k.beam([start, h, v], [end, rise + h, v], 0.078, metal, 'tube')
      if (wall) k.beam([end, rise + h, v], [landing, rise + h, v], 0.078, metal, 'tube')
    }
    if (wall) for (let u = end + 1.5; u < landing; u += 1.5) k.cyl(u, rise + 0.51, v, 0.067, 1.08, 0.067, metal)
  }
  // Warm tactile paving next to the flight keeps the passage easy to see.
  k.box(145, 0.033, -0.96, 17, 0.034, 1.11, 0xeaac49)
  for (let i = 0; i < 5; i++) k.box(145, 0.054, -1.34 + i * 0.19, 17, 0.018, 0.047, 0xffce66)
}

function frontage(k) {
  // The red frame ties the classroom ribbons on levels 4 and 5 together.
  panel(k, 2, 17.6, -6, 16, 8.8, 12, tile)
  k.box(2, 22.11, -6, 16, 0.31, 12, concrete)
  panel(k, 7.7, 21.92, 0.21, 60.6, 1.74, 0.91, tile)
  panel(k, 7.7, 13.38, 0.24, 60.6, 0.73, 0.84, tile)
  for (const f of [3, 4]) {
    const y = f * pitch + 2.02
    for (let i = 0; i < 10; i++) bay(k, -8.5 + i * 4.6, y, 4.57, 3.48, 0.185, 3)
    k.box(12.2, y - 1.87, 0.42, 46.4, 0.32, 0.75, stone)
    for (const x of [-19.91, -17.65, -15.39, -13.13]) bay(k, x, y, 1.09, 3.38, 0.093, 1)
    k.range = 125
    for (const x of [-12, -3.44, 3.18, 9.6, 16.24, 22.02, 29.05]) condenser(k, x, y - 1.24, 0.9)
    k.range = 0
  }
  fins(k, 15.5, 17.41, 39.2, 7.69, 32, 1.06)
  for (const x of [-4.1, 5.73, 21.65]) k.cyl(x, 17.34, 1.14, 0.089, 8.11, 0.089, metal)

  // Staggered returns, deep vertical windows and projecting fins on the lower floors.
  for (let f = 0; f < 3; f++) {
    const y = 2.11 + pitch * f
    for (let i = 0; i < 9; i++) {
      const x = 12.02 + i * 2.48
      bay(k, x, y, 1.32, 3.26, 0.096, 1)
      if (i % 3 === 0 && f !== 0) {
        k.range = 130
        condenser(k, x, y - 1.14, 0.42)
        k.range = 0
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = -34.5 + i * 1.45
      bay(k, x, y, 0.84, 3.38, 0.13, 1)
    }
    if (f < 2) {
      for (let i = 0; i < 10; i++) bay(k, -23.4 + i * 1.76, y, 0.94, 3.24, 0.12, 1)
    } else {
      for (let i = 0; i < 4; i++) {
        bay(k, -22.44 + i * 4.58, y, 3.96, 2.66, 0.17, 3)
        k.box(-24.68 + i * 4.58, y, 0.38, 0.42, 4.31, 0.76, stone)
      }
      k.box(-15.45, 9.01, 0.414, 19.1, 0.82, 0.82, stone)
    }
    for (let s of [-1, 1]) k.box(s > 0 ? 24 : -22, y + 2.19, 0.062, s > 0 ? 28 : 32, 0.087, 0.097, shadow)
  }
  for (let i = 0; i <= 10; i++) panel(k, -24.26 + i * 1.76, 4.32, 0.44, 0.65, 8.63, 0.91, tile)
  for (let f = 0; f < 5; f++) {
    const y = pitch * f
    k.box(-26.37, y + 2.24, 0.09, 3.38, 4.31, 0.21, ink)
    panel(k, -26.37, y + 0.55, 0.19, 3.42, 1.09, 0.31, concrete)
    if (f >= 3) for (let j = 0; j < 5; j++) bay(k, -34.5 + j * 1.45, y + 2.02, 0.89, 3.08, 0.093, 1)
  }
  // The double-height bridge has two open bays, one at street grade and one on the landing.
  for (let i = 1; i <= 3; i++) {
    const y = i * pitch
    const offset = i === 1 ? 4.88 : 1.05
    k.box(2, y - 0.17, -(14 + offset) / 2, 16, 0.34, 14 - offset, 0xd6c5ae)
    k.box(2, y + 0.55, -offset, 16, 1.11, 0.33, 0xede1ce)
    k.box(2, y + 1.14, -offset, 16, 0.09, 0.38, stone)
  }
  k.box(2, 8.82, 0.1, 16, 0.45, 0.71, stone)
  k.box(2, 4.58, -5.15, 16, 0.73, 0.49, stone)
  k.box(0, 8.7, -0.36, 0.62, 9.16, 0.82, stone)
  for (const x of [-5.91, 9.95]) k.box(x, 6.56, -0.09, 0.38, 13.12, 0.51, stone)
  for (const x of [2.51, 7.51]) {
    k.box(x, 6.16, -4.9, 3.83, 3.52, 0.25, ink)
    for (const s of [-1, 1]) k.box(x + s * 0.83, 5.94, -4.72, 1.59, 2.96, 0.21, glass)
  }
  for (const y of [3.84, 8.12]) {
    k.box(-3.12, y, -8, 1.17, 0.095, 0.45, 0xffefb0)
    k.box(-3.12, y, -3, 1.17, 0.095, 0.45, 0xffefb0)
  }
  for (let i = 0; i < 3; i++)
    k.sign(36.51, 17.04 - i * 2.33, 0.26, 2.14, 2.36, '修德楼'[i], '#fff6d7', '', 'STKaiti')
  k.sign(-3, 5.08, -4.68, 4.8, 0.81, '修德楼   1F', '#fffde5', '#236770')
  k.sign(7.49, 7.57, -4.71, 3.47, 0.53, '修德楼   2F', '#fffde5', '#236770')
  k.ao(2, 0, 22, 6.04)
}

function wing(k, w, floors, inner, slats) {
  const count = Math.round(w / 4.41),
    dx = (w - 1.8) / count
  for (let i = 0; i < floors; i++) {
    const y = i * pitch
    for (let j = 0; j < count; j++) {
      const x = (j + 0.5 - count * 0.5) * dx
      bay(k, x, y + 2.28, dx - 0.46, 2.77, 0.123, 3)
      if (inner && i === 0 && j % 2 === 0) {
        k.box(x, 1.51, 0.32, 1.76, 3.02, 0.17, 0x72382d)
        k.box(x, 2.19, 0.43, 1.34, 0.62, 0.11, glass)
      }
      if (!inner && j % 3 === 1 && i > 0) {
        k.range = 112
        condenser(k, x + 0.73, y + 1.18, 0.48)
        k.range = 0
      }
    }
    k.box(0, y + 0.27, 0.18, w - 0.05, 0.51, 0.38, inner ? stone : tile)
    if (inner && i) {
      k.box(0, y - 0.11, 1.07, w, 0.24, 2.21, concrete)
      k.box(0, y + 0.41, 2.09, w, 0.91, 0.19, stone)
      k.box(0, y + 1.07, 2.1, w, 0.07, 0.082, metal)
    }
  }
  if (inner) {
    for (let j = 0; j <= count; j++) {
      const x = (j - count / 2) * dx
      panel(k, x, (floors * pitch) / 2, 1.79, 0.52, floors * pitch, 0.69, tile)
      k.block(x, 1.79, 0.52, 0.69, 23)
    }
  } else if (slats) fins(k, 0, pitch * floors * 0.5, w - 1, pitch * floors, count * 3, 0.69)
  k.box(0, pitch * floors + 0.23, inner ? 1 : 0, w, 0.36, inner ? 2.62 : 1.05, stone)
}

export function xiude(k, b) {
  k.frame(0, 0, westAxis)
  for (const [u, U, v, V, n] of b.wings) {
    const height = pitch * n
    const x = (u + U) / 2,
      z = (v + V) / 2
    panel(k, x, height / 2, z, U - u, height, V - v, tile)
    k.box(x, height + 0.067, z, U - u, 0.19, V - v, 0x908479)
    for (const side of [-1, 1]) {
      k.box(x, height + 0.46, z + side * ((V - v) * 0.5 - 0.144), U - u, 0.73, 0.3, tile)
      k.box(x + side * ((U - u) * 0.5 - 0.14), height + 0.46, z, 0.29, 0.73, V - v, tile)
    }
  }
  const face = (u, v, dir = 0) => k.frame(...W(u, v), b.a + dir * half)
  face(150, 0)
  frontage(k)
  stair(k)
  for (let s of [-1, 1]) {
    face(176.5, s * 38, s)
    wing(k, 52.9, 5, false, s > 0)
    face(183.5, s * 19, -s)
    wing(k, 39, 5, true, false)
    face(164, s * 12.5, 2)
    wing(k, 12.7, 5, false, false)
    face(210.5, s * 38, s)
    wing(k, 14.97, 3, false, true)
    face(218, s > 0 ? 24.5 : -26, 2)
    wing(k, s > 0 ? 26.88 : 23.88, 3, false, s < 0)
    face(210.5, s > 0 ? 11 : -14, -s)
    wing(k, 14.8, 3, false, false)
    face(203, s * 28.44, 2)
    for (let f = 3; f < 5; f++)
      for (let j = -1; j <= 1; j++) bay(k, j * 4.83, (f + 0.5) * pitch, 4.48, 2.91, 0.12, 3)
  }
  // The white walkways frame an open view all the way to the dormitory side.
  face(192, 0)
  for (const s of [-1, 1]) k.box(s * 7.5, 6.56, 0, 1.12, 13.12, 0.94, stone)
  for (let i = 1; i <= 3; i++) {
    k.box(0, pitch * i - 0.17, 0, 38, 0.34, 6.02, 0xe3d4c5)
    for (let s of [-1, 1]) {
      k.box(0, pitch * i + 0.57, s * 2.91, 38, 1.24, 0.22, stone)
      k.box(0, pitch * i + 1.22, s * 2.91, 38, 0.073, 0.25, metal)
    }
  }
  face(218, 11, 2)
  panel(k, -2.6, 6.98, 0.35, 5.24, 13.94, 0.84, tile)
  for (let j = 0; j < 3; j++)
    k.sign(-2.65, 11.41 - j * 2.65, 0.84, 2.42, 2.55, '修德楼'[j], '#fff8df', '', 'STKaiti')
  k.frame(0, 0, westAxis)
  for (const s of [-1, 1]) {
    const z = s * 24.8
    k.box(147.16, 0.23, z, 4.37, 0.47, 23, 0xe2ceae)
    k.box(147.16, 0.49, z, 4.11, 0.108, 22.71, 0x719b3f)
    k.block(147.16, z, 4.37, 23, 0.59)
    for (let i = -8; i <= 8; i++)
      k.shape('crown', 146.6, 1.01, z + i * 1.23, 2.54, 1.32, 1.85, i % 3 ? 0x568742 : 0x77a73c, i)
  }
  k.frame()
}

// Warm timber chairs, individual writing tablets and tall curtains in Xiude.
// The center and side aisles stay free for the player and the follow camera.
export function lectureRoom(k) {
  const wood = 0xb36630,
    oak = 0xefad55
  for (const side of [-1, 1]) {
    for (const z of [-7, -2.5, 2, 6.5]) {
      for (const end of [-1, 1]) {
        for (let i = 0; i < 8; i++)
          k.box(
            side * (8.48 - (i % 2) * 0.056),
            2.16,
            z + end * (1.93 - i * 0.128),
            0.127,
            4.15,
            0.153,
            i % 2 ? 0x9dc1a1 : 0x79a68a,
          )
      }
      k.box(side * 8.45, 4.2, z, 0.18, 0.15, 4.05, stone)
      k.box(side * 8.51, 1.6, z, 0.105, 0.97, 2.41, 0xb6dce4)
      k.box(side * 8.41, 2.48, z, 0.08, 2.71, 0.089, ink)
    }
    for (const z of [-5.09, 3.82]) {
      const x = 8.05 * side
      k.box(x, 1.37, z, 0.72, 2.74, 0.96, 0xfff7e6)
      k.block(x, z, 0.73, 0.99, 2.74)
      for (let i = 0; i < 6; i++) k.box(x - side * 0.366, 2.08 + 0.074 * i, z, 0.05, 0.05, 0.77, 0x768283)
      k.box(x - side * 0.401, 1.75, z, 0.073, 0.12, 0.18, 0x288ca2)
      k.box(side * 8.28, 3.6, z, 0.37, 0.59, 0.45, ink)
    }
    for (let j = 0; j < 7; j++) {
      const z = -4.21 + j * 1.64
      for (const [center, n] of [
        [2.61, 3],
        [6, 3],
      ]) {
        k.block(center * side, z + 0.16, n * 0.81, 1.12, 1.28)
        k.ao(center * side, z + 0.11, n * 0.81 + 1.36, 1.87)
        for (let i = 0; i < n; i++) {
          const x = side * (center + (i - 1) * 0.81)
          k.box(x, 0.56, z + 0.31, 0.69, 0.127, 0.64, wood)
          k.box(x, 1.218, z + 0.604, 0.73, 0.151, 0.13, wood)
          for (let l = -3; l <= 3; l++) k.box(x + l * 0.1, 0.932, z + 0.58, 0.061, 0.59, 0.086, wood, 0, 0.08)
          for (const s of [-1, 1]) {
            k.box(x + 0.338 * s, 0.44, z + 0.318, 0.075, 0.89, 0.09, ink)
            k.box(x + 0.338 * s, 0.06, z + 0.31, 0.108, 0.107, 0.68, ink)
            k.box(x + 0.338 * s, 0.907, z + 0.22, 0.089, 0.086, 0.69, wood)
          }
          k.box(x - 0.26, 0.94, z - 0.164, 0.09, 0.176, 0.08, ink)
          k.box(x, 1.024, z - 0.178, 0.7, 0.087, 0.43, oak, 0, 0.063)
        }
      }
    }
    for (const z of [-5, 0.5, 6]) {
      const x = side * 3.4
      k.cyl(x, 4.34, z, 0.063, 0.56, 0.063, ink)
      k.cyl(x, 4.057, z, 0.31, 0.226, 0.31, 0x4f695d)
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * Math.PI) / 3 + 0.21 * z
        k.box(x + Math.sin(a) * 0.67, 4.05, z + Math.cos(a) * 0.67, 0.209, 0.044, 1.19, 0x6e9784, a, 0, 0.094)
      }
    }
  }
  for (const z of [-6.75, -2.25, 2.25, 6.75]) {
    for (const x of [-6.47, 0, 6.47]) {
      k.box(x, 4.466, z, 0.417, 0.112, 2.84, 0x7f8f88)
      k.box(x, 4.388, z, 0.36, 0.08, 2.69, 0xfffee6)
    }
  }
  k.cyl(0.65, 1.74, -6.79, 0.29, 0.1, 0.29, ink)
  k.beam([0.65, 1.74, -6.79], [0.65, 2.33, -6.49], 0.041, ink, 'tube')
  k.ball(0.65, 2.33, -6.49, 0.103, 0.13, 0.11, ink)
  k.sign(-5.79, 3.94, -9.52, 2.47, 0.56, '修 德 楼', '#fffbdc', '#246469')
}
