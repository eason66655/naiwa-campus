// Build the articulated character in reference-image units (460 high).
import * as T from 'three'
import { Document, NodeIO } from '@gltf-transform/core'
const doc = new Document(),
  buffer = doc.createBuffer(),
  scene = doc.createScene('Character')
const root = doc.createNode('Naiwa').setScale([0.00364, 0.00364, 0.00364])
scene.addChild(root)
const color = (s) => new T.Color(s),
  gold = color(0xffcf24),
  yellow = color(0xffdf42),
  orange = color(0xe79012),
  cream = color(0xffebd1),
  palm = color(0x4d3e2b)
const clamp = (t) => Math.min(1, Math.max(0, t))
function add(name, g, col, pos = [0, 0, 0], parent = root, rough = 0.68) {
  const c = [],
    p = g.attributes.position
  for (let i = 0; i < p.count; i++)
    c.push(...(typeof col === 'function' ? col(p.getX(i), p.getY(i), p.getZ(i)) : color(col)).toArray())
  const attr = (type, data) => doc.createAccessor().setType(type).setArray(data).setBuffer(buffer)
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', attr('VEC3', p.array))
    .setAttribute('NORMAL', attr('VEC3', g.attributes.normal.array))
    .setAttribute('COLOR_0', attr('VEC3', new Float32Array(c)))
  if (g.index) prim.setIndices(attr('SCALAR', g.index.array))
  prim.setMaterial(doc.createMaterial(name).setRoughnessFactor(rough).setMetallicFactor(0))
  const node = doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)).setTranslation(pos)
  parent.addChild(node)
  return node
}
function sphere(key, parent, pos, size, col, rough) {
  return add(key, new T.SphereGeometry(1, 28, 16).scale(...size), col, pos, parent, rough)
}
// Cubic interpolation through elliptical sections, allowing a separate centre for every section.
function loft(keys, n = 40, m = 48) {
  const pts = [],
    idx = [],
    g = new T.BufferGeometry()
  for (let j = 0; j <= n; j++) {
    const u = (j / n) * (keys.length - 1),
      i = Math.min(Math.floor(u), keys.length - 2),
      t = u - i
    const [y, w, d, x, z] = keys[i].map((b, l) => {
      const a = keys[Math.max(0, i - 1)][l],
        c = keys[i + 1][l],
        e = keys[Math.min(keys.length - 1, i + 2)][l]
      return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)))
    })
    for (let k = 0; k < m; k++) {
      const a = (k * 2 * Math.PI) / m,
        p = j * m + k,
        q = j * m + ((k + 1) % m)
      pts.push(x + w * Math.sin(a), y, z + d * Math.cos(a))
      if (j < n) idx.push(p, q, p + m, p + m, q, q + m)
    }
  }
  g.setIndex(idx)
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.computeVertexNormals()
  return g
}
add(
  'Body',
  loft(
    [
      [112, 0.02, 0.02, 0, -1],
      [114, 26, 24, 0, -1],
      [125, 55, 54, 0, 0],
      [145, 78, 79, 0, 2],
      [178, 94, 96, 0, 4],
      [216, 100, 102, 0, 5],
      [251, 97, 99, 0, 4],
      [288, 89, 87, 0, 2],
      [318, 78, 74, 0, 0],
      [345, 62, 58, 0, -3],
      [368, 51, 49, 0, -4],
      [395, 46, 45, 0, -3],
      [418, 44.5, 43, 0, 0],
      [436, 39, 39, 0, 1],
      [450, 28, 29, 0, 2],
      [458, 14, 15, 0, 2],
      [460, 0.01, 0.01, 0, 2],
    ],
    134,
    136,
  ),
  (x, y, z) => {
    let skin = orange
      .clone()
      .lerp(gold, clamp((y - 128) / 120))
      .lerp(yellow, clamp((y - 370) / 76))
    if (y > 345 && y < 416) skin.lerp(orange, 0.21 * Math.sin(((y - 345) / 71) * Math.PI))
    const l = (x / 100) ** 2 + ((y - 236) / (y < 236 ? 60 : 88)) ** 2
    if (z > 10)
      skin.lerp(
        cream.clone().lerp(color(0xeacb9a), clamp((230 - y) / 95)),
        clamp((1 - l) * 18) * clamp((z - 10) / 22),
      )
    return skin
  },
)
for (const s of [-1, 1]) {
  const k = s < 0 ? 'L' : 'R'
  let arm = loft(
    [
      [131, 1, 1, 121 * s, 8],
      [136, 9, 10, 120 * s, 6],
      [150, 14, 13, 121 * s, 3],
      [174, 15, 16, 119 * s, -2],
      [209, 19, 20, 117 * s, -5],
      [248, 21, 23, 113 * s, -6],
      [281, 23, 23, 103 * s, -4],
      [313, 23, 24, 88 * s, -2],
      [336, 18, 21, 72 * s, 0],
      [346, 6, 7, 62 * s, 0],
      [347, 0.1, 0.1, 61 * s, 0],
    ],
    46,
    28,
  )
  arm.translate(-75 * s, -323, 0)
  const hand = add('Arm' + k, arm, (x, y) => palm.clone().lerp(gold, clamp((y + 163) / 32)), [75 * s, 323, 0])
  for (let i = 0; i < 3; i++)
    sphere('Digit' + k + i, hand, [(40 + 6 * i) * s, -181, 10 - i * 5], [5, 10 - i, 5.4], 0x4b3a25)
  sphere('Thumb' + k, hand, [34 * s, -163, 13], [5.8, 12, 6], 0x5b462a).setRotation(
    new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -s * 0.53).toArray(),
  )
  let leg = loft(
    [
      [12, 7, 8, 57 * s, 0],
      [25, 8.5, 10, 56 * s, 0],
      [50, 13, 15, 54 * s, 1],
      [90, 22, 25, 51 * s, 3],
      [128, 30, 33, 45 * s, 4],
      [159, 27, 28, 42 * s, 3],
      [167, 0.1, 0.1, 39 * s, 0],
    ],
    32,
    28,
  ).translate(-46 * s, -136, 0)
  const foot = add(
    'Leg' + k,
    leg,
    (x, y) =>
      palm
        .clone()
        .lerp(orange, clamp((y + 114) / 29))
        .lerp(gold, clamp((y + 92) / 97)),
    [46 * s, 136, 0],
  )
  const f = sphere('Foot' + k, foot, [17 * s, -125, 15], [17, 11, 33], (x, y, z) =>
    palm.clone().lerp(color(0x8f652d), clamp((y + 7) / 18)),
  )
  f.setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), s * 0.58).toArray())
  for (let i = 0; i < 3; i++)
    sphere('Toe' + k + i, f, [(i - 1) * 10, -4, 24 - Math.abs(i - 1) * 2], [6.2, 5.9, 14], 0x50432b)
  const eye = doc.createNode('Eye' + k).setTranslation([25.4 * s, 426, 33.15])
  root.addChild(eye)
  eye.setRotation(new T.Quaternion().setFromEuler(new T.Euler(-0.11, s * 0.38, 0, 'YXZ')).toArray())
  sphere('Rim' + k, eye, [0, 0, 0], [11.96, 12.48, 5.72], 0x4e6522)
  sphere(
    'Iris' + k,
    eye,
    [0, 0, 1.5],
    [11.46, 11.9, 5.52],
    (x, y) => color(0x458338).lerp(color(0xb3d64a), clamp(0.52 - y / 26)),
    0.34,
  )
  sphere('Pupil' + k, eye, [-1.39 * s, -0.29, 5.68], [6.46, 6.79, 2.96], 0x0d100e, 0.32)
  sphere('Glint' + k, eye, [-1.39 * s - 2.2, 2.7, 8.13], [1.17, 1.17, 0.64], 0xfffbe2)
}
const path = []
for (let i = -9; i <= 9; i++) {
  let x = i * 2.05
  path.push(new T.Vector3(x, 401 + x * x * 0.008, 42.07 - x * x * 0.011))
}
add('Smile', new T.TubeGeometry(new T.CatmullRomCurve3(path), 28, 1.16, 9, false), 0x441914)
await new NodeIO().write('public/naiwa.glb', doc)
console.log('Wrote naiwa.glb', doc.getRoot().listMeshes().length, 'parts')
