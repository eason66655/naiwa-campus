import { guidance } from './guidance.js'
import { elevation, walkingLevel, grade } from './relief.js'
import * as T from 'three'
import { sheltered } from './map.js'
export function atmosphere(g) {
  const guide = guidance(g)
  const n = 790,
    phases = new Float32Array(n),
    geo = new T.BufferGeometry(),
    data = new Float32Array(n * 6)
  for (let i = 0; i < data.length; i += 6) {
    data[i] = Math.random() * 30 - 15
    phases[i / 6] = data[i + 1] = Math.random() * 16
    data[i + 2] = Math.random() * 30 - 15
    data[i + 3] = data[i] + 0.065
    data[i + 4] = data[i + 1] - 0.5
    data[i + 5] = data[i + 2]
  }
  geo.setAttribute('position', new T.BufferAttribute(data, 3))
  const drops = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ transparent: true, opacity: 0.52, color: 0xcff2ff, depthWrite: false }),
  )
  const count = 118
  const splashes = new T.InstancedMesh(
    new T.RingGeometry(0.877, 1, 16),
    new T.MeshBasicMaterial({ color: 0xd1e9ff, transparent: true, opacity: 0.38, depthWrite: false }),
    count,
  )
  splashes.name = '路面雨点'
  splashes.frustumCulled = false
  drops.frustumCulled = false
  const wrap = (n, size) => n - Math.floor(n / size) * size
  const sprites = new T.InstancedMesh(
      new T.OctahedronGeometry(0.055),
      new T.MeshBasicMaterial({ color: 0xffb644 }),
      76,
    ),
    o = new T.Object3D()
  g.w.out.add(drops, sprites, splashes)
  // The open shaft and the space beyond the balcony railing stay wet
  // while the covered galleries and sleeping area remain dry.
  const shower = new T.LineSegments(geo, drops.material)
  shower.name = '天井与阳台外阵雨'
  shower.frustumCulled = false
  g.w.scene.add(shower)
  const ray = new T.Mesh(
    new T.RingGeometry(1.35, 1.52, 36),
    new T.MeshBasicMaterial({ color: 0xffda3c, side: T.DoubleSide }),
  )
  ray.rotation.x = -Math.PI / 2
  g.w.out.add(ray)
  sprites.frustumCulled = false
  return (dt) => {
    const t = g.time,
      p = g.p.pos,
      rain = g.w.climate.rain
    const bedroom = g.room?.bedroom,
      court = g.host?.room === 'dorm' && !bedroom
    const covered = g.room
      ? court
        ? Math.abs(p.x) > 5.9 || Math.abs(p.z) > 7.1
        : bedroom && p.z < -2.36
      : sheltered(p.x, p.z)
    g.audio.rain(rain, covered ? 'roof' : g.room && !court ? 'room' : 'open')
    shower.visible = !!(rain && (court || bedroom))
    if (g.room) {
      if (shower.visible) {
        const size = bedroom ? 198 : 288
        geo.setDrawRange(0, size * 2)
        for (let j = 0; j < size; j++) {
          const i = j * 6,
            y = wrap(phases[j] - 14 * t, 16)
          data[i] = wrap(j * 16.9383, 11.6) - 5.8
          data[i + 1] = bedroom ? y - 8 : y
          data[i + 2] = data[i + 5] = bedroom ? -5.36 - wrap(j * 7.322, 7) : wrap(j * 9.023, 13.94) - 6.97
          data[i + 3] = data[i] + 0.075
          data[i + 4] = data[i + 1] - 0.49
        }
        geo.attributes.position.needsUpdate = true
      }
      return
    }
    geo.setDrawRange(0, n * 2)
    guide()
    drops.visible = rain
    splashes.visible = rain && !g.w.climate.low
    sprites.visible = !rain
    if (rain) {
      // Anchor the rain field to the pavement. Driving forward moves past each
      // streak and its expanding ring instead of dragging the rain with the bike.
      let seen = 0
      const span = 30
      for (let j = 0; j < n; j++) {
        const i = j * 6,
          x = p.x - 15 + wrap(j * 16.9383 - p.x, span),
          z = p.z - 15 + wrap(j * 9.023 - p.z, span),
          ground = elevation(x, z),
          y = wrap(phases[j] - 14 * t, 16)
        const blocked = y < 4.58 && sheltered(x, z, 0.035)
        data[i] = x
        data[i + 2] = data[i + 5] = z
        data[i + 3] = x + 0.075
        data[i + 1] = ground + (blocked ? -2 : y)
        data[i + 4] = data[i + 1] - 0.521
        if (
          !splashes.visible ||
          seen === count ||
          y < 10.8 ||
          Math.abs(x - p.x) > 9 ||
          Math.abs(z - p.z) > 9 ||
          sheltered(x, z, 0.05)
        )
          continue
        const f = (16 - y) / 5.2
        o.position.set(x, walkingLevel(x, z) + 0.092, z)
        o.rotation.set(-Math.PI / 2 - grade(x, z, 0), 0, grade(x, z, Math.PI / 2), 'YZX')
        o.scale.setScalar(0.04 + 0.172 * f)
        o.updateMatrix()
        splashes.setMatrixAt(seen++, o.matrix)
      }
      splashes.count = seen
      splashes.instanceMatrix.needsUpdate = true
      geo.attributes.position.needsUpdate = true
    } else {
      for (let i = 0; i < 76; i++) {
        const y = (96 + ((i * 3.8 - t * 0.67) % 8)) % 8
        o.position.set(
          Math.round(p.x / 24) * 24 + ((i * 19.47) % 45) - 22 + Math.sin(i + t) + y * 0.51,
          y,
          Math.round(p.z / 24) * 24 + ((i * 27.41) % 46) - 23 + Math.cos(t + i),
        )
        o.position.y += elevation(o.position.x, o.position.z)
        o.rotation.set(i + t * 1.7, 0.5 * t, 2 * i + t)
        const d = o.position.distanceToSquared(g.w.camera.position)
        o.scale.set(1.36, 0.29, 0.77).multiplyScalar(Math.min(1, Math.max(0, (d - 1.5) / 27)))
        if (y < 3.94 && sheltered(o.position.x, o.position.z)) o.scale.setScalar(0)
        o.updateMatrix()
        sprites.setMatrixAt(i, o.matrix)
      }
      sprites.instanceMatrix.needsUpdate = true
    }
    ray.visible = !!g.race
    if (g.race) {
      const s = g.goal()
      ray.position.set(s.x, 0.11, s.z)
      ray.scale.setScalar(1 + 0.11 * Math.sin(t * 5))
    }
    if (g.spin > 0) {
      g.spin -= dt
      g.w.gear.rotation.z += dt * g.spin * 1.4
    }
  }
}
