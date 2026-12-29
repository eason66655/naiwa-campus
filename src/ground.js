import * as T from 'three'
import { drape } from './relief.js'
import { terrain, embankment } from './embankment.js'
import { roads, plazas, buildings, track, courts, ponds, W, westAxis, labRoad } from './map.js'
import { canvas, rand, pick, tau } from './art.js'
export function tiles(indoor = false) {
  return canvas(1024, 1024, (c) => {
    c.fillStyle = indoor ? '#bbb6a9' : '#b89e81'
    c.fillRect(0, 0, 1024, 1024)
    const w = indoor ? 128 : 256
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 1024 / w; i++) {
        let x = i * w + (indoor ? 0 : (j % 2) * 128),
          z = j * 128
        c.fillStyle = pick(
          indoor
            ? ['#f4eadd', '#f5eee3', '#eee5da']
            : ['#fce5c3', '#f8dfbe', '#f2d7b5', '#f4debd', '#ffe9c9', '#f1d6b6'],
        )
        c.fillRect(x + 1, z + 1, w - 2, 126)
        c.fillStyle = '#ffffff88'
        c.fillRect(x + 2, z + 2, w - 4, 3)
        c.fillRect(x + 2, z + 2, 3, 124)
        c.fillStyle = '#92684935'
        c.fillRect(x + w - 4, z + 3, 3, 124)
        c.fillRect(x + 3, z + 124, w - 4, 3)
      }
    for (let i = 0; i < 41000; i++) {
      c.fillStyle = rand() < 0.5 ? '#7557350c' : '#ffffff22'
      c.fillRect(rand() * 1024, rand() * 1024, rand() * 4, rand() * 3)
    }
  })
}
export function plane(g, x, y, z, w, d, map, color = 0xffffff, repeat = 0) {
  if (repeat && map) {
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.repeat.set(w / repeat, d / repeat)
  }
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map, color }))
  m.rotation.x = -Math.PI / 2
  m.position.set(x, y, z)
  g.add(m)
  m.receiveShadow = true
  return m
}
function turf(s, alt) {
  return canvas(512, 512, (c) => {
    c.fillStyle = s
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 15500; j++) {
      c.fillStyle = pick(alt)
      c.beginPath()
      let x = rand() * 512,
        y = rand() * 512
      c.moveTo(x, y)
      c.lineTo(x + rand() * 10, y - rand() * 14)
      c.lineTo(x + rand() * 11, y + rand() * 7)
      c.fill()
    }
  })
}
export function landscape(g, k) {
  terrain(g, turf('#98cc5e', ['#d8f66540', '#639e393e', '#fffb9249']))
  const strips = []
  function strip(x, z, X, Z, w, extra = 0.12) {
    strips.push([x, z, X, Z, w, extra])
  }
  for (const [w, ...pts] of roads)
    for (let i = 1; i < pts.length; i++) strip(...pts[i - 1], ...pts[i], w, w * 0.32)
  function pad(x, z, w, d, a) {
    const u = (Math.sin(a) * d) / 2,
      v = (Math.cos(a) * d) / 2
    strip(x - u, z - v, x + u, z + v, w)
  }
  for (const p of plazas) pad(...p)
  for (const b of buildings) {
    pad(b.x, b.z, b.w + 7.6, b.d + 8.1, b.a)
    // Connect every doorstep to the closest segment of the paths.
    const X = b.x + b.s * (b.d * 0.5 + 3.4),
      Z = b.z + b.c * (b.d * 0.5 + 3.4)
    let best = Infinity,
      exit
    for (const [width, ...pts] of roads)
      for (let i = 1; i < pts.length; i++) {
        const [x, z] = pts[i - 1],
          [x2, z2] = pts[i],
          dx = x2 - x,
          dz = z2 - z
        const t = Math.max(0, Math.min(1, ((X - x) * dx + (Z - z) * dz) / (dx * dx + dz * dz)))
        const u = x + dx * t,
          v = z + dz * t,
          len = Math.hypot(u - X, v - Z) - width / 2
        if (len < best && (u - X) * b.s + (v - Z) * b.c > -2.8) {
          best = len
          exit = [u, v]
        }
      }
    if (exit && best > 0) strip(X, Z, ...exit, b.style === 'dorm' ? 6 : 8, 0.9)
  }
  function surface(y, inc, color, map) {
    const v = [],
      uv = []
    for (const [x, z, X, Z, w, ext] of strips) {
      const n = Math.hypot(X - x, Z - z),
        u = (X - x) / n,
        l = (Z - z) / n
      for (let [a, b] of [
        [0, -1],
        [0, 1],
        [1, 1],
        [0, -1],
        [1, 1],
        [1, -1],
      ]) {
        let t = (n + ext * 2 + inc * 2) * a - ext - inc,
          f = b * (w * 0.5 + inc),
          px = x + t * u - f * l,
          pz = z + t * l + f * u
        v.push(px, y, pz)
        uv.push(pz / 5.5, px / 5.5)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    drape(geo)
    if (map) map.wrapS = map.wrapT = T.RepeatWrapping
    const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color, map, side: T.DoubleSide }))
    m.receiveShadow = true
    g.add(m)
  }
  surface(-0.022, 0.46, 0xbba48b, null)
  surface(-0.012, 0.36, 0xffedca, null)
  surface(0, 0, 0xffffff, tiles())
  // Pale granite court and offset pedestrian malls. Stop short of the motor road.
  strips.length = 0
  pad(480, -239.7, 62, 10.6, 0)
  pad(481, -192, 38, 64, 0)
  pad(465, -139, 66, 46, 0)
  pad(439, -106, 19, 40, 0)
  pad(432, -66, 34, 66, 0)
  pad(443, -115, 24, 21, 0)
  pad(537, -128, 46, 14, 0)
  pad(506.6, -62.1, 20.4, 20.6, 0)
  pad(351, -18, 59.8, 15.4, 0)
  pad(393, -3.5, 30, 36, 0)
  pad(...W(70, 115.8), 82, 11.5, westAxis)
  surface(0.009, 0, 0xe0f1fb, tiles(true))
  strips.length = 0
  for (let i = 1; i < labRoad.length; i++) strip(...W(...labRoad[i - 1]), ...W(...labRoad[i]), 7.9, 0.76)
  surface(0.013, 0.38, 0xb58677, null)
  surface(0.019, 0.13, 0xe8e4dd, null)
  surface(0.024, 0, 0x808891, null)
  strips.length = 0
  for (const [x, z, n, half] of [
    [482, -220, 13, 10],
    [433, -98, 14, 8.59],
    [441, -131, 7, 6.6],
  ]) {
    for (let i = 0; i < n; i++) {
      const Z = z + i * 4.57
      const gap = i % 2 ? -4 : 3
      strip(x - half, Z, x + gap - 0.88, Z, 0.62)
      strip(x + gap + 0.88, Z, x + half, Z, 0.62)
    }
  }
  surface(0.021, 0, 0x8b8580, null)
  k.frame(...W(0, 0), westAxis)
  for (let side of [-1, 1]) {
    k.box(56, 0.009, side * 8.6, 148, 0.018, 0.27, 0xc68d62)
    k.box(56, 0.011, side * 8.27, 148, 0.02, 0.063, 0xad7755)
  }
  for (let j = -15; j < 131; j += 10) k.box(j, 0.006, 0, 0.145, 0.015, 16.85, 0xd0a07c)
  k.frame()
  const field = canvas(1400, 2520, (c, w, h) => {
    c.fillStyle = '#70b483'
    c.fillRect(0, 0, w, h)
    // 14 texels per metre, 105 x 68 pitch and an eight lane oval.
    c.translate(w / 2, h / 2)
    c.scale(14, 14)
    function oval(r, fill) {
      c.beginPath()
      c.roundRect(-r, -40 - r, r * 2, 80 + 2 * r, r)
      if (fill) {
        c.fillStyle = fill
        c.fill()
      } else c.stroke()
    }
    oval(47.8, '#cb533e')
    oval(37.7, '#75bc64')
    c.strokeStyle = '#fff8e1'
    c.lineWidth = 0.112
    for (let i = 0; i <= 8; i++) oval(37.85 + i * 1.22)
    c.fillStyle = '#fffde8'
    c.textAlign = 'center'
    c.font = 'bold 1.28px Arial'
    for (let i = 0; i < 8; i++) c.fillText(String(i + 1), 0.91, 38.92 + i * 1.22)
    c.fillRect(-0.13, 37.85, 0.15, 9.76)
    for (let i = 0; i < 15; i++) {
      c.fillStyle = i % 2 ? '#7cc05f' : '#6cb957'
      c.fillRect(-34, -52.5 + i * 7, 68, 7)
    }
    c.lineWidth = 0.175
    c.strokeRect(-34, -52.5, 68, 105)
    c.beginPath()
    c.moveTo(-34, 0)
    c.lineTo(34, 0)
    c.stroke()
    c.beginPath()
    c.arc(0, 0, 9.15, 0, tau)
    c.stroke()
    for (let s of [-1, 1]) {
      c.strokeRect(-20.16, s * 52.5, 40.32, -s * 16.5)
      c.strokeRect(-9.16, s * 52.5, 18.32, -s * 5.5)
      c.beginPath()
      c.arc(0, s * 41.5, 0.21, 0, tau)
      c.fillStyle = 'white'
      c.fill()
    }
  })
  plane(g, track.x, 0.027, track.z, track.w, track.d, field)
  for (let s of [-1, 1]) {
    const z = track.z + s * 52.5
    for (let i of [-1, 1]) {
      k.box(track.x + i * 3.66, 1.22, z, 0.12, 2.44, 0.12, 0xfffee8)
      k.block(track.x + i * 3.66, z, 0.12, 0.12, 2.44)
    }
    k.box(track.x, 2.44, z, 7.44, 0.12, 0.12, 0xffffff)
    for (let i = 0; i <= 28; i++)
      k.box(track.x - 3.66 + (i * 7.32) / 28, 1.22, z + s * 0.64, 0.022, 2.72, 0.022, 0xfffbdf, 0, -s * 0.48)
    for (let j = 0; j < 10; j++)
      k.box(track.x, 0.18 + j * 0.24, z + s * (1.16 - j * 0.12), 7.32, 0.02, 0.02, 0xfffbdf)
  }
  const court = canvas(480, 820, (c, w, h) => {
    c.fillStyle = '#509c90'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#327aae'
    c.fillRect(22, 25, 436, 770)
    c.strokeStyle = '#fffbda'
    c.lineWidth = 5
    c.strokeRect(22, 25, 436, 770)
    c.strokeRect(22, 410, 436, 1)
    c.beginPath()
    c.arc(240, 410, 64, 0, tau)
    c.stroke()
    for (let i of [25, 795]) {
      c.strokeRect(156, i, 168, i === 25 ? 146 : -146)
      c.beginPath()
      c.arc(240, i, 195, 0, tau)
      c.stroke()
    }
  })
  for (let [x, z, w, d] of courts) {
    plane(g, x, 0.038, z, w, d, court)
    for (let i of [-1, 1]) {
      k.cyl(x, 1.55, z + i * d * 0.46, 0.14, 3.1, 0.14, 0x226173)
      k.box(x, 3, z + i * (d * 0.46 - 0.32), 1.8, 1.12, 0.13, 0xfff2da)
      k.box(x, 2.96, z + i * (d * 0.46 - 0.4), 0.84, 0.55, 0.04, 0xff7941)
      k.shape('ring', x, 2.73, z + i * (d * 0.46 - 0.7), 0.63, 0.63, 0.76, 0xf64818, 0, Math.PI / 2)
      k.block(x, z + i * d * 0.46, 0.18, 0.18, 3.5)
    }
  }
  embankment(g, k)
  for (const [x, z, w, d] of ponds) {
    k.cyl(x, 0.005, z, w * 2, 0.04, d * 2, 0x3bbbd1)
    for (let i = 0; i < 214; i++)
      k.box(
        x + (rand() - 0.5) * w * 1.31,
        0.035,
        z + (rand() - 0.5) * d * 1.29,
        0.3 + rand(),
        0.02,
        0.07,
        0xaaffed,
      )
  }
}
