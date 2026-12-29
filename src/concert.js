import * as T from 'three'
import { canvas } from './art.js'

const oak = 0xe7b57a,
  trim = 0x975534,
  ink = 0x282535,
  blue = 0x2057b0

function backdrop() {
  const map = canvas(1536, 640, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#911941')
    bg.addColorStop(0.47, '#db2545')
    bg.addColorStop(1, '#ff6b42')
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 18; j++) {
      c.strokeStyle = j % 4 ? '#ffd59b80' : '#ffe7aa'
      c.lineWidth = j === 4 ? 6 : 1.5
      c.beginPath()
      c.moveTo(0, 343 + j * 12)
      c.bezierCurveTo(500, 740 - j * 5, 980, 284 + j * 22, w, 530 - j * 12)
      c.stroke()
    }
    c.fillStyle = '#ffefb3'
    c.textAlign = 'center'
    c.font = 'bold 60px Microsoft YaHei'
    c.fillText('广东机电职业技术学院', w / 2, 144)
    c.font = 'bold 156px STXingkai,KaiTi,sans-serif'
    c.fillText('校园音乐会', w / 2, 362)
    for (const x of [178, w - 178]) {
      c.font = 'bold 118px serif'
      c.fillText('♫', x, 301)
    }
  })
  return new T.MeshBasicMaterial({ map })
}

function row(k, x, y, z, count) {
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) * 0.5) * 0.78
    k.box(u, y + 0.28, z, 0.48, 0.56, 0.55, ink)
    k.shape('round', u, y + 0.52, z - 0.04, 0.7, 0.19, 0.61, blue)
    k.shape('round', u, y + 0.89, z + 0.27, 0.71, 0.85, 0.2, blue, 0, 0.099)
    k.box(u, y + 0.79, z + 0.35, 0.65, 0.58, 0.068, 0x193f7d, 0, 0.099)
    for (const s of [-1, 1]) {
      k.box(u + s * 0.354, y + 0.39, z, 0.069, 0.74, 0.52, trim)
      k.box(u + s * 0.354, y + 0.78, z, 0.084, 0.083, 0.61, ink)
    }
  }
}

// The aisle, doors and action point share the ordinary room coordinates.
// The upper gallery is scenery. Its underside sits above the indoor camera cap.
export function concertHall(group, space, k) {
  // Keep a reverse view from the front row above the raised platform.
  space.cameraFloor = (z) => 1.2 + Math.min(1, Math.max(0, (-z - 4.5) / 2)) * 1.02
  k.box(0, -0.14, 0, 18, 0.28, 20, 0xeec08a)
  k.box(0, 0.008, 0.97, 2.41, 0.016, 17.86, 0xa62e43)
  for (const s of [-1, 1]) {
    k.box(0, 4.7, 10 * s, 18, 9.5, 0.34, oak)
    k.block(0, 10 * s, 18, 0.38, 10)
    k.box(s * 9, 4.7, 0, 0.34, 9.5, 20, oak)
    k.block(s * 9, 0, 0.7, 20, 10)
    for (let j = -30; j < 31; j++) k.box(s * 8.78, 4.56, j * 0.32, 0.12, 9, 0.09, 0xc68553)
    for (let i = 0; i < 3; i++) {
      const z = i * 5 - 4
      k.box(s * 8.62, 4.53, z, 0.29, 8.76, 0.42, 0xffde9e)
      k.box(s * 8.33, 5.78, z, 0.52, 0.92, 0.54, ink)
    }
    for (let i = 0; i < 18; i++) {
      const z = -6 + 0.69 * i
      const y = 6.8 - 2.05 * Math.sin((Math.PI * i) / 34)
      k.box(s * 8.5, y, z, 0.52, 0.34, 0.74, 0xffdda2, 0, 0.15)
    }
    k.box(s * 1.14, 0.019, 1.84, 0.045, 0.01, 15.6, 0xffca79)
    for (const [x, n] of [
      [3, 4],
      [6.38, 3],
    ]) {
      for (let j = 0; j < 10; j++) {
        const z = -3.2 + j * 1.14
        k.block(s * x, z, n * 0.78, 0.78, 1.3)
        row(k, s * x, 0, z, n)
        k.ao(s * x, z, n * 0.78 + 1.7, 1.7, 0.024)
      }
    }
    k.box(s * 4.51, 4.58, 7.81, 9.03, 0.44, 4.5, trim)
    k.box(s * 4.51, 4.94, 5.59, 9.03, 0.89, 0.31, oak)
    k.box(s * 4.51, 5.4, 5.59, 9.03, 0.09, 0.39, trim)
    for (let j = 0; j < 3; j++) row(k, s * 4.38, 4.8 + j * 0.28, 6.23 + j * 1.26, 10)
    k.box(s * 1.12, 1.63, 9.65, 2.2, 3.26, 0.21, trim)
    k.box(s * 0.21, 1.42, 9.5, 0.09, 0.58, 0.13, 0xffda77)
    k.box(s * 1.11, 2.14, 9.51, 1.48, 0.63, 0.11, 0x43515f)
  }
  k.sign(0, 3.63, 9.6, 2.24, 0.54, '安 全 出 口', '#fffde8', '#087659', 'Microsoft YaHei', false, Math.PI)
  for (let j = 0; j < 11; j++) {
    const z = -9.18 + j * 1.84,
      y = 8.63 + 0.52 * Math.cos(j * 0.32)
    k.box(0, y, z, 18, 0.72, 1.92, 0xffe4ca, 0, 0.06)
    for (let x = -7; x <= 7; x += 2) k.light(x, y - 0.41, z, 0.19, 0xfff5d0)
  }
  k.box(0, 0.49, -8.06, 17.7, 0.98, 4.21, trim)
  k.box(0, 1, -8.06, 17.77, 0.1, 4.31, oak)
  k.block(0, -8.02, 18, 4.32, 1.03)
  for (let i = -16; i <= 16; i++) k.box(i * 0.52, 1.052, -7.98, 0.013, 0.01, 4.03, 0xcb905d)
  k.box(0, 4.5, -9.51, 17.9, 7, 0.41, ink)
  k.shape('plane', 0, 3.86, -9.28, 12.59, 5.32, 1, 0xffffff, 0, 0, 0, backdrop())
  for (const s of [-1, 1]) {
    k.box(s * 6.96, 3.85, -9.23, 1.27, 5.37, 0.19, 0xdb382f)
    const motto = s < 0 ? '崇实鼎新' : '修德强能'
    for (let i = 0; i < 4; i++)
      k.sign(s * 6.96, 5.66 - i * 1.19, -9.11, 1.1, 1.18, motto[i], '#ffe5a5', '', 'STKaiti')
    for (let i = 0; i < 7; i++)
      k.cyl(s * (7.61 + i * 0.192), 4.23, -7.87, 0.33, 7.1, 0.46, i % 2 ? 0xa9163a : 0xbe2533)
    for (let i = 0; i < 5; i++)
      k.box(s * 7.61, 7.4 - i * 0.32, -6.31 + i * 0.054, 0.89, 0.31, 0.53, ink, 0, -i * 0.048)
    for (let j = 0; j < 3; j++) k.box(s * (1.92 + j * 2.05), 1.21, -8.77, 0.37, 0.34, 0.35, ink, 0, -0.2)
  }
  k.box(0, 7.46, -7.51, 17.92, 1.51, 1.44, 0x911833)
  k.box(0, 6.81, -6.73, 17.98, 0.09, 0.14, 0xf4ac5c)
  // Animate a short curtain call without adding real-time lights or a new render pass.
  const bulbs = []
  for (let i = -8; i <= 8; i++) {
    const bulb = new T.Mesh(new T.SphereGeometry(0.085, 8, 6), new T.MeshBasicMaterial({ color: 0xffe8a0 }))
    bulb.position.set(i * 0.9, 6.51, -6.73)
    bulbs.push(bulb)
    group.add(bulb)
  }
  k.flush()
  return {
    group,
    space,
    action: { x: 0, z: -4.68 },
    exit: { x: 0, z: 8.86 },
    lights(t) {
      bulbs.forEach((b, i) => {
        const v = Math.max(0, Math.cos(t * 9 - Math.abs(i - 8) * 0.94))
        b.scale.setScalar(t > 0 ? 1 + 1.4 * v : 1)
        b.material.color.setHex(t > 0 && v > 0.5 ? 0xff8b56 : 0xffedb1)
      })
    },
  }
}
