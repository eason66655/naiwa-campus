import { elevation, walkingLevel, stairs } from '../src/relief.js'
import assert from 'node:assert/strict'
import {
  entrances,
  region,
  stop,
  sheltered,
  buildings,
  byId,
  academicStops,
  canal,
  flights,
  strongFlights,
  stairLevel,
  spawn,
  stops,
  inside,
  roads,
  within,
  track,
  courts,
  W,
  N,
  extent,
} from '../src/map.js'
import { Space } from '../src/physics.js'
const world = new Space(true),
  start = { x: spawn[0], z: spawn[1] }
assert.equal(region(stop('court')), '文化广场')
const dining = byId.food
assert(stop('first').z < dining.z - dining.d / 2 && stop('firstEast').x > dining.x + dining.w / 2)
for (const id of ['first', 'firstEast', 'second']) {
  const b = entrances.find((e) => e.navId === id)
  assert.equal(b.id, 'food')
  assert.equal(region(stop(id)), b.diningName)
  assert(sheltered(...b.door))
  assert.equal(stairLevel(...b.door), id === 'second' ? 4.42 : 0)
}
const ramp = strongFlights[1]
assert(Math.abs(stairLevel(...W(70 - ramp.offset, 121.5 - ramp.landing - ramp.run / 2)) - ramp.rise / 2) < 0.001)
for (let u = 0; u <= ramp.offset; u += 0.05) {
  const p = W(70 - u, 119.77)
  assert(world.clear(...p) && Math.abs(stairLevel(...p) - ramp.rise) < 0.001, 'ramp to steps ' + u)
}
const innovation = byId.innovate
assert(N.local(innovation.x, innovation.z)[1] + innovation.w / 2 < canal.z - canal.d / 2)
for (const id of academicStops) {
  const { x, z } = stop(id)
  assert(byId[id].room, id + ' has no room')
  assert.deepEqual([x, z], byId[id].door)
}
for (const { b, rise, landing, run, steps } of [...flights, strongFlights[0]]) {
  assert(Math.abs(walkingLevel(...b.door) - rise) < 1e-6)
  for (let j = 0; j < steps; j++) {
    const d = b.d / 2 + landing + run * (1 - (j + 0.5) / steps)
    const y = walkingLevel(b.x + b.s * d, b.z + b.c * d)
    assert(Math.abs(y - (rise * (j + 1)) / steps) < 1e-6, b.id + ' step ' + j)
  }
}
// The hall faces the library across the north campus lane, not the rear service road.
const hall = byId.center,
  [u, v] = N.local(...hall.door)
assert.equal(hall.room, 'hall')
assert.equal(region(stop('center')), '大礼堂')
assert(u < -69 && u > N.local(hall.x, hall.z)[0])
assert(Math.abs(v - N.local(byId.library.x, byId.library.z)[1]) < byId.library.d / 2)
assert.deepEqual([stop('center').x, stop('center').z], hall.door)
assert.equal(region(stop('plaza')), '齿轮雕塑')
assert.equal(region({ x: 482, z: -195 }), '宿舍内街')
assert.equal(region({ x: 482, z: -224 }), '第三食堂前广场')
assert(sheltered(479, -159.4) && !sheltered(479, -152))
for (const [angle, count] of [
  [0.07, 12],
  [Math.PI / 4, 6],
  [1.49, 12],
]) {
  const heights = new Set()
  for (let step = 0; step < 12; step++) {
    const r = 13.75 + step * 0.5
    heights.add(walkingLevel(473 - r * Math.cos(angle), -143 + r * Math.sin(angle)))
  }
  assert.equal(heights.size, count)
}
const rects = [
  ...buildings,
  { ...track, id: 'track', a: 0 },
  ...courts.map(([x, z, w, d], i) => ({ x, z, w, d, id: 'court' + i, a: 0 })),
]
for (const r of rects) {
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      const X = r.x + (Math.cos(r.a) * u * r.w) / 2 + (Math.sin(r.a) * v * r.d) / 2,
        Z = r.z - (Math.sin(r.a) * u * r.w) / 2 + (Math.cos(r.a) * v * r.d) / 2
      assert(Math.abs(elevation(X, Z) - elevation(r.x, r.z)) < 0.001, 'nonlevel foundation ' + r.id)
      assert(inside(X, Z), 'corner outside ' + r.id)
      for (const b of rects)
        if (r !== b) assert(!within(X, Z, b.x, b.z, b.w, b.d, b.a, 0.5), r.id + ' overlaps ' + b.id)
    }
  if (r.door) {
    const [x, z] = r.door
    assert(world.clear(x, z) && world.route(start, { x, z }).length, r.id + ' unreachable')
  }
}
for (const b of entrances) {
  assert(Math.abs(elevation(...b.door) - elevation(b.x, b.z)) < 0.001, 'door height ' + b.id)
}
for (const { start, end, z } of stairs) {
  const h = walkingLevel(start - 1, z)
  assert(walkingLevel(end, z) > h + 3)
  for (let x = start; x <= end; x += 0.1)
    assert(Math.abs(walkingLevel(x, z) - walkingLevel(x - 0.1, z)) < 0.34, 'high step ' + x)
}
assert(elevation(350, -161) > elevation(320, -161) + 5)
assert(elevation(440, -130) > elevation(473, -143) + 2)
assert(elevation(417, -65) > elevation(417, -191) + 2)
assert(elevation(417, 10) < elevation(417, -65) - 0.9)
for (const s of stops) assert(world.route(start, s).length, s.id)
for (const [w, ...path] of roads)
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1],
      [x, z] = path[i]
    for (let j = 0; j <= 100; j++) {
      const X = a + ((x - a) * j) / 100,
        Z = b + ((z - b) * j) / 100
      assert(inside(X, Z), 'road outside campus')
      for (const r of rects) assert(!within(X, Z, r.x, r.z, r.w, r.d, r.a, w / 2 + 0.15), 'road overlaps ' + r.id)
    }
  }
const [x, z] = W(16, 24),
  wall = { x, z }
const [wx, wz] = W(185, 24)
world.move(wall, wx - x, wz - z)
assert(Math.abs(W.local(wall.x, wall.z)[0] - 149.38) < 0.2)
assert(world.clear(...W(152, 5)) && !world.clear(...W(146, 5)), 'middle railing ends at the landing')
for (const id of ['d1', 'd2', 'd3', 'd4', 'd5']) {
  const { floors, eaves } = byId[id]
  assert.equal(floors.length, 7)
  assert(eaves > 28 && eaves < 30)
  assert(floors.every(({ y, h }, i) => Math.abs(y + h - (floors[i + 1]?.y ?? eaves)) < 1e-6))
}
for (const side of [2.5, 7.5]) {
  const heights = new Set()
  for (let i = 0; i < 28; i++) {
    const p = W(138 + (12 * (i + 0.5)) / 28, side)
    assert(world.clear(...p))
    heights.add(walkingLevel(...p))
  }
  assert.equal(heights.size, 28)
  assert.equal(walkingLevel(...W(152, side)), 4.4)
}
for (let u = 137; u <= 222; u += 0.25) assert(world.clear(...W(u, -3.6)), 'Xiude passage at ' + u)
assert(1000 < extent.bottom - extent.top)
assert(Math.hypot(...byId.library.door.map((a, j) => a - N(0, 0)[j])) > 195)
console.log(
  'Passed',
  buildings.length,
  'buildings,',
  entrances.length,
  'entrances,',
  courts.length,
  'courts,',
  stops.length,
  'destinations, full lane widths and angled collisions',
)
