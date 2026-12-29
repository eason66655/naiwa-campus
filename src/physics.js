import {
  buildings,
  entrances,
  inside,
  ponds,
  extent,
  roads,
  basins,
  pondCrossing,
  W,
  westAxis,
  xiudeSteps,
  allFlights,
} from './map.js'

import { elevation } from './relief.js'
const bin = 16,
  cell = (x, z) => Math.floor(z / bin) * 1024 + Math.floor(x / bin)
export function hits(o, x, z, r) {
  const X = x - o.x,
    Z = z - o.z
  const dx = Math.abs(o.c * X - o.s * Z) - o.w,
    dz = Math.abs(o.s * X + o.c * Z) - o.d
  return dx < r && dz < r && Math.max(dx, 0) ** 2 + Math.max(dz, 0) ** 2 < r * r
}
export class Space {
  constructor(outside = false) {
    this.blocks = []
    this.outside = outside
    this.bins = new Map()
    if (outside) {
      for (const b of buildings) {
        if (b.wings) {
          for (const [u, U, v, V, n] of b.wings)
            this.box(...W((u + U) / 2, (v + V) / 2), U - u + 0.42, V - v + 0.42, n * 4.4 + 1, westAxis)
          // Keep both stair lanes walkable. The landing meets the classroom wall.
          const { start, end, landing, from, to } = xiudeSteps
          this.box(...W((landing + 164) / 2, 5), 164 - landing, 10, 14, westAxis)
          for (const v of [from, to])
            this.box(...W((start + landing) / 2, v), landing - start, 0.21, 5.45, westAxis)
          this.box(...W((start + end) / 2, (from + to) / 2), end - start, 0.21, 5.45, westAxis)
          for (const v of [-7.5, 7.5]) this.box(...W(192, v), 0.94, 1.12, 13.5, westAxis)
          continue
        }
        if (b.id === 'food1') {
          const recess = 2.79
          this.box(b.x, b.z - recess * 0.5, b.w + 0.64, b.d - recess + 0.64, 40)
          for (const side of [-1, 1])
            this.box(b.x + side * (b.w / 2 - 5.96), b.z + b.d / 2 - 1.24, 12.44, 3.06, 40)
        } else this.box(b.x, b.z, b.w + 0.64, b.d + 0.64, 40, b.a)
      }
      for (const { b, width, run, landing, rise, offset = 0, openSide } of allFlights) {
        for (const side of [-1, 1]) {
          const u = offset + (side * width) / 2,
            start = side === openSide ? landing : 0
          const v = (b.d + run + landing + start) / 2
          this.box(b.x + b.c * u + b.s * v, b.z - b.s * u + b.c * v, 0.27, run + landing - start, rise + 0.94, b.a)
        }
      }
      for (const b of entrances) {
        if (allFlights.some((f) => f.b === b && !f.offset)) continue
        if (b.upstairs || b.wings || b.annex || b.id === 'food1') continue
        if (b.id === 'auto') {
          for (const [w, d] of [
            [60, 1.27],
            [47, 1.72],
            [28, 2.12],
            [10.52, 2.51],
          ])
            this.box(b.x + (b.s * (b.d + d)) / 2, b.z + (b.c * (b.d + d)) / 2, w, d, 6.44, b.a)
          continue
        }
        const depth = b.d / 2 + 0.55,
          wide = b.style === 'college' ? 11 : b.style === 'library' ? 9 : 6.5
        this.box(b.x + b.s * depth, b.z + b.c * depth, wide, 1.49, 40, b.a)
        this.box(b.x + b.s * (depth + 0.6), b.z + b.c * (depth + 0.6), wide + 0.9, 1.6, 3.7, b.a).camOnly = true
      }
      for (const outline of basins) {
        // Include the oblique boundaries between scan lines at the tips of the ponds.
        outline.forEach(([x, z], i) => {
          const [a, b] = outline[(i + 1) % outline.length]
          this.box((x + a) / 2, (z + b) / 2, 0.12, Math.hypot(a - x, b - z), 0.18, Math.atan2(a - x, b - z))
        })
        const zs = outline.map((p) => p[1])
        for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.65) {
          const cuts = pondCrossing(z, outline)
          for (let i = 1; i < cuts.length; i += 2)
            this.box((cuts[i - 1] + cuts[i]) / 2, z, cuts[i] - cuts[i - 1], 0.66, 0.19)
        }
      }
      // Short chords roughly match the elliptical bank.
      for (const pond of ponds)
        for (let j = -9; j <= 9; j++)
          this.box(
            pond[0],
            pond[1] + (j * pond[3]) / 9.5,
            2 * pond[2] * Math.sqrt(1 - (j / 9.5) ** 2),
            (2 * pond[3]) / 19,
            0.2,
          )
    }
  }
  box(x, z, w, d, h = 4, a = 0) {
    const c = Math.cos(a),
      s = Math.sin(a),
      o = { x, z, w: w / 2, d: d / 2, c, s, h, base: this.outside ? elevation(x, z) : 0 }
    this.blocks.push(o)
    const u = (Math.abs(c) * w + Math.abs(s) * d) / 2 + 9,
      v = (Math.abs(s) * w + Math.abs(c) * d) / 2 + 9
    for (let i = Math.floor((x - u) / bin); i <= Math.floor((x + u) / bin); i++)
      for (let j = Math.floor((z - v) / bin); j <= Math.floor((z + v) / bin); j++) {
        const key = i + j * 1024
        if (!this.bins.has(key)) this.bins.set(key, [])
        this.bins.get(key).push(o)
      }
    this.nav = null
    return o
  }
  clear(x, z, r = 0.41) {
    if (this.outside && !inside(x, z)) return false
    const list = r <= 9 ? this.bins.get(cell(x, z)) : this.blocks
    if (list) for (const o of list) if (!o.camOnly && !o.hidden && hits(o, x, z, r)) return false
    return true
  }
  move(p, x, z) {
    const n = Math.max(1, Math.ceil(Math.hypot(x, z) / 0.16))
    for (let i = 0; i < n; i++) {
      const u = x / n,
        v = z / n
      if (this.clear(p.x + u, p.z + v)) {
        p.x += u
        p.z += v
        continue
      }
      // Slide along the tangent of the rotated wall.
      const wall = this.bins
        .get(cell(p.x, p.z))
        ?.find((o) => !o.camOnly && !o.hidden && hits(o, p.x + u, p.z + v, 0.41))
      if (wall) {
        const X = p.x - wall.x,
          Z = p.z - wall.z
        const side = Math.abs(wall.c * X - wall.s * Z) - wall.w > Math.abs(wall.s * X + wall.c * Z) - wall.d
        const a = side ? wall.s : wall.c,
          b = side ? wall.c : -wall.s,
          t = a * u + b * v
        if (this.clear(p.x + t * a, p.z + t * b)) {
          p.x += t * a
          p.z += t * b
          continue
        }
      }
      if (this.clear(p.x + u, p.z)) p.x += u
      if (this.clear(p.x, p.z + v)) p.z += v
    }
  }
  camera(a, b) {
    let best = 1
    const list = Math.hypot(b.x - a.x, b.z - a.z) < 8 ? this.bins.get(cell(a.x, a.z)) : this.blocks
    if (!list) return 1
    for (const o of list) {
      if (o.hidden) continue
      const X = a.x - o.x,
        Z = a.z - o.z,
        U = b.x - o.x,
        V = b.z - o.z
      const x = X * o.c - Z * o.s,
        z = X * o.s + Z * o.c
      if (o.camOnly && Math.abs(x) < o.w + 0.23 && Math.abs(z) < o.d + 0.23) continue
      let lo = 0,
        hi = 1
      for (const [v, t, w] of [
        [x, U * o.c - V * o.s, o.w + 0.23],
        [z, U * o.s + V * o.c, o.d + 0.23],
        [a.y - o.base - o.h / 2, b.y - o.base - o.h / 2, o.h / 2 + 0.17],
      ]) {
        const delta = t - v || 1e-9,
          l = (-w - v) / delta,
          h = (w - v) / delta
        lo = Math.max(lo, Math.min(l, h))
        hi = Math.min(hi, Math.max(l, h))
        if (hi < lo) break
      }
      if (hi >= lo) best = Math.min(best, lo)
    }
    return best
  }
  // Cost field grows backwards from the selected destination. Reuse it while walking.
  buildNav() {
    const step = 1.5,
      left = extent.left - 6,
      top = extent.top - 6,
      W = Math.ceil((extent.right - left + 6) / step),
      H = Math.ceil((extent.bottom - top + 6) / step)
    const idx = (x, z) => Math.round((x - left) / step) + Math.round((z - top) / step) * W
    const X = (i) => left + (i % W) * step,
      Z = (i) => top + Math.floor(i / W) * step
    const cost = new Uint8Array(W * H)
    for (let i = 0; i < cost.length; i++) if (this.clear(X(i), Z(i), 1.04)) cost[i] = 32
    for (const [w, ...path] of roads)
      for (let j = 1; j < path.length; j++) {
        const [u, v] = path[j - 1],
          [x, z] = path[j],
          length = Math.hypot(x - u, z - v),
          nx = (x - u) / length,
          nz = (z - v) / length
        for (let d = 0; d <= length; d++)
          for (let a = -w / 2 + 0.8; a <= w / 2 - 0.8; a++) {
            const i = idx(u + nx * d - nz * a, v + nz * d + nx * a)
            if (cost[i]) cost[i] = 10
          }
      }
    return {
      idx,
      X,
      Z,
      cost,
      W,
      next: new Int32Array(W * H),
      dist: new Int32Array(W * H),
      seen: new Uint8Array(W * H),
    }
  }
  route(start, end) {
    const n = (this.nav ??= this.buildNav()),
      { idx, X, Z, W, cost, seen, next, dist } = n
    const snap = (p) => {
      let a = -1,
        best = Infinity
      const mid = idx(p.x, p.z)
      for (let j = -4; j <= 4; j++)
        for (let k = -4; k <= 4; k++) {
          const i = mid + j * W + k,
            d = (X(i) - p.x) ** 2 + (Z(i) - p.z) ** 2
          if (cost[i] && d < best) {
            a = i
            best = d
          }
        }
      return a
    }
    const a = snap(start),
      b = snap(end)
    if (a < 0 || b < 0) return []
    if (n.goal !== b) {
      n.goal = b
      n.queue = [[b]]
      n.cursor = 0
      next.fill(-1)
      seen.fill(0)
      dist.fill(2147483647)
      dist[b] = 0
    }
    const dir = [-W, 1, W, -1, -W + 1, -W - 1, W + 1, W - 1]
    while (!seen[a] && n.cursor < n.queue.length) {
      const bin = n.queue[n.cursor]
      if (!bin?.length) {
        n.cursor++
        continue
      }
      const i = bin.pop()
      if (seen[i]) continue
      seen[i] = 1
      for (let k = 0; k < 8; k++) {
        const j = i + dir[k]
        if (seen[j] || !cost[j]) continue
        if (k >= 4 && (!cost[i + (k < 6 ? -W : W)] || !cost[i + (k % 2 ? -1 : 1)])) continue
        const d = n.cursor + (k < 4 ? cost[j] : Math.round(cost[j] * Math.SQRT2))
        if (d >= dist[j]) continue
        next[j] = i
        dist[j] = d
        ;(n.queue[d] ??= []).push(j)
      }
    }
    if (!seen[a]) return []
    const path = []
    for (let i = a; i >= 0; i = next[i]) path.push([X(i), Z(i)])
    return path
  }
}
