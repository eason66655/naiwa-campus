import { sideWindows } from './outlook.js'
import { market } from './market.js'
import { basketball } from './basketball.js'
import { studio } from './studios.js'
import { courtyard } from './commons.js'
import { canteen } from './canteen.js'
import { concertHall } from './concert.js'
import { lectureRoom } from './xiude.js'
import * as T from 'three'
import { Space } from './physics.js'
import { Kit, pick, rand, tau } from './art.js'
import { plane, tiles } from './ground.js'
const metal = 0x244451,
  wood = 0xc87a45,
  oak = 0xedaf68,
  white = 0xfff6df,
  green = 0x146059
function chair(k, x, z, s = 1) {
  k.box(x, 0.55, z, 0.8, 0.13, 0.68, wood)
  k.box(x, 0.95, z + s * 0.31, 0.8, 0.46, 0.09, wood)
  for (let a of [-1, 1]) {
    k.box(x + a * 0.31, 0.52, z + s * 0.24, 0.07, 1, 0.086, metal)
    k.box(x + a * 0.31, 0.28, z - s * 0.24, 0.07, 0.56, 0.086, metal)
  }
  k.ao(x, z, 1.3, 1.03)
}
function table(k, x, z, w = 2.55, d = 0.94, seminar = false) {
  k.box(x, 1.022, z, w, 0.11, d, oak)
  k.box(x, 0.911, z, w - 0.08, 0.16, d - 0.05, wood)
  for (let a of [-1, 1])
    for (let b of [-1, 1]) k.box(x + a * (w / 2 - 0.19), 0.47, z + b * (d / 2 - 0.145), 0.09, 0.94, 0.09, metal)
  k.ao(x, z, w + 1.3, d + 1.35)
  k.block(x, z + (seminar ? 0.29 : 0), w, d + (seminar ? 0.85 : 1.5), 1.19)
  for (let i of [-1, 1]) {
    chair(k, x + i * 0.65, z + d / 2 + 0.36)
    if (!seminar) chair(k, x + i * 0.65, z - d / 2 - 0.36, -1)
  }
  if (seminar || rand() < 0.6) {
    k.box(x + 0.5, 1.103, z, 0.47, 0.069, 0.32, pick([green, 0x487896, 0xb65032, 0xfff5df]), 0.14)
    k.cyl(x - 0.65, 1.23, z, 0.15, 0.31, 0.15, green)
  }
}
function pot(k, x, z) {
  k.cyl(x, 0.34, z, 0.78, 0.6, 0.78, 0xc76743)
  k.cyl(x, 0.63, z, 0.89, 0.13, 0.89, 0xf39866)
  k.ao(x, z, 1.45, 1.31)
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8
    k.shape(
      'crown',
      x + Math.sin(a) * 0.22,
      1.1 + rand() * 0.44,
      z + Math.cos(a) * 0.22,
      0.37,
      1.55,
      0.42,
      pick([0x4fa634, 0x8fc337, 0x288454]),
      a,
      0.6,
    )
  }
  k.block(x, z, 0.87, 0.87, 1.8)
}
function shelf(k, x, z, yaw) {
  k.frame(x, z, yaw)
  k.box(0, 1.63, -0.3, 3.62, 3.22, 0.12, wood)
  k.block(0, 0, 3.66, 0.8, 3.27)
  for (let s of [-1, 1]) k.box(1.82 * s, 1.61, 0, 0.12, 3.22, 0.75, 0x9c5434)
  for (let j = 0; j < 6; j++) {
    k.box(0, 0.13 + j * 0.61, 0, 3.67, 0.091, 0.75, oak)
    if (j < 5)
      for (let i = 0; i < 16; i++) {
        let h = 0.28 + rand() * 0.23,
          u = 0.22 * i - 1.65
        k.box(
          u,
          0.18 + j * 0.61 + h / 2,
          0.08,
          0.206,
          h,
          0.42,
          pick([0xcc4e30, green, metal, 0xf19b44, 0x3f81a4, 0xa73f3a, 0xfed073, 0x698e76]),
        )
        k.box(u, 0.29 + j * 0.61, 0.299, 0.146, 0.058, 0.014, 0xfff1ca)
      }
  }
  k.frame()
}
export function createRoom(b) {
  const { room: type, id, upstairs, floors } = b
  const group = new T.Group(),
    space = new Space(),
    k = new Kit(group, space)
  if (type === 'hall') return concertHall(group, space, k)
  plane(group, 0, 0, 0, 18, 20, tiles(true), 0xffffff, 7)
  let effects = {}
  if (type !== 'dorm' && id !== 'office' && id !== 'gym') k.box(0, 4.79, 0, 18, 0.26, 20, 0xf8e9ce)
  for (let s of [-1, 1]) {
    k.box(0, 2.3, s * 10, 18, 4.8, 0.3, white)
    k.block(0, s * 10, 18, 0.3, 5)
    if (type === 'dorm' || id === 'office') k.box(s * 9, 2.3, 0, 0.3, 4.8, 20, white)
    else sideWindows(k, b, s)
    k.block(s * 9, 0, 0.3, 20, 5)
    k.box(0, 0.48, s * 9.78, 18, 0.96, 0.17, 0x89b5aa)
    k.box(s * 8.78, 0.48, 0, 0.17, 0.96, 20, 0x89b5aa)
    if (id === 'office')
      for (let z = -7; z < 10; z += 4.5) {
        k.box(s * 8.79, 2.65, z, 0.14, 2.34, 3.72, 0x82bcd6)
        k.box(s * 8.68, 1.45, z, 0.4, 0.14, 4, wood)
        k.box(s * 8.65, 2.65, z, 0.13, 2.4, 0.1, white)
        k.box(s * 8.65, 3.36, z, 0.14, 0.08, 3.79, white)
      }
    for (let x of [-6.5, -4.3, 4.3, 6.5]) if (s > 0) pot(k, x, 8.45)
  }
  if (!['dorm', 'food', 'gym'].includes(type) && !['office', 'teach', 'westhall'].includes(id))
    for (let z = -8; z <= 8; z += 4)
      for (let x of [-5, 0, 5]) {
        k.box(x, 4.59, z, 2.75, 0.1, 0.44, metal)
        k.box(x, 4.51, z, 2.58, 0.07, 0.4, 0xffffff)
      }
  k.box(0, 1.61, 9.72, 3, 3.22, 0.2, wood)
  k.box(0, 1.91, 9.58, 2.45, 1.64, 0.14, 0x49879a)
  k.box(0, 1.6, 9.51, 0.14, 3.2, 0.07, wood)
  k.sign(0, 3.57, 9.68, 2, 0.53, '安 全 出 口', '#fffde8', '#087659', 'Microsoft YaHei', false, Math.PI)
  let action = { x: 0, z: -4.8 }
  if (type === 'gym') effects = basketball(k)
  else if (type === 'studio') {
    const focus = { auto: [4.51, -2.68], cnc: [3.1, -4.17], info: [4.8, -4.12], innovate: [4, -2.84] }[id]
    if (focus) action = { x: 0, z: -0.58 }
    effects = { lights: studio(k, id, table, pot), focus }
  } else if (type === 'class') {
    k.box(0, 2.56, -9.58, 12.21, 2.56, 0.26, wood)
    k.box(0, 2.56, -9.414, 11.94, 2.35, 0.13, green)
    k.sign(0, 2.99, -9.33, 7.86, 1.03, '第一课  ·  齿轮的秘密', '#fffee2', '', 'STKaiti')
    k.sign(0, 2, -9.33, 5.72, 0.58, '两只齿轮咬合，会怎样转动？', '#ffdb7c')
    k.box(0, 0.085, -7.68, 16, 0.17, 4.1, 0xefbe96)
    k.box(0, 0.88, -6.92, 3.58, 1.49, 1.34, wood)
    k.box(0, 1.61, -6.92, 3.81, 0.16, 1.59, oak)
    k.block(0, -6.92, 3.82, 1.62, 1.7)
    k.sign(0, 1, -6.24, 2.58, 0.67, '随 堂 测 验', '#ffedb3', '#185450')
    k.box(-0.57, 1.95, -6.9, 0.83, 0.56, 0.11, metal, 0, -0.24)
    lectureRoom(k)
  } else if (type === 'shop') {
    market(k, id === 'mart')
  } else if (type === 'food') {
    effects = canteen(k, pot, id === 'food1', upstairs, b.navId === 'foodDeck')
    action = effects.stalls[1]
  } else if (type === 'library') {
    for (let i = -8; i <= 8; i++) k.box(i, 4.41, 0, 0.041, 0.17, 19.6, 0x56595e)
    for (let j = -9; j <= 9; j++) k.box(0, 4.41, j, 17.7, 0.17, 0.049, 0x56595e)
    for (const s of [-1, 1]) {
      k.box(7.38 * s, 2.24, -7.49, 0.68, 4.52, 0.69, 0x676d70)
      k.box(2.84 * s, 1.8, -8.13, 0.64, 3.6, 0.68, 0xf5efdc)
      k.sign(6.11 * s, 3.58, -8.9, 3.68, 0.59, s < 0 ? '工业技术  ·  TH' : '交通运输  ·  U', '#fff4df', '#944339')
    }
    for (let s of [-1, 1]) {
      for (let z of [-7.3, -3.4, 0.5, 4.4]) shelf(k, s * 8.1, z, (-s * Math.PI) / 2)
      shelf(k, s * 5.74, -9.12, 0)
      for (let z of [-2.22, 1.43, 5.1]) table(k, s * 4, z, 3.09, 1.27)
      pot(k, s * 3.6, -6.63)
    }
    k.box(0, 0.71, -6.83, 5.63, 1.42, 1.23, wood)
    k.box(0, 1.44, -6.83, 5.94, 0.18, 1.47, oak)
    k.block(0, -6.83, 5.97, 1.48, 1.56)
    k.sign(0, 0.86, -6.2, 3.27, 0.67, '借 阅 服 务', '#ffedbf', '#165b5b')
    k.sign(0, 2.9, -9.77, 7.54, 1.35, '书里有万千世界', '#155057', '', 'STXingkai')
    for (let j = 0; j < 5; j++)
      k.box(1.53, 1.6 + j * 0.115, -6.75, 0.74, 0.108, 0.52, pick([green, white, metal, 0xe1542d]), j * 0.17)
  } else {
    courtyard(k, pot, /^d[1-5]$/.test(id), floors)
    action = { x: 0, z: -3.6 }
    if (/^d[1-5]$/.test(id)) effects.visit = { x: 2.67, z: -8.167 }
  }
  k.flush()
  return { group, space, action, ...effects, exit: { x: 0, z: 8.86 } }
}
