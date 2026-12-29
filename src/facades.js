import { glazing } from './lighting.js'
import * as T from 'three'
import { canvas } from './art.js'
import { half } from './map.js'
import { panel } from './residence.js'
export const red = 0xb65743,
  clay = 0xc96c53,
  cream = 0xfff4db,
  stone = 0xd9d6cb,
  iron = 0x394e5d,
  teal = 0x28677b
const mirror = glazing(
  new T.MeshLambertMaterial({
    map: canvas(256, 128, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h)
      for (const [y, c] of [
        [0, '#a8c4d1'],
        [0.16, '#def6ff'],
        [0.62, '#f5ffff'],
        [0.66, '#cedded'],
        [1, '#acc6d3'],
      ])
        grad.addColorStop(y, c)
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 11; i++) {
        const x = i * 24
        g.fillStyle = i % 3 ? '#ffffff13' : '#15283e19'
        g.beginPath()
        g.moveTo(x, 0)
        g.lineTo(x + 14, 0)
        g.lineTo(x + 9, h)
        g.lineTo(x - 6, h)
        g.fill()
      }
    }),
  }),
)
export function front(k, b, side = 0) {
  k.frame(b.x, b.z, b.a + half * side)
  const d = (side % 2 ? b.w : b.d) / 2
  k.frame(...k.at(0, d), k.a)
  return side % 2 ? b.d : b.w
}
export function glass(k, x, y, z, w, h, n, color = 0x49809b, mullion = iron) {
  k.shape('box', x, y, z, w, h, 0.14, color, 0, 0, 0, mirror)
  const slim = h < 6
  k.range = slim ? 142 : 240
  for (let j = 0; j <= n; j++) k.box(x + (j / n - 0.5) * w, y, z + 0.095, slim ? 0.073 : 0.128, h, 0.094, mullion)
  if (slim && h > 1.6) k.box(x, y + h * 0.22, z + 0.105, w, 0.068, 0.096, mullion)
  k.range = 0
}
export function fins(k, x, y, z, w, h, n, col = cream, depth = 0.67) {
  for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * w, y, z, 0.175, h, depth, col)
}
export function nameplate(k, name, x, y, z, size = 1.45, color = '#fff8df') {
  for (const [i, l] of [...name].entries()) k.sign(x, y - size * i, z, size, size, l, color, '', 'STKaiti')
}
export function entrance(k, name, base = 0, w = 7.3, awning = true) {
  k.box(0, base + 1.85, 0.13, w, 3.7, 0.47, iron)
  glass(k, 0, base + 1.84, 0.4, w - 0.24, 3.52, 6, 0x29576c, stone)
  for (const s of [-1, 1]) {
    k.box(s * 0.19, base + 1.43, 0.59, 0.062, 0.62, 0.087, 0xfab764)
    k.box(s * (w / 2 + 0.14), base + 1.94, 0.36, 0.28, 3.88, 0.74, cream)
  }
  if (awning) {
    k.box(0, base + 3.74, 0.85, w + 1.21, 0.24, 2.12, iron)
    for (let j = -3; j <= 3; j++) k.box((j * w) / 7, base + 3.58, 0.93, 0.084, 0.1, 1.92, stone)
  }
  k.sign(
    0,
    base + 3.84,
    awning ? 1.94 : 0.7,
    Math.min(w, 6.5),
    0.86,
    name.split('').join(' '),
    '#fff7d7',
    '#184e5b',
    'Microsoft YaHei',
    true,
  )
  k.ao(0, 1.1, w * 1.35, 4.2, base + 0.061)
}
export function terrace(k, b, h) {
  k.box(0, h - 0.13, 0, b.w, 0.25, b.d, 0x897b70)
  for (let j = 0; j < 4; j++) {
    const w = front(k, b, j)
    panel(k, 0, h + 0.43, -0.19, w, 0.91, 0.36, red)
    k.box(0, h + 0.91, -0.18, w + 0.1, 0.1, 0.46, stone)
  }
  k.frame(b.x, b.z, b.a)
  for (const s of [-1, 1]) {
    const x = s * b.w * 0.36
    panel(k, x, h + 1.22, -b.d * 0.23, 4.38, 2.53, 5.42, red)
    k.box(x, h + 2.51, -b.d * 0.23, 4.66, 0.15, 5.78, cream)
    for (let i = 0; i < 4; i++) k.box(x, h + 1.18 + i * 0.21, -b.d * 0.23 + 2.75, 2.94, 0.12, 0.23, iron)
  }
}
export function flight(k, { b, width, run, landing, rise, steps }) {
  front(k, b)
  const dy = rise / steps,
    dz = run / steps,
    loft = b.id === 'library'
  k.box(0, rise / 2, landing / 2, width, rise, landing, 0x998f82)
  k.box(0, rise - 0.033, landing / 2, width, 0.07, landing, 0xc9bbaa)
  for (let j = 0; j < steps; j++) {
    const y = rise - j * dy,
      z = landing + (j + 0.5) * dz
    k.box(0, y / 2, z, width, y, dz + 0.004, j % 6 === 0 ? 0xaf9e8f : 0xcabaaa)
    k.box(0, y, z + dz / 2 - 0.039, width, 0.018, 0.074, 0xf8e7c7)
    k.box(0, y - 0.048, z + dz / 2 + 0.009, width, 0.03, 0.019, 0x867769)
    for (let s of [-1, 1]) {
      const x = (s * width) / 2
      k.box(x, (y + 0.42) / 2, z, loft ? 0.76 : 0.26, y + 0.42, dz + 0.01, loft ? 0x954934 : stone)
      if (loft) {
        k.shape('crown', x, y + 0.62, z, 0.82, 0.57, 0.77, j % 2 ? 0x527b37 : 0x80a73a, j)
        if (j % 2) k.ball(x, y + 0.94, z, 0.23, 0.24, 0.22, j % 3 ? 0xf75472 : 0xffc36e)
      } else if (j % 3 === 0) k.cyl(x, y + 0.66, z, 0.078, 0.96, 0.078, iron)
    }
  }
  for (let s of [-1, 1]) {
    const x = (s * width) / 2
    k.box(x, (rise + 0.44) / 2, landing / 2, 0.32, rise + 0.44, landing, stone)
    if (!loft) k.beam([x, rise + 1.05, landing], [x, 1.05, landing + run], 0.084, iron, 'tube')
  }
}
