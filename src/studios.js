import * as T from 'three'
import { Kit } from './art.js'
const ink = 0x203543,
  paper = 0xfff9e9,
  steel = 0x8b9da7,
  sky = 0x338acc,
  blue = 0x24568b,
  gold = 0xffb827,
  jade = 0x0e876d,
  orange = 0xf47225,
  wood = 0x9c5637
const half = Math.PI / 2
export const exhibits = {
  auto: ['整车展厅', '点亮车灯', '薄荷绿的小车亮起了前灯。'],
  cnc: ['数控车间', '观看机床演示', '透过观察窗，看主轴沿导轨往复移动。'],
  info: ['电气实训室', '启动机械臂', '机械臂正在两侧工位间摆动。'],
  elect: ['创客中心', '试飞小无人机', '小无人机起飞了，看看它能稳稳悬停多久。'],
  workshop: ['智慧教室', '启动灯光矩阵', '从左到右，灯光跟着程序依次亮起。'],
  innovate: ['创新工坊', '启动风电模型', '叶片转动，微缩小镇亮灯了。'],
  office: ['行政中庭', '查看办事指南', '走出崇实楼，穿过广场去图书馆。沿着图书馆另一侧的校道可以走到大礼堂。'],
  westhall: ['传统文化体验室', '展开书法卷轴', '横过来读一读校训。'],
  gym: ['室内篮球场', '投篮练习', '空心入网！再按 E 可以继续练习。'],
}
// Moving components get their own transform. Other props share the room's instance batches.
function moving(k, x, y, z, draw) {
  const part = new T.Group(),
    local = new Kit(part)
  draw(local)
  local.flush()
  part.position.set(x, y, z)
  k.group.add(part)
  return part
}
function floor(k, col) {
  k.box(0, 0.016, 0, 17.78, 0.03, 19.42, col)
  for (let s of [-1, 1]) {
    k.box(s * 2.01, 0.034, 0, 0.09, 0.006, 19.41, gold)
    for (let z of [-6, -2, 2, 6]) k.box(s * 5.21, 0.034, z, 6.37, 0.005, 0.059, paper)
    k.box(s * 6, 4.32, 0, 0.073, 0.087, 19.8, 0xc54739)
    for (let z of [-7.3, -2.5, 2.3, 7.1]) k.box(s * 6, 4.53, z, 0.047, 0.43, 0.044, ink)
  }
}
function motorShow(k, animate) {
  for (const s of [-1, 1])
    for (const z of [-2.68, 3.51]) {
      const color = z > 0 ? (s > 0 ? 0x4ba5d8 : 0xffb22e) : s > 0 ? 0xd8482e : 0x47c1a1
      const x = 4.51 * s
      k.frame(x, z, -s * 0.48)
      k.block(0, 0, 2.34, 4.6, 1.82)
      k.ao(0, 0, 3.93, 6.47)
      k.shape('round', 0, 0.72, 0, 2.07, 0.76, 4.35, color)
      k.shape('round', 0, 1.22, -0.36, 1.88, 0.89, 2.84, ink)
      k.shape('round', 0, 1.62, -0.44, 1.76, 0.18, 2.23, color)
      k.box(0, 1.31, 1.04, 1.72, 0.68, 0.095, 0x345e70, 0, -0.38)
      k.box(0, 0.65, 2.16, 1.75, 0.28, 0.12, ink)
      k.box(0, 0.56, 2.234, 0.58, 0.18, 0.04, 0x389669)
      const lights = moving(k, x, 0.97, z, (m) => {
        for (const side of [-1, 1]) m.light(side * 0.71, 0, 2.147, 0.245, 0xffffa8)
      })
      lights.rotation.y = -s * 0.48
      animate.push((t) => (lights.visible = t > 0))
      for (const r of [-1, 1]) {
        k.box(r * 0.94, 1.28, -0.41, 0.065, 0.52, 0.083, color)
        k.box(r * 0.97, 1.18, 0.76, 0.41, 0.19, 0.24, color)
        k.box(r * 0.71, 0.936, 2.147, 0.47, 0.21, 0.091, paper)
        for (const zz of [-1.44, 1.34]) {
          k.cyl(r * 1.02, 0.456, zz, 0.828, 0.244, 0.828, ink, 0, 0, half)
          k.cyl(r * 1.154, 0.456, zz, 0.517, 0.066, 0.517, steel, 0, 0, half)
          k.cyl(r * 1.2, 0.456, zz, 0.218, 0.05, 0.218, ink, 0, 0, half)
        }
      }
    }
  k.frame()
}
function machines(k, animate) {
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = s * 4.58,
        z = -4.17 + i * 4.87
      k.frame(x, z, -s * half)
      k.block(0, 0, 3.62, 3.35, 3.17)
      k.shape('round', 0, 1.58, 0, 3.53, 3, 3.2, 0xdfebe6)
      k.box(0, 0.44, 1.54, 3.42, 0.7, 0.28, blue)
      k.box(-0.46, 1.82, 1.6, 2.04, 1.78, 0.08, ink)
      k.box(-0.46, 1.53, 1.65, 1.84, 0.84, 0.054, 0x436677)
      k.box(0.89, 1.77, 1.72, 0.74, 1.42, 0.29, ironPaint)
      k.box(0.87, 2.03, 1.88, 0.54, 0.512, 0.06, 0x60b1c7)
      k.sign(-0.46, 2.82, 1.61, 1.72, 0.29, 'CNC   0' + (i + 1 + (s + 1) * 1.5), '#16465d')
      for (let j = 0; j < 4; j++)
        k.ball(0.656 + j * 0.16, 1.54, 1.92, 0.104, 0.104, 0.046, [gold, 0xdb4629, jade, steel][j])
      const [u, v] = k.at(-0.46, 1.72)
      const tool = moving(k, u, 2.16, v, (m) => {
        m.cyl(0, 0, 0, 0.31, 0.66, 0.31, steel)
        m.cyl(0, -0.42, 0, 0.12, 0.27, 0.12, gold)
      })
      animate.push((t) => {
        tool.position.z = v + 0.63 * Math.sin(t * 3)
        tool.position.y = 2.16 - 0.14 * Math.sin(t * 6)
      })
    }
  k.frame()
}
const ironPaint = 0x335563
function benches(k, id, animate) {
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = s * 4.81,
        z = -4.12 + 4.67 * i
      k.ao(x, z, 6.25, 3.2)
      k.block(x, z, 4.74, 1.71, 1.89)
      k.box(x, 0.51, z, 4.52, 0.97, 1.42, id === 'info' ? blue : 0xd3ded8)
      k.box(x, 1, z, 4.73, 0.126, 1.6, id === 'info' ? sky : wood)
      for (let j = -1; j <= 1; j++) {
        const u = x + j * 1.44
        k.box(u, 0.63, z + 0.74, 1.34, 0.37, 0.071, 0xe7e8df)
        k.box(u, 0.63, z + 0.78, 0.25, 0.047, 0.051, steel)
        if (id === 'info') {
          if (j === 0) continue
          k.box(u, 1.56, z - 0.48, 1.19, 1.03, 0.22, 0xecebdd)
          k.box(u, 1.94, z - 0.35, 1.13, 0.18, 0.05, blue)
          for (let col = 0; col < 4; col++) {
            k.box(u - 0.39 + col * 0.26, 1.66, z - 0.32, 0.179, 0.22, 0.09, ink)
            k.ball(u - 0.39 + col * 0.26, 1.43, z - 0.29, 0.11, 0.11, 0.089, [gold, 0xe6412d, sky, jade][col])
          }
          k.box(u, 1.09, z + 0.16, 1, 0.056, 0.57, 0xc0d8ce)
          continue
        }
        if (id === 'workshop') {
          k.cyl(u, 0.31, z + 1.25, 0.074, 0.58, 0.074, ironPaint)
          k.cyl(u, 0.093, z + 1.25, 0.57, 0.06, 0.57, ironPaint)
          k.shape('round', u, 0.585, z + 1.25, 0.7, 0.155, 0.62, ink)
          k.shape('round', u, 0.91, z + 1.52, 0.7, 0.68, 0.085, 0x445055)
          k.box(u, 1.64, z - 0.52, 1.12, 0.91, 0.072, stone)
          k.block(u, z + 1.26, 0.7, 0.62, 1.27)
        } else if (j === -s) {
          k.box(u, 1.49, z, 1.07, 0.79, 0.96, jade)
          k.box(u, 1.47, z + 0.51, 0.93, 0.59, 0.087, ink)
          for (let v = 0; v < 13; v++)
            k.ball(
              u - 0.393 + v * 0.065,
              1.49 + 0.13 * Math.sin(v * 0.83),
              z + 0.56,
              0.063,
              0.065,
              0.067,
              0x72fac8,
            )
          k.sign(u, 2.09, z, 0.91, 0.25, '示波器', '#ffffff', '#1a4857')
          continue
        }
        k.box(u, 1.62, z - 0.46, 1.02, 0.8, 0.12, ink)
        k.box(u, 1.65, z - 0.39, 0.92, 0.6, 0.04, blue)
        for (let f = 0; f < 5; f++)
          k.box(
            u - 0.257 + 0.039 * f,
            1.84 - f * 0.095,
            z - 0.36,
            0.23 + 0.071 * f,
            0.038,
            0.018,
            f % 2 ? gold : paper,
          )
        k.box(u, 1.16, z - 0.46, 0.17, 0.25, 0.16, steel)
        k.box(u, 1.09, z + 0.15, 0.77, 0.064, 0.31, ink)
      }
      if (id === 'info') {
        const arm = moving(k, x, 1.12, z + 0.25, (m) => {
          m.cyl(0, 0.19, 0, 0.56, 0.38, 0.56, ink)
          m.beam([0, 0.32, 0], [0.41, 1.28, 0], 0.26, orange, 'box')
          m.beam([0.41, 1.28, 0], [-0.61, 1.32, 0], 0.21, orange, 'box')
          m.ball(0.41, 1.28, 0, 0.39, 0.39, 0.39, ink)
          m.cyl(-0.61, 1.14, 0, 0.16, 0.41, 0.16, steel)
          for (const a of [-1, 1]) m.box(-0.61 + a * 0.083, 0.91, 0, 0.04, 0.14, 0.1, ink)
        })
        animate.push((t) => (arm.rotation.y = t > 0 ? Math.sin(t * 3) * 1.1 : 0))
      }
    }
}
function drone(k, animate) {
  const copter = moving(k, 0, 1.42, -5.73, (m) => {
    m.shape('round', 0, 0, 0, 0.76, 0.31, 0.46, paper)
    m.ball(0, -0.08, 0.21, 0.24, 0.24, 0.18, ink)
    for (const x of [-0.6, 0.6])
      for (const z of [-0.48, 0.48]) {
        m.beam([0, 0, 0], [x, 0.04, z], 0.109, steel)
        m.cyl(x, 0.12, z, 0.22, 0.17, 0.22, ink)
        m.box(x, 0.224, z, 0.85, 0.036, 0.09, ink, x * z * 2)
        m.light(x, 0.09, z, 0.13, x < 0 ? gold : jade)
      }
  })
  animate.push((t) => {
    const lift = Math.min(1, t, 5 - t)
    copter.position.y = 1.42 + lift * (1.29 + 0.14 * Math.sin(t * 6))
    copter.rotation.y = t * 2.513
  })
}
function windFarm(k, animate) {
  const lights = []
  for (const s of [-1, 1]) {
    const x = s * 4.63
    k.block(x, 0.28, 4.62, 10.31, 1.63)
    k.box(x, 0.52, 0.28, 4.56, 1, 10.17, 0x599784)
    k.box(x, 1.02, 0.28, 4.66, 0.14, 10.23, 0x92ca64)
    k.box(x, 1.1, 0, 0.92, 0.028, 9.54, steel)
    for (let i = 0; i < 6; i++) {
      const z = i * 1.47 - 3.31
      k.box(x, 1.13, z, 0.056, 0.016, 0.66, paper)
      const u = x + s * 1.27,
        h = 1.45 + (i % 3) * 0.24
      k.box(u, h, z, 1.1, (h - 1.09) * 2, 1.02, cream)
      k.box(u, 2 * h - 1.05, z, 1.21, 0.1, 1.15, teal)
      lights.push(moving(k, u, h, z + 0.52, (m) => m.light(0, 0, 0, 0.18, 0xffee68)))
    }
    for (const z of [-3, 1, 4]) {
      const u = x - s * 1.37
      k.cyl(u, 1.94, z, 0.16, 1.74, 0.16, stone)
      const fan = moving(k, u, 2.84, z + 0.07, (m) => {
        for (let j = 0; j < 3; j++) {
          const a = (2 * Math.PI * j) / 3
          m.box(0.49 * Math.sin(a), 0.49 * Math.cos(a), 0, 0.118, 0.98, 0.102, paper, 0, 0, -a)
        }
        m.ball(0, 0, 0.071, 0.29, 0.29, 0.29, orange)
      })
      animate.push((t) => (fan.rotation.z = -t * 5.027))
    }
  }
  animate.push((t) => {
    for (const l of lights) l.visible = t > 0.24
  })
}
const cream = 0xffecd4,
  stone = 0xe1e5da,
  teal = 0x24787e
function calligraphy(k, table, animate) {
  for (let x of [-5.83, -2.61, 2.61, 5.83])
    for (let z of [-2.7, 0.12, 2.94, 5.76]) {
      table(k, x, z, 2.71, 0.92, true)
      k.box(x, 1.091, z, 1.32, 0.026, 0.59, paper)
      k.box(x + 0.91, 1.13, z, 0.31, 0.084, 0.28, ink)
      k.box(x - 0.37, 1.14, z, 0.46, 0.046, 0.064, wood, 0.32)
    }
  for (let i = -10; i <= 10; i++) k.box(0.82 * i, 4.37, 0, 0.11, 0.14, 19.8, wood)
  for (let z = -9; z <= 9; z++) k.box(0, 4.35, z, 17.9, 0.112, 0.084, wood)
  for (const s of [-1, 1]) {
    k.cyl(s * 5.61, 3.68, -6.87, 0.77, 0.84, 0.77, 0xd9472e)
    k.cyl(s * 5.61, 3.37, -6.87, 0.53, 0.77, 0.53, gold)
  }
  const scroll = moving(k, 0, 2.22, -6.54, (m) => {
    m.box(0, 0, 0, 5.41, 1.43, 0.069, paper)
    m.sign(0, 0, 0.052, 5.25, 0.82, '修德强能   崇实鼎新', '#553926', '', 'STKaiti')
    for (const s of [-1, 1]) m.cyl(s * 2.71, 0, 0, 0.126, 1.62, 0.126, wood)
  })
  animate.push((t) => {
    scroll.scale.x = 0.02 + 0.98 * Math.min(1, t * 1.8, 5 - t)
  })
}
function office(k, pot) {
  for (let j = 0; j < 4; j++) {
    k.frame(0, 0, j * half)
    const z = j % 2 ? -8.76 : -9.73,
      w = j % 2 ? 19.44 : 17.53
    for (let f = 1; f < 6; f++) {
      const y = f * 3.86
      k.box(0, y + 1.92, z, w, 3.86, 0.19, 0xb25d48)
      k.box(0, y + 0.08, z + 1.05, w, 0.18, 2.13, stone)
      k.box(0, y + 0.58, z + 2.08, w, 1.16, 0.16, cream)
      for (let l = -2; l <= 2; l++) {
        k.box(l * 3.13, y + 1.6, z + 0.16, 2.64, 2.16, 0.16, teal)
        k.box(l * 3.13, y + 1.92, z + 2.09, 0.19, 3.86, 0.21, cream)
      }
    }
    k.box(0, 23.24, z + 1, w, 0.25, 2.3, stone)
  }
  k.frame()
  for (const s of [-1, 1]) {
    pot(k, 5 * s, -6)
    k.block(4.71 * s, 0.31, 4.63, 9.33, 0.76)
    k.box(4.71 * s, 0.32, 0.31, 4.57, 0.64, 9.33, 0xc3aa99)
    k.box(4.71 * s, 0.68, 0.31, 4.2, 0.119, 9.06, 0x8cb75d)
    for (let z of [-2, 2]) {
      k.cyl(4.8 * s, 2.12, z, 0.29, 3.18, 0.29, wood)
      k.shape('crown', 4.8 * s, 4.01, z, 4.3, 3.69, 4.1, 0x57a057, z)
      for (let n = -2; n <= 2; n++)
        k.shape('crown', 3.36 * s, 0.98, z + n * 0.84, 1.43, 1.29, 1.38, n % 2 ? 0xace46d : 0x80b644, n)
    }
  }
}
export function studio(k, id, table, pot) {
  const animate = []
  if (['auto', 'elect', 'cnc', 'info'].includes(id)) floor(k, id === 'elect' ? 0xc0d8db : 0x4ea995)
  if (id === 'auto') motorShow(k, animate)
  else if (id === 'cnc') machines(k, animate)
  else if (id === 'westhall') calligraphy(k, table, animate)
  else if (id === 'office') office(k, pot)
  else if (id === 'innovate') windFarm(k, animate)
  else benches(k, id, animate)
  if (id === 'elect') drone(k, animate)
  for (const s of [-1, 1]) {
    if (id !== 'office') pot(k, s * 6.81, -7.97)
    if (id === 'office' || id === 'westhall') continue
    k.box(s * 5.94, 2.44, -9.68, 2.42, 2.73, 0.11, 0xf7ecd7)
    k.box(s * 5.94, 3.24, -9.59, 2.3, 0.66, 0.08, s > 0 ? orange : teal)
    for (let j = 0; j < 6; j++) k.box(s * 5.94, 2.56 - 0.192 * j, -9.6, j === 5 ? 1.16 : 1.84, 0.067, 0.073, steel)
  }
  const woodTone = id === 'westhall' ? wood : teal
  k.box(0, 0.64, -6.61, 4.18, 1.26, 1.63, woodTone)
  k.box(0, 1.31, -6.61, 4.34, 0.08, 1.78, cream)
  k.block(0, -6.61, 4.34, 1.78, 1.34)
  k.sign(0, 0.78, -5.78, 3.31, 0.47, exhibits[id][1])
  k.sign(0, 3.47, -9.71, 8.62, 1.16, exhibits[id][0], '#fff6d5', id === 'westhall' ? '#913329' : '#154d63')
  if (id === 'workshop') {
    k.box(0, 1.79, -6.88, 3.12, 0.89, 0.16, ink)
    for (let i = -5; i <= 5; i++) {
      const lamp = moving(k, i * 0.26, 1.79, -6.76, (m) => {
        for (const y of [-0.22, 0, 0.22]) m.light(0, y, 0, 0.18, i % 2 ? gold : 0x57fac9)
      })
      animate.push((t) => (lamp.visible = t > 0 && Math.abs(((t * 7) % 12) - 5 - i) < 2.5))
    }
  }
  return (time) => {
    const t = time > 0 ? Math.max(0, 5 - time) : 0
    for (const fn of animate) fn(t)
  }
}
