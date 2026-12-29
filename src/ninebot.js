import * as T from 'three'
import { walkingLevel as elevation, grade } from './relief.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { lettering, shadow } from './art.js'
import { N, northAxis } from './map.js'
import { ease } from './player.js'

// Game metres per second. Keep reverse slow for parking in the courtyards.
const cruise = 40 / 3.6,
  sprint = 25

// An original step-through city scooter. Local +Z is the front axle.
function build() {
  const root = new T.Group(),
    steering = new T.Group(),
    wheels = [],
    parts = new Map()
  const paint = (color, gloss = 28) => new T.MeshPhongMaterial({ color, shininess: gloss, specular: 0x324354 })
  const black = paint(0x19232c),
    seat = paint(0x27333e, 8),
    rubber = paint(0x151d24, 6),
    silver = paint(0x9db2bb),
    pearl = paint(0xf4f2df, 68),
    mint = paint(0x14a49d, 44),
    gold = paint(0xffad32),
    dark = paint(0x184454),
    mirror = paint(0x94cedf),
    led = new T.MeshBasicMaterial({ color: 0xf0ffff }),
    tail = new T.MeshBasicMaterial({ color: 0xd62d24 })
  function part(parent, g, m, x, y, z, rx = 0, ry = 0, rz = 0) {
    const a = new T.Mesh(g, m)
    a.position.set(x, y, z)
    a.rotation.set(rx, ry, rz)
    parent.add(a)
    if (!parts.has(parent)) parts.set(parent, new Map())
    let batches = parts.get(parent)
    if (!batches.has(m)) batches.set(m, [])
    a.updateMatrix()
    const bg = g.index ? g.toNonIndexed() : g
    batches.get(m).push(bg.applyMatrix4(a.matrix))
    a.removeFromParent()
    if (bg !== g) g.dispose()
  }
  const half = Math.PI / 2
  const box = (p, m, x, y, z, w, h, d, r = 0.025, rx = 0, ry = 0, rz = 0) =>
    part(p, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, rx, ry, rz)
  const tube = (p, m, x, y, z, r, h, rx = 0, rz = 0) =>
    part(p, new T.CylinderGeometry(r, r, h, 24), m, x, y, z, rx, 0, rz)
  const ring = (p, m, x, y, z, r, t, ry = 0, arc = Math.PI * 2) =>
    part(p, new T.TorusGeometry(r, t, 10, 38, arc), m, x, y, z, 0, ry)
  const rod = (p, m, a, b, r) => {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a))
    const g = new T.CylinderGeometry(r, r, v.length(), 10)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()))
    part(p, g, m, ...a.map((x, i) => (x + b[i]) / 2))
  }
  const label = (txt, x, y, z, w, h, a = 0, bg = '', ink = '#ffffff') => {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), lettering(txt, w / h, ink, bg, 'Arial', !!bg))
    sign.position.set(x, y, z)
    sign.rotation.y = a
    root.add(sign)
  }
  steering.position.set(0, 0, 0.691)
  root.add(steering)
  for (const front of [false, true]) {
    const wheel = new T.Group(),
      parent = front ? steering : root
    parent.add(wheel)
    wheel.position.set(0, 0.275, front ? 0 : -0.674)
    wheels.push(wheel)
    ring(wheel, rubber, 0, 0, 0, 0.214, 0.061, half)
    tube(wheel, black, 0, 0, 0, 0.162, 0.116, 0, half)
    tube(wheel, silver, 0, 0, 0, 0.074, 0.154, 0, half)
    for (let s of [-1, 1]) {
      ring(wheel, gold, s * 0.062, 0, 0, 0.166, 0.009, half)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        box(wheel, silver, s * 0.063, 0.11 * Math.sin(a), 0.11 * Math.cos(a), 0.014, 0.028, 0.088, 0.006, -a)
      }
      tube(wheel, dark, s * 0.084, 0, 0, 0.046, 0.025, 0, half)
    }
  }
  // Fenders, motor housing, floorboard and the swept battery cover.
  ring(root, black, 0, 0.237, -0.674, 0.316, 0.056, half, Math.PI)
  ring(steering, pearl, 0, 0.256, 0, 0.309, 0.049, half, Math.PI)
  box(root, black, 0, 0.286, -0.191, 0.474, 0.133, 1.155, 0.064)
  box(root, mint, 0, 0.31, 0.01, 0.56, 0.099, 0.88, 0.042)
  box(root, rubber, 0, 0.373, 0.023, 0.552, 0.045, 0.854, 0.021)
  for (let i = -3; i <= 3; i++) box(root, seat, i * 0.064, 0.396, 0.124, 0.025, 0.007, 0.436, 0.003)
  box(root, dark, 0, 0.462, -0.348, 0.458, 0.298, 0.489, 0.13)
  box(root, pearl, 0, 0.604, -0.487, 0.51, 0.302, 0.851, 0.121, 0.1)
  box(root, mint, 0, 0.654, -0.515, 0.53, 0.142, 0.793, 0.064, 0.02)
  box(root, black, 0, 0.75, -0.429, 0.473, 0.135, 0.839, 0.068, 0.054)
  box(root, seat, 0, 0.801, -0.411, 0.454, 0.106, 0.817, 0.055, 0.04)
  box(root, tail, 0, 0.672, -0.923, 0.364, 0.075, 0.042, 0.028)
  box(root, black, 0, 0.647, -0.939, 0.282, 0.019, 0.027, 0.008)
  box(root, black, 0, 0.44, -0.957, 0.264, 0.245, 0.04, 0.02)
  label('九号', 0, 0.46, -0.981, 0.245, 0.131, Math.PI, '#187973')
  for (const s of [-1, 1]) {
    label('ninebot', s * 0.267, 0.659, -0.51, 0.348, 0.095, s * half)
    rod(root, black, [s * 0.106, 0.268, -0.67], [s * 0.134, 0.3, -0.23], 0.055)
    rod(root, silver, [s * 0.133, 0.266, -0.674], [s * 0.176, 0.608, -0.546], 0.032)
    rod(root, silver, [s * 0.185, 0.696, -0.68], [s * 0.225, 0.856, -0.91], 0.023)
    box(root, gold, s * 0.219, 0.618, -0.884, 0.075, 0.058, 0.061)
    rod(steering, silver, [s * 0.108, 0.29, 0], [s * 0.108, 0.71, -0.079], 0.027)
    rod(steering, black, [s * 0.108, 0.29, 0], [s * 0.108, 0.482, -0.038], 0.041)
  }
  rod(root, silver, [-0.225, 0.856, -0.91], [0.225, 0.856, -0.91], 0.024)
  // Front leg shield, ring lamp, instrument cluster, mirrors and grips.
  box(root, pearl, 0, 0.709, 0.469, 0.467, 0.85, 0.227, 0.095, -0.16)
  box(root, mint, 0, 0.809, 0.595, 0.276, 0.595, 0.086, 0.043, -0.16)
  box(root, dark, 0, 0.834, 0.632, 0.055, 0.354, 0.036, 0.014, -0.16)
  label('9', 0, 0.938, 0.667, 0.11, 0.13)
  rod(steering, black, [0, 0.65, -0.138], [0, 1.258, -0.237], 0.049)
  tube(steering, black, 0, 1.244, -0.117, 0.182, 0.2, half)
  tube(steering, pearl, 0, 1.244, -0.046, 0.179, 0.089, half)
  tube(steering, dark, 0, 1.244, 0.005, 0.159, 0.039, half)
  ring(steering, led, 0, 1.244, 0.03, 0.13, 0.017)
  box(steering, led, 0, 1.251, 0.03, 0.174, 0.032, 0.018)
  box(steering, black, 0, 1.292, -0.27, 0.304, 0.161, 0.131, 0.061, 0.22)
  box(steering, mirror, 0, 1.305, -0.339, 0.219, 0.089, 0.021, 0.01, 0.22)
  for (let s of [-1, 1]) {
    rod(steering, silver, [0, 1.227, -0.21], [0.373 * s, 1.329, -0.374], 0.024)
    tube(steering, rubber, s * 0.406, 1.329, -0.374, 0.041, 0.185, 0, half)
    tube(steering, gold, s * 0.494, 1.329, -0.374, 0.041, 0.012, 0, half)
    rod(steering, black, [s * 0.27, 1.297, -0.338], [s * 0.45, 1.578, -0.18], 0.013)
    box(steering, black, s * 0.47, 1.6, -0.176, 0.192, 0.132, 0.05, 0.034, 0, -s * 0.32)
    box(steering, mirror, s * 0.47, 1.6, -0.202, 0.166, 0.107, 0.011, 0.01, 0, -s * 0.32)
    box(steering, gold, s * 0.229, 1.208, -0.143, 0.105, 0.049, 0.083)
  }
  // Combine static parts by material, retaining the independent wheels and fork.
  for (const [p, batches] of parts)
    for (const [m, items] of batches) {
      const mesh = new T.Mesh(mergeGeometries(items), m)
      mesh.castShadow = mesh.receiveShadow = true
      p.add(mesh)
      for (const g of items) g.dispose()
    }
  const stand = new T.Mesh(new T.CylinderGeometry(0.017, 0.022, 0.404, 10), black)
  stand.position.set(-0.235, 0.165, -0.18)
  stand.rotation.z = -0.44
  root.add(stand)
  return { root, tail, steering, wheels, stand }
}
export function ninebot(world) {
  const model = build(),
    shade = shadow(1.42, 2.74),
    { root, steering, wheels, stand, tail } = model
  const [x, z] = N(-10.59, -14.47)
  const headlight = new T.SpotLight(0xfff6d4, 0, 17, 0.427, 0.768, 1.72)
  headlight.name = '九号 · 近光灯'
  headlight.position.set(0, 1.245, 0.175)
  headlight.target.position.set(0, -0.374, 6.278)
  steering.add(headlight, headlight.target)
  world.out.add(root, shade)
  const grips = [new T.Vector3(), new T.Vector3()]
  let steer = 0
  const bike = {
    x,
    z,
    grips,
    rack: root,
    headlight,
    home: [x, z],
    homeAngle: northAxis,
    angle: northAxis,
    speed: 0,
    lean: 0,
    riding: false,
    braking: false,
    first: true,
    park() {
      headlight.intensity = 0
      bike.riding = false
      bike.speed = steer = bike.lean = 0
      bike.braking = false
      const yaw = bike.angle - (bike.first ? 1.17 : 0)
      root.position.set(bike.x, elevation(bike.x, bike.z) + 0.02, bike.z)
      root.rotation.set(-grade(bike.x, bike.z, yaw), yaw, 0.073, 'YZX')
      stand.visible = true
      steering.rotation.y = -0.28
      tail.color.setHex(0xc02823)
      shade.position.set(bike.x, root.position.y + 0.036, bike.z)
      shade.rotation.set(root.rotation.x - Math.PI / 2, yaw, grade(bike.x, bike.z, yaw + Math.PI / 2), 'YZX')
    },
    clearance(x, z) {
      const dx = x - bike.x,
        dz = z - bike.z,
        c = Math.cos(root.rotation.y),
        s = Math.sin(root.rotation.y)
      return Math.hypot(dx * c - dz * s, Math.max(Math.abs(dx * s + dz * c) - 0.69, 0))
    },
    mount(p) {
      bike.riding = true
      bike.first = false
      stand.visible = false
      p.reset(bike.x, bike.z, bike.angle)
      bike.update(0, p, 0, 0, false, false)
    },
    dismount(p, space) {
      for (const d of [1.07, 1.42, 2.05])
        for (const side of [-1, 1, 0, 2]) {
          const a = bike.angle + (side * Math.PI) / 2
          if ((side === 0 || side === 2) && d < 1.4) continue
          const x = bike.x + Math.sin(a) * d,
            z = bike.z + Math.cos(a) * d
          if (
            !space.clear(x, z, 0.47) ||
            [0.25, 0.5, 0.75].some((t) => !space.clear(bike.x + (x - bike.x) * t, bike.z + (z - bike.z) * t, 0.39))
          )
            continue
          bike.park()
          p.reset(x, z, bike.angle)
          return true
        }
      return false
    },
    update(dt, p, throttle, turn, boost, brake) {
      headlight.intensity = world.climate.evening ? 61 : world.climate.rain ? 31 : 0
      const b = bike,
        space = world.space
      const clear = (x, z, a) => {
        for (const offset of [-0.68, 0, 0.69]) {
          if (!space.clear(x + Math.sin(a) * offset, z + Math.cos(a) * offset, offset ? 0.335 : 0.45)) return false
        }
        return true
      }
      const n = Math.max(1, Math.ceil(dt * 120)),
        h = dt / n
      // Ease off the boost on full-lock turns. Straightening the bars restores it.
      const limit = boost ? sprint - (sprint - cruise) * Math.abs(turn) : cruise
      const target = brake ? 0 : throttle < 0 ? -3.2 : throttle > 0 ? limit : 0
      b.braking = brake || (throttle < 0 && b.speed > 0.01)
      let distance = 0
      for (let j = 0; j < n; j++) {
        const accel = brake
          ? 56
          : b.speed * throttle < 0
            ? 34
            : !throttle
              ? 13
              : throttle < 0
                ? 7.6
                : boost
                  ? 17
                  : 13
        b.speed += T.MathUtils.clamp(target - b.speed, -h * accel, h * accel)
        steer = ease(steer, turn, h * 16)
        // Scale steering by the fraction of top speed to keep the bends by the gym rideable.
        const yawRate = 2.4 - 0.44 * (Math.abs(b.speed) / sprint)
        const a = b.angle - steer * h * (b.speed < -0.15 ? -1 : 1) * yawRate
        if (clear(b.x, b.z, a)) b.angle = a
        const d = b.speed * h,
          x = b.x + Math.sin(b.angle) * d,
          z = b.z + Math.cos(b.angle) * d
        if (clear(x, z, b.angle)) {
          b.x = x
          b.z = z
          distance += d
        } else {
          b.speed = 0
          b.braking = true
        }
      }
      b.lean = ease(b.lean, steer * Math.min(0.268, Math.abs(b.speed) * 0.022), dt * 9)
      b.pitch = -grade(b.x, b.z, b.angle)
      root.position.set(b.x, elevation(b.x, b.z) + 0.016, b.z)
      root.rotation.set(b.pitch, b.angle, b.lean, 'YXZ')
      steering.rotation.y = -steer * 0.254
      steering.updateWorldMatrix(true, false)
      for (let i = 0; i < 2; i++)
        grips[i].set(i ? 0.411 : -0.411, 1.345, -0.374).applyMatrix4(steering.matrixWorld)
      for (const w of wheels) w.rotation.x += distance / 0.275
      tail.color.setHex(b.braking ? 0xff6748 : 0xdf2722)
      shade.position.set(b.x, root.position.y + 0.04, b.z)
      shade.rotation.set(b.pitch - Math.PI / 2, b.angle, grade(b.x, b.z, b.angle + Math.PI / 2), 'YZX')
      p.ride(dt, b, steer)
    },
  }
  bike.park()
  return bike
}
