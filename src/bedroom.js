import { balconyView } from './outlook.js'
import * as T from 'three'
import { Kit, tau } from './art.js'
import { plane, tiles } from './ground.js'
import { Space } from './physics.js'

const white = 0xfff6dd,
  steel = 0x647a81,
  wall = 0xf8e8ca,
  timber = 0xdda466,
  pine = 0xb57442,
  blue = 0x267d97,
  navy = 0x1c4158,
  dark = 0x263e49
const linens = [0x3893a7, 0x79964b, 0x5282b9, 0xe68358, 0x359482, 0xeab252]

function bunk(k, s, z, loft, index) {
  const x = s * 2.192
  k.ao(x, z, 2.77, 3.297)
  k.block(x, z, 1.345, 2.642, 2.631)
  for (const edge of [-1, 1]) {
    for (const end of [-1, 1]) {
      const u = x + edge * 0.601,
        v = z + end * 1.251
      k.cyl(u, 1.297, v, 0.076, 2.594, 0.076, steel)
      k.ball(u, 2.605, v, 0.091, 0.084, 0.091, white)
      k.cyl(u, 0.065, v, 0.098, 0.129, 0.098, dark)
    }
    k.box(x, 2.443, z + edge * 1.253, 1.198, 0.089, 0.075, white)
    for (let i = -2; i <= 2; i++) k.cyl(x + i * 0.19, 2.217, z + edge * 1.253, 0.033, 0.481, 0.033, steel)
  }
  for (const level of loft ? [1] : [0, 1]) {
    const y = level ? 2.012 : 0.51
    const color = linens[level ? index : index + 1]
    k.box(x, y - 0.071, z, 1.254, 0.168, 2.551, steel)
    k.box(x, y - 0.043, z, 1.275, 0.104, 2.516, white)
    k.shape('round', x, y + 0.071, z, 1.189, 0.163, 2.474, 0xebeadb)
    k.shape('round', x, y + 0.179, z + 0.234, 1.194, 0.106, 1.941, color)
    k.shape('round', x, y + 0.202, z - 0.944, 0.977, 0.213, 0.417, white, 0, 0, 0.018 * s)
    for (let j = 0; j < 3; j++) k.box(x, y + 0.235, z - 0.584 + j * 0.063, 1.147, 0.014, 0.031, 0xf5eabd)
    k.box(x - s * 0.582, y + 0.105, z + 0.357, 0.061, 0.196, 1.634, color)
    for (let i = 0; i < 5; i++) k.box(x - s * 0.612, y + 0.096, z + i * 0.247, 0.013, 0.151, 0.021, white)
    if (level) {
      const u = x - s * 0.613
      for (let j = 0; j <= 2; j++) k.cyl(u, 2.228, z - 0.443 + j * 0.771, 0.053, 0.449, 0.053, white)
      k.box(u, 2.453, z + 0.322, 0.063, 0.067, 1.597, white)
      k.box(u, 2.248, z + 0.322, 0.043, 0.036, 1.597, white)
    } else {
      for (let j of [-1, 1]) {
        k.box(x, 0.205, z + j * 0.601, 1.076, 0.373, 1.12, j === s ? 0x9abbad : 0xe6b560)
        k.box(x - s * 0.547, 0.224, z + j * 0.601, 0.027, 0.069, 0.293, steel)
      }
    }
  }
  const lx = x - s * 0.676
  for (const side of [-1, 1])
    k.beam([lx - s * 0.153, 0, z - 0.832 + side * 0.203], [lx, 2.187, z - 0.832 + side * 0.203], 0.043, steel)
  for (let j = 0; j < 6; j++) {
    const y = 0.265 + j * 0.327
    k.box(lx - s * (0.153 - y * 0.069), y, z - 0.832, 0.123, 0.062, 0.424, white)
  }
  if (!loft) return
  // A double study station, shelf and lockable tall cupboard under the loft.
  k.box(x, 0.902, z, 1.159, 0.084, 2.426, timber)
  k.box(x + s * 0.543, 1.366, z, 0.048, 1.043, 2.385, pine)
  k.box(x, 0.452, z + 0.09, 0.946, 0.904, 0.328, timber)
  for (let i = 0; i < 3; i++) {
    k.box(x - s * 0.481, 0.229 + i * 0.237, z + 0.09, 0.059, 0.215, 0.304, pine)
    k.box(x - s * 0.512, 0.237 + i * 0.237, z + 0.09, 0.059, 0.042, 0.119, white)
  }
  k.box(x + s * 0.348, 1.511, z, 0.409, 0.04, 2.377, timber)
  k.box(x, 1.39, z + 1.014, 1.146, 0.879, 0.342, 0xefa968)
  k.box(x - s * 0.581, 1.39, z + 1.014, 0.042, 0.832, 0.318, timber)
  k.box(x - s * 0.611, 1.361, z + 0.907, 0.048, 0.158, 0.036, steel)
  for (let i = 0; i < 10; i++)
    k.box(
      x + s * 0.322,
      1.693,
      z - 0.994 + i * 0.113,
      0.273,
      0.274 + (i % 3) * 0.052,
      0.096,
      linens[(i + index) % 6],
    )
  // Screen on one desk, a notebook on the other.
  if (s > 0) {
    k.box(x, 1.019, z - 0.451, 0.426, 0.079, 0.782, steel)
    k.box(x + s * 0.177, 1.194, z - 0.451, 0.053, 0.429, 0.767, dark, 0, 0, -0.17)
    k.box(x + s * 0.142, 1.199, z - 0.451, 0.02, 0.356, 0.719, 0x63c2ce, 0, 0, -0.17)
    for (let i = 0; i < 4; i++)
      k.box(
        x + s * (0.128 - (i - 1.5) * 0.012),
        1.073 + i * 0.064,
        z - 0.563,
        0.014,
        0.022,
        0.23 + (i % 3) * 0.071,
        white,
        0,
        0,
        -0.17,
      )
  } else {
    for (let t of [-1, 1]) k.box(x, 0.979, z - 0.506 + t * 0.167, 0.429, 0.051, 0.333, white, 0, t * 0.022)
    k.box(x - s * 0.32, 0.974, z - 0.569, 0.033, 0.036, 0.423, blue, 0.285)
  }
  for (const t of [-1, 1]) {
    const v = z + t * 0.607
    k.shape('round', x - s * 0.734, 0.53, v, 0.501, 0.111, 0.498, 0x4a9b9f)
    k.box(x - s * 0.978, 0.772, v, 0.06, 0.527, 0.498, 0x348890)
    for (const j of [-1, 1])
      for (const d of [-1, 1]) k.box(x - s * 0.734 + d * 0.192, 0.252, v + j * 0.179, 0.044, 0.511, 0.044, steel)
    k.block(x - s * 0.76, v, 0.562, 0.536, 1.065)
  }
  k.cyl(x, 1.071, z + 0.348, 0.147, 0.244, 0.147, blue)
  for (let n = 0; n < 4; n++)
    k.cyl(x + n * 0.027, 1.217, z + 0.349, 0.025, 0.214, 0.025, linens[n], 0, 0, -n * 0.055)
}

function balcony(k, b) {
  balconyView(k, b)
  for (let s of [-1, 1]) {
    k.box(s * 2.635, 1.847, -2.312, 0.419, 3.695, 0.244, wall)
    k.box(s * 2.44, 1.847, -2.312, 0.083, 3.695, 0.263, steel)
    k.block(s * 2.539, -2.312, 0.618, 0.328, 3.64)
    k.box(s * 1.793, 1.586, -2.314, 1.326, 3.172, 0.077, 0x669196)
    k.box(s * 1.793, 1.977, -2.253, 1.198, 2.192, 0.06, 0xb8dce3)
    k.box(s * 1.793, 2.463, -2.205, 1.212, 0.071, 0.063, white)
    k.box(s * 1.204, 1.379, -2.164, 0.041, 0.473, 0.072, dark)
    k.block(s * 1.793, -2.312, 1.326, 0.253, 3.183)
    for (let i = 0; i <= 4; i++)
      k.cyl(s * (2.248 + i * 0.118), 1.852, -2.052, 0.182, 3.228, 0.151, i % 2 ? 0x307589 : 0x539398)
    k.box(s * 2.481, 1.419, -2.05, 0.668, 0.14, 0.161, 0xe8c262)
  }
  k.box(0, 3.424, -2.314, 5.771, 0.531, 0.491, wall)
  k.box(0, 3.127, -2.167, 5.719, 0.127, 0.223, steel)
  k.box(0, 0.034, -2.259, 5.664, 0.066, 0.314, steel)
  k.box(0, 0.462, -4.876, 5.624, 0.943, 0.24, wall)
  k.box(0, 1.278, -4.876, 5.715, 0.064, 0.086, steel)
  for (let i = -11; i <= 11; i++) k.box(i * 0.249, 1.093, -4.876, 0.024, 0.363, 0.029, steel)
  k.block(0, -4.946, 5.809, 0.278, 4)
  // Basin and a closed bathroom off the washing balcony.
  k.block(-2.061, -3.719, 1.428, 1.896, 3.63)
  k.box(-2.061, 1.78, -3.719, 1.428, 3.619, 1.896, wall)
  k.box(-1.348, 1.362, -3.776, 0.103, 2.707, 1.412, 0x7b999e)
  k.box(-1.292, 1.367, -3.777, 0.039, 2.497, 1.235, 0xb4d2d3)
  k.ball(-1.235, 1.155, -3.329, 0.133, 0.114, 0.117, steel)
  k.box(2.227, 0.882, -3.517, 1.089, 0.211, 2.19, white)
  k.box(2.227, 0.126, -3.517, 0.93, 0.244, 2.011, 0xaebab7)
  k.block(2.227, -3.517, 1.082, 2.19, 1.3)
  for (const z of [-3.033, -4.058]) {
    k.cyl(2.194, 0.999, z, 0.581, 0.027, 0.629, 0x96c5c2)
    k.cyl(2.594, 1.183, z, 0.049, 0.463, 0.047, steel)
    k.box(2.467, 1.39, z, 0.304, 0.051, 0.051, steel)
    k.cyl(2.333, 1.361, z, 0.051, 0.106, 0.051, steel)
  }
  k.box(2.747, 1.872, -3.495, 0.139, 1.285, 1.535, 0x85b8cd)
  k.box(0, 2.986, -3.717, 5.568, 0.042, 0.047, steel)
  const laundry = []
  for (let i = 0; i < 3; i++) {
    const hanger = new T.Group(),
      cloth = new Kit(hanger),
      dye = linens[i + 2]
    hanger.position.set([-0.844, 0.149, 1.036][i], 2.981, -3.711)
    k.group.add(hanger)
    laundry.push(hanger)
    cloth.cyl(0, -0.068, 0, 0.024, 0.126, 0.024, steel)
    for (const s of [-1, 1]) {
      cloth.beam([0, -0.115, 0], [s * 0.287, -0.292, 0], 0.021, white)
      cloth.box(s * 0.26, -0.371, 0, 0.207, 0.207, 0.094, dye, 0, 0, s * 0.644)
      cloth.box(s * 0.315, -0.448, 0, 0.21, 0.031, 0.096, white, 0, 0, s * 0.644)
    }
    cloth.shape('round', 0, -0.585, 0, 0.462, 0.703, 0.093, dye)
    cloth.shape('round', 0, -0.257, 0, 0.207, 0.069, 0.107, white)
    cloth.box(0, -0.831, 0, 0.46, 0.03, 0.1, white)
    if (i === 1) for (let y = 0; y < 4; y++) cloth.box(0, -0.398 - y * 0.11, 0, 0.46, 0.046, 0.099, white)
    cloth.flush()
  }
  return laundry
}

export function bedroom(b) {
  const group = new T.Group(),
    space = new Space(),
    k = new Kit(group, space)
  space.maxZoom = 3.38
  space.ceiling = 3.293
  const span = 5.84
  plane(group, 0, 0, 0.157, span, 10.32, tiles(true), 0xffffff, 5.21)
  plane(group, 0, 0.017, -3.591, span, 2.579, tiles(true), 0xbfd9d0, 4.311)
  k.box(0, 3.815, 0.167, span, 0.187, 10.191, white)
  for (const s of [-1, 1]) {
    k.box((s * span) / 2, 1.876, 0.127, 0.169, 3.757, 10.316, wall)
    k.block((s * span) / 2, 0.127, 0.193, 10.316, 3.921)
    k.box(s * 2.819, 0.118, 0.127, 0.101, 0.23, 10.263, 0xa56845)
    bunk(k, s, 2.45, false, s < 0 ? 0 : 2)
    bunk(k, s, -0.412, true, s < 0 ? 4 : 5)
    k.box(s * 2.051, 1.327, 4.513, 1.45, 2.647, 0.966, timber)
    k.block(s * 2.051, 4.513, 1.49, 1.023, 2.657)
    for (const j of [-1, 1]) {
      const x = s * 2.05 + j * 0.351
      k.box(x, 1.345, 4.008, 0.693, 2.476, 0.043, 0xf1c689)
      k.box(x - j * 0.231, 1.328, 3.975, 0.043, 0.267, 0.034, dark)
      for (let i = 0; i < 3; i++) k.box(x, 2.299 - i * 0.068, 3.971, 0.418, 0.028, 0.038, pine)
    }
  }
  for (const z of [-3.82, -1.636, 2.86]) {
    k.box(0, 3.652, z, 1.793, 0.125, 0.498, steel)
    k.box(0, 3.579, z, 1.726, 0.091, 0.352, 0xfffee9)
  }
  k.box(0, 1.885, 5.095, span, 3.826, 0.206, wall)
  k.block(0, 5.095, span, 0.206, 4.023)
  k.box(0, 1.349, 4.929, 1.81, 2.712, 0.153, navy)
  k.box(0, 1.327, 4.832, 1.654, 2.59, 0.059, blue)
  k.box(0, 1.992, 4.776, 1.136, 0.669, 0.084, 0xbbdcd3)
  k.ball(-0.642, 1.211, 4.738, 0.144, 0.156, 0.157, white)
  k.sign(0, 2.998, 4.858, 1.951, 0.449, '返 回 天 井', '#fff8ce', '#176462', undefined, false, Math.PI)
  k.box(0, 3.439, -1.987, 1.949, 0.49, 0.319, white)
  k.box(0, 3.259, -1.803, 1.792, 0.117, 0.084, steel)
  k.box(0.664, 3.499, -1.81, 0.23, 0.049, 0.057, 0x58b97b)
  k.cyl(0, 3.496, 0.724, 0.099, 0.429, 0.099, steel)
  k.cyl(0, 3.237, 0.724, 0.314, 0.159, 0.314, white)
  const fan = new T.Group(),
    blades = new Kit(fan)
  for (let n = 0; n <= 2; n++) {
    const a = (n * tau) / 3
    blades.box(Math.sin(a) * 0.539, 0, Math.cos(a) * 0.539, 0.184, 0.048, 0.947, 0xbfcbd3, a, 0, 0.157)
  }
  blades.flush()
  fan.position.set(0, 3.277, 0.724)
  group.add(fan)
  const laundry = balcony(k, b)
  k.flush()
  return {
    group,
    space,
    bedroom: true,
    action: { x: 0, z: -0.33 },
    exit: { x: 0, z: 4.118 },
    tick: (t) => {
      fan.rotation.y = t * 3.47
      laundry.forEach((o, i) => {
        o.rotation.x = 0.068 * Math.sin(2.25 * t + i) + 0.034 * Math.sin(1.17 * t - i)
        o.rotation.y = 0.15 * Math.cos(t * 0.88 + i * 2)
      })
    },
  }
}
