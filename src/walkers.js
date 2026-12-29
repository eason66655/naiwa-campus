import { walkingLevel } from './relief.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { sheltered } from './map.js'
import { footpaths } from './footpaths.js'
import { umbrellas } from './umbrellas.js'
import { shadow } from './art.js'

export function passingStudents(group, space) {
  const paths = footpaths(space),
    capacity = 28
  const covers = umbrellas(group, capacity)
  const disc = shadow(1, 1)
  const contact = new T.InstancedMesh(disc.geometry, disc.material, capacity)
  contact.frustumCulled = false
  group.add(contact)
  const shirts = [0x3b91a0, 0xf4b94c, 0xfaf5eb, 0xdf7355, 0xeff3eb, 0x829fbe, 0xeb937d, 0x407b9a]
  const bodies = new T.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 1, 0.29),
    new T.MeshLambertMaterial(),
    capacity * 20,
  )
  bodies.name = '校园行人'
  bodies.visible = false
  bodies.castShadow = bodies.receiveShadow = true
  bodies.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(bodies)
  const actor = new T.Object3D(),
    part = new T.Object3D(),
    color = new T.Color()
  actor.add(part)
  let count = 0
  function piece(x, y, z, w, h, d, tint, angle = 0) {
    part.position.set(x, y, z)
    part.rotation.x = angle
    part.scale.set(w, h, d)
    part.updateMatrixWorld()
    bodies.setMatrixAt(count, part.matrixWorld)
    bodies.setColorAt(count++, color.setHex(tint))
  }
  const up = new T.Vector3(0, 1, 0),
    v = new T.Vector3(),
    side = new T.Vector3(),
    delta = new T.Vector3()
  const sunshade = new T.Object3D()
  return (player, time, rain) => {
    count = 0
    let active = 0,
      idx = 0
    for (const { bounds, path, length, num, start, span } of paths) {
      const id = idx
      idx += num
      if (bounds.distanceToPoint(player) > 85) continue
      for (let j = 0; j < num; j++) {
        const i = id + j
        const shirt = shirts[i % 8],
          speed = 1.15 + (i % 3) * 0.095
        const cycle =
          ((time * speed) / (length - 2) + ((j + 0.26 + (i % 3) * 0.151) * 1.93) / num + id * 0.719) % 2
        const t = 1 - Math.abs(cycle - 1)
        const u = start + span * ((1 + t * (length - 2)) / length)
        actor.position.copy(path.getPointAt(u))
        if (actor.position.distanceToSquared(player) > 79 ** 2 || active >= capacity) continue
        v.copy(path.getTangentAt(u))
        side.crossVectors(v, up)
        delta.subVectors(player, actor.position)
        const nearby = 1 - T.MathUtils.smoothstep(Math.abs(delta.dot(v)), 1.4, 4.8)
        const lane = delta.dot(side),
          s = cycle < 1 ? 1 : -1
        const avoid = s * (1 - 2 * T.MathUtils.smoothstep(lane * s, 0.03, 0.226)) * 0.943
        const bend =
          T.MathUtils.smoothstep(1 - Math.abs(1 - cycle), 0, 0.021) *
          T.MathUtils.smoothstep(Math.abs(cycle - 1), 0, 0.021)
        let offset = T.MathUtils.lerp(0.412 * s * bend, avoid, nearby)
        const p = actor.position
        if (!space.clear(p.x + side.x * offset, p.z + side.z * offset, 0.342)) offset = 0.32 * s
        p.addScaledVector(side, offset)
        if (Math.hypot(player.x - p.x, player.z - p.z) < 0.62) continue
        actor.position.y = walkingLevel(p.x, p.z) + 0.033
        const turn = T.MathUtils.smoothstep(cycle, 0.994, 1.006) + T.MathUtils.smoothstep(cycle, 1.994, 2)
        actor.rotation.y = Math.atan2(v.x, v.z) + Math.PI * turn
        actor.scale.setScalar(0.9 + (i % 3) * 0.039)
        actor.updateMatrixWorld()
        const phase = time * speed * 4.9 + i * 2.4
        const bob = 0.042 * Math.abs(Math.sin(phase))
        sunshade.position.copy(actor.position)
        sunshade.position.y += 0.047
        sunshade.scale.set(1.52, 1.18, 1)
        sunshade.rotation.set(-Math.PI / 2, actor.rotation.y, 0, 'YXZ')
        sunshade.updateMatrix()
        contact.setMatrixAt(active++, sunshade.matrix)
        const under = rain && !sheltered(actor.position.x, actor.position.z)
        if (under) covers.add(actor, 2.017 + bob, shirts[(i + 2) % 8])
        const skin = i % 3 ? 0xffc58f : 0xf4b184,
          hair = i % 3 ? 0x3a2927 : 0x604334,
          navy = 0x293e55
        piece(0, 1.05 + bob, 0, 0.6, 0.71, 0.4, shirt)
        piece(0, 1.56 + bob, 0.035, 0.64, 0.62, 0.59, skin)
        piece(0, 1.77 + bob, -0.015, 0.68, 0.36, 0.68, hair)
        piece(0, 1.605 + bob, -0.118, 0.66, 0.46, 0.48, hair)
        piece(0, 1.04 + bob, -0.25, 0.45, 0.51, 0.21, i % 2 ? 0x596876 : 0x854433)
        piece(0, 1.43 + bob, 0.333, 0.092, 0.023, 0.031, 0x844635)
        for (const a of [-1, 1]) {
          const swing = a * Math.sin(phase)
          piece(a * 0.133, 1.55 + bob, 0.324, 0.055, 0.081, 0.041, 0x221b1c)
          piece(a * 0.14, 0.43 + bob, 0.126 * swing, 0.213, 0.64, 0.237, navy, -0.434 * swing)
          piece(
            a * 0.14,
            0.155 + 0.096 * Math.max(0, -a * Math.cos(phase)),
            0.077 + 0.28 * swing,
            0.221,
            0.174,
            0.355,
            0xfff7e2,
          )
          if (under && a === 1) {
            piece(0.311, 1.083 + bob, 0.099, 0.17, 0.398, 0.234, shirt, -0.22)
            piece(0.342, 0.972 + bob, 0.222, 0.152, 0.173, 0.235, skin)
            continue
          }
          piece(a * 0.327, 1.102 + bob, -0.046 * swing, 0.16, 0.38, 0.22, shirt, 0.38 * swing)
          piece(a * 0.34, 0.836 + bob, -0.148 * swing, 0.134, 0.29, 0.155, skin, 0.38 * swing - 0.18)
        }
      }
    }
    covers.flush()
    contact.count = active
    contact.visible = bodies.visible = active > 0
    if (!active) return
    contact.instanceMatrix.needsUpdate = true
    bodies.count = count
    bodies.instanceMatrix.needsUpdate = bodies.instanceColor.needsUpdate = true
    bodies.computeBoundingSphere()
  }
}
