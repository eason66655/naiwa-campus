import { pick } from './art.js'
import { panel } from './residence.js'

const steel = 0xabbcbf,
  stone = 0xfff7e8,
  ash = 0x494f51,
  oak = 0xe9b96a

function gardenBed(k, s) {
  const x = s * 3.46
  k.block(x, 0.54, 3.22, 7.27, 0.62)
  k.box(x, 0.191, 0.54, 3.22, 0.38, 7.27, 0xc99e77)
  k.box(x, 0.402, 0.54, 3.32, 0.088, 7.38, stone)
  k.box(x, 0.464, 0.54, 3.06, 0.061, 7.1, 0x78ab4d)
  k.ao(x, 0.54, 5.11, 9.31)
  for (let i = 0; i < 23; i++) {
    let z = (i % 12) * 0.56 - 2.56,
      u = x + (i < 12 ? -1.14 : 1.14)
    k.shape('crown', u, 0.69, z, 0.73, 0.63, 0.72, pick([0x8cc337, 0x547d2c, 0x427f37, 0x5da141]), i)
    if (i % 2)
      for (let j of [-1, 1])
        k.ball(u + j * 0.136, 0.974, z + 0.12 * j, 0.21, 0.138, 0.18, i % 3 ? 0xea704b : 0xfbd165)
  }
  for (const z of [-1.45, 2.79]) {
    k.cyl(x, 1.944, z, 0.206, 3, 0.206, 0x865334)
    for (let i = -1; i < 2; i++) {
      k.beam([x, 2.01, z], [x + i * 0.67, 3.78, z + i * 0.42], 0.143, 0x835633)
      k.shape(
        'crown',
        x + i * 0.59,
        4.35 - Math.abs(i) * 0.5,
        z + i * 0.52,
        2.2,
        2.59,
        2.14,
        [0x42905b, 0x8dcc3f, 0x68ab3e][i + 1],
        i * 0.81,
      )
    }
  }
  for (let i = -2; i <= 2; i++) k.box(x, 0.63, -4.27 + 0.163 * i, 3.12, 0.093, 0.141, 0xc67d46)
  for (const a of [-1, 1]) k.box(x + a * 1.15, 0.297, -4.27, 0.211, 0.594, 0.83, ash)
  k.block(x, -4.27, 3.12, 0.86, 0.73)
  k.ao(x, -4.27, 3.99, 1.6)
}

// The room at the end of the ground-floor corridor opens onto the example bedroom.
export function courtyard(k, pot, ballCourt, floors) {
  if (ballCourt) {
    k.box(0, 0.008, 0, 8.26, 0.023, 14.78, 0x347eb5)
    k.box(0, 0.021, 0, 6.1, 0.009, 13.4, 0x418ec8)
    for (const side of [-1, 1]) {
      for (const x of [2.59, 3.05]) k.box(x * side, 0.029, 0, 0.059, 0.007, 13.41, stone)
      for (const z of [1.98, 5.94, 6.7]) k.box(0, 0.029, side * z, 6.13, 0.007, 0.057, stone)
      k.box(0, 0.029, side * 4.36, 0.062, 0.007, 4.7, stone)
      k.cyl(side * 3.08, 0.78, 0, 0.085, 1.56, 0.085, steel)
      k.block(side * 3.08, 0, 0.109, 0.109, 1.55)
      const x = side * 5.05
      for (const y of [0.57, 0.77, 0.97]) k.box(x + side * 0.36, y, -3.65, 0.067, 0.171, 2.93, 0xb77845)
      for (let i = 0; i < 4; i++) k.box(x + side * (i - 2) * 0.156, 0.48, -3.65, 0.141, 0.1, 2.93, 0xd79758)
      for (const z of [-4.76, -2.52]) k.box(x, 0.24, z, 0.68, 0.48, 0.093, ash)
      k.block(x, -3.65, 0.83, 3, 1.13)
      k.ao(x, -3.65, 1.61, 3.81)
      pot(k, x, 3.93)
    }
    k.box(0, 0.029, 0, 6.13, 0.007, 0.057, stone)
  }
  for (const s of [-1, 1]) {
    if (!ballCourt) gardenBed(k, s)
    pot(k, s * 4, -8.74)
    if (!ballCourt) k.box(s * 1.49, 0.014, 0.09, 0.105, 0.021, 19.27, 0x715a4b)
    for (const z of [-8, -3, 2, 7]) {
      k.box(s * 6.33, 2.01, z, 0.37, 4.03, 0.4, stone)
      k.block(s * 6.33, z, 0.37, 0.4, 4.06)
      k.box(s * 6.33, 0.54, z, 0.389, 1.08, 0.42, 0xb45c44)
    }
  }
  for (let wall = 0; wall < 4; wall++) {
    const side = wall % 2 === 1
    const w = side ? 19.64 : 17.76,
      d = side ? 8.77 : 9.78
    k.frame(0, 0, (Math.PI / 2) * wall)
    for (const [level, { y, h }] of floors.entries()) {
      const rail = d - 2.39
      k.box(0, y + h - 0.126, -d + 1.165, w, 0.25, 2.62, stone)
      k.box(0, y + h - 0.176, -rail + 0.111, w, 0.215, 0.127, 0xaf573c)
      if (level) {
        panel(k, 0, y + h / 2, -d - 0.1, w, h, 0.25, 0xe5c3a8)
        k.box(0, y + 0.37, -rail, w, 0.73, 0.196, ballCourt ? 0xe6d2b3 : 0xa54d38)
        k.box(0, y + 0.77, -rail, w, 0.09, 0.23, stone)
        k.box(0, y + 1.147, -rail, w, 0.064, 0.078, steel)
        for (let n = -10; n <= 10; n++) k.box(n * 0.81, y + 0.944, -rail, 0.047, 0.41, 0.057, ash)
      }
      for (let j = -2; j <= 2; j++) {
        if (!level && !side && j === 0) continue
        const x = j * (side ? 3.87 : 3.42)
        const z = -d + 0.197
        k.box(x - 0.75, y + 1.231, z, 1.41, 2.46, 0.099, 0x633f32)
        k.box(x - 0.75, y + 1.164, z + 0.071, 1.27, 2.33, 0.084, 0x97614a)
        k.box(x - 0.75, y + 1.83, z + 0.145, 0.841, 0.49, 0.066, 0x76939a)
        k.ball(x - 0.228, y + 1, z + 0.15, 0.127, 0.116, 0.133, oak)
        k.box(x + 0.852, y + 1.74, z, 1.351, 1.53, 0.073, 0x477183)
        k.box(x + 0.852, y + 1.74, z + 0.048, 0.052, 1.58, 0.035, stone)
        k.box(x + 0.852, y + 0.976, z + 0.06, 1.49, 0.11, 0.28, stone)
        k.box(x - 1.49, y + h / 2, -rail, 0.19, h, 0.212, stone)
        if (!level) {
          k.block(x - 1.49, -rail, 0.19, 0.212, h)
          const sample = ballCourt && wall === 0 && j === 1
          k.sign(
            x - 0.75,
            y + 2.731,
            z + 0.067,
            sample ? 1.491 : 0.82,
            0.348,
            sample ? '六人间 · 开放日' : String(103 + j + 5 * wall),
            '#ffffff',
            sample ? '#248264' : '#1a6486',
          )
          if (sample) {
            k.box(x - 0.76, 0.041, z + 1.11, 1.34, 0.051, 0.832, 0xf2bd54)
            k.box(x - 0.76, 0.077, z + 1.11, 1.223, 0.041, 0.724, 0x429487)
          }
          k.box(x, 3.695, -rail - 0.76, 1.83, 0.089, 0.32, 0xfff6d1)
        } else if ((wall + level + j) % 3 === 0) {
          k.box(x, y + h - 0.74, -rail - 0.47, 2.96, 0.035, 0.035, steel)
          for (const t of [-1, 0, 1]) {
            const col = pick([0x335875, stone, 0xe99d68, 0x6696b0])
            k.box(x + t * 0.753, y + h - 1.22, -rail - 0.47, 0.58, 0.91, 0.043, col)
            k.box(x + t * 0.753, y + h - 0.89, -rail - 0.47, 0.78, 0.269, 0.054, col)
          }
        }
      }
    }
  }
  k.frame()
  k.block(0, -9.53, 3.28, 0.49, 3.12)
  k.box(0, 1.56, -9.53, 3.28, 3.12, 0.32, 0x27515b)
  for (let i = -1; i <= 1; i++) k.box(i, 1.56, -9.34, 0.897, 2.87, 0.072, 0x76aaba)
  k.sign(0, 3.41, -9.329, 3.35, 0.541, '公 寓 服 务 站', '#f3faff', '#1b6686')
}
