import { glazing } from './lighting.js'
import * as T from 'three'
import { canvas } from './art.js'
import { half } from './map.js'
import { elevation } from './relief.js'
const terracotta = 0xbe6047,
  pale = 0xf4e7d4,
  frame = 0x526169,
  glass = 0x406579,
  iron = 0xb0bdc1,
  dark = 0x293f48
export const sash = glazing(
  new T.MeshLambertMaterial({
    map: canvas(256, 256, (c, w, h) => {
      const gradient = c.createLinearGradient(0, 0, 0, h)
      for (const [t, col] of [
        [0, '#5d7686'],
        [0.17, '#abc5d5'],
        [0.45, '#fffefe'],
        [0.86, '#b7ccd5'],
        [1, '#4a5868'],
      ])
        gradient.addColorStop(t, col)
      c.fillStyle = gradient
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 4; i++) {
        const x = i * 129 - 104
        c.fillStyle = '#ebfaff29'
        c.beginPath()
        c.moveTo(x, 0)
        c.lineTo(x + 21, 0)
        c.lineTo(x + 105, h)
        c.lineTo(x + 66, h)
        c.fill()
      }
      c.fillStyle = '#0a293c49'
      for (const x of [0, 62, 127, 192, 252]) c.fillRect(x, 0, 4, h)
      c.fillRect(0, 178, w, 3)
      c.fillStyle = '#bee4ea38'
      for (let x = 0; x < 252; x += 11) if (x < 41 || x > 218) c.fillRect(x, 46, 8, 144)
    }),
  }),
)
const brick = new T.MeshLambertMaterial({
  map: canvas(512, 512, (c) => {
    c.fillStyle = '#eddbca'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 48; j++) {
        c.fillStyle = ['#fff9ee', '#fff8f6', '#f5f3f3', '#fffcf8'][(i * 41 + j * 29 + i * j) % 4]
        c.fillRect(i * 16, (j * 512) / 48, 15.5, 10.06)
      }
  }),
})
export function panel(k, x, y, z, w, h, d, col = terracotta) {
  k.shape('box', x, y, z, w, h, d, col, 0, 0, 0, brick)
}
const ac = new T.MeshLambertMaterial({
  map: canvas(192, 128, (c) => {
    c.fillStyle = '#ecede6'
    c.fillRect(0, 0, 192, 128)
    c.fillStyle = '#758893'
    c.beginPath()
    c.arc(65, 64, 52, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#cdd5d6'
    c.lineWidth = 3
    for (let i = 8; i <= 54; i += 6) {
      c.beginPath()
      c.arc(65, 64, i, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = '#488790'
    c.fillRect(136, 17, 40, 9)
    c.fillStyle = '#b4bfbc'
    for (let i = 0; i < 7; i++) c.fillRect(134, 70 + i * 5, 37, 2)
  }),
})
export function condenser(k, x, y, z) {
  k.box(x, y, z, 0.89, 0.62, 0.42, 0xf3f1e6)
  k.shape('plane', x, y, z + 0.215, 0.866, 0.6, 1, 0xffffff, 0, 0, 0, ac)
  k.box(x, y - 0.36, z, 0.98, 0.066, 0.52, frame)
}

function balcony(k, x, y, z, w, index, modern, h) {
  const tint = [0x497384, 0x688d98, 0x487289, 0x5c8497, 0x427184, 0x729795, 0x416977][index % 7]
  k.shape('box', x, y + h / 2, z - 0.49, w, h - 0.08, 0.16, tint, 0, 0, 0, sash)
  k.box(x, y + 0.36, z - 0.31, w, 0.72, 0.38, terracotta)
  k.box(x, y + h - 0.29, z - 0.3, w, 0.53, 0.48, 0x8c4b3b)
  k.box(x, y + h * 0.53, z - 0.37, 0.09, h - 0.8, 0.12, pale)
  k.box(x, y + h - 0.98, z - 0.34, w, 0.076, 0.13, iron)
  k.box(x, y + 0.069, z, w, 0.22, 1.29, pale)
  const side = index % 2 ? 1 : -1
  panel(k, x + side * w * 0.37, y + h * 0.5, z + 0.05, w * 0.24, h - 0.06, 0.88, modern ? pale : terracotta)
  k.box(x, y + 0.92, z + 0.47, w, 0.072, 0.077, iron)
  k.box(x, y + h - 0.095, z + 0.12, w, 0.19, 1.19, pale)
  k.range = 86
  k.box(x, y + h - 0.656, z + 0.104, w * 0.803, 0.025, 0.027, iron)
  if (index % 5 < 3) {
    const u = x - side * w * 0.217
    k.box(u, y + h * 0.471, z - 0.298, w * 0.21, h * 0.39, 0.11, 0x8cacb7, 0, -0.106)
    k.box(u, y + h * 0.282, z - 0.183, w * 0.22, 0.055, 0.072, frame)
  }
  if (index % 6 === 2) {
    const u = x - side * w * 0.234
    k.box(u, y + 0.301, z + 0.186, 0.793, 0.292, 0.44, 0x985232)
    for (let n = -1; n <= 1; n++)
      k.shape('rock', u + n * 0.25, y + 0.589, z + 0.213, 0.38, 0.486, 0.383, n ? 0x7bb340 : 0x5b8745)
  }
  k.box(x, y + 0.29, z + 0.47, w, 0.045, 0.063, iron)
  for (let i = -4; i <= 4; i++) k.box(x + (i * w) / 10, y + 0.58, z + 0.47, 0.027, 0.77, 0.036, iron)
  if (index % 4 !== 1) {
    const col = [0xb6dedb, 0xffe5be, 0xde6545, 0xfff5eb, 0x588eb2, 0x253f68, 0xe39396][index % 7]
    const u = x - side * 0.5
    k.box(u, y + 0.75, z + 0.55, 0.6, 0.68, 0.048, col)
    k.box(u, y + 0.5, z + 0.578, 0.595, 0.056, 0.016, pale)
    if (index % 3 === 1) {
      k.box(u + 0.72 * side, y + 1.6, z + 0.26, 0.45, 0.79, 0.1, 0xece1c5)
      k.box(u + 0.72 * side, y + 1.86, z + 0.26, 0.76, 0.24, 0.12, 0xece1c5)
    }
  }
  k.range = 130
  condenser(k, x + side * w * 0.365, y + h * 0.46, z + 0.71)
  k.range = 0
}

function entrance(k, b, width, d, H, modern) {
  const gap = Math.min(7.7, width * 0.4)
  k.box(0, 1.92, d - 4.33, gap, 3.84, 0.19, 0x243c44)
  for (let i = -3; i <= 3; i++) k.box(i * 0.95, 1.64, d - 4.14, 0.74, 3.21, 0.155, i % 2 ? glass : frame)
  k.box(0, 3.76, d - 2.03, gap + 0.73, 0.28, 4.33, pale)
  k.box(0, 3.58, d - 1.23, 2.64, 0.088, 0.35, 0xfff7de)
  for (let s of [-1, 1]) {
    k.box(s * (gap / 2 - 0.09), 1.87, d + 0.07, 0.41, 3.73, 0.57, pale)
    k.box(s * 2.82, 0.67, d - 0.64, 0.38, 1.33, 0.88, iron)
    k.box(s * 2.82, 1.35, d - 0.64, 0.37, 0.08, 0.86, dark)
    k.box(s * 2.82, 1.4, d - 0.48, 0.27, 0.02, 0.29, 0x7eca60)
    k.cyl(s * 2.3, 1.04, d - 0.28, 0.067, 2.1, 0.067, iron)
    for (let h of [0.23, 0.92]) k.box(s * 3, h, d - 0.28, 1.36, 0.06, 0.06, iron)
    for (let i = 0; i < 7; i++) k.box(s * (2.38 + 0.18 * i), 0.55, d - 0.28, 0.036, 0.7, 0.039, iron)
    k.cyl(s * (gap / 2 + 0.52), 1.76, d + 0.21, 0.127, 3.52, 0.127, s < 0 ? 0xc02f24 : pale)
  }
  k.box(0, 3.98, d + 1.08, gap + 1.11, 0.1, 2.26, 0x639298)
  for (let i = -4; i <= 4; i++) k.box((i * gap) / 8, 3.862, d + 1.12, 0.09, 0.136, 2.27, frame)
  k.box(0, 3.84, d + 2.26, gap + 1.17, 0.19, 0.12, frame)
  k.box(-gap / 2 - 2.44, 3.3, d + 0.35, 3.4, 0.87, 0.28, frame)
  k.sign(-gap / 2 - 2.44, 3.3, d + 0.5, 3.26, 0.81, b.name, '#ffffff', '#247eab')
  const board = -gap / 2 - 2.92
  k.box(board, 1.66, d + 0.26, 4.34, 1.81, 0.19, 0x318692)
  k.sign(board, 2.31, d + 0.37, 3.7, 0.41, '公 寓 公 告 栏', '#ffffff')
  for (let j = -2; j <= 2; j++) {
    const u = board + j * 0.811
    k.box(u, 1.56, d + 0.37, 0.73, 0.996, 0.033, j === 1 ? 0xeddc93 : 0xf7f6ea)
    for (let row = 0; row < 5; row++)
      k.box(u, 1.91 - row * 0.14, d + 0.394, 0.52, 0.046, 0.025, row ? 0x819fa2 : 0x32859e)
  }
  for (let j = 0; j < 2; j++) {
    const u = gap / 2 + 1.15 + j * 0.77
    k.cyl(u, 0.38, d + 0.33, 0.154, 0.8, 0.154, 0x277991)
    k.cyl(u, 0.858, d + 0.33, 0.179, 0.56, 0.179, 0xbb3928)
    for (const y of [0.2, 0.56, 1.14]) k.cyl(u, y, d + 0.33, 0.267, 0.076, 0.267, 0x963122)
    k.cyl(u, 1.01, d + 0.46, 0.126, 0.2, 0.126, 0xd15737, 0, half)
  }
  k.sign(0, 2.92, d - 3.95, 3, 0.42, '公 寓 门 禁', '#e4ebdf', '#214449')
  if (!modern) {
    for (let i = 0; i < b.name.length; i++)
      k.sign(gap / 2 + 1.36, H - 2.2 - i * 1.33, d + 0.28, 1.3, 1.31, b.name[i], '#fff7e1', '', 'STKaiti')
  }
  k.ao(0, d, gap * 1.68, 5.9)
}

// End elevation of 学一–学五. The open cross galleries sit behind the projecting stair tower.
function streetEnd(k, b, outer, gap, d, H, front) {
  const wing = outer - gap / 2
  for (const side of [-1, 1]) {
    const mid = side * (outer - wing / 2)
    for (const { y, h } of b.floors) {
      panel(k, mid, y + h / 2, d - 0.88, wing, h - 0.043, 1.91, 0xc66950)
      k.box(mid, y + h - 0.06, d + 0.086, wing, 0.111, 0.039, 0xa85745)
      for (const u of [1.25, 1.93, wing - 1.31])
        k.box(side * (outer - u), y + h * 0.5, d + 0.112, 0.17, h * 0.749, 0.064, glass)
    }
    k.box(mid, H + 0.56, d - 1.65, wing, 1.24, 3.3, 0xb96348)
    k.box(mid, H + 1.21, d - 1.65, wing + 0.057, 0.12, 3.34, pale)
  }
  const center = gap * 0.5 - 1.49
  // Tower and horizontal aluminium louvres wrap the inner corner of the entrance.
  panel(k, center, (H + 1.9) * 0.5, d - 3.13, 3.1, H + 1.9, 6.53, 0xc7684c)
  for (const [f, { y, h }] of b.floors.entries()) {
    k.box(center, y + h / 2, d + 0.19, 3.03, h - 0.61, 0.16, 0x53616a)
    k.box(center - 1.57, y + h / 2, d - 1.34, 0.1, h - 0.61, 3.11, 0x53616a)
    for (const t of [-1, 0, 1]) k.box(center + t * 1.41, y + h / 2, d + 0.293, 0.084, h - 0.62, 0.072, iron)
    for (let j = 0; j < 6; j++) {
      const yy = y + 0.38 + ((h - 0.79) * j) / 5
      k.box(center, yy, d + 0.32, 3.04, 0.115, 0.131, iron)
      k.box(center - 1.644, yy, d - 1.31, 0.106, 0.115, 3.26, iron)
    }
    k.box(center, y + h - 0.1, d + 0.21, 3.16, 0.4, 0.31, pale)
    if (f) {
      k.box(-1.5, y, d - 5.18, gap - 2.87, 0.22, 3.15, pale)
      panel(k, -1.5, y + 0.565, d - 3.661, gap - 2.94, 1.24, 0.166, pale)
      k.box(-1.5, y + 1.18, d - 3.62, gap - 2.92, 0.078, 0.23, iron)
      k.box(-1.5, y + h - 0.16, d - 4.81, 2.42, 0.12, 0.26, 0xfff4d1)
    }
  }
  // The roof closes the top gallery and supports its last row of ceiling lights.
  k.box(-1.5, H + 0.04, d - 5.18, gap - 2.71, 0.29, 3.49, pale)
  k.box(-1.5, H + 0.2, d - 5.18, gap - 2.68, 0.047, 3.52, 0x95857b)
  // Sunshade rail and rooftop service core extend above the seven occupied floors.
  k.box(center, H + 2.43, d - 3.3, 2.16, 1, 3.68, terracotta)
  k.box(center, H + 2.97, d - 3.3, 2.35, 0.1, 3.91, pale)
  for (let i = 0; i < 4; i++) k.cyl(center - 0.76 + i * 0.49, H + 3.43, d - 4.1, 0.09, 1.02, 0.09, iron)
  k.box(center, H + 1.88, d - 3.14, 3.18, 0.13, 6.7, pale)
  for (let i = 0; i < b.name.length; i++) {
    k.sign(gap / 2 + 1.5, H - 2.15 - i * 1.96, d + 0.183, 1.88, 1.91, b.name[i], '#fffbdb', '', 'STKaiti')
  }
  // Flat white portal. Keep the central bay open so the blue courtyard shows through.
  k.box(0, 4.16, d - 0.94, gap + 0.69, 0.37, 6.38, 0xd2c5b5)
  k.box(0, 4.12, d + 2.31, gap + 0.88, 0.61, 0.26, pale)
  for (const s of [-1, 1]) {
    k.box(s * (gap / 2 + 0.09), 2.01, d + 2.24, 0.51, 4.02, 0.43, pale)
    k.block(s * (gap / 2 + 0.09), d + 2.24, 0.55, 0.53, 4.38)
    k.box(s * 2.48, 0.592, d - 0.66, 0.43, 1.177, 1.27, iron)
    k.box(s * 2.48, 1.206, d - 0.66, 0.45, 0.08, 1.27, dark)
    k.box(s * 2.48, 1.26, d - 0.33, 0.28, 0.024, 0.29, 0x62eb91)
    for (let t of [0.253, 1.02]) k.box(s * 4.67, t, d - 0.25, 3.91, 0.073, 0.067, iron)
    for (let j = 0; j < 18; j++) k.box(s * (2.72 + j * 0.223), 0.64, d - 0.25, 0.032, 0.74, 0.052, iron)
    k.cyl(s * 2.102, 0.935, d - 0.25, 0.113, 1.87, 0.113, frame)
    k.box(s * 2.102, 1.83, d - 0.19, 0.23, 0.34, 0.096, dark)
  }
  k.box(0.1, 3.84, d + 0.94, 3.3, 0.127, 0.32, 0xfff9ed)
  k.sign(gap / 2 + 1.67, 2.72, d + 0.187, 2.65, 0.63, b.name, '#f9f8ff', '#246990')
  if (front) {
    for (const s of [-1, 1]) {
      k.box(s * (gap / 2 - 1.23), 1.82, d - 9, 2.46, 3.63, 6.27, 0x9e6545)
      k.box(s * (gap / 2 - 1.23), 2.43, d - 5.83, 1.9, 1.35, 0.139, glass)
    }
  }
  k.ao(0, d, gap * 1.17, 7.51)
}

export function residence(k, b) {
  const modern = b.w > b.d,
    H = b.eaves
  k.level = elevation(b.x, b.z)
  const ax = modern ? b.a : b.a + half
  const breadth = Math.min(b.w, b.d),
    length = Math.max(b.w, b.d)
  const outer = breadth / 2,
    street = /^d[1-5]$/.test(b.id),
    gap = street ? 14.8 : Math.min(7.7, breadth * 0.4)
  const leaf = (breadth - gap) / 2
  if (street) {
    k.frame(b.x, b.z, ax)
    k.box(0, 0.028, 0, length - 1, 0.043, gap, 0xcbbfae)
    for (let n = -1; n <= 1; n++) {
      const X = 18 * n
      k.box(X, 0.064, 0, 15.35, 0.04, 8.04, 0x3b95be)
      for (let j of [-1, 1]) k.box(X, 0.089, 3.51 * j, 14.04, 0.012, 0.069, 0xe9f3ea)
      for (let j of [-7, -4.9, 0, 4.9, 7]) k.box(X + j, 0.089, 0, 0.072, 0.012, 7.03, 0xf9fcf1)
      k.box(X, 0.089, 0, 14, 0.012, 0.065, 0xffffff)
    }
  }
  for (const s of [-1, 1]) {
    k.frame(b.x, b.z, ax + (s === 1 ? 0 : Math.PI))
    const row = Math.floor(length / 4.31),
      pitch = (length - 2.6) / row
    // Two parallel wings enclose a narrow courtyard. The upper floors open onto galleries.
    const mid = (outer + gap / 2) / 2
    k.box(0, H / 2, mid - 0.35, length - 1, H, leaf - 0.6, terracotta)
    k.box(0, 1.95, outer - 0.69, length - 1, 3.87, 0.38, dark)
    for (let i = 0; i < row; i++) {
      const x = (i + 0.5 - row / 2) * pitch
      if (modern && Math.abs(x) < gap * 0.5) continue
      k.shape(
        'box',
        x,
        1.95,
        outer - 0.466,
        pitch - 0.071,
        3.77,
        0.159,
        i % 2 ? 0x588198 : 0x67878c,
        0,
        0,
        0,
        sash,
      )
      k.box(x, 1.88, outer - 0.24, 0.105, 3.67, 0.12, pale)
      k.box(x, 2.83, outer - 0.23, pitch, 0.12, 0.13, iron)
    }
    for (let j = 0; j < b.n - 1; j++) {
      const { y, h } = b.floors[j + 1]
      k.box(0, y + 0.06, gap / 2, length - 0.6, 0.16, 2.05, pale)
      k.box(0, y + 0.63, gap / 2 - 0.965, length - 0.6, 1.09, 0.17, 0xe1d7c9)
      k.box(0, y + h * 0.57, gap / 2 - 0.229, length - 2, h - 1.46, 0.12, frame)
      for (let i = 0; i < row; i++)
        balcony(k, (i + 0.5 - row / 2) * pitch, y, outer - 0.1, pitch, i + row * j + (s + 1) * 2, modern, h)
    }
    for (let i = 0; i <= row; i++) {
      const x = (i - row / 2) * pitch
      k.box(x, H / 2, outer + 0.14, 0.284, H, 0.78, pale)
      k.range = 125
      if (i % 3 === 0) k.cyl(x, H * 0.5, outer + 0.603, 0.119, H, 0.119, 0xe7e1cc)
      k.range = 0
    }
    k.box(0, H + 0.22, mid, length, 0.51, leaf + 0.6, 0x95857b)
    k.box(0, H + 0.49, outer, length, 0.68, 0.32, modern ? pale : terracotta)
    k.box(0, H + 1.41, outer - 0.3, length, 0.076, 0.074, pale)
    for (let x = 1 - length / 2; x < length / 2; x += 2.38) k.cyl(x, H + 1, outer - 0.3, 0.07, 1, 0.07, pale)
    for (let i = -2; i <= 2; i++) {
      const x = i * length * 0.148
      k.cyl(x, H + 1.58, mid - 0.93, 1.85, 2.15, 1.85, iron)
      for (const y of [0.56, 1.12, 1.73, 2.61]) k.cyl(x, H + y, mid - 0.93, 1.91, 0.077, 1.91, 0xf1f1e8)
    }
    if (modern && s === 1) {
      // Insert the turnstiles and glazing under the long street facade.
      k.box(0, 1.9, outer - 0.21, gap, 3.8, 0.17, dark)
      entrance(k, b, b.w, outer, H, true)
    }
  }
  for (const s of [-1, 1]) {
    k.frame(b.x, b.z, ax - half + (s > 0 ? 0 : Math.PI))
    const edge = length / 2
    if (street) {
      streetEnd(k, b, outer, gap, edge, H, s > 0)
      continue
    }
    for (const side of [-1, 1]) {
      const x = side * (outer - leaf * 0.5)
      for (const { y, h } of b.floors) {
        panel(k, x, y + h / 2, edge - 0.44, leaf, h - 0.023, 1.09)
        for (let i = 0; i < 2; i++)
          k.box(side * (outer - 1.07 - i * 0.67), y + h / 2, edge + 0.124, 0.15, h * 0.73, 0.05, glass)
        const slot = side * (gap / 2 + 2.57)
        k.box(slot, y + h * 0.56, edge + 0.119, 1.06, h * 0.64, 0.079, glass)
        k.box(slot, y + h * 0.46, edge + 0.203, 1.11, 0.069, 0.102, iron)
        k.box(slot, y + h * 0.21, edge + 0.205, 1.18, 0.14, 0.186, pale)
        if (side < 0) {
          k.box(-gap * 0.5 - 0.67, y + h * 0.5, edge + 0.133, 1.21, h, 0.13, glass)
          k.range = 115
          for (let l = 0; l < 7; l++)
            k.box(-gap * 0.5 - 0.67, y + (h * (l + 0.5)) / 7, edge + 0.2, 1.24, 0.115, 0.16, iron)
          k.range = 0
        }
      }
      k.box(x, H + 0.66, edge - 1.42, leaf, 1.32, 3, terracotta)
      k.box(x, H + 1.34, edge - 1.43, leaf + 0.17, 0.16, 3.18, pale)
    }
    for (let j = 0; j < b.n - 1; j++) {
      const { y, h } = b.floors[j + 1]
      k.box(0, y + h / 2, edge - 3.24, gap, h - 0.25, 0.43, 0x41474a)
      k.box(0, y, edge - 1.69, gap, 0.19, 3.25, iron)
      panel(k, 0, y + 0.57, edge - 0.27, gap, 1.14, 0.18, pale)
      k.box(0, y + 1.14, edge - 0.28, gap, 0.08, 0.24, iron)
      k.box(0, y + 1.4, edge - 0.28, gap, 0.063, 0.105, iron)
      for (let n = -3; n <= 3; n++) k.box((n * gap) / 7, y + 1.27, edge - 0.28, 0.056, 0.26, 0.056, iron)
      k.box(0, y + h - 0.15, edge - 1.43, 1.92, 0.116, 0.33, 0xfff7dd)
    }
    k.box(0, H + 0.05, edge - 1.68, gap + 0.12, 0.3, 3.38, pale)
    if (!modern && (s > 0 || b.rearDoor)) entrance(k, b, b.w, edge, H, false)
    else k.box(0, 2, edge - 0.2, gap, 4, 0.25, frame)
  }
  k.level = undefined
  k.frame()
}
