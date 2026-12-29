import * as T from 'three'
import { elevation, grade } from './relief.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
let seed = 54321
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export const pick = (a) => a[Math.floor(rand() * a.length)]
export const tau = 2 * Math.PI
export function canvas(w, h, paint) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  paint(el.getContext('2d'), w, h)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
// Each folded frond has an arched midrib and individually tapered leaflets.
function palmGeometry(high) {
  const points = [],
    tints = []
  function pt(t, b, j, bright) {
    const u = Math.min(1, t),
      y = Math.sin(u * 2.87) * (high ? 1.53 : 1.08) - u * (high ? 0.22 : 1.18)
    const span = Math.pow(Math.max(0.001, Math.sin(u * Math.PI)), 0.58)
    points.push(
      b * (0.39 * span + 0.018),
      y - Math.abs(b) * (0.08 + span * 0.28) - j * 0.025,
      t * (high ? 2.58 : 3.41) + Math.abs(b) * 0.348,
    )
    const f = bright * (0.57 + u * 0.58)
    tints.push(f * 0.91, f, f * 0.85)
  }
  for (let i = 0; i < 17; i++) {
    let a = i / 17,
      b = (i + 1) / 17
    for (const s of [-1, 1]) {
      const shade = s === 1 ? 0.96 : 0.82
      pt(a, 0, 0, shade)
      pt(a + 0.009, s, 0, shade)
      pt(b, 0, 0, shade)
      pt(b, 0, 0, shade)
      pt(a + 0.009, s, 0, shade)
      pt(b - 0.009, s, 1, shade)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  g.computeVertexNormals()
  return g
}
const frond = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const geo = {
  palm: palmGeometry(false),
  palmHigh: palmGeometry(true),
  box: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 1, 0.12),
  crown: new T.DodecahedronGeometry(0.5, 0),
  rock: new T.IcosahedronGeometry(0.5, 0),
  ball: new T.SphereGeometry(0.5, 12, 9),
  stem: new T.CylinderGeometry(0.4, 0.5, 1, 8),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new T.ConeGeometry(0.5, 1, 10),
  ring: new T.TorusGeometry(0.46, 0.04, 6, 28),
  plane: new T.PlaneGeometry(),
}
for (const k of ['rock', 'crown']) {
  const g = geo[k],
    p = g.attributes.position,
    colors = []
  for (let i = 0; i < p.count; i++) {
    let t = 0.7 + p.getY(i) * 0.72
    colors.push(t * 0.94, t, Math.min(1, t + 0.09))
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
}
const leaf = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
const solid = new T.MeshLambertMaterial(),
  glow = new T.MeshBasicMaterial()
const shade = new T.MeshBasicMaterial({
  map: canvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#2b223b99')
    g.addColorStop(0.55, '#2b233a50')
    g.addColorStop(1, '#36284600')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }),
  transparent: true,
  depthWrite: false,
})
export function shadow(w, d) {
  const b = new T.Mesh(geo.plane, shade)
  b.scale.set(w, d, 1)
  b.rotation.x = -Math.PI / 2
  b.position.y = 0.06
  return b
}
const labels = new Map()
export function lettering(str, ratio = 5, fg = '#fffcdf', bg = '', font = 'Microsoft YaHei', border = false) {
  const key = [str, ratio, fg, bg, font, border].join(':')
  if (!labels.has(key)) {
    const h = 160,
      w = Math.max(80, Math.round(h * ratio))
    const map = canvas(w, h, (c) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, w, h)
      }
      if (border) {
        c.strokeStyle = fg
        c.lineWidth = 3
        c.strokeRect(9, 9, w - 18, h - 18)
      }
      c.fillStyle = fg
      c.font = 'bold ' + (font === 'Microsoft YaHei' ? 102 : 134) + 'px "' + font + '","KaiTi",sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(str, w / 2, h * 0.52, w * 0.94)
    })
    labels.set(
      key,
      new T.MeshBasicMaterial({
        map,
        transparent: !bg,
        alphaTest: bg ? 0 : 0.28,
        side: T.DoubleSide,
        depthWrite: !!bg,
      }),
    )
  }
  return labels.get(key)
}
const temp = new T.Object3D(),
  up = new T.Vector3(0, 1, 0)
export class Kit {
  constructor(group, space) {
    this.group = group
    this.space = space
    this.bins = new Map()
    this.cells = []
    this.bulbs = []
    this.range = 0
    this.frame()
  }
  frame(x = 0, z = 0, a = 0) {
    this.x = x
    this.z = z
    this.a = a
    this.c = Math.cos(a)
    this.s = Math.sin(a)
    return this
  }
  at(x, z) {
    return [this.x + this.c * x + this.s * z, this.z + this.c * z - this.s * x]
  }
  block(x, z, w, d, h) {
    this.space.box(...this.at(x, z), w, d, h, this.a)
  }
  shape(kind, x, y, z, w, h, d, col, ry = 0, rx = 0, rz = 0, mat = null) {
    const [X, Z] = this.at(x, z),
      l = this.range
    const key = [Math.floor(X / 62), Math.floor(Z / 62), l, kind, mat?.id].join(':')
    let bin = this.bins.get(key)
    if (!bin) this.bins.set(key, (bin = { kind, l, mat, data: [] }))
    temp.position.set(X, y + (this.space?.outside ? (this.level ?? elevation(X, Z)) : 0), Z)
    temp.scale.set(w, h, d)
    if (ry?.isQuaternion) temp.quaternion.copy(ry).premultiply(new T.Quaternion().setFromAxisAngle(up, this.a))
    else temp.rotation.set(rx, ry + this.a, rz, 'YXZ')
    if (mat === shade && this.space?.outside && !this.level) {
      temp.rotation.set(-Math.PI / 2 - grade(X, Z, this.a), this.a, grade(X, Z, this.a + Math.PI / 2), 'YZX')
    }
    temp.updateMatrix()
    bin.data.push([temp.matrix.clone(), new T.Color(col)])
  }
  box(...args) {
    this.shape('box', ...args)
  }
  ball(...args) {
    this.shape('ball', ...args)
  }
  cyl(...args) {
    this.shape('tube', ...args)
  }
  beam(a, b, w, col, kind = 'stem') {
    const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      q = new T.Quaternion().setFromUnitVectors(up, v.clone().normalize())
    this.shape(kind, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, v.length(), w, col, q)
  }
  ao(x, z, w, d, y = 0.059) {
    this.shape('plane', x, y, z, w, d, 1, 0xffffff, 0, -Math.PI / 2, 0, shade)
  }
  sign(x, y, z, w, h, str, fg, bg, font, border, angle = 0) {
    this.shape('plane', x, y, z, w, h, 1, 0xffffff, angle, 0, 0, lettering(str, w / h, fg, bg, font, border))
  }
  light(x, y, z, r, col) {
    if (this.space?.outside && r > 0.2) {
      const [X, Z] = this.at(x, z),
        base = this.level ?? elevation(X, Z)
      this.bulbs.push([X, y + base, Z, base, r])
    }
    this.shape('ball', x, y, z, r, r, r, col, 0, 0, 0, glow)
  }
  flush() {
    for (const { kind, l, mat, data } of this.bins.values()) {
      let mesh = new T.InstancedMesh(
        geo[kind],
        mat || (kind.startsWith('palm') ? frond : ['rock', 'crown'].includes(kind) ? leaf : solid),
        data.length,
      )
      data.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.castShadow = mesh.receiveShadow =
        !mat || (mat.isMeshLambertMaterial && !mat.transparent && kind !== 'plane')
      mesh.computeBoundingSphere()
      this.group.add(mesh)
      this.cells.push([mesh, l || 324, mesh.boundingSphere])
    }
    this.bins.clear()
  }
  update(p, scale = 1) {
    for (let [m, r, s] of this.cells)
      m.visible = (s.center.x - p.x) ** 2 + (s.center.z - p.z) ** 2 < (scale * r + s.radius) ** 2
  }
}
