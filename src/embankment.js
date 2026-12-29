import * as T from 'three'
import { drape } from './relief.js'
import { basins, lakeshore, marshBank, pondCrossing } from './map.js'
import { canvas, tau } from './art.js'

const xz = ([x, z]) => new T.Vector2(x, -z)
function flat(g, shape, y, map, size) {
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(1 / size, 1 / size)
  const m = new T.Mesh(new T.ShapeGeometry(shape), new T.MeshLambertMaterial({ map }))
  m.rotation.x = -Math.PI / 2
  m.position.y = y
  m.receiveShadow = true
  g.add(m)
}

// Keep the grass at road level everywhere except the two basins.
export function terrain(g, grass) {
  const outline = new T.Shape(
    [
      [-505, -1402],
      [1065, -1402],
      [1065, 678],
      [-505, 678],
    ].map(xz),
  )
  for (const basin of basins) outline.holes.push(new T.Path(basin.map(xz)))
  grass.wrapS = grass.wrapT = T.RepeatWrapping
  grass.repeat.set(1 / 6, 1 / 6)
  const hillside = new T.Mesh(
    drape(new T.ShapeGeometry(outline).rotateX(-Math.PI / 2)),
    new T.MeshLambertMaterial({ map: grass }),
  )
  hillside.position.y = -0.035
  hillside.receiveShadow = true
  g.add(hillside)
}

function masonry(rand) {
  const t = canvas(768, 512, (c, w, h) => {
    c.fillStyle = '#77776d'
    c.fillRect(0, 0, w, h)
    for (let row = 0; row < 12; row++) {
      let y = (row * h) / 12,
        x = 0
      while (x < w) {
        let d = Math.min(w - x, 43 + rand() * 60)
        if (w - x - d < 36) d = w - x
        const col = ['#a39f92', '#aba99f', '#bcbaa6', '#8f908c', '#c2bbac', '#999b8f']
        c.fillStyle = col[Math.floor(rand() * col.length)]
        c.beginPath()
        c.roundRect(x + 1, y + 1, d - 2, h / 12 - 2, 4 + rand() * 8)
        c.fill()
        c.fillStyle = '#fff4dd46'
        c.fillRect(x + 7, y + 2, d - 15, 3)
        x += d
      }
    }
    const fade = c.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, '#372d2655')
    fade.addColorStop(0.09, '#44362c00')
    fade.addColorStop(0.54, '#42695e20')
    fade.addColorStop(1, '#133e39be')
    c.fillStyle = fade
    c.fillRect(0, 0, w, h)
  })
  t.wrapS = T.RepeatWrapping
  return t
}

function retainingWall(g, outline, floor, mat) {
  const pos = [],
    uv = []
  let u = 0
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [a, b] = outline[(i + 1) % outline.length]
    const v = u + Math.hypot(x - a, z - b) / 7.3
    pos.push(x, -0.035, z, x, floor, z, a, -0.035, b, a, -0.035, b, x, floor, z, a, floor, b)
    uv.push(u, 1, u, 0, v, 1, v, 1, u, 0, v, 0)
    u = v
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  const wall = new T.Mesh(geo, mat)
  wall.name = '临水石堤'
  wall.castShadow = wall.receiveShadow = true
  g.add(wall)
}

function pondSurface(rand, lotus) {
  return canvas(1024, 1024, (c, w, h) => {
    c.fillStyle = lotus ? '#499993' : '#64a4a1'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 420; i++) {
      c.fillStyle = i % 2 ? '#bbf3e35c' : '#12555f35'
      c.fillRect(rand() * w, rand() * h, 5 + rand() * 51, 1 + rand() * 3)
    }
    if (!lotus) return
    // Clusters of overlapping notched leaves. Draw wrapped copies to hide seams.
    for (let i = 0; i < 45; i++) {
      const a = rand() * w,
        b = rand() * h
      for (let j = 0; j < 24; j++) {
        const angle = rand() * tau,
          d = rand() * 125,
          r = 8 + rand() * 14
        const x = (a + Math.sin(angle) * d + w) % w,
          z = (b + Math.cos(angle) * d + h) % h
        const tint = ['#609853', '#95bd5f', '#77ad56', '#569568', '#80b869'][Math.floor(rand() * 5)]
        for (const u of [x, x < w / 2 ? x + w : x - w])
          for (const v of [z, z < h / 2 ? z + h : z - h]) {
            if (u < -25 || v < -25 || u > w + 25 || v > h + 25) continue
            c.fillStyle = '#23484099'
            c.beginPath()
            c.arc(u + 2, v + 3, r, 0, tau)
            c.fill()
            c.beginPath()
            c.moveTo(u, v)
            c.arc(u, v, r, angle, angle + tau - 0.32)
            c.fillStyle = tint
            c.fill()
            c.strokeStyle = '#edffaf55'
            c.stroke()
          }
      }
    }
  })
}

export function embankment(g, k) {
  // Local seed keeps changes in the pond independent of planting elsewhere on campus.
  let seed = 715
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const stone = new T.MeshLambertMaterial({ map: masonry(rand), side: T.DoubleSide })
  const waterY = -5.2,
    marshY = -3.95
  for (const [id, outline] of basins.entries()) {
    const y = id ? marshY : waterY
    retainingWall(g, outline, y, stone)
    flat(g, new T.Shape(outline.map(xz)), y, pondSurface(rand, !id), 21)
  }
  // Broad, low patches of reeds on the eastern side, with undisturbed open water to the north.
  const previous = k.range
  k.range = 152
  // Vegetation spills over the far bank, keeping the sightline at road level clear.
  for (const [j, line] of [lakeshore, marshBank].entries()) {
    const points = basins[j].slice(line.length - 1).concat([line[0]])
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [a, b] = points[i]
      const length = Math.hypot(x - a, z - b)
      for (let t = 0; t < 1; t += (j ? 2.1 : 1.35) / length) {
        const u = x + (a - x) * t,
          v = z + (b - z) * t
        if (j) {
          k.shape(
            'crown',
            u,
            marshY + 0.88,
            v,
            10 + rand() * 9,
            5.45 + rand() * 2.5,
            10 + rand() * 11,
            rand() < 0.5 ? 0x85b856 : 0x71a54b,
          )
          for (let i = 0; i < 3; i++)
            k.shape(
              'crown',
              u + rand() * 4 - 2,
              0,
              v + rand() * 4 - 2,
              2 + rand() * 3,
              0.8 + rand() * 2,
              1 + rand() * 4,
              rand() < 0.5 ? 0xa8ce61 : 0x79ae50,
            )
        } else {
          k.shape('crown', u, -0.084, v, 2.3, 0.69 + rand() * 0.75, 1.75, rand() < 0.5 ? 0x87b749 : 0x69a042)
        }
      }
    }
  }
  for (let n = 0; n < 280; n++) {
    const z = -603 + rand() * 133,
      [a, b] = pondCrossing(z, basins[1])
    if (!Number.isFinite(b)) continue
    const x = a + rand() * (b - a)
    if (z < -554 && x > a + 4 && x < b - 6) continue
    const r = 1 + rand() * 5
    k.shape('crown', x, marshY, z, 2.6 * r, r * 0.39, r * 1.96, [0x7da646, 0x87b456, 0x73a847, 0x6f9a43][n % 4])
    for (let i = 0; i < 5; i++) {
      const t = (i * tau) / 5 + n
      k.shape(
        'cone',
        x + Math.sin(t) * r * 0.53,
        marshY + r * 0.24,
        z + Math.cos(t) * r * 0.46,
        0.38 + r * 0.1,
        r * (0.49 + 0.4 * Math.abs(Math.sin(t))),
        0.34 + r * 0.08,
        i % 2 ? 0x94b944 : 0x78a648,
        0,
        0.39 * Math.cos(t),
        0.37 * Math.sin(t),
      )
    }
  }
  for (const [j, line] of [lakeshore, marshBank].entries()) {
    for (const [u, v] of line) {
      const x = u + (j ? 1 : -1) * (1.7 + rand() * 3)
      const y = j ? marshY : waterY
      for (let n = 0; n < 10; n++) {
        const a = x + rand() * 2 - 1,
          b = v + rand() * 3 - 1
        if (j)
          k.shape(
            'cone',
            a,
            y + 0.6,
            b,
            0.38,
            1.32 + rand() * 1.6,
            0.35,
            n % 3 ? 0x89b638 : 0xb2c951,
            0,
            rand() - 0.5,
            rand() - 0.5,
          )
        else {
          const d = 0.38 + rand() * 0.52
          k.cyl(
            a,
            y + 0.11 + rand() * 0.15,
            b,
            d,
            0.055,
            d * 0.96,
            n % 3 ? 0x65a452 : 0x92c565,
            0,
            rand() * 0.37 - 0.18,
            rand() * 0.32,
          )
          if (n === 0) {
            for (let t = 0; t < 5; t++) {
              const f = (t * tau) / 5
              k.ball(
                a + 0.116 * Math.sin(f),
                y + 0.38,
                b + 0.116 * Math.cos(f),
                0.185,
                0.32,
                0.14,
                0xff9cb3,
                f,
                0.65,
              )
            }
            k.ball(a, y + 0.46, b, 0.19, 0.2, 0.19, 0xffd364)
          }
        }
      }
    }
  }
  k.range = previous
}
