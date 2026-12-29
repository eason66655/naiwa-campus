import * as T from 'three'
import { escalator as lift, half, stop, terraceDoor, near } from './map.js'
import { elevation } from './relief.js'
import { Space } from './physics.js'
import { glass } from './facades.js'

const { x, z, run, flat, rise, steps, centre, wall } = lift
const ground = elevation(x, z),
  comb = flat + run,
  length = comb + flat,
  pitch = run / steps
const slope = Math.atan2(rise, run)
const steel = 0xb6c6cb,
  ink = 0x263948,
  ivory = 0xe8eded,
  gold = 0xffc141,
  teal = 0x087877
const landing = { x, z: centre },
  door = { x: terraceDoor.door[0], z: centre }
const north = z + length,
  south = centre + 2.54,
  east = x + 1.91
const height = (v) => rise * Math.min(1, Math.max(0, (v - flat) / run))

// One continuous flight with level combs at both ends. Local +Z points uphill.
export function buildEscalator(k) {
  k.level = ground
  k.frame(x, z)
  const pane = new T.MeshLambertMaterial({ color: 0x87d5df, transparent: true, opacity: 0.45, depthWrite: false })
  const span = Math.hypot(run, rise)
  k.box(0, rise / 2 - 0.58, flat + run / 2, 2.6, 0.67, span, ink, 0, -slope)
  k.box(0, -0.13, flat / 2, 2.6, 0.28, flat, steel)
  for (const v of [-0.55, length + 0.32]) {
    const y = v < 0 ? 0 : rise
    k.box(0, y + 0.017, v, 2.54, 0.05, 1.2, steel)
    for (let i = -14; i <= 14; i++) k.box(i * 0.072, y + 0.047, v, 0.022, 0.013, 1.12, 0x88949a)
    k.box(0, y + 0.064, v + (v < 0 ? 0.52 : -0.34), 2.1, 0.037, 0.108, gold)
  }
  for (const s of [-1, 1]) {
    const u = s * 1.19
    for (const [start, dist, y, a] of [
      [0, flat, 0, 0],
      [flat, span, rise / 2, -slope],
      [comb, flat, rise, 0],
    ]) {
      const v = start + (Math.cos(a) * dist) / 2
      k.box(u, y - 0.24, v, 0.36, 0.88, dist + 0.045, steel, 0, a)
      k.box(u, y - 0.48, v, 0.39, 0.098, dist + 0.05, teal, 0, a)
      k.box(u, y + 0.195, v, 0.38, 0.09, dist + 0.059, ivory, 0, a)
      k.shape('box', u, y + 0.71, v, 0.085, 0.99, dist + 0.037, 0xffffff, 0, a, 0, pane)
      k.box(u, y + 1.21, v, 0.2, 0.147, dist + 0.12, 0x182632, 0, a)
      k.box(u, y + 1.101, v, 0.153, 0.061, dist + 0.05, steel, 0, a)
    }
    for (const v of [0, length]) {
      const y = v === 0 ? 0 : rise,
        sign = v === 0 ? -1 : 1
      for (let j = 0; j < 9; j++) {
        const end = (i) => [
          u,
          y + 0.74 + 0.47 * Math.cos((Math.PI * i) / 9),
          v + sign * 0.47 * Math.sin((Math.PI * i) / 9),
        ]
        k.beam(end(j), end(j + 1), 0.158, 0x182632, 'tube')
      }
      k.box(u, y + 0.47, v, 0.33, 0.91, 0.33, ink)
      k.box(u, y + 0.61, v + sign * 0.182, 0.21, 0.235, 0.05, 0x48e8aa)
    }
    for (let i = 0; i <= 9; i++) {
      const v = flat + (run * i) / 9
      k.box(u, height(v) + 0.63, v, 0.087, 1.1, 0.074, steel)
    }
    for (const v of [7.6, 14.7]) {
      const h = height(v) - 0.45
      k.box(u, h / 2, v, 0.24, h, 0.41, ink)
      k.box(u, 0.34, v, 0.46, 0.67, 0.68, steel)
      k.block(u, v, 0.46, 0.68, h)
      k.beam([u, h - 1.32, v], [u, h + 0.67, v + 1.64], 0.186, ink, 'box')
    }
  }
  // Low end blocks walking and riding through the machinery. The high end spans the ground-level side door.
  for (let i = 0; i < 8; i++) k.block(0, i + 0.5, 2.79, 1.01, height(i + 0.8) + 1.2)
  // Put the sign beside the comb so the chase camera can follow the rider up.
  k.frame(x + 2.99, z + 0.38, Math.PI)
  k.box(0, 1.69, 0, 0.24, 3.32, 0.21, ink)
  k.box(0, 0.17, 0, 0.57, 0.31, 0.46, steel)
  k.block(0, 0, 0.57, 0.46, 3.7)
  k.box(0, 3.19, 0, 3.09, 0.91, 0.24, teal)
  for (const a of [0, Math.PI])
    k.sign(0, 3.19, a ? -0.14 : 0.14, 2.86, 0.51, '↑  3F  三楼餐厅', '#fff6d9', '', 'Microsoft YaHei', false, a)
  k.box(0, 2.73, 0, 3.08, 0.057, 0.26, gold)
  k.frame()
  const width = east - wall,
    d = south - north,
    mid = wall + width / 2,
    cz = north + d / 2
  k.box(mid, rise - 0.24, cz, width, 0.44, d, ivory)
  k.box(mid, rise - 0.53, cz, width, 0.14, d, ink)
  for (let i = 0; i < 12; i++)
    k.box(wall + ((i + 0.5) * width) / 12, rise - 0.012, cz, width / 12 - 0.013, 0.022, d, 0xddd9c7)
  for (const v of [north, south]) {
    k.box(mid, rise - 0.24, v, width, 0.12, 0.16, teal)
    const end = v === north ? x - 1.27 : east
    for (let j = 0; j <= 10; j++)
      k.box(wall + 0.45 + ((end - wall - 0.45) * j) / 10, rise + 0.58, v, 0.068, 1.16, 0.085, ink)
    for (let j = 1; j <= 3; j++) k.box((wall + end) / 2, rise + 0.38 * j, v, end - wall, 0.076, 0.09, ink)
  }
  for (let j = 0; j <= 5; j++) k.box(east, rise + 0.58, north + (d * j) / 5, 0.08, 1.17, 0.09, ink)
  for (let j = 1; j <= 3; j++) k.box(east, rise + 0.38 * j, cz, 0.085, 0.078, d, ink)
  for (const u of [x - 1.57, x + 1.57]) {
    k.box(u, rise / 2 - 0.21, south - 0.35, 0.36, rise - 0.43, 0.43, steel)
    k.block(u, south - 0.35, 0.41, 0.45, rise)
  }
  k.frame(wall, centre, half)
  k.box(0, rise + 1.87, 0.55, 4.74, 3.83, 1.58, ink)
  glass(k, 0, rise + 1.57, 1.38, 4.29, 3.13, 4, 0x3f7181, steel)
  for (const s of [-1, 1]) k.box(s * 0.19, rise + 1.45, 1.57, 0.067, 0.73, 0.067, gold)
  k.box(0, rise + 3.62, 1.44, 4.82, 0.85, 0.23, teal)
  k.sign(0, rise + 3.64, 1.57, 3.62, 0.615, '三 楼 餐 厅', '#fff7d6')
  k.box(0, rise + 4.15, 1.67, 5.1, 0.14, 3.6, steel)
  k.level = undefined
  k.frame()
}

// Keep the elevated walkway independent of the walkable side entrance directly below it.
export function escalatorControl(g, enter) {
  const { p, cam, w } = g,
    deck = new Space(),
    ride = new Space(),
    base = stop('foodDeck')
  const animate = conveyor(w.out)
  deck.floor = ground + rise
  deck.box(wall + 0.61, centre, 1.82, 24, 40)
  for (const v of [north, south]) deck.box((wall + east) / 2, v, east - wall + 1, 0.15, deck.floor + 1.18)
  deck.box(east, centre, 0.12, 6, deck.floor + 1.18)
  ride.box(wall, centre, 2, 65, 40)
  let movement = null,
    phase = 0
  const onDeck = () => g.space === deck
  const occupied = () => onDeck() || !!movement
  let returning = false
  const setDeck = () => {
    g.space = deck
    p.reset(returning ? wall + 3.54 : x, centre, returning ? half : -half, deck)
    cam.yaw = returning ? half : -half
    cam.pitch = 0.14
    cam.update(0, p.pos, deck, false, true)
  }
  function board(dir) {
    if (movement || !p.ground || g.bike.riding || g.room) return
    const start = dir > 0 ? -1.35 : centre - z
    const end = dir > 0 ? centre - z : -1.35
    // Select the next passing tread, then carry the rider at its exact velocity.
    const shift = (((phase + pitch / 2 - start) % pitch) + pitch) % pitch
    movement = { dir, v: start + shift - pitch / 2, end, from: p.pos.clone(), time: 0 }
    g.space = ride
    ride.floor = dir > 0 ? ground : deck.floor
    p.reset(p.pos.x, p.pos.z, dir > 0 ? 0 : Math.PI, ride)
    cam.freeLook = 0
    g.keys.clear()
    g.touch.reset()
    g.audio.fx('stamp')
    g.ui.toast(dir > 0 ? '扶梯上行 · 直达三楼餐厅' : '扶梯下行 · 返回一楼')
  }
  function update(dt) {
    if (movement) {
      const m = movement
      m.time += dt
      const t = Math.min(1, m.time / 0.53),
        smooth = t * t * (3 - 2 * t)
      if (t === 1) m.v += m.dir * dt * 2.65
      phase = (((m.v + pitch / 2) % pitch) + pitch) % pitch
      p.pos.x = m.from.x + (x - m.from.x) * smooth
      p.pos.z = m.from.z + (z + m.v - m.from.z) * smooth
      ride.floor = ground + height(m.v) + 0.038
      p.update(dt, 0, 0, false, ride)
      const exitBlend = T.MathUtils.smoothstep(
        m.dir > 0 ? m.v : -m.v,
        m.dir > 0 ? comb - 1 : -2,
        m.dir > 0 ? m.end : -m.end,
      )
      cam.chase(dt, p.angle - (m.dir > 0 ? exitBlend * half : 0))
      const targetPitch = T.MathUtils.lerp(m.dir > 0 ? -0.106 : 0.645, 0.145, exitBlend)
      cam.pitch += (targetPitch - cam.pitch) * (1 - Math.exp(-7 * dt))
      if (m.dir * (m.v - m.end) >= 0) {
        movement = null
        if (m.dir > 0) {
          returning = false
          setDeck()
        } else {
          g.space = w.space
          const exit = [0, 1.8, -1.8, 3.4].find(
            (u) => w.space.clear(x + u, base.z) && g.bike.clearance(x + u, base.z) > 0.8,
          )
          p.reset(x + (exit ?? 0), base.z, Math.PI)
          cam.yaw = 0
          cam.pitch = 0.16
          cam.update(0, p.pos, g.space, false, true)
        }
        g.keys.clear()
        g.touch.reset()
        g.ui.toast(m.dir > 0 ? '到达三楼 · 沿平台走到餐厅门前' : '到达一楼 · 生活超市旁')
      }
    } else phase = (phase + dt * 1.18) % pitch
    animate(phase, !g.room && Math.abs(p.pos.x - x) < 92 && Math.abs(p.pos.z - z) < 93)
  }
  return {
    update,
    occupied,
    onDeck,
    get moving() {
      return !!movement
    },
    get zone() {
      return movement ? (movement.dir > 0 ? '扶梯上行' : '扶梯下行') : '三楼餐厅外廊'
    },
    reset() {
      movement = null
      g.space = w.space
    },
    leave() {
      returning = true
      setDeck()
    },
    goal() {
      if (movement)
        return { ...(movement.dir > 0 ? landing : base), text: movement.dir > 0 ? '直达三楼餐厅' : '返回一楼' }
      return !returning || g.target === 'foodDeck'
        ? { ...door, text: '进入三楼餐厅' }
        : { ...landing, text: '乘扶梯下楼' }
    },
    prompt() {
      if (movement || !p.ground) return
      if (onDeck()) {
        if (near(p.pos, door) < 2.24) return { label: '进入三楼餐厅', go: () => enter(terraceDoor) }
        if (near(p.pos, landing) < 1.86) return { label: '乘扶梯返回一楼', go: () => board(-1) }
      } else if (p.pos.z < z + 0.04 && near(p.pos, base) < 2.4)
        return { label: '乘扶梯直达三楼餐厅', go: () => board(1) }
    },
    markers() {
      if (movement) return []
      if (onDeck())
        return [
          { ...door, y: rise + 2.21, text: '三楼餐厅', icon: 'meal', active: true, range: 16 },
          { ...landing, y: rise + 2.1, text: '返回一楼', icon: 'arrow', range: 15 },
        ]
      return [
        {
          ...base,
          y: 2.83,
          text: '三楼餐厅 · 扶梯',
          range: g.target === 'foodDeck' ? 97 : 24,
          icon: 'meal',
          active: g.target === 'foodDeck',
        },
      ]
    },
  }
}

// A single animated instance batch. Wrapped steps disappear under the metal comb plates.
function conveyor(parent) {
  const count = Math.ceil(length / pitch) + 1
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), count * 4)
  const m = new T.Matrix4()
  mesh.position.set(x, ground, z)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow = true
  mesh.frustumCulled = false
  for (let i = 0; i < count * 4; i++) mesh.setColorAt(i, new T.Color([0x465866, gold, 0x748895, 0x748895][i % 4]))
  parent.add(mesh)
  return (phase, visible) => {
    mesh.visible = visible
    if (!visible) return
    for (let i = 0; i < count; i++) {
      const v = (i - 0.5) * pitch + phase,
        h = height(v) + 0.038
      const set = (j, u, y, d, w, H, D) => mesh.setMatrixAt(i * 4 + j, m.makeScale(w, H, D).setPosition(u, y, d))
      set(0, 0, h - 0.155, v, 2, 0.31, pitch - 0.004)
      set(1, 0, h - 0.016, v - pitch / 2 + 0.019, 2.013, 0.044, 0.049)
      for (let j = 2; j < 4; j++) set(j, 0, h, v + (j - 2.38) * 0.138, 2, 0.009, 0.017)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
