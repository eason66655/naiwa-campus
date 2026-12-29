import * as T from 'three'
const smooth = T.MathUtils.smoothstep
const lerp = T.MathUtils.lerp
const pi = Math.PI,
  tau = pi * 2
function bone(parent, name, x, y, z) {
  const b = new T.Bone()
  b.name = name
  b.position.set(x, y, z)
  parent.add(b)
  return b
}
// Keep each original continuous loft. Blend adjacent joint matrices across a soft band at the elbow/knee.
function skin(mesh, bones, weight) {
  const g = mesh.geometry,
    vertices = g.attributes.position,
    idx = [],
    values = []
  for (let i = 0; i < vertices.count; i++) {
    const t = weight(vertices.getY(i)),
      a = Math.min(Math.floor(t), bones.length - 2)
    idx.push(a, a + 1, 0, 0)
    values.push(1 - t + a, t - a, 0, 0)
  }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(idx, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(values, 4))
  const skin = new T.SkinnedMesh(g, mesh.material)
  skin.name = mesh.name
  skin.position.copy(mesh.position)
  skin.castShadow = skin.receiveShadow = true
  skin.frustumCulled = false
  mesh.parent.add(skin)
  mesh.removeFromParent()
  for (const b of bones) b.updateWorldMatrix(true, false)
  skin.updateWorldMatrix(true, false)
  skin.bind(new T.Skeleton(bones))
}
export function makeRig(model) {
  const pelvis = bone(model, 'Hips', 0, 136, 0)
  const chest = bone(pelvis, 'Spine', 0, 118, 0)
  const head = bone(chest, 'Neck', 0, 106, 0)
  const limbs = []
  const smile = model.getObjectByName('Smile')
  model.updateWorldMatrix(true, true)
  head.attach(smile)
  skin(model.getObjectByName('Body'), [pelvis, chest, head], (y) => smooth(y, 151, 309) + smooth(y, 311, 396))
  for (const side of [-1, 1]) {
    const id = side < 0 ? 'L' : 'R',
      get = (name) => model.getObjectByName(name + id)
    const eye = get('Eye'),
      leg = get('Leg'),
      arm = get('Arm')
    const hip = bone(model, 'Hip' + id, side * 46, 136, 0)
    const knee = bone(hip, 'Knee' + id, side * 6, -62, 0)
    const ankle = bone(knee, 'Ankle' + id, side * 5, -62, 0)
    const shoulder = bone(chest, 'Shoulder' + id, side * 75, 69, 0)
    const elbow = bone(shoulder, 'Elbow' + id, side * 40, -91, -5)
    const wrist = bone(elbow, 'Wrist' + id, side * 5, -70, 5)
    model.updateWorldMatrix(true, true)
    head.attach(eye)
    ankle.attach(get('Foot'))
    for (const child of [...arm.children]) wrist.attach(child)
    skin(leg, [hip, knee, ankle], (y) => smooth(-y, 43, 82) + smooth(-y, 111, 134))
    skin(arm, [shoulder, elbow, wrist], (y) => smooth(-y, 65, 114) + smooth(-y, 145, 176))
    limbs.push({ side, hip, knee, ankle, shoulder, elbow, wrist, eye })
  }
  // Solve for the palm in chest space so the grips follow the fork, including braking and lean.
  const palm = new T.Vector3(),
    aim = new T.Vector3(),
    align = new T.Quaternion()
  function grip(shoulder, elbow, wrist, point) {
    aim.copy(point)
    chest.worldToLocal(aim).sub(shoulder.position)
    const reach = aim.length()
    const a = elbow.position.length(),
      b = wrist.position.length() + 15
    elbow.rotation.x = -Math.acos(T.MathUtils.clamp((reach * reach - a * a - b * b) / (2 * a * b), -0.998, 0.998))
    palm
      .copy(wrist.position)
      .setLength(b)
      .applyQuaternion(elbow.quaternion)
      .add(elbow.position)
      .applyQuaternion(shoulder.quaternion)
    shoulder.scale.setScalar(T.MathUtils.clamp(reach / palm.length(), 0.92, 1.13))
    shoulder.quaternion.premultiply(align.setFromUnitVectors(palm.normalize(), aim.normalize()))
  }
  let gaze = 0,
    tail = 0,
    headTurn = 0,
    sway = 0,
    previous = '',
    action = 0,
    blinkTime = 2.27
  const exp = (x, y, k, dt) => lerp(x, y, 1 - Math.exp(-k * dt))
  return function pose(dt, m) {
    const { t, cycle, walk, run, brake, air, load, land, turn, stretch } = m
    const riding = !!m.ride
    if (m.action) previous = m.action
    action = riding ? 0 : exp(action, m.action ? 1 : 0, 12, dt)
    const act = (s) => (s === previous ? action : 0)
    const wave = act('wave'),
      read = act('read'),
      carry = act('carry'),
      drink = act('drink'),
      eat = act('eat'),
      rest = act('rest')
    const step = cycle * tau,
      breathe = Math.sin(2.61 * t),
      stride = walk * (1 - air)
    const footTime = 0.433 - 0.157 * run
    const idle = riding ? 0.12 : 1 - Math.max(walk, air, load)
    const glance = idle * (0.26 * Math.sin(t * 1.6) + 0.122 * Math.sin(t * 2.13 + 1))
    const swing = Math.cos(step - footTime * pi)
    const transfer = swing * stride
    const tilt = idle * Math.sin(t * 1.87) * 0.026
    const compression = load * 0.88 + land + 0.42 * rest
    const follow = Math.sin(step * 2 - 1.45) * stride
    const bounce = (0.5 + 0.5 * Math.cos(2 * step - tau * footTime)) * stride
    // Support alternates between feet. The rib cage turns against the hips, while the face settles last.
    const hipY = 135 + stride * (-32 + 15 * run) + bounce * (18 + 13 * run) - compression * 31 + stretch * 7
    sway = exp(sway, -transfer * (11 - 5 * run) + Math.sin(t * 1.32) * idle * 5.4, 23, dt)
    pelvis.position.set(sway, hipY, riding ? 0 : -4 * brake - 5 * load)
    pelvis.rotation.set(
      0.042 * stride + 0.063 * run * stride + 0.042 * compression,
      0.106 * Math.cos(step) * stride,
      -0.048 * transfer - 0.05 * turn + tilt * 0.6,
      'YXZ',
    )
    const length = 1 + 0.019 * breathe * idle + 0.024 * follow - 0.092 * compression + 0.064 * stretch
    pelvis.scale.set(1 / Math.sqrt(length), length, 1 / Math.sqrt(length))
    const lean =
      (riding ? 0.074 + 0.003 * m.velocity : 0) +
      0.053 * stride +
      0.132 * run * stride -
      0.105 * brake +
      0.136 * compression -
      0.066 * air
    tail = exp(tail, lean, 13, dt)
    chest.rotation.set(
      tail + 0.018 * Math.sin(t * 2.61 - 0.81) * idle,
      -0.219 * Math.cos(step - 0.44) * stride + 0.21 * turn + 0.36 * glance,
      0.072 * transfer - 0.104 * turn + tilt + 0.056 * wave,
      'YXZ',
    )
    headTurn = exp(headTurn, (riding ? -0.31 * m.steer : 0) + 0.77 * turn + 0.84 * glance, 12, dt)
    gaze = exp(
      gaze,
      -0.86 * (lean + pelvis.rotation.x) +
        0.06 * Math.sin(t * 2.15) +
        0.29 * read +
        0.13 * carry +
        0.153 * drink +
        0.31 * rest +
        0.17 * eat +
        0.065 * follow -
        0.12 * air,
      14,
      dt,
    )
    head.rotation.set(
      gaze,
      headTurn + 0.106 * stride * Math.cos(step - 0.8),
      -0.045 * transfer + 0.071 * Math.sin(t * 1.4) * idle - 0.1 * wave,
      'YXZ',
    )
    if (t > blinkTime + 0.17) blinkTime = t + 2.16 + 0.89 * (1 + Math.sin(t * 4.43))
    const open = 1 - smooth(0.102 - Math.abs(t - blinkTime), 0, 0.087)
    for (const part of limbs) {
      const { side: s, hip, knee, ankle, eye, shoulder, elbow, wrist } = part
      eye.scale.y = Math.max(0.046, open * (1 - rest) * (1 - 0.35 * land))
      const phase = (cycle + (s > 0 ? 0.5 : 0)) % 1
      const f = phase < footTime ? 0 : (phase - footTime) / (1 - footTime)
      const fwd = phase < footTime ? 1 - (2 * phase) / footTime : -Math.cos(pi * f)
      const lift = Math.sin(pi * f)
      const kick = (0.46 + 0.54 * run) * lift
      const halfStep = ((0.764 + 0.622 * run) * footTime) / 0.00364
      // Linear travel during the support phase counteracts the actual root speed.
      const z = riding ? 82 : fwd * halfStep * stride + air * (s > 0 ? 51 : -58)
      const roll =
        (lift * (0.45 + 0.66 * run) * (1 - f) - 0.22 * Math.pow(Math.sin(pi * f * f), 4)) * stride +
        0.42 * air * (s > 0 ? 0.22 : 1.2)
      const y = riding
        ? 0
        : 12 + kick * (61 + 12 * run) * stride + air * (s > 0 ? 44 : 24) + Math.max(0, roll) * 43
      hip.position.set(46 * s + sway, hipY, 0)
      const dy = Math.max(28, hipY - y)
      const distance = Math.hypot(dy, z)
      const flex = Math.acos(Math.min(1, distance / 124))
      const upper = -Math.atan2(z, dy) - flex
      const legScale = Math.max(1, distance / 124)
      hip.scale.set(1, legScale, legScale)
      hip.rotation.set(upper, 0, -Math.atan2(sway, Math.max(85, dy)) + 0.097 * air * s, 'ZXY')
      knee.rotation.x = flex * 2
      ankle.rotation.x = roll - upper - 2 * flex
      ankle.rotation.y = -s * 0.33 * stride
      ankle.scale.set(1, 1 / legScale, 1 / legScale)
      // Keep the elbows flexible and let the wrists trail the shoulder.
      const drive = Math.cos(phase * tau - 0.39) * stride
      const bend = 0.14 + 0.255 * stride + 0.61 * stride * run + 0.18 * drive
      let a =
        drive * (0.52 + 0.27 * run) +
        bend * 0.43 -
        0.105 * stride -
        0.16 * run * stride +
        0.051 * Math.sin(2.61 * t + 0.82 * s) +
        air * (s * 0.45 + 0.21)
      let out =
        0.04 +
        0.045 * Math.sin(t * 2.61 - 0.64) +
        0.08 * stride +
        0.068 * turn * s +
        0.97 * air +
        0.2 * compression
      let forearm = -bend - 0.13 * stride * Math.sin(phase * tau - 0.7) - 0.16 * air
      if (s < 0) {
        out = lerp(out, 1.99 + Math.sin(t * 10) * 0.26, wave)
        forearm = lerp(forearm, -0.48, wave)
      }
      const holding = eat + read + drink + carry
      a = lerp(a, -0.81 - 0.21 * eat * Math.sin(t * 5), holding)
      out = lerp(out, -0.21, holding)
      forearm = lerp(forearm, -0.94 - 0.31 * eat * Math.sin(t * 5), holding)
      if (riding) {
        a = -1.08 - 0.19 * m.steer * s - 0.13 * brake
        out = 0.02
        forearm = -0.65 + 0.37 * m.steer * s
        ankle.rotation.y = -s * 0.39
      }
      shoulder.rotation.set(a, -s * 0.34 * holding, s * out, 'YZX')
      shoulder.scale.setScalar(1)
      elbow.rotation.x = forearm
      elbow.rotation.z = s * (-0.067 - 0.051 * stride + wave * 0.27)
      if (riding) grip(shoulder, elbow, wrist, m.grips[s < 0 ? 0 : 1])
      else if (m.action === 'carry' || m.action === 'drink') grip(shoulder, elbow, wrist, m.hands[s < 0 ? 0 : 1])
      wrist.rotation.x = -0.15 * stride * Math.sin(phase * tau - 1.2) + 0.09 * Math.sin(t * 2.6 + 0.76 * s)
      wrist.rotation.z = s * (0.054 * Math.cos(t * 2.7) + wave * 0.51 * Math.sin(t * 10 - 0.86))
    }
  }
}
