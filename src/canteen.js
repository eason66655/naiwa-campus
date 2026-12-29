import * as T from 'three'
import { Kit, tau } from './art.js'
import { diningCounters } from './menus.js'
import { patron } from './patrons.js'

const steel = 0xabbcbf,
  stone = 0xfff7e8,
  ash = 0x494f51,
  oak = 0xe9b96a

function meal(k, x, y, z, i) {
  k.box(x, y, z, 0.66, 0.05, 0.48, steel)
  k.box(x, y + 0.032, z, 0.61, 0.035, 0.43, 0x647077)
  k.ball(x - 0.14, y + 0.07, z, 0.29, 0.18, 0.37, stone)
  for (let a = 0; a < 4; a++)
    k.ball(
      x + 0.05 + (a % 2) * 0.112,
      y + 0.09,
      z + (a < 2 ? -0.082 : 0.081),
      0.174,
      0.124,
      0.216,
      a === 0 ? 0x6aaf32 : [0xce5428, 0xe7a834, 0xa64827, 0x96b636][i % 4],
    )
}

function overhead(k, type) {
  const rotors = []
  const dark = type === 0 || type === 2
  k.box(0, 4.615, 0, 17.94, 0.05, 19.9, dark ? 0x363740 : type === 1 ? 0x4f4840 : 0x714d31)
  if (!dark) {
    for (let i = -29; i <= 29; i++)
      k.box(
        i * 0.303,
        4.57,
        0,
        0.136,
        0.167,
        19.69,
        type === 1 ? (Math.abs(i) > 9 ? 0xf2d9b0 : 0x403832) : i % 3 ? 0xad7144 : 0x99653e,
      )
  } else {
    for (const x of [-7.7, -3.87, 0, 3.87, 7.7]) {
      k.box(x, 4.451, 0, 0.325, 0.319, 19.72, 0xb9babb)
      k.box(x + 0.27, 4.482, 0, 0.127, 0.178, 19.72, 0x525a64)
      k.box(x - 0.28, 4.378, 0, 0.041, 0.084, 19.64, 0xbc5e46)
      for (let i = -4; i < 5; i++) k.box(x, 4.323, i * 2, 0.362, 0.133, 0.15, 0x8d8e8f)
    }
  }
  for (const z of [-7.92, -4.81, -0.75, 3.26, 7.4]) {
    k.box(0, 4.365, z, 17.72, 0.318, 0.76, stone)
    for (const x of [-7, -3.5, 0, 3.5, 7]) {
      k.box(x, 4.161, z, 2.83, 0.101, 0.36, steel)
      k.box(x, 4.104, z, 2.68, 0.061, 0.273, 0xfffee6)
    }
  }
  if (type === 1) {
    for (const z of [-2.7, 1.26, 5.17]) {
      k.cyl(0, 3.94, z, 0.045, 1.12, 0.045, 0x625036)
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6
        const x = Math.sin(a) * 0.682,
          v = z + Math.cos(a) * 0.682
        k.beam([0, 3.5, z], [x, 3.62, v], 0.044, 0xb89348)
        k.light(x, 3.64, v, 0.298, 0xfff6d4)
      }
      k.light(0, 3.49, z, 0.367, 0xffecd4)
    }
  }
  const proto = new T.Group(),
    kit = new Kit(proto)
  for (let j = 0; j < 3; j++) {
    const a = (j * tau) / 3
    kit.box(
      0.614 * Math.sin(a),
      0,
      0.614 * Math.cos(a),
      0.186,
      0.047,
      1.13,
      type === 1 ? 0x479b91 : 0xd0d5cb,
      a,
      0,
      0.09,
    )
  }
  kit.flush()
  for (const x of [-4.49, 4.49])
    for (const z of [-2.79, 1.21, 5.38]) {
      k.cyl(x, 4.084, z, 0.07, 0.908, 0.07, ash)
      k.cyl(x, 3.62, z, 0.39, 0.16, 0.39, stone)
      const fan = proto.clone()
      k.group.add(fan)
      fan.position.set(x, 3.616, z)
      rotors.push(fan)
    }
  return (t) => {
    for (let i = 0; i < rotors.length; i++) rotors[i].rotation.y = t * (3.13 + i * 0.099) + i * 0.297
  }
}
function steam(group) {
  const mesh = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.092, 1),
    new T.MeshBasicMaterial({ color: 0xfff9eb, depthWrite: false, transparent: true, opacity: 0.16 }),
    18,
  )
  mesh.frustumCulled = false
  group.add(mesh)
  const node = new T.Object3D()
  return (t) => {
    for (let i = 0; i < 18; i++) {
      const u = (i * 0.377 + t * (0.67 + (i % 3) * 0.044)) % 1,
        a = i * 3.061 + u * 3.17
      node.position.set(
        (Math.floor(i / 6) - 1) * 5.68 + (i % 2 ? 1.05 : -1.05) + 0.115 * u * Math.sin(a),
        1.334 + u * 0.502,
        -6.81 + Math.cos(a) * 0.054,
      )
      const size = Math.sin(u * Math.PI)
      node.scale.set(size, size * 1.54, size)
      node.updateMatrix()
      mesh.setMatrixAt(i, node.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
function diningSet(k, x, z, i, type) {
  const booth = type === 1 && Math.abs(x) > 4
  const legs = type === 0 ? 0x74777f : type === 2 ? 0x606365 : 0xbd814e
  const seat =
    type === 0
      ? [0xd75035, 0x178eaa, 0xf5c141, oak][i % 4]
      : type === 2
        ? i % 2
          ? 0x99825e
          : stone
        : type === 1
          ? 0xbd5435
          : oak
  k.ao(x, z, 3.57, 3.38)
  k.block(x, z, 2.45, 2.35, 1.19)
  k.box(x, 0.9, z, 2.27, 0.1, 0.81, oak)
  k.box(x, 1, z, 2.38, 0.105, 0.93, type === 1 || type === 3 ? 0xfacc91 : stone)
  if (booth) {
    for (const s of [-1, 1]) {
      k.box(x, 0.286, z + s * 0.902, 2.22, 0.559, 0.619, 0xa56b45)
      k.shape('round', x, 0.579, z + s * 0.863, 2.26, 0.156, 0.639, 0xe58347)
      k.shape('round', x, 0.946, z + s * 1.178, 2.27, 0.968, 0.214, 0xd95b32)
      k.box(x, 1.277, z + s * 1.05, 2.19, 0.04, 0.064, 0xffcc83)
    }
  }
  for (const s of [-1, 1]) {
    k.box(x + s * 0.93, 0.44, z, 0.105, 0.88, 0.72, oak)
    k.box(x + s * 0.93, 0.05, z, 0.18, 0.1, 0.79, ash)
    if (booth) continue
    for (const d of [-1, 1]) {
      const u = x + s * 0.58,
        v = z + 0.84 * d
      k.cyl(u, 0.51, v, 0.69, 0.114, 0.69, seat)
      for (const j of [-1, 1]) {
        k.box(u + 0.249 * j, 0.47, v + d * 0.26, 0.056, 0.94, 0.065, legs)
        k.box(u + 0.249 * j, 0.24, v - d * 0.25, 0.056, 0.48, 0.065, legs)
      }
      k.box(u, 0.93, v + d * 0.29, 0.64, 0.204, 0.072, seat, 0, d * 0.14)
      k.box(u, 0.77, v + d * 0.27, 0.58, 0.054, 0.072, seat)
    }
  }
  k.box(x, 1.16, z, 0.197, 0.218, 0.21, 0x8e6949)
  k.box(x, 1.292, z, 0.136, 0.07, 0.034, stone)
  if ([1, 3, 8, 10].includes(i)) {
    patron(k, x + 0.58, z - 0.868, 0, [0x2c7989, 0xdf8052, 0x33567b, 0x5ea070][(i + type) % 4], i)
  }
  if (i % 3 !== 0) {
    meal(k, x + 0.58, 1.08, z, i)
    k.cyl(x - 0.49, 1.2, z, 0.17, 0.3, 0.17, i % 2 ? 0x89c8c9 : 0xef9c34)
    k.cyl(x - 0.49, 1.356, z, 0.188, 0.03, 0.188, stone)
  }
}

export function canteen(k, pot, north, upstairs, terrace) {
  const trim = terrace ? 0x258f79 : upstairs ? (north ? 0xbc6444 : 0x3677a3) : north ? 0xdca740 : 0x227c73,
    backdrop = terrace ? 0x174b44 : upstairs ? (north ? 0x77362c : 0x1f4760) : north ? 0x704021 : 0x21494a
  const stalls = diningCounters(north, upstairs, terrace),
    type = stalls[0].type
  const fans = overhead(k, type),
    pots = steam(k.group)
  for (const side of [-1, 1]) {
    const rail = side * 8.44
    for (let i = -1; i <= 1; i++) {
      const z = i * 4 + 1
      k.box(rail, 0.587, z, 0.678, 1.12, 3.72, north ? 0xb0ac87 : 0xab6136)
      k.block(rail, z, 0.776, 3.75, 1.55)
      k.box(rail, 1.141, z, 0.736, 0.079, 3.774, 0x4a5153)
      for (let n = -5; n <= 5; n++)
        k.shape(
          'rock',
          rail,
          1.294,
          z + n * 0.318,
          0.498,
          0.377 + (n % 3) * 0.124,
          0.56,
          n % 2 ? 0x449d48 : 0x93b92d,
        )
    }
    const x = side * 3.79
    k.box(x, 0.019, 0, 0.145, 0.022, 19.82, ash)
    for (const z of [-4.87, 6.87]) {
      k.box(x, 2.31, z, 0.69, 4.62, 0.68, stone)
      k.box(x, 0.215, z, 0.731, 0.43, 0.73, steel)
      k.block(x, z, 0.72, 0.72, 4.6)
      k.sign(x, 2.11, z + 0.348, 0.55, 0.783, '光 盘', '#17725b', '#fff8c5')
    }
    pot(k, side * 8, -4.47)
  }
  k.box(0, 0.6, -7.25, 17.59, 1.2, 1.53, trim)
  k.box(0, 0.145, -6.458, 17.58, 0.287, 0.087, steel)
  k.box(0, 1.108, -7.26, 17.62, 0.16, 1.8, 0xeceae4)
  k.block(0, -7.98, 17.86, 3.27, 4.1)
  k.box(0, 2.13, -9.6, 17.64, 4.19, 0.35, 0x707e80)
  k.box(0, 3.78, -7.13, 17.63, 1.39, 1.26, stone)
  k.box(0, 3.094, -6.382, 17.5, 0.106, 0.32, trim)
  for (const { index: j, x, name, menu } of stalls) {
    const chef = type === 1 ? 0x35655d : type === 0 ? 0xc41727 : 0x296c8a
    patron(k, x - 0.214, -7.603, 0, chef, j, 'cook')
    k.ao(x, -6.372, 7.72, 2.7)
    for (let n = -8; n <= 8; n++) k.box(x + n * 0.321, 0.669, -6.487, 0.026, 0.85, 0.058, backdrop)
    k.box(x, 3.66, -6.43, 5.59, 0.925, 0.193, type === 0 ? 0xffd380 : backdrop)
    k.sign(x, 3.673, -6.326, 2.79, 0.664, name, type === 0 ? '#553525' : '#ffe37c')
    k.sign(x - 2.334, 3.65, -6.321, 0.75, 0.67, '0' + (j + 1), '#483225', '#ffd75b')
    k.box(x, 2.863, -7.02, 5.65, 0.089, 1.21, steel)
    k.box(x, 2.811, -6.628, 5.38, 0.055, 0.156, 0xfff7cb)
    k.box(x, 1.86, -8.573, 5.57, 0.108, 0.815, steel)
    for (const s of [-1, 1]) {
      k.box(x + s * 2.797, 1.996, -6.84, 0.091, 2.32, 0.32, steel)
      k.box(x + s * 2.69, 2.057, -8.866, 0.172, 2.44, 1.14, ash)
    }
    for (let i = 0; i < 5; i++) {
      const u = x + (i - 2) * 1.05
      k.box(u, 2.47, -8.1, 1, 0.604, 0.058, 0xfff1cb)
      k.sign(u, 2.45, -8.061, 0.91, 0.3, menu[i], '#462b20')
      for (let n = 0; n < 3; n++) k.cyl(u, 1.966 + n * 0.109, -8.61, 0.481, 0.105, 0.481, stone)
      meal(k, u, 1.216, -6.848, i + j)
    }
    if (type === 2) {
      k.box(x + 1.931, 1.384, -6.5, 0.59, 0.558, 0.181, ash)
      k.sign(x + 1.931, 1.42, -6.398, 0.542, 0.267, '自助结算', '#eeffe9', '#008c7a')
      k.box(x + 1.93, 1.205, -6.326, 0.717, 0.052, 0.38, steel)
    }
    k.box(x - 1.992, 1.48, -6.518, 0.317, 0.43, 0.193, ash)
    k.box(x - 1.992, 1.51, -6.411, 0.269, 0.281, 0.031, 0x66d2bb)
    for (let n = 0; n < 3; n++) k.box(x + (n - 1) * 0.74, 0.027, -5.33, 0.58, 0.025, 0.088, trim)
  }
  let i = 0
  for (const x of [-5.49, -2.15, 2.15, 5.49])
    for (const z of [-2.51, 1, 4.51]) {
      if (type === 3 && Math.abs(x) > 5 && z === 1) {
        pot(k, x + Math.sign(x), z)
        k.box(x, 3.65, z, 0.038, 1.56, 0.038, ash)
        k.cyl(x, 2.88, z, 1.2, 0.45, 1.2, trim)
        k.light(x, 2.62, z, 0.26, 0xfff2c7)
      } else diningSet(k, x, z, i++, type)
    }
  return {
    stalls,
    tick: (t) => {
      fans(t)
      pots(t)
    },
  }
}
