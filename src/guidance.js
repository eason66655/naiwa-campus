import * as T from 'three'
import { walkingLevel, grade } from './relief.js'
import { stairLevel } from './map.js'

// Mark a short section of an explicitly selected route, with the pattern anchored
// at the destination so it does not slide forward whenever the route updates.
export function guidance(g) {
  const shape = new T.Shape()
  shape.moveTo(-0.518, -0.346)
  shape.lineTo(0, -0.053)
  shape.lineTo(0.518, -0.346)
  shape.lineTo(0.518, 0.001)
  shape.lineTo(0, 0.327)
  shape.lineTo(-0.518, 0.001)
  shape.closePath()
  const geometry = new T.ShapeGeometry(shape).rotateX(Math.PI / 2)
  const layer = (color, opacity) => {
    const material = new T.MeshBasicMaterial({
      side: T.DoubleSide,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    })
    const arrows = new T.InstancedMesh(geometry, material, 12)
    arrows.name = '校道导向'
    arrows.frustumCulled = false
    g.w.out.add(arrows)
    return arrows
  }
  const border = layer(0x095956, 0.74),
    paint = layer(0xffe470, 0.92)
  border.renderOrder = 3
  paint.renderOrder = 4
  const obj = new T.Object3D()
  return () => {
    const path = g.path,
      d = g.p.pos
    let count = 0
    const enabled = !g.race && g.target && g.target === g.selected && path.length > 3 && g.arrows
    if (enabled) {
      const spacing = g.bike.riding ? 5 : 3
      for (let i = (path.length - 1) % spacing; i < Math.min(path.length - 1, spacing * 11); i += spacing) {
        const [x, z] = path[i]
        const dist = Math.hypot(x - d.x, z - d.z)
        if (dist < 2.12 || dist > 53 || stairLevel(x, z) > 0) continue
        const [a, b] = path[Math.max(0, i - 1)],
          [u, v] = path[Math.min(path.length - 1, i + 2)]
        const yaw = Math.atan2(u - a, v - b)
        const pulse = 0.938 + 0.063 * Math.cos(g.time * 4.21 + (path.length - i) * 0.624)
        obj.position.set(x, walkingLevel(x, z) + 0.088, z)
        obj.rotation.set(-grade(x, z, yaw), yaw, grade(x, z, yaw + Math.PI / 2), 'YXZ')
        const scale =
          pulse *
          T.MathUtils.smoothstep(dist, 2.12, 3.9) *
          (1 - T.MathUtils.smoothstep(dist, 38, 54)) *
          (g.bike.riding ? 1.52 : 1.069)
        obj.scale.set(scale, scale, scale * 1.46)
        obj.updateMatrix()
        border.setMatrixAt(count, obj.matrix)
        obj.scale.multiplyScalar(0.731)
        obj.updateMatrix()
        paint.setMatrixAt(count++, obj.matrix)
      }
    }
    for (const layer of [paint, border]) {
      layer.count = count
      layer.visible = count > 0
      if (count) layer.instanceMatrix.needsUpdate = true
    }
  }
}
