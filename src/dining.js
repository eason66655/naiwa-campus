import { glazing } from './lighting.js'
import { buildEscalator } from './escalator.js'
import { panel, condenser } from './residence.js'
import { half, diningSteps, eastStair } from './map.js'
import { elevation } from './relief.js'
import * as T from 'three'
import { canvas } from './art.js'

const tile = 0xb85c43,
  stone = 0xf4e4d0,
  iron = 0x344755,
  light = 0xdce3e3
const glass = glazing(
  new T.MeshLambertMaterial({
    map: canvas(256, 256, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 256)
      sky.addColorStop(0, '#829dab')
      sky.addColorStop(0.36, '#517687')
      sky.addColorStop(1, '#254558')
      c.fillStyle = sky
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#e2f6ff17'
      for (let i = 0; i < 5; i++) {
        c.beginPath()
        c.moveTo(i * 94, 0)
        c.lineTo(i * 94 - 128, 256)
        c.lineTo(i * 94 - 157, 256)
        c.lineTo(i * 94 - 29, 0)
        c.fill()
      }
    }),
  }),
)
function windows(k, x, y, z, w, h, n) {
  k.shape('box', x, y, z, w, h, 0.18, 0xffffff, 0, 0, 0, glass)
  for (let i = 0; i <= n; i++) k.box(x - w / 2 + (i * w) / n, y, z + 0.12, 0.082, h, 0.12, iron)
  for (const s of [-0.5, 0.25, 0.5])
    k.box(x, y + s * h, z + 0.13, w + 0.14, 0.08, 0.116, s === 0.25 ? iron : light)
  k.box(x, y - h / 2 - 0.09, z + 0.056, w + 0.17, 0.17, 0.5, stone)
}

export function diningHall(k, b) {
  const north = b.id === 'food1',
    w = b.w,
    d = b.d / 2,
    H = north ? 14.4 : 13.4,
    frontage = w - 10
  k.level = elevation(b.x, b.z)
  k.frame(b.x, b.z, b.a)
  k.box(0, H / 2, -2, w, H, b.d - 4, tile)
  k.box(0, H, 0, w + 0.21, 0.24, b.d, 0x918d80)
  for (let j = 0; j < 4; j++) {
    k.frame(b.x, b.z, b.a + half * j)
    const Z = j % 2 ? w / 2 : d,
      W = j % 2 ? b.d : w
    k.box(0, H + 0.32, Z - 0.21, W, 0.68, 0.41, tile)
    k.box(0, H + 0.714, Z - 0.21, W + 0.12, 0.1, 0.54, stone)
    if (!j) continue
    const bays = Math.floor((W - 4) / 6)
    for (let i = 0; i < bays; i++) {
      const width = (W - 4) / bays,
        x = (i + 0.5 - bays / 2) * width
      for (let n = 0; n < 3; n++) {
        const y = (H * (n + 0.5)) / 3
        panel(k, x, y, Z - 0.11, width - 0.01, H / 3, 0.27, n === 0 ? stone : tile)
        windows(k, x, y, Z + 0.07, width - 1.26, n ? 2.4 : 2.8, 4)
      }
    }
    for (const s of [-1, 1]) k.box(s * (W / 2 - 1), H / 2, Z - 0.23, 2, H, 0.49, tile)
  }
  k.frame(b.x, b.z, b.a)
  for (let i = -2; i <= 2; i++) {
    k.box(5 * i, H + 1, 0, 3.07, 1.84, 2.64, iron)
    k.box(5 * i, H + 1.18, 0, 3.21, 1.55, 2.71, light)
    k.cyl(5 * i, H + 2, 0, 1.81, 0.18, 1.81, iron)
  }
  for (const s of [-1, 1]) {
    panel(k, s * (w / 2 - 2.45), H / 2, d - 1.88, 4.9, H, 4.08, s > 0 ? tile : stone)
    for (let f = 0; f < 3; f++) windows(k, s * (w / 2 - 2.5), 2.51 + f * 4.46, d + 0.2, 2.8, 2.27, 3)
  }
  // The top storey is set back behind a terrace of condenser units.
  panel(k, 0, H - 2.45, d - 3.42, frontage, 4.9, 1.26)
  for (let i = -2; i <= 2; i++) {
    const pitch = frontage / 5
    windows(k, i * pitch, H - 2.85, d - 2.76, pitch - 0.61, 2.23, 6)
    for (let j = -1; j <= 1; j++) condenser(k, i * pitch + j * 1.25, H - 4.38, d - 1.34)
  }
  k.sign(0, H - 0.619, d - 2.65, 12, 1.04, north ? '第 四 食 堂' : '第 二 饭 堂', '#ffd771')
  const y = H - 4.91
  k.box(0, y - 0.12, d - 0.73, frontage + 0.25, 0.3, 5.31, iron)
  panel(k, 0, 6.34, d - 1.42, frontage, 4.5, 4.4, stone)
  windows(k, 0, 6.39, d + 0.78, frontage - 1.6, 3.43, Math.round(frontage / 1.19))
  k.box(0, y - 0.64, d + 1.02, frontage + 0.65, 1.12, 0.46, stone)
  k.sign(
    0,
    y - 0.64,
    d + 1.27,
    north ? 8.5 : 9,
    1.14,
    north ? '第 三 食 堂' : '第 一 饭 堂',
    north ? '#ed9e0a' : '#ae431c',
  )
  for (let i = -3; i <= 3; i++) k.box((i * frontage) / 6, 6.34, d + 0.88, 0.29, 4.32, 0.56, stone)
  k.box(0, 4.18, d - 0.91, frontage, 0.47, 5.3, stone)
  k.box(0, 3.85, d + 1.31, frontage, 0.38, 0.39, tile)
  k.box(0, 1.7, d - 3.47, frontage, 3.9, 0.31, iron)
  for (let i = -2; i <= 2; i++) {
    const pitch = frontage / 5,
      x = i * pitch
    windows(k, x, 1.47, d - 3.25, pitch - 0.17, 2.88, 6)
    k.box(x, 1.38, d - 3.05, pitch, 0.12, 0.11, 0xbe4225)
    k.box(x, 3.27, d - 3, pitch - 0.12, 0.65, 0.26, i === 0 ? 0x302d27 : 0x823421)
    k.sign(
      x,
      3.27,
      d - 2.828,
      Math.min(5.3, pitch - 0.33),
      0.58,
      ['面 点', '饮 品', b.diningName, '轻 食', '风 味'][i + 2],
      '#ffe192',
    )
    k.box(x, 3.87, d - 0.75, 2.61, 0.09, 0.34, 0xfff5ce)
  }
  for (let i = -2.5; i <= 2.5; i++) {
    const x = (i * frontage) / 5
    panel(k, x, 1.96, d + 0.17, 0.564, 3.92, 0.65, stone)
    if (north && Math.abs(i) < 2.5) {
      k.block(x, d + 0.17, 0.57, 0.655, 4.08)
      k.box(x, 3.55, d + 0.536, 0.526, 0.401, 0.126, iron)
      k.box(x, 3.521, d + 0.612, 0.389, 0.235, 0.096, 0xffe0a4)
      k.box(x, 0.118, d + 0.17, 0.643, 0.226, 0.771, iron)
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 1.48
    k.box(x, 1.46, d - 2.94, 0.12, 2.92, 0.14, light)
    k.box(s * 0.147, 1.36, d - 2.85, 0.07, 0.72, 0.072, light)
    if (north) continue
    k.box(s * frontage * 0.331, 1.26, d - 0.1, 1.73, 2.56, 0.87, s < 0 ? 0xd33f25 : 0x267b87)
    k.box(s * frontage * 0.331, 1.47, d + 0.36, 1.33, 1.61, 0.12, iron)
    for (let i = 0; i < 3; i++) {
      for (let j = -2; j <= 2; j++)
        k.cyl(
          s * frontage * 0.331 + j * 0.21,
          1.01 + i * 0.462,
          d + 0.46,
          0.13,
          0.291,
          0.13,
          [0xef3422, 0x65bb8e, 0xfac34a][(j + i + 3) % 3],
        )
      k.box(s * frontage * 0.331, 0.81 + i * 0.462, d + 0.46, 1.32, 0.04, 0.21, light)
    }
    k.block(s * frontage * 0.331, -0.1 + d, 1.79, 1, 2.61)
  }
  if (north) {
    // Street-facing arcade, takeaway stall and the black and white threshold tiles.
    for (let j = -11; j <= 11; j++)
      for (let i = 0; i < 3; i++)
        k.box(j * 1.73, 0.032, d - 2.31 + i * 1.23, 1.716, 0.033, 1.22, (i + j) % 2 ? 0xb9b8ac : 0x676865)
    for (const x of [10.44]) {
      k.box(x, 1.36, d - 2.85, 7.93, 2.68, 0.21, 0x32434a)
      k.box(x, 1.06, d - 2.67, 7.6, 0.086, 0.57, light)
      k.box(x, 1.569, d - 2.672, 7.66, 0.082, 0.49, iron)
      for (const j of [-2, -1, 0, 1, 2]) {
        k.box(x + j * 1.38, 2.27, d - 2.67, 1.21, 0.756, 0.145, 0xe5b963)
        k.sign(
          x + j * 1.38,
          2.26,
          d - 2.573,
          1.13,
          0.41,
          ['肠粉', '炒饭', '牛腩面', '鲜果茶', '豆浆'][j + 2],
          '#7e3721',
        )
        k.cyl(x + j * 1.38, 1.737, d - 2.596, 0.36, 0.245, 0.36, 0xfff4dc)
      }
    }
    // Recessed arcade by the black sign and glass doors. Keep a clear passage
    // between the columns, shop and the drinks kiosk.
    for (const side of [-1, 1]) {
      const u = side * 3.882
      k.ao(u, d - 1.42, 2.43, 1.87)
      k.cyl(u, 0.365, d - 1.41, 0.65, 0.662, 0.65, 0xe7e7d6)
      k.cyl(u, 0.688, d - 1.41, 0.792, 0.118, 0.792, 0xc8c3b4)
      for (let j = -2; j <= 2; j++) {
        k.shape(
          'rock',
          u + j * 0.201,
          1.015 + 0.104 * Math.cos(j * 2.5),
          d - 1.41,
          0.411,
          0.975,
          0.51,
          j % 2 ? 0x408b36 : 0x81af38,
          0,
          0,
          -j * 0.392,
        )
      }
      k.block(u, d - 1.41, 0.745, 0.779, 1.32)
      k.box(side * 1.89, 1.6, d - 2.889, 0.594, 2.956, 0.131, 0x21404c)
      k.box(side * 1.79, 0.985, d - 2.73, 0.297, 0.062, 0.06, 0xffc053)
      k.box(side * 1.79, 1.161, d - 2.73, 0.297, 0.109, 0.06, 0x6fc0bb)
    }
    k.box(0, 0.066, d - 1.781, 3.68, 0.037, 1.38, 0xab422c)
    k.box(0, 3.183, d - 2.783, 5.993, 0.817, 0.161, 0x322c26)
    k.sign(0, 3.195, d - 2.694, 4.835, 0.743, '第 三 食 堂', '#ffbc54', undefined, 'STKaiti')
    for (let j = -15; j <= 15; j++)
      k.box(j * 1.218, 0.046, d + 0.713, 1.185, 0.029, 0.341, j % 2 ? 0x615d53 : 0xeee3c7)
    k.block(10.44, d - 2.699, 7.916, 0.571, 2.73)
    const x = 16.87
    for (const u of [-1.53, 1.53])
      for (const v of [2.1, 5.13]) {
        k.cyl(x + u, 1.5, d + v, 0.067, 3, 0.067, light)
        k.beam([x + u, 2.997, d + v], [x, 3.88, d + 3.62], 0.055, light)
      }
    for (const s of [-1, 1]) {
      k.box(x + s * 0.82, 3.423, d + 3.62, 1.906, 0.087, 3.53, 0xffb31b, 0, 0, -s * 0.49)
      k.box(x, 2.903, d + 3.62 + s * 1.693, 3.37, 0.323, 0.118, 0xffac17)
    }
    k.sign(x, 2.909, d + 5.394, 2.311, 0.307, '饮 品 · 小 食', '#fffce8')
    k.box(x, 0.51, d + 4.5, 2.92, 1, 0.93, 0xf8f3df)
    k.box(x, 1.058, d + 4.5, 3.18, 0.109, 1.07, 0xf1992c)
    for (let n = -4; n <= 4; n++)
      k.cyl(x + n * 0.234, 1.278, d + 4.41, 0.169, 0.32, 0.17, n % 2 ? 0xffa324 : 0x63b8ae)
    k.block(x, d + 3.62, 3.23, 3.49, 3.78)
    k.box(0, 0.028, d + 9.24, 59, 0.026, 0.253, 0xe0a750)
  }
  if (north) stairs(k, b, north, b.stepX, d)
  else {
    firstHall(k, b, d)
    k.frame(eastStair.x, eastStair.z, eastStair.a)
    stairs(k, b, north, 0, 0)
    // The upper landing opens into a return bay against the north wall.
    panel(k, 0, 4.19, -1.48, 5.59, 8.38, 3.04, stone)
    k.block(0, -1.48, 5.59, 3.04, 8.38)
    k.box(0, 8.52, 3.31, 5.54, 0.23, 9.94, iron)
    for (const z of [0, 2.5, 5.05, 7.67]) {
      k.box(0, 8.29, z, 4.56, 0.21, 0.16, iron)
      k.box(0, 8.14, z, 1.86, 0.073, 0.136, 0xfff5db)
    }
    for (let i = -5; i <= 5; i++) k.box(i * 0.48, 8.66, 3.31, 0.438, 0.09, 9.95, 0x7294a2)
    for (const x of [-2.2, 2.2]) {
      k.box(x, 4.2, 7.74, 0.19, 8.4, 0.19, iron)
      k.block(x, 7.74, 0.19, 0.19, 8.4)
      k.beam([x, 6.58, 7.74], [x, 7.97, 6.36], 0.15, iron, 'box')
      k.box(x, 7.97, 3.81, 0.21, 0.54, 8.26, iron)
    }
    k.frame(b.x, b.z, b.a)
  }
  if (north)
    for (const s of [-1, 1]) {
      k.cyl(2.33 * s, 0.4, d + 0.62, 0.82, 0.76, 0.82, 0xb96e3d)
      for (let j = -2; j <= 2; j++)
        k.shape('crown', 2.33 * s + j * 0.16, 1.22, d + 0.62, 0.44, 1.65, 0.46, 0x488745, j, 0.27 * j)
      k.block(s * 2.33, 0.62 + d, 0.78, 0.78, 1.3)
    }

  k.ao(0, d, w * 1.2, 8)
  if (!north) buildEscalator(k)
  k.level = undefined
  k.frame()
}

// 两个入口共用一楼餐厅。外框从玻璃面逐层向外挑出。
function portal(k, side) {
  if (side) {
    panel(k, 0, 2.22, 0.34, 12.8, 4.44, 0.9, tile)
    windows(k, 0, 1.78, 0.81, 12.4, 3.39, 10)
  }
  k.box(0, 1.84, 0.96, 7.52, 3.7, 0.28, iron)
  windows(k, 0, 1.58, 1.16, 6.52, 3.08, 6)
  k.box(0, 1.11, 1.33, 6.58, 0.084, 0.044, 0xb63421)
  for (const s of [-1, 1]) k.box(s * 0.14, 1.38, 1.41, 0.055, 0.79, 0.072, light)
  const stripes = [0xd54818, 0xf07c24, 0x27373b, 0xf2e6cb, 0x27373b, 0xf86a1d, 0xb53719]
  stripes.forEach((col, i) => {
    const r = 3.19 + i * 0.115,
      h = 3.14 + i * 0.116,
      depth = 0.3 + i * 0.06
    for (const s of [-1, 1]) k.box(s * r, h / 2, 1.22 + depth / 2, 0.12, h, depth, col)
    k.box(0, h, 1.22 + depth / 2, 2 * r + 0.12, 0.122, depth, col)
  })
  k.box(0, 3.55, 1.99, 4.16, 0.624, 0.066, 0x7b291a)
  k.sign(0, 3.56, 2.04, 3.68, 0.59, '第 一 饭 堂', '#ffda54', '', 'STKaiti')
  k.box(0, 4.18, 2.12, 11.75, 0.135, 4.27, 0xcad7d5)
  for (let i = -8; i <= 8; i++) k.box(i * 0.71, 4.04, 2.56, 0.085, 0.19, 3.41, iron)
  k.box(0, 4.08, 4.24, 11.75, 0.29, 0.12, iron)
  for (const s of [-1, 1]) {
    const x = s * 2.66
    k.cyl(x, 0.35, 2.12, 0.74, 0.7, 0.74, 0xa16328)
    k.cyl(x, 0.62, 2.12, 0.8, 0.13, 0.8, 0xf1c168)
    for (let j = -3; j <= 3; j++)
      k.shape(
        'rock',
        x + 0.116 * j,
        1.38 - 0.047 * j * j,
        2.13 + 0.17 * Math.cos(j * 2),
        0.47,
        1.48,
        0.48,
        j % 2 ? 0x639941 : 0x327244,
        0,
        0,
        -j * 0.28,
      )
    k.block(x, 2.12, 0.8, 0.83, 1.66)
    k.block(s * 3.59, 1.38, 0.97, 1.14, 4)
  }
  k.box(0, 0.039, 2.12, 4.06, 0.035, 1.54, 0x9b3728)
}
function firstHall(k, b, d) {
  k.frame(...k.at(0, d), b.a)
  portal(k, false)
  k.frame(b.x + b.w / 2, b.z, half)
  // Wrap the east end with a pale band and inset ribbon glazing.
  for (const y of [6.76, 11.17]) {
    panel(k, 0, y, 0.21, 25.7, 3.08, 0.52, tile)
    windows(k, 2.52, y, 0.55, 16.64, 2.27, 13)
    for (let j = 0; j < 3; j++) windows(k, -8.43 - j * 1.41, y, 0.53, 0.55, 2.26, 1)
    k.box(0, y - 1.49, 0.46, 25.91, 0.41, 0.86, stone)
  }
  for (const x of [-6.75, 5.5, 11.37]) k.box(x, 9.01, 0.71, 0.47, 8.8, 0.47, stone)
  portal(k, true)
}
function stairs(k, b, north, stepX, d) {
  k.box(stepX, 5.86, d + 1.17, 3.78, 3.15, 0.27, iron)
  for (const side of [-1, 1]) {
    k.box(stepX + side * 0.824, 5.83, d + 1.32, 1.51, 2.98, 0.064, 0x648999)
    k.box(stepX + side * 0.18, 5.47, d + 1.39, 0.07, 0.82, 0.089, light)
  }
  k.box(stepX, 7.74, d + 1.3, 4.08, 0.79, 0.49, north ? 0x137e7d : 0xa85934)
  k.sign(stepX, 7.74, d + 1.56, 3.56, 0.592, b.upperName)
  const { steps, landing, run, rise, width } = diningSteps
  const tread = run / steps,
    foot = d + landing + run
  k.box(stepX, rise / 2, d + landing / 2, width - 0.08, rise, landing, tile)
  k.box(stepX, rise - 0.05, d + landing / 2, width - 0.03, 0.1, landing, stone)
  k.block(stepX, d + 0.81, 4, 1.59, 8.1)
  // Landing and each riser share the walkable footprint used by the controller.
  for (let i = 0; i < steps; i++) {
    const h = ((i + 1) * rise) / steps
    k.box(stepX, h - 0.022, foot - i * tread - 0.036, width - 0.06, 0.052, 0.079, 0xfff4d7)
    k.box(
      stepX,
      h / 2,
      foot - (i + 0.5) * tread,
      width - 0.09,
      h,
      tread + 0.002,
      north ? [0x158a82, 0x36aead, 0x5fc39b][i % 3] : [0x319baa, 0xf3ae3f, 0xd95331, 0x567bb8][i % 4],
    )
  }
  for (let s of [-1, 1]) {
    const x = stepX + 2 * s
    for (const h of [0.58, 1.11]) {
      k.beam(
        [x, h + rise / steps, foot - tread * 0.5],
        [x, rise + h, d + landing + tread * 0.5],
        0.082,
        light,
        'tube',
      )
      k.box(x, rise + h, d + (landing + 0.76) / 2, 0.082, 0.082, landing - 0.76 + tread, light)
    }
    for (let i = 0; i < steps; i += 2)
      k.cyl(x, 0.55 + ((i + 1) * rise) / steps, foot - (i + 0.5) * tread, 0.06, 1.1, 0.06, light)
    k.cyl(x, rise + 0.55, d + 1.53, 0.07, 1.1, 0.07, light)
  }
}
