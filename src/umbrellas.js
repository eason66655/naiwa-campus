import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

function parasol() {
  const panels = [],
    seg = 10
  const tint = (g, tone) => {
    const values = new Float32Array(g.attributes.position.count * 3)
    values.fill(tone)
    g.setAttribute('color', new T.BufferAttribute(values, 3))
    panels.push(g)
  }
  for (let i = 0; i < seg; i++) {
    const part = new T.LatheGeometry(
      [
        new T.Vector2(0.015, 0.392),
        new T.Vector2(0.412, 0.332),
        new T.Vector2(0.717, 0.183),
        new T.Vector2(0.902, 0.021),
      ],
      2,
      (i * 2 * Math.PI) / seg,
      (2 * Math.PI) / seg,
    )
    const pos = part.attributes.position
    pos.setY(7, 0.097)
    part.computeVertexNormals()
    tint(part, i % 2 ? 0.79 : 1)
  }
  tint(new T.CylinderGeometry(0.021, 0.018, 1.416, 7).translate(0, -0.316, 0), 0.199)
  const geo = mergeGeometries(panels)
  for (const panel of panels) panel.dispose()
  return geo
}
const geometry = parasol()
const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })

export function umbrellas(group, capacity) {
  const mesh = new T.InstancedMesh(geometry, mat, capacity)
  mesh.name = '雨伞'
  mesh.frustumCulled = false
  mesh.visible = false
  group.add(mesh)
  const o = new T.Object3D(),
    color = new T.Color()
  let i = 0
  return {
    add(actor, y, tint) {
      o.position.set(0.292, y, 0.23)
      o.rotation.set(-0.045, 0, 0.164)
      o.updateMatrix()
      o.matrix.premultiply(actor.matrixWorld)
      mesh.setMatrixAt(i, o.matrix)
      mesh.setColorAt(i++, color.setHex(tint))
    },
    flush() {
      mesh.visible = i > 0
      if (i) {
        mesh.count = i
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      }
      i = 0
    },
  }
}
