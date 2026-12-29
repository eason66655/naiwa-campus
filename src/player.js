import { handheld } from './handheld.js'
import * as T from 'three'
import { walkingLevel as elevation, grade } from './relief.js'
import { makeRig } from './rig.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { shadow, Kit } from './art.js'
import { spawn, northView } from './map.js'
export const ease = (a, b, d) => a + (b - a) * (1 - Math.exp(-d))
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
// Retain the yellow silhouette and green irises under a canopy or at sunset.
// A soft, albedo-dependent fill keeps the dark pupils, palms and smile dark.
function characterLight(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float rim=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);
      vec3 bounce=diffuseColor.rgb*vec3(.684,.634,.55);
      outgoingLight+=max(vec3(0.),bounce-outgoingLight)*.66;
      outgoingLight+=rim*diffuseColor.rgb*vec3(.29,.27,.20);
      #include <opaque_fragment>`,
    )
  }
  material.customProgramCacheKey = () => 'naiwa-soft-fill-v1'
}
export async function naiwa(scene, sound) {
  const file = await new GLTFLoader().loadAsync('./naiwa.glb')
  const pivot = new T.Group(),
    body = file.scene.getObjectByName('Body').parent
  const animate = makeRig(body)
  body.traverse((m) => {
    if (m.isMesh) {
      characterLight(m.material)
      m.castShadow = true
      m.receiveShadow = true
    }
  })
  const book = new T.Group(),
    meal = new T.Group(),
    bk = new Kit(book),
    dish = new Kit(meal)
  file.scene.add(book, meal)
  for (const s of [-1, 1]) {
    bk.box(s * 0.129, 0, 0, 0.269, 0.048, 0.302, 0xf9edc4, 0, 0, s * 0.29)
    bk.box(s * 0.134, -0.03, 0, 0.295, 0.017, 0.338, 0x147578, 0, 0, s * 0.29)
    bk.box(s * 0.216, -0.012, 0.149, 0.032, 0.017, 0.084, 0xe55341)
  }
  bk.flush()
  dish.cyl(0, 0, 0, 0.39, 0.113, 0.39, 0xfdf1d9)
  dish.cyl(0, 0.041, 0, 0.408, 0.026, 0.408, 0x2c8988)
  dish.ball(0, 0.075, 0, 0.362, 0.122, 0.35, 0xfff6da)
  for (let i = -1; i <= 1; i++) dish.ball(0.094 * i, 0.131, 0, 0.125, 0.062, 0.164, i === 1 ? 0x73ba32 : 0xc34b22)
  dish.flush()
  const props = handheld(file.scene)
  const ao = shadow(1.5, 1.22),
    pos = new T.Vector3(...[spawn[0], 0.044, spawn[1]])
  scene.add(pivot, ao)
  pivot.add(file.scene)
  const state = {
    t: 0,
    cycle: 0.15,
    walk: 0,
    run: 0,
    brake: 0,
    air: 0,
    velocity: 0,
    load: 0,
    land: 0,
    turn: 0,
    stretch: 0,
    action: '',
  }
  let vx = 0,
    vz = 0,
    vy = 0,
    anticipation = 0,
    recover = 0,
    turnRate = 0
  const p = {
    pos,
    object: pivot,
    props,
    carry: false,
    angle: -northView,
    ground: true,
    distance: 0,
    action: '',
    run: false,
    motion: state,
    ride(dt, bike, steer) {
      const m = state
      m.t += dt
      m.ride = 1
      m.steer = steer
      m.grips = bike.grips
      m.velocity = Math.abs(bike.speed)
      m.brake = ease(m.brake, bike.braking ? 1 : 0, dt * 12)
      m.action = ''
      p.angle = bike.angle
      pos.set(bike.x, elevation(bike.x, bike.z) + 0.044, bike.z)
      pivot.rotation.set(bike.pitch, bike.angle, bike.lean, 'YXZ')
      pivot.position.set(0, 0.401 + 0.005 * Math.sin(m.t * 18) * Math.min(1, m.velocity / 8), -0.24)
      pivot.position.applyQuaternion(pivot.quaternion).add(pos)
      props.update(m, p.carry, bike.rack)
      ao.visible = false
      animate(dt, m)
    },
    jump() {
      if (p.ground && anticipation === 0) {
        anticipation = 0.105
        p.ground = false
      }
    },
    reset(x, z, a, space) {
      state.ride = 0
      state.steer = 0
      ao.visible = true
      pivot.rotation.set(0, a, 0)
      pos.set(x, (space?.floor ?? elevation(x, z)) + 0.044, z)
      p.angle = a
      p.ground = true
      p.action = ''
      vx = vz = vy = turnRate = anticipation = recover = 0
      for (const key of ['walk', 'run', 'air', 'load', 'brake', 'land', 'turn', 'stretch']) state[key] = 0
      p.update(0, 0, 0, false, space)
    },
    update(dt, mx, mz, running, space, parked) {
      const m = state,
        held = Math.hypot(mx, mz) > 0.01
      m.t += dt
      const diff = held ? wrap(Math.atan2(mx, mz) - p.angle) : 0
      const turn = Math.max(-15, Math.min(15, diff * 17))
      if (turnRate * turn < 0) turnRate = 0
      turnRate = ease(turnRate, turn, dt * 27)
      p.angle += Math.abs(turnRate * dt) > Math.abs(diff) ? diff : turnRate * dt
      m.turn = ease(m.turn, Math.max(-1, Math.min(1, turnRate * 0.086)), dt * 11)
      const speed = (running ? 6.72 : 2.86) * (1 - 0.7 * Math.min(1, Math.abs(diff) / Math.PI))
      let d = 0
      // Short substeps keep collision and the leap stable even after a slow frame.
      const n = Math.max(1, Math.ceil(dt * 90)),
        h = dt / n
      const before = Math.hypot(vx, vz)
      for (let i = 0; i < n; i++) {
        vx = ease(vx, mx * speed, h * (held ? 13 : 19))
        vz = ease(vz, mz * speed, h * (held ? 13 : 19))
        const x = pos.x,
          z = pos.z
        if (space && Math.hypot(vx, vz) > 0.02) space.move(pos, vx * h, vz * h)
        if (parked && Math.abs(pos.x - parked.x) < 1.5 && Math.abs(pos.z - parked.z) < 1.5) {
          const distance = parked.clearance(pos.x, pos.z)
          if (distance < 0.669 && distance < parked.clearance(x, z)) {
            if (parked.clearance(pos.x, z) >= 0.669) pos.z = z
            else if (parked.clearance(x, pos.z) >= 0.669) pos.x = x
            else {
              pos.x = x
              pos.z = z
            }
          }
        }
        d += Math.hypot(pos.x - x, pos.z - z)
        const floor = (space?.floor ?? elevation(pos.x, pos.z)) + 0.044
        if (p.ground || anticipation > 0) pos.y = floor
        if (anticipation > 0) {
          anticipation = Math.max(0, anticipation - h)
          if (!anticipation) {
            vy = 6.33
            sound?.('jump')
          }
        } else if (!p.ground) {
          vy -= 17.8 * h
          pos.y += vy * h
          if (pos.y <= floor) {
            pos.y = floor
            vy = 0
            recover = 0.35
            p.ground = true
            sound?.('land')
          }
        }
        recover = Math.max(0, recover - h)
      }
      p.distance += d
      const actual = dt > 0 ? d / dt : 0
      m.velocity = actual
      p.run = actual > 4.1
      const gait = T.MathUtils.smoothstep(actual, 2.85, 6.6)
      m.walk = ease(m.walk, Math.min(1, actual / 1.16), dt * 16)
      m.run = ease(m.run, gait, dt * 9)
      m.brake = ease(m.brake, held ? 0 : Math.min(1, before * 0.42), dt * 11)
      m.load = anticipation ? Math.sin((1 - anticipation / 0.105) * Math.PI * 0.75) : 0
      m.land = recover ? Math.sin(((0.35 - recover) * Math.PI) / 0.217) * Math.pow(recover / 0.35, 1.2) : 0
      m.air = ease(m.air, p.ground || anticipation ? 0 : 1, dt * (p.ground ? 22 : 12))
      m.stretch = T.MathUtils.smoothstep(vy, 1.1, 6.33)
      const old = m.cycle
      m.cycle += (d / (1.528 + 1.244 * m.run)) * (1 - 0.87 * m.air)
      if (p.ground && Math.floor(2 * old) !== Math.floor(2 * m.cycle) && actual > 0.6) sound?.('step')
      pivot.position.copy(pos)
      pivot.rotation.y = p.angle
      const base = space?.floor ?? elevation(pos.x, pos.z)
      ao.position.set(pos.x, base + 0.061, pos.z)
      if (space?.floor != null) ao.rotation.set(-Math.PI / 2, 0, 0)
      else ao.rotation.set(-Math.PI / 2 - grade(pos.x, pos.z, 0), 0, grade(pos.x, pos.z, Math.PI / 2), 'YZX')
      ao.scale.set(1.32 + (pos.y - base) * 0.26, 0.93 + (pos.y - base) * 0.19, 1)
      m.action = p.action
      props.update(m, p.carry)
      animate(dt, m)
      meal.visible = p.action === 'eat'
      book.visible = p.action === 'read'
      meal.position.set(0, 1.053 + 0.146 * Math.sin(5 * m.t), 0.518)
      book.position.set(0, 1.035 + 0.025 * Math.sin(m.t * 2.61), 0.505)
      book.rotation.x = -0.64
    },
  }
  p.update(0, 0, 0, false, null)
  return p
}
