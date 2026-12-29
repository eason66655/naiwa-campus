import * as T from 'three'
import { hits } from './physics.js'
import { canvas, Kit, rand, pick, tau } from './art.js'
import { palm, tree, flowers, lamp } from './garden.js'
import { half, N, W, northAxis, westAxis, canal } from './map.js'
const steel = 0x405665,
  alu = 0xa8b4b1,
  red = 0xc8332a
const school = '广东机电职业技术学院'
function glazing(k, x, z, north) {
  const w = north ? 4.9 : 3.8
  k.block(x, z, w, 3.22, 3.26)
  k.ao(x, z, w * 1.6, 5)
  k.box(x, 0.51, z, w, 0.99, 3.22, north ? 0xf3f0dc : 0x783b36)
  k.box(x, 1.77, z, w - 0.09, 1.55, 3.07, 0x486e79)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      k.box(x + (i / 5 - 0.5) * (w - 0.12), 1.72, z + 1.55 * side, 0.082, 1.66, 0.08, 0xe7e7d8)
    for (let i = 1; i < 4; i++)
      k.box(x + side * (w / 2 - 0.05), 1.72, z + i * 0.77 - 1.54, 0.08, 1.66, 0.087, 0xe1e2d7)
    k.box(x, 2.12, z + 1.56 * side, w, 0.072, 0.09, 0xd4e3de)
  }
  k.box(x, 2.61, z, w + 0.22, 0.22, 3.7, 0xc1c2b9)
  k.box(x, 2.92, z, w + 0.88, 0.53, 4.22, north ? 0xe1e3dc : 0x422e2c)
  k.box(x, 3.22, z, w + 0.94, 0.075, 4.3, steel)
  if (north) {
    k.box(x, 2.8, z + 0.25, w + 1.65, 0.12, 5.2, 0xd1d6ce)
    for (let side of [-1, 1]) {
      k.beam([x, 4.57, z], [x + side * 2.55, 3.18, z], 0.092, 0xf7f7ec)
      k.beam([x, 4.57, z], [x, 3.18, z], 0.12, 0xf7f7ec)
    }
  }
}
function hedge(k, x, z, w, d, height) {
  k.box(x, 0.11, z, w, 0.2, d, 0xa7614d)
  k.box(x, 0.2, z, w - 0.04, 0.06, d - 0.04, 0xd09777)
  k.box(x, 0.25 + height * 0.34, z, w - 0.12, height * 0.64, d - 0.12, 0x4c802b)
  for (let i = 0; i < Math.ceil(w * d * 3.1); i++) {
    const X = x + (rand() - 0.5) * (w - 0.32),
      Z = z + (rand() - 0.5) * (d - 0.3)
    k.shape(
      'crown',
      X,
      0.21 + height * 0.55,
      Z,
      0.72,
      height * 0.81,
      0.76,
      pick([0x649530, 0x70ad38, 0x78af45, 0x559844]),
      rand(),
    )
  }
}
function crest(k, x, y, z) {
  // Small gear and spiral medallion on the left of the granite wall.
  const t = canvas(384, 384, (c) => {
    c.translate(192, 192)
    const disc = (r, col) => {
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.fillStyle = col
      c.fill()
    }
    disc(189, '#dcb16c')
    disc(182, '#604432')
    disc(175, '#fff6d5')
    c.fillStyle = '#413e39'
    c.font = 'bold 23px KaiTi'
    c.textAlign = 'center'
    Array.from(school).forEach((letter, i) => {
      c.save()
      c.rotate((i - 4.5) * 0.265)
      c.fillText(letter, 0, -141)
      c.restore()
    })
    c.fillStyle = '#c4a25d'
    for (let j = 0; j < 20; j++) {
      c.rotate(tau / 20)
      c.fillRect(-10, -129, 20, 28)
    }
    disc(117, '#c4a25d')
    disc(98, '#fff4d9')
    c.lineWidth = 19
    c.strokeStyle = '#987439'
    c.beginPath()
    for (let a = 0; a < 10.6; a += 0.05)
      c.lineTo((84 - 6 * a) * Math.cos(a - 0.5), (84 - 6 * a) * Math.sin(a - 0.5))
    c.stroke()
    c.fillStyle = '#694a2c'
    c.font = 'bold 22px Georgia'
    c.fillText('1956', 0, 160)
  })
  k.shape('plane', x, y, z, 1.54, 1.54, 1, 0xffffff, 0, 0, 0, new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 }))
}
function inscription(k, x, y, z, spacing, h, western = false) {
  for (let i = 0; i < 10; i++) {
    const X = x + (i - 4.5) * spacing
    k.sign(X + 0.022, y - 0.036, z, spacing * 1.03, h, school[i], '#492822', '', 'STXingkai')
    k.sign(X, y, z + 0.029, spacing * 1.03, h, school[i], '#f8c468', '', 'STXingkai')
  }
  k.sign(
    x,
    y - h * 0.669,
    z + 0.016,
    spacing * 9.95,
    h * 0.32,
    western ? 'Guangdong Jidian Polytechnic' : 'G U A N G D O N G   J I D I A N   P O L Y T E C H N I C',
    '#f1c078',
    '',
    'Georgia',
  )
}
function fold(k, x, z, length) {
  const n = Math.round(length / 0.27),
    gap = length / n
  for (let i = 0; i <= n; i++) {
    const u = x - length * 0.5 + i * gap
    k.box(u, 0.67, z, 0.05, 1.31, 0.085, alu)
    if (i % 3 === 0) k.ball(u, 0.105, z, 0.18, 0.19, 0.14, steel)
    if (i < n)
      for (let s of [-1, 1])
        k.beam([u, 0.65 - s * 0.51, z + 0.05], [u + gap, 0.65 + s * 0.51, z + 0.05], 0.05, steel)
  }
  k.box(x + length * 0.5, 0.68, z, 0.22, 1.36, 0.57, steel)
}
function westGate(k) {
  k.frame(...W(0, 0), westAxis - half)
  k.box(3.2, 0.29, 0, 12, 0.58, 1.71, 0x834239)
  k.box(3.2, 0.54, 0, 12.17, 0.088, 1.84, 0xb78868)
  k.box(3, 1.12, 0, 11.82, 1.31, 0.79, 0x6f3934)
  k.box(2.6, 1.54, 0, 9.86, 1.42, 0.87, 0x773932)
  k.box(7.44, 1.56, 0, 2.66, 0.8, 0.82, 0x834638)
  k.block(3.1, 0, 12.19, 1.86, 2.3)
  inscription(k, 1.24, 1.71, 0.453, 0.765, 0.83, true)
  for (let i = 0; i < 3; i++) {
    const h = 0.72 + i * 0.128
    k.box(1.4, h, 0.452, 8.52, 0.037, 0.036, 0xd39c6b)
    k.beam([5.65, h, 0.463], [6.99, h + 0.78, 0.463], 0.053, 0xe5ae77)
    k.box(7.91, h + 0.78, 0.463, 1.91, 0.044, 0.042, 0xe4b583)
  }
  hedge(k, 3.14, 1, 12, 0.56, 0.16)
  k.block(3.1, 1, 12, 0.65, 0.36)
  glazing(k, -12.34, 0, false)
  glazing(k, 14.17, 0, false)
  fold(k, -8.73, 0, 3.44)
  k.block(-8.73, 0, 3.51, 0.49, 1.37)
  k.box(11.99, 0.56, 0, 0.3, 1.1, 0.38, red)
  k.box(11.99, 2.48, 0, 0.1, 3.05, 0.078, 0xfff8ee)
  k.ao(3.1, 0, 16, 4)
  k.frame(...W(0, 0), westAxis)
  // The casework and planted median are set back from the two driveways.
  for (const s of [-1, 1]) {
    k.box(-5, 0.009, s * 10.75, 20, 0.015, 0.081, 0xf2eee1)
    tree(k, -3.5, s * 16.6, 1.37)
  }
}
function northGate(k) {
  // Positive local X points to the viewer's right when approaching from outside.
  k.frame(...N(0, 0), northAxis + Math.PI)
  k.block(0, 0, 16.35, 0.89, 2.84)
  k.ao(0, 0, 22, 4.3)
  k.box(0, 1.405, 0, 15.65, 2.77, 0.75, 0x492b29)
  for (let i = 0; i < 22; i++) {
    for (let j = 0; j < 3; j++) {
      const tone = pick([0x653631, 0x683934, 0x6c3b34, 0x643833, 0x683833])
      k.box((i - 10.5) * 0.71, 0.484 + j * 0.924, 0.391, 0.698, 0.911, 0.08, tone)
    }
  }
  k.box(0, 2.81, 0, 15.71, 0.075, 0.86, 0x97685a)
  for (let s of [-1, 1]) {
    k.box(s * 8.15, 0.785, 0, 0.78, 1.52, 0.77, 0x76403a)
    k.block(s * 8.15, 0, 0.78, 0.77, 1.54)
    glazing(k, s * 21.1, -0.44, true)
    fold(k, s * 9.09, 0, 1.15)
    k.block(s * 9.09, 0, 1.23, 0.75, 1.43)
    k.box(s * 13.54, 0.112, -1, 0.38, 0.22, 4.1, 0xf3a22a)
    for (let j of [-2.28, 0.48]) k.box(s * 13.54, 0.8, j, 0.22, 1.29, 0.29, steel)
    k.block(s * 13.54, -1, 0.43, 3.99, 1.6)
  }
  crest(k, -6.18, 1.71, 0.48)
  inscription(k, 0.14, 1.91, 0.475, 1.078, 1.07)
  hedge(k, 0, 1.05, 16.44, 1.12, 0.534)
  k.block(0, 1.06, 16.45, 1.14, 0.78)
  for (let i = -5; i <= 3; i++) {
    const x = i * 1.71
    k.cyl(x, 0.065, 3.25, 0.44, 0.126, 0.44, alu)
    k.ball(x, 0.348, 3.25, 0.597, 0.597, 0.597, 0xd1cbbe)
    k.ao(x, 3.25, 0.94, 0.85)
    k.block(x, 3.25, 0.54, 0.56, 0.65)
  }
  k.frame(...N(0, 0), northAxis)
  for (const s of [-1, 1]) {
    for (const z of [-20, -10, 0]) tree(k, s * 27, z, 1.37)
    for (let i = 0; i < 16; i++) {
      // Shift this palm and flower bed north of the turn to 创新楼.
      const z = s === -1 && i === 3 ? 39.5 : 7 + i * 12.5
      if (Math.abs(z - canal.z) < 9 || Math.abs(z - 129) < 9) continue
      if (i % 3 === 2) tree(k, s * 22.5, z, 1.41)
      else palm(k, s * 21, z, 8 + rand() * 2)
      flowers(k, 21 * s, z, 2.4, 5.6, 43, 0.06)
      if (i % 2 === 0) lamp(k, s * 19.5, z + 3)
    }
    for (let j = 0; j < 22; j++) {
      const z = 12 + j * 8.4
      if (Math.abs(z - canal.z) < 11 || Math.abs(z - 129) < 9) continue
      k.shape('crown', s * 4.25, 0.59, z, 3.6, 2.15, 3.6, 0x8cca49)
      k.shape('crown', s * 3.64, 0.56, z + 1, 2.7, 1.76, 2.4, 0x538f34)
    }
  }
  // Gaps at the footbridge and the cross street keep the avenue traversable.
  for (const [lo, hi] of [
    [7, 84],
    [102, 121],
    [137, 195],
  ]) {
    const d = hi - lo,
      z = (hi + lo) / 2
    k.block(0, z, 14.6, d, 0.7)
    k.box(0, 0.03, z, 14.6, 0.17, d, 0x75b444)
    for (let s of [-1, 1]) {
      k.box(7.2 * s, 0.12, z, 0.27, 0.24, d, 0xe2cb97)
      for (let j = lo + 0.7; j < hi; j += 1.38)
        k.shape('crown', s * 6.47, 0.5, j, 1.69, 1.4, 1.79, pick([0xa5cb37, 0x8bba32, 0x96c13f]), 0.1 * j)
    }
    for (let j = lo + 4; j < hi - 2; j += 12) {
      k.shape('crown', 0, 0.74, j, 5.7, 2.67, 4.75, 0x368b50, 0.11 * j)
      flowers(k, 0, j - 1.8, 6.3, 1.7, 30, 0.27)
    }
    hedge(k, 0, lo, 14.4, 0.8, 0.63)
  }
  for (const [x, w] of [
    [-49, 61],
    [0, 15],
    [49, 61],
  ]) {
    k.box(x, 0.002, canal.z, w, 0.035, canal.d, 0x43b6cb)
    k.block(x, canal.z, w, canal.d, 0.12)
    for (let j = 0; j < Math.round(w * 1.6); j++)
      k.box(
        x + (rand() - 0.5) * (w - 2),
        0.025,
        canal.z + (rand() - 0.5) * 12,
        0.4 + rand() * 1.55,
        0.008,
        0.096,
        0xb5ebdf,
      )
  }
  for (let x of [-18.5, -7.5, 7.5, 18.5]) {
    k.block(x, canal.z, 0.2, 16, 1.21)
    for (let j = -8; j <= 8; j++) k.box(x, 0.58, canal.z + j, 0.14, 1.16, 0.15, steel)
    for (let y of [0.32, 0.74, 1.11]) k.box(x, y, canal.z, 0.14, 0.078, 16.24, steel)
  }
  k.frame()
}
function welcome(k) {
  k.frame(...N(-12.25, -1.55), northAxis + Math.PI)
  for (let s of [-1, 1]) {
    k.box(s * 4.69, 1.99, 0, 1.03, 3.98, 1, 0xdf2921)
    for (let j = 0; j < 2; j++)
      k.sign(
        s * 4.69,
        3.38 - j * 0.47,
        0.51,
        0.91,
        0.45,
        (s < 0 ? ['修德', '强能'] : ['崇实', '鼎新'])[j],
        '#fffadc',
        '',
        'STKaiti',
      )
    k.shape('ring', s * 4.69, 1.28, 0.53, 0.79, 0.79, 0.8, 0xffebad)
    for (let i = 0; i < 10; i++)
      k.box(
        s * 4.69 + 0.398 * Math.sin((i * tau) / 10),
        1.28 + 0.398 * Math.cos((i * tau) / 10),
        0.53,
        0.115,
        0.116,
        0.079,
        0xffebad,
        0,
        0,
        (-i * tau) / 10,
      )
    k.sign(s * 4.69, 1.28, 0.59, 0.57, 0.46, '70', '#fff0bc')
  }
  k.box(0, 4.46, 0, 10.43, 1.24, 1, 0x2459ad)
  const t = canvas(2048, 360, (c, w, h) => {
    c.fillStyle = '#e63330'
    c.beginPath()
    c.moveTo(0, h)
    c.lineTo(w * 0.664, 0)
    c.lineTo(w, h)
    c.fill()
    c.fillStyle = '#fff7df'
    c.textAlign = 'center'
    c.font = 'bold 51px STXingkai'
    c.fillText('新学期   新起点   新征程', w * 0.655, 150)
    c.font = 'bold 112px Microsoft YaHei'
    c.fillText('热烈欢迎2026级新同学', w * 0.554, 301)
  })
  k.shape(
    'plane',
    0,
    4.749,
    0.522,
    10.45,
    1.83,
    1,
    0xffffff,
    0,
    0,
    0,
    new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, alphaTest: 0.43 }),
  )
  k.frame(...N(0, 0), northAxis + Math.PI)
  for (const [i, ch] of [...'欢迎2026级新同学'].entries()) {
    const x = (i - 4.5) * 1.028 - 0.17
    k.sign(x, 3.43, 0, 1.24, 1.46, ch, '#ffd576')
    k.sign(x, 3.45, 0.038, 1.12, 1.33, ch, '#dc2b24')
  }
  for (const x of [-18.86, 18.86]) {
    for (let z = -5; z > -81; z -= 11.4) {
      k.cyl(x, 2.43, z, 0.089, 4.86, 0.089, alu)
      k.box(x - Math.sign(x) * 0.458, 3.54, z, 0.88, 2.41, 0.046, 0xd53136)
      for (let i = 0; i < 4; i++)
        k.sign(x - Math.sign(x) * 0.458, 4.33 - i * 0.5, z + 0.045, 0.54, 0.53, '欢迎新生'[i], '#ffecba')
    }
  }
}
export function gates(kit) {
  westGate(kit)
  northGate(kit)
  const event = new T.Group(),
    decor = new Kit(event, kit.space)
  welcome(decor)
  decor.flush()
  kit.group.add(event)
  const posts = [-16.94, -7.56].map((x) => kit.space.box(...N(x, -1.55), 1.03, 1, 4, northAxis))
  function display(on) {
    event.visible = on
    for (const post of posts) post.hidden = !on
    kit.space.nav = null
  }

  let enabled = true
  try {
    enabled = localStorage.getItem('naiwa.welcome') !== 'off'
  } catch {}
  display(enabled)
  return {
    event,
    toggle(pos) {
      if (pos && !event.visible && posts.some((p) => hits(p, pos.x, pos.z, 0.42))) return false
      display(!event.visible)
      try {
        localStorage.setItem('naiwa.welcome', event.visible ? 'on' : 'off')
      } catch {}
      return true
    },
  }
}
