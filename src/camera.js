import * as T from 'three'
import { elevation as terrain } from './relief.js'
import {
  nearGallery,
  sheltered,
  underShop,
  entryRoof,
  underArcade,
  courtRoof,
  underHallAwning,
  xiudeCover,
  stairLevel,
} from './map.js'
const elevation = (x, z) => terrain(x, z) + stairLevel(x, z, true)
import { ease } from './player.js'
const clamp = T.MathUtils.clamp
export function follow(camera, canvas, allowed) {
  const pivot = new T.Vector3(),
    ideal = new T.Vector3(),
    focus = new T.Vector3(),
    from = new T.Vector3()
  const pointers = new Map()
  let dist = 5.35,
    headroom = 12
  const rig = {
    yaw: Math.PI / 2,
    pitch: 0.113,
    zoom: 5.35,
    freeLook: 0,
    chase(dt, angle) {
      this.freeLook = Math.max(0, this.freeLook - dt)
      if (pointers.size || this.freeLook) return
      const d = Math.PI - angle - this.yaw
      this.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 8))
    },
    axes(x, y) {
      const c = Math.cos(rig.yaw),
        s = Math.sin(rig.yaw),
        n = Math.max(1, Math.hypot(x, y))
      return [(x * c + y * s) / n, (x * s - y * c) / n]
    },
    update(dt, p, space, room, snap = false) {
      const { yaw: a, pitch: b } = rig,
        L = room ? Math.min(space.maxZoom ?? 4.3, rig.zoom) : rig.zoom
      if (snap) pivot.copy(p)
      else {
        pivot.lerp(p, 1 - Math.exp(-dt * 18))
        if (!space.clear(pivot.x, pivot.z, 0.28)) pivot.copy(p)
      }
      const h = room ? 1.65 : 1.89
      const base = space.floor ?? elevation(pivot.x, pivot.z),
        jump = Math.max(0, p.y - (space.floor ?? elevation(p.x, p.z)))
      focus.set(pivot.x, base + h + jump * 0.59, pivot.z)
      // Aim just above the shoulders inside. A waist-height ray caught the
      // backs of the chairs even when the entire camera path was above them.
      from.set(pivot.x, base + (room ? 1.72 : 1.21) + jump * 0.76, pivot.z)
      ideal.set(
        pivot.x - Math.sin(a) * L * Math.cos(b),
        Math.max(0.49, focus.y + L * Math.sin(b)),
        pivot.z + Math.cos(a) * L * Math.cos(b),
      )
      if (room) ideal.y = clamp(ideal.y, space.cameraFloor?.(ideal.z) ?? 0.49, space.ceiling ?? 4.18)
      else if (space.floor != null) ideal.y = Math.max(base + 0.65, ideal.y)
      else {
        // Beyond the stair landing the test point can be inside the wall.
        // Keep its height on the landing before shortening the camera ray.
        const ground =
          stairLevel(pivot.x, pivot.z) && !space.clear(ideal.x, ideal.z, 0.15) ? base : elevation(ideal.x, ideal.z)
        // Avoid burying the camera in steep stairs when the player reaches the landing.
        const onSteps = stairLevel(pivot.x, pivot.z) > 0
        ideal.y = Math.max(ground + 0.57, ideal.y + Math.max(onSteps ? -0.52 : -Infinity, (ground - base) * 0.75))
      }
      // Keep the whole sightline under the eaves, including side looks across the walkway.
      const limit = (v) => {
        if (space.floor != null) return base + 8
        if (!room && entryRoof(p.x, p.z, L + 1)) {
          for (let i = 0; i <= 12; i++) {
            const t = i / 12,
              x = pivot.x + (v.x - pivot.x) * t,
              z = pivot.z + (v.z - pivot.z) * t
            const roof = entryRoof(x, z, 0.4)
            if (roof) return terrain(x, z) + roof - 0.66
          }
        }
        if (!room && underShop(p.x, p.z, L + 1)) {
          for (let i = 0; i <= 12; i++) {
            const x = pivot.x + ((v.x - pivot.x) * i) / 12,
              z = pivot.z + ((v.z - pivot.z) * i) / 12
            if (underShop(x, z, 0.34)) return terrain(x, z) + 2.58
          }
        }
        if (!room && xiudeCover(p.x, p.z, L + 2)) {
          let ceiling = 12
          for (let i = 0; i <= 12; i++) {
            const t = i / 12
            const roof = xiudeCover(pivot.x + (v.x - pivot.x) * t, pivot.z + (v.z - pivot.z) * t, 0.36)
            if (roof && roof > base + 1.86) ceiling = Math.min(ceiling, roof - 0.53)
          }
          if (ceiling < 12) return ceiling
        }
        if (!room && underHallAwning(p.x, p.z, L + 2)) {
          for (let i = 0; i <= 12; i++) {
            const t = i / 12
            if (underHallAwning(pivot.x + (v.x - pivot.x) * t, pivot.z + (v.z - pivot.z) * t, 0.42)) return 3.68
          }
        }
        if (!room && underArcade(p.x, p.z, L + 2)) {
          for (let i = 0; i <= 12; i++) {
            const x = pivot.x + ((v.x - pivot.x) * i) / 12,
              z = pivot.z + ((v.z - pivot.z) * i) / 12
            if (underArcade(x, z, 0.43)) return courtRoof.y - 1.08
          }
        }
        if (room || !nearGallery(p.x, p.z, L + 3)) return 12 + base
        let ceiling = 12
        const span = Math.ceil(Math.hypot(v.x - pivot.x, v.z - pivot.z) / 0.55)
        for (let i = 0; i <= span; i++) {
          const t = i / (span || 1),
            x = pivot.x + (v.x - pivot.x) * t,
            z = pivot.z + (v.z - pivot.z) * t
          if (sheltered(x, z, 0.28)) return 2.68
          if (sheltered(x, z, 1.12)) ceiling = Math.min(ceiling, 3.5)
          else if (sheltered(x, z, 1.95)) ceiling = Math.min(ceiling, 5.7)
        }
        return ceiling
      }
      const cap = room ? (space.ceiling ?? 4.18) : limit(ideal)
      headroom = snap ? cap : Math.min(cap, ease(headroom, cap, dt * 6))
      ideal.y = Math.min(ideal.y, headroom)
      let max = space.camera(from, ideal) * L
      dist = snap ? max : Math.min(max, ease(dist, max, dt * 9))
      camera.position.copy(from).lerp(ideal, dist / L)
      if (dist < 2.55) {
        const r = (2.55 - dist) / 2.55
        camera.position.y = Math.min(room ? 4.19 : base + 6, camera.position.y + r * 2.48)
        focus.y -= r * 0.89
      }
      if (dist < 0.8) {
        focus.x += Math.sin(a) * 0.25
        focus.z -= Math.cos(a) * 0.25
      }
      camera.position.y = Math.min(camera.position.y, headroom)
      camera.lookAt(focus)
    },
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!allowed() || pointers.size >= (e.pointerType === 'touch' ? 2 : 1)) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    canvas.setPointerCapture(e.pointerId)
  })
  const release = (e) => {
    pointers.delete(e.pointerId)
  }
  canvas.addEventListener('lostpointercapture', release)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)
  window.addEventListener('blur', () => pointers.clear())
  window.addEventListener('orientationchange', () => pointers.clear())
  document.addEventListener('visibilitychange', () => pointers.clear())
  function separation() {
    const [a, b] = pointers.values()
    return Math.max(16, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.addEventListener('pointermove', (e) => {
    const point = pointers.get(e.pointerId)
    if (!point) return
    const before = pointers.size === 2 ? separation() : 0
    const dx = e.clientX - point.x,
      dy = e.clientY - point.y
    point.x = e.clientX
    point.y = e.clientY
    if (!allowed()) return
    if (before) {
      rig.zoom = clamp((rig.zoom * before) / separation(), 3.25, 8.25)
      return
    }
    // Positive yaw looks right. Positive pitch raises the camera and looks down.
    rig.freeLook = 1.24
    rig.yaw += dx * 0.005
    rig.pitch = clamp(rig.pitch + dy * 0.004, -0.23, 1.04)
  })
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (allowed()) rig.zoom = clamp(rig.zoom + e.deltaY * 0.003, 3.25, 8.25)
    },
    { passive: true },
  )
  return rig
}
