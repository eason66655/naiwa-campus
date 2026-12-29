// Campus metres in the XZ plane. The axes of the two entrances are different.
// Positions estimated from the full campus reference, with the west gate as the origin.
export const half = Math.PI / 2,
  northAxis = 0.638,
  westAxis = 0.31
function frame(X, Z, a) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const f = (x, z) => [X + c * x + s * z, Z + c * z - s * x]
  f.local = (x, z) => [(x - X) * c - (z - Z) * s, (x - X) * s + (z - Z) * c]
  f.a = a
  return f
}
export const N = frame(100, -920, northAxis),
  W = frame(0, 0, westAxis)
const world = frame(0, 0, 0)
export const bounds = [
  W(-25, 217),
  W(-25, -159),
  W(110, -162),
  [133, -230],
  [160, -318],
  [202, -379],
  [214, -475],
  [228, -507],
  N(-171, 378),
  N(-176, 97),
  N(-137, 99),
  N(-137, 10),
  N(-52, 4),
  N(-52, -37),
  N(52, -37),
  N(52, 109),
  N(173, 149),
  N(173, 252),
  N(124, 354),
  [520, -596],
  [472, -492],
  [497, -339],
  [528, -276],
  [593, -236],
  [640, -142],
  [623, -49],
  [526, 12],
  [363, 67],
  W(168, 203),
  W(167, 275),
  W(2, 275),
]
const xs = bounds.map((p) => p[0]),
  zs = bounds.map((p) => p[1])
export const extent = {
  left: Math.min(...xs),
  right: Math.max(...xs),
  top: Math.min(...zs),
  bottom: Math.max(...zs),
}
export const spawn = N(-12, -16),
  northView = Math.PI - northAxis - 0.003
export const buildings = []
function add(f, id, name, u, v, w, d, n, dir, style, room) {
  const [x, z] = f(u, v),
    a = f.a + dir * half,
    s = Math.sin(a),
    c = Math.cos(a)
  const approach = d / 2 + (style === 'gym' ? 1.63 : id === 'auto' ? 4.1 : 2.6)
  buildings.push({
    id,
    name,
    x,
    z,
    w,
    d,
    n,
    a,
    s,
    c,
    style,
    room,
    W: Math.abs(c) * w + Math.abs(s) * d,
    D: Math.abs(s) * w + Math.abs(c) * d,
    door: [x + s * approach, z + c * approach],
  })
}
// Xiude: the low passage is on the left of the broad stair when arriving from the west.
add(W, 'teach', '修德楼', 184, 0, 76, 68, 5, -1, 'xiude', 'class')
const teach = buildings.at(-1)
teach.door = W(148, -3.6)
// Solid portions, in west gate coordinates. The court and passage are open to the rear lane.
teach.wings = [
  [150, 164, -38, -6, 5],
  [150, 164, 10, 38, 5],
  [164, 203, -38, -19, 5],
  [164, 203, 19, 38, 5],
  [203, 218, -38, -14, 3],
  [203, 218, 11, 38, 3],
]
export const xiudeSteps = { start: 138, end: 150, landing: 155, from: 0, to: 10, rise: 4.4, count: 28 }
export function xiudeHeight(x, z, smooth = false) {
  if (x < 127 || x > 161 || z < -51 || z > -28) return 0
  const [u, v] = W.local(x, z)
  const { start, end, landing, from, to, rise, count } = xiudeSteps
  if (u < start || u > landing || v < from || v > to) return 0
  const t = Math.min(1, (u - start) / (end - start))
  return rise * (smooth ? t : Math.min(count, Math.floor(t * count) + 1) / count)
}
export function xiudeCover(x, z, margin = 0) {
  if (x < 117 - margin || x > 230 + margin || z < -112 - margin || z > 0 + margin) return 0
  const [u, v] = W.local(x, z)
  if (u > 149 - margin && u < 164 + margin && v > -6 - margin && v < 10 + margin)
    return v > 0 && u < 155 ? 8.35 : 4.05
  if (u > 189 - margin && u < 195 + margin && Math.abs(v) < 19 + margin) return 4.05
  return 0
}
add(W, 'auto', '汽车实训楼', 78, 62, 68, 49, 5, 2, 'auto', 'studio')
add(W, 'elect', '电子实训楼', 76, -43, 44, 68, 5, -1, 'red', 'studio')
add(W, 'cnc', '数控实训楼', 76, -107, 44, 68, 5, -1, 'red', 'studio')
add(W, 'info', '电气技术学院', 167, -94, 50, 65, 5, -1, 'college', 'studio')
add(W, 'workshop', '强能楼', 70, 147, 81, 51, 9, 2, 'auto', 'studio')
// The registration map leaves the lane behind Xiude open and marks a staff residence east of 学四.
add(world, 'faculty', '教师公寓', 591.5, -145, 16, 14, 7, 2, 'dorm')
add(W, 'd8', '学八公寓', 230, 128, 53, 19, 9, 2, 'dorm', 'dorm')
add(W, 'd9', '学九公寓', 161, 143, 52, 19, 9, 2, 'dorm', 'dorm')
add(W, 'd10', '学十公寓', 96, 229, 69, 25, 9, 2, 'dorm', 'dorm')
add(world, 'food', '第一、第二饭堂', 351, 9, 56, 39, 3, 2, 'food', 'food')
add(world, 'd3', '学三公寓', 375, -64, 32, 82, 7, 1, 'dorm', 'dorm')
add(world, 'd2', '学二公寓', 391, -128, 32, 82, 7, 1, 'dorm', 'dorm')
add(world, 'd1', '学一公寓', 421, -190, 33, 82, 7, 1, 'dorm', 'dorm')
add(world, 'd5', '学五公寓', 490, -88, 32, 82, 7, -1, 'dorm', 'dorm')
add(world, 'd4', '学四公寓', 539, -151, 32, 82, 7, -1, 'dorm', 'dorm')
add(world, 'd6', '学六公寓', 538, -199, 19, 53, 9, -1, 'dorm', 'dorm')
add(world, 'd7', '学七公寓', 594, -110, 42, 18, 9, -1, 'dorm', 'dorm')
add(world, 'food1', '第三、第四饭堂', 480, -265, 62, 40, 3, 0, 'food', 'food')
add(world, 'food3', '生活超市', 426, -8, 32, 24, 2, 2, 'red', 'shop')
add(N, 'gym', '体育馆', 5, 351, 50, 64, 3, -1, 'gym', 'gym')
add(N, 'library', '图书馆', 0, 257, 93, 52, 8, 2, 'library', 'library')
add(N, 'westhall', '图文楼', -110, 202, 58, 49, 6, 1, 'college', 'studio')
add(N, 'office', '崇实楼', 115, 204, 44, 60, 6, -1, 'red', 'studio')
// The public entrance faces the library across the lane. The tall part backs onto the gym road.
add(N, 'center', '大礼堂', -109, 281, 78, 62, 3, 1, 'hall', 'hall')
add(N, 'innovate', '创新楼', -80, 47, 58, 44, 9, 1, 'red', 'studio')
// The hillside stairs approach the opposite end from the dormitory road.
export const entrances = [...buildings]
export const diningSteps = { width: 4, run: 5.78, landing: 3.15, rise: 4.42, steps: 17 }
// The second-floor stairs follow the long wall, rising west from the shop end.
const canteen = buildings.find((b) => b.id === 'food')
// Supermarket end. Measure along +Z from the lower comb to the east landing.
const liftX = canteen.x + canteen.w / 2 + 9.5
export const escalator = {
  x: liftX,
  z: canteen.z - 19,
  rise: 8.64,
  run: 15.48,
  flat: 0.99,
  steps: 36,
  wall: canteen.x + canteen.w / 2,
  centre: canteen.z,
}
export const terraceDoor = {
  ...canteen,
  a: half,
  c: 0,
  s: 1,
  navId: 'foodDeck',
  name: '三楼餐厅',
  diningName: '三楼餐厅',
  upstairs: true,
  floorHeight: escalator.rise,
  door: [escalator.wall + 2.1, escalator.centre],
}
export const eastStair = {
  id: 'food',
  x: canteen.x + canteen.w / 2 - diningSteps.landing - diningSteps.run - 1,
  z: canteen.z - canteen.d / 2 - 3.6,
  a: half,
  c: 0,
  s: 1,
  d: 0,
}
for (const v of [2.5, 7.5])
  entrances.push({
    ...teach,
    door: W(153, v),
    name: '修德楼二楼',
    secondary: true,
    upstairs: true,
    exitOffset: 2.66,
  })
for (const b of buildings) {
  if (b.id === 'workshop') b.door = W(70, 119.5)
  // Use one vertical section for the street facade, staircase, court and roofline.
  if (b.style === 'dorm') {
    const pitch = /^d[1-5]$/.test(b.id) ? 4.12 : 3.38
    b.floors = Array.from({ length: b.n }, (_, i) => ({ y: i ? 4 + (i - 1) * pitch : 0, h: i ? pitch : 4 }))
    b.eaves = 4 + (b.n - 1) * pitch
  }
  if (b.room === 'food') {
    const north = b.id === 'food1'
    if (north) {
      b.door = [b.x, b.z + b.d / 2 + 0.07]
      b.stepX = -(b.w - 10) / 2 + 2.43
    } else b.door = [b.x, b.z - b.d / 2 - 1.84]
    b.diningName = north ? '第三食堂' : '第一饭堂'
    b.upperName = north ? '第四食堂' : '第二饭堂'
    b.navId = north ? 'third' : 'first'
    const approach = b.d / 2 + 2.45
    entrances.push({
      ...b,
      navId: north ? 'fourth' : 'second',
      exitOffset: 0.38,
      name: b.upperName,
      diningName: b.upperName,
      secondary: true,
      upstairs: true,
      ...(north
        ? { door: [b.x + b.c * b.stepX + b.s * approach, b.z - b.s * b.stepX + b.c * approach] }
        : { a: half, c: 0, s: 1, door: [eastStair.x + 2.45, eastStair.z] }),
    })
    if (!north)
      entrances.push({
        ...b,
        a: half,
        c: 0,
        s: 1,
        w: b.d,
        d: b.w,
        secondary: true,
        navId: 'firstEast',
        door: [b.x + b.w / 2 + 1.84, b.z],
      })
  }
  if (!['d1', 'd2', 'd3'].includes(b.id)) continue
  b.rearDoor = true
  entrances.push({
    ...b,
    a: b.a + Math.PI,
    s: -b.s,
    c: -b.c,
    door: [2 * b.x - b.door[0], 2 * b.z - b.door[1]],
    secondary: true,
  })
}
export const byId = Object.fromEntries(buildings.map((b) => [b.id, b]))
// Storefronts are tied to a face of an existing building. Coordinates are measured
// in the wall's tangent frame, with +z pointing to the street.
function service(id, name, where, icon, house, side, along, distance, width) {
  const b = byId[house],
    a = b.a + side * half,
    s = Math.sin(a),
    c = Math.cos(a)
  const extent = (side % 2 ? b.w : b.d) / 2 - (house === 'food1' ? 3.56 : 0)
  const anchor = [b.x + s * extent + c * along, b.z + c * extent - s * along]
  const x = anchor[0] + s * distance,
    z = anchor[1] + c * distance
  return { id, name, where, icon, house, anchor, width, x, z, a, s, c, door: [x, z], task: '前往' + name }
}
export const services = {
  parcel: service('parcel', '快递站', '学四 · 停车场旁', 'parcel', 'd4', 1, -8, 3.5, 19.3),
  water: service('water', '饮用水站', '学三 · 东侧', 'drop', 'd3', 0, -11.77, 2.8, 7.25),
  clinic: service('clinic', '医务室', '学五 · 南侧', 'clinic', 'd5', 1, 16.72, 3.08, 12.4),
  mart: service('mart', '便利超市', '第三食堂 · 一楼', 'basket', 'food1', 0, -10.4, 3.11, 9.41),
}
entrances.push({ ...services.mart, room: 'shop', annex: true, secondary: true, exitOffset: 1.35 })
export const lifeStops = [
  ...Object.values(services),
  {
    id: 'foodDeck',
    name: '三楼餐厅',
    x: escalator.x,
    z: escalator.z - 1.35,
    a: Math.PI,
    where: '生活超市侧 · 直达扶梯',
    task: '到一饭外乘扶梯上三楼',
    icon: 'meal',
  },
  ...['first', 'firstEast', 'second', 'third', 'fourth'].map((id) => {
    const b = entrances.find((b) => b.navId === id)
    const [x, z] = b.door
    return {
      id,
      name: id === 'firstEast' ? '一饭侧门' : b.diningName,
      house: b.id,
      a: b.a,
      where:
        id === 'firstEast'
          ? '生活超市对面'
          : id === 'first'
            ? '学三内街 · 一楼'
            : id === 'second'
              ? '超市端 · 彩梯上楼'
              : '学一北面' + (b.upstairs ? ' · 楼上' : ' · 一楼'),
      x,
      z,
      task: '前往' + b.diningName,
      icon: 'meal',
    }
  }),
  ...buildings
    .filter((b) => /^d\d+$/.test(b.id))
    .map((b) => ({ id: b.id, name: b.name, icon: 'home', x: b.door[0], z: b.door[1], task: '前往' + b.name })),
]
export const parcelStops = [
  {
    id: 'locker',
    name: 'B 区取件柜',
    x: services.parcel.x + 6.19,
    z: services.parcel.z,
    icon: 'parcel',
    task: '到 B 区取快递',
  },
  { id: 'xia', name: '宿舍楼长小夏', x: 419.41, z: -60.16, icon: 'talk', task: '把包裹交给小夏' },
]
// Entrance flights use metres measured outwards from the facade. Keep them aligned
// with the same local coordinates used by the railings, physics and map.
export const flights = [
  { b: byId.gym, width: 14.9, run: 28 * 0.366, landing: 2.14, rise: 5.28, steps: 28 },
  { b: byId.library, width: 18, run: 10.8, landing: 4, rise: 4.32, steps: 24 },
  { b: byId.office, width: 12, run: 6.3, landing: 3.5, rise: 2.8, steps: 16 },
]
export const foodFlights = [
  { ...diningSteps, b: eastStair },
  { ...diningSteps, b: byId.food1, offset: byId.food1.stepX },
]
export const strongFlights = [
  { b: byId.workshop, width: 10.8, run: 3.78, landing: 2.74, rise: 1.5, steps: 9, openSide: 1 },
  { b: byId.workshop, offset: 6.75, width: 2.7, run: 7.8, landing: 2.74, rise: 1.5, ramp: true, openSide: -1 },
]
export const allFlights = [...flights, ...foodFlights, ...strongFlights]
export function stairLevel(x, z, smooth = false) {
  const group =
    z <= -570
      ? flights
      : x < 170 && z > 46 && z < 145
        ? strongFlights
        : x >= 315 && x <= 530 && z >= -250 && z <= 43
          ? foodFlights
          : null
  if (!group) return xiudeHeight(x, z, smooth)
  for (const { b, width, run, landing, rise, steps, offset = 0, ramp } of group) {
    const u = (x - b.x) * b.c - (z - b.z) * b.s - offset
    if (Math.abs(u) > width / 2) continue
    const v = (x - b.x) * b.s + (z - b.z) * b.c - b.d / 2
    if (v < 0 || v > run + landing) continue
    const t = Math.min(1, (run + landing - v) / run)
    return rise * (smooth || ramp ? t : Math.min(steps, Math.floor(t * steps) + 1) / steps)
  }
  return 0
}
export const roads = []
function lane(f, width, ...pts) {
  roads.push([width, ...pts.map((t) => f(...t))])
}
// Parallel approaches, the canal crossing, library forecourt and outer ring.
for (const s of [-1, 1]) {
  lane(N, 11, [s * 13, -22], [s * 13, 205], [s * 13, 220])
  lane(N, 10, [0, 210], [s * 69, 210], [s * 69, 294])
}
lane(N, 8, [-13, 47], [-42, 47], [-42, 81], [-125, 81])
lane(N, 9, [-67, 220], [-67, 129], [73, 129], [73, 175], [157, 175], [157, 236], [73, 236], [73, 220], [69, 220])
lane(N, 9, [-67, 129], [-67, 119], [-148, 119], [-148, 350], [-69, 350])
lane(N, 10, [-69, 350], [-69, 294], [69, 294], [69, 377], [56, 391], [0, 394])
lane(N, 8, [0, 394], [0, 382])
lane(N, 8, [-111, 350], [-111, 325])
// Sample the same centreline for the surface, navigation, minimap and roadside detail.
function smoothRoad(points) {
  const out = [points[0]]
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)],
      b = points[i],
      c = points[i + 1],
      d = points[Math.min(i + 2, points.length - 1)]
    const steps = Math.max(4, Math.ceil(Math.hypot(b[0] - c[0], b[1] - c[1]) / 4))
    for (let j = 1; j <= steps; j++) {
      const t = j / steps
      out.push(
        b.map(
          (v, k) =>
            v +
            0.5 *
              t *
              (c[k] - a[k] + t * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + t * (3 * v - 3 * c[k] + d[k] - a[k]))),
        ),
      )
    }
  }
  return out
}
// Hall service road, gym junction, water on both sides, then the courts and the dorm fork.
export const hallDrive = smoothRoad([
  N(-111, 350),
  N(-68, 350),
  N(-52, 353),
  N(-47, 365),
  N(-43, 386),
  N(-31, 394),
  N(0, 394),
])
export const lakeDrive = smoothRoad([
  N(0, 394),
  [348, -591],
  [361, -575],
  [371, -553],
  [390, -504],
  [395, -485],
  [390, -463],
  [378, -438],
  [360, -401],
  [357, -384],
  [362, -365],
  [371, -349],
  [397, -305],
  [416, -274],
  [435, -230],
])
// Both rooflines follow the same curve as the open lane. Distances are in game metres.
export const gallery = lakeDrive.filter(([, z]) => z >= -596 && z <= -458)
export const roofOffset = 5.03,
  roofHalf = 1.74
export function parallelPath(points, offset) {
  return points.map(([x, z], i) => {
    const [ax, az] = points[Math.max(i - 1, 0)],
      [bx, bz] = points[Math.min(i + 1, points.length - 1)]
    const k = offset / Math.hypot(bx - ax, bz - az)
    return [x + (bz - az) * k, z - (bx - ax) * k]
  })
}
export const roofLines = [-1, 1].map((s) => parallelPath(gallery, roofOffset * s))
const spans = roofLines.flatMap((line) =>
  line.slice(1).map(([x, z], i) => {
    const [a, b] = line[i],
      d = Math.hypot(x - a, z - b)
    return { x: (x + a) * 0.5, z: (z + b) * 0.5, u: (x - a) / d, v: (z - b) / d, half: d / 2 }
  }),
)
const roofX = roofLines.flat().map((p) => p[0]),
  roofZ = roofLines.flat().map((p) => p[1])
const left = Math.min(...roofX) - roofHalf,
  right = Math.max(...roofX) + roofHalf,
  top = Math.min(...roofZ) - roofHalf,
  bottom = Math.max(...roofZ) + roofHalf
export function nearGallery(x, z, margin = 0) {
  return x >= left - margin && x <= right + margin && z >= top - margin && z <= bottom + margin
}
export const courtRoof = { start: 434, end: 498, z: -159.4, y: 9.92, half: 1.7 }
export function underArcade(x, z, margin = 0) {
  return (
    x > courtRoof.start - margin &&
    x < courtRoof.end + margin &&
    Math.abs(z - courtRoof.z) < courtRoof.half + margin
  )
}
export function underHallAwning(x, z, margin = 0) {
  const b = byId.center,
    dx = x - b.x,
    dz = z - b.z
  const side = dx * b.c - dz * b.s,
    depth = dx * b.s + dz * b.c - b.d / 2
  return Math.abs(side) < 22.1 + margin && depth > -margin && depth < 4.23 + margin
}
const awnings = Object.values(services)
export function entryRoof(x, z, pad = 0) {
  const b = byId.workshop
  if (within(x, z, b.x + b.s * (b.d / 2 + 1.81), b.z + b.c * (b.d / 2 + 1.81), 11.32, 3.81, b.a, pad)) return 5.34
  if (within(x, z, eastStair.x + 3.31, eastStair.z, 10, 5.6, 0, pad)) return 8.29
  return 0
}
export function underShop(x, z, extra = 0) {
  const dx = x - canteen.x,
    dz = z - canteen.z
  if (
    (Math.abs(dx) < 5.9 + extra && Math.abs(dz + canteen.d / 2 + 2.12) < 2.17 + extra) ||
    (Math.abs(dz) < 5.9 + extra && Math.abs(dx - canteen.w / 2 - 2.12) < 2.17 + extra)
  )
    return true
  // The canteen portico covers all three front bays, including the recessed shop.
  const hall = byId.food1
  if (
    Math.abs(x - hall.x) < 19.2 + extra &&
    z > hall.z + hall.d / 2 - 3.58 - extra &&
    z < hall.z + hall.d / 2 + 1.65 + extra
  )
    return true
  if (x < 400 - extra || x > 545 + extra || z < -246 - extra || z > -46 + extra) return false
  for (const { anchor, s, c, width } of awnings) {
    const u = x - anchor[0],
      v = z - anchor[1],
      d = u * s + v * c
    if (Math.abs(u * c - v * s) < width * 0.5 + 0.15 + extra && d > -extra && d < 2.6 + extra) return true
  }
  return false
}
export function sheltered(x, z, extra = 0) {
  if (entryRoof(x, z, extra)) return true
  if (underShop(x, z, extra)) return true
  if (xiudeCover(x, z, extra)) return true
  if (underArcade(x, z, extra) || underHallAwning(x, z, extra)) return true
  if (!nearGallery(x, z, extra)) return false
  // Test in the tangent frame of each bay. Slight overlap seals the joins at bends.
  for (const seg of spans) {
    const u = x - seg.x,
      v = z - seg.z
    if (
      Math.abs(u * seg.u + v * seg.v) < seg.half + 0.082 + extra &&
      Math.abs(u * seg.v - v * seg.u) < roofHalf + extra
    )
      return true
  }
  return false
}
export const circleCenter = [302, -139]
export const southFork = smoothRoad([
  [435, -230],
  [385, -230],
  [360, -223],
  [346, -202],
  [325, -171],
  [318, -159],
  [302, -153],
])
export const dormDrive = smoothRoad([
  [435, -230],
  [477, -230],
  [528, -230],
  [573, -219],
  [591, -181],
  [611, -150],
  [618, -117],
  [609, -82],
  [566, -62],
])
export const circleLane = Array.from({ length: 49 }, (_, i) => [
  302 + 14 * Math.sin((i * Math.PI) / 24),
  -139 - 14 * Math.cos((i * Math.PI) / 24),
])
export const paved = [
  [10, ...hallDrive],
  [10, ...lakeDrive],
  [10, ...southFork],
  [10, ...dormDrive],
  [10, ...circleLane],
]
roads.push(...paved)
for (const line of roofLines) roads.push([3.21, ...line])
lane(
  world,
  10,
  [371, -349],
  [334, -357],
  [230, -357],
  [202, -359],
  [179, -309],
  [155, -211],
  [179, -171],
  [224, -154],
  [268, -149],
  [288, -139],
)
lane(world, 7, [371, -349], [339, -349], [321, -349], [321, -222], [354, -218])
lane(world, 6, [321, -306], [397, -305])
lane(world, 6, [321, -269], [416, -269])
lane(world, 6, [321, -231], [435, -230])
lane(world, 8, [179, -171], [188, -195], [211, -195], [211, -324], [202, -359])
// West gate, academic courtyards and central square.
lane(W, 18, [-24, 0], [136, 0])
lane(
  W,
  11,
  [17, 189],
  [17, 100],
  [17, 0],
  [17, -74],
  [17, -139],
  [121, -139],
  [121, -55],
  [121, 0],
  [121, 109],
  [121, 184],
  [17, 189],
)
lane(W, 10, [17, -74], [121, -74])
lane(W, 11, [121, -55], [226, -55], [226, 0], [226, 49], [121, 49])
export const labRoad = [
  [17, 99],
  [26, 99],
  [35, 101],
  [43, 104],
  [54, 105.5],
  [88, 105.5],
  [106, 104],
  [121, 99],
]
lane(W, 10, ...labRoad, [210, 105], [270, 90])
lane(W, 9, [121, 99], [121, 184], [195, 183], [261, 153], [270, 90], [270, 25])
lane(W, 10, [17, 189], [17, 254], [151, 254], [151, 183])
lane(world, 10, W(226, -55), [268, -149])
lane(world, 12, [302, -125], [297, -107], [272, -72], [270, -29], W(270, 90))
lane(world, 10, W(226, 0), [272, -72], [336, -100])
lane(
  world,
  8,
  W(226, 49),
  [270, -29],
  [302, -29],
  [302, 41],
  [396, 41],
  [452, 13],
  [544, -19],
  [566, -62],
  [555, -118],
  [502, -118],
  [486, -127],
  [482, -143],
)
// Two offset pedestrian streets meet at the amphitheatre. The motor road passes the canteen.
lane(world, 9, [302, -29], [419, -32], [440, -34], [505, -53], [566, -62])
lane(world, 10, [325, -171], [346, -161], [440, -161], [482, -161])
lane(world, 8, [309, -145], [336, -97], [417, -97], [440, -97])
lane(world, 8, [302, -29], [336, -97])
lane(
  world,
  10,
  [482, -230],
  [482, -165],
  [474, -143],
  [460, -130],
  [440, -113],
  [440, -83],
  [433, -56],
  [432, -34],
)
lane(world, 6, [437, -129], [444, -129], [459, -138], [476, -143], [491, -151])
lane(world, 7, [483, -204], [506, -180], [570, -179], [586, -174], [590, -164])
export const sculpture = [270, -82]
export const plazas = [
  [537, -127.2, 46, 16.2, 0],
  [506.6, -61.1, 20.4, 22, 0],
  [...W(65, 0), 168, 38, westAxis],
  [...W(141, 0), 46, 63, westAxis],
  [270, -82, 65, 64, 0],
  [300, 7, 62, 25, 0],
  [...N(0, 201), 134, 60, northAxis],
  [...N(0, -16), 70, 33, northAxis],
  [...N(0, 394), 81, 22, northAxis],
  [...N(0, 299), 125, 25, northAxis],
  [...N(-63, 276), 31, 64, northAxis],
  [480, -239.5, 62, 11, 0],
  [481, -192, 38, 64, 0],
  [466, -139, 68, 46, 0],
  [440, -108, 18, 44, 0],
  [433, -65, 32, 66, 0],
  [444, -116, 24, 20, 0],
  [351, -18, 60, 15.5, 0],
  [393, -3.5, 30, 36, 0],
  [...W(70, 115.8), 82, 11.6, westAxis],
  [...W(28, 116), 19, 18, westAxis],
  [252, -156, 53, 21, 0],
]
export const track = { x: 266, z: -260, w: 100, d: 180 }
// Openings at the straights, both ends and the diagonal approaches. Shared by radar and 3D.
export const fenceRuns = []
for (const sign of [-1, 1]) {
  const { x, z } = track,
    r = 50.6
  for (const dir of [-1, 1]) {
    fenceRuns.push(Array.from({ length: 10 }, (_, i) => [x + sign * r, z + dir * (3.6 + (i * 36.4) / 9)]))
  }
  for (const [a, b] of [
    [-90, -51],
    [-42, -5],
    [5, 42],
    [51, 90],
  ]) {
    fenceRuns.push(
      Array.from({ length: 10 }, (_, i) => {
        const t = ((a + ((b - a) * i) / 9) * Math.PI) / 180
        return [x + r * Math.sin(t), z + sign * (40 + r * Math.cos(t))]
      }),
    )
  }
}
export const courts = []
function bank(x, z, cols, rows) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) courts.push([x + i * 17, z + j * 31, 15, 28])
}
bank(259, -380, 5, 1)
bank(292, -412, 3, 1)
bank(308, -444, 3, 1)
bank(336, -476, 1, 1)
bank(335, -328, 2, 1)
bank(335, -288, 3, 1)
bank(335, -250, 3, 1)
bank(190, -245, 1, 2)
bank(193, -276, 1, 1)
export const ponds = [
  [393, -371, 14, 18],
  [451, -337, 39, 21],
]
// Share the embankment outline between the depressed terrain, map and collision.
export const bankOffset = roofOffset + roofHalf + 0.5
export const lakeshore = parallelPath(gallery, -bankOffset).slice(1, 39)
export const westPond = [
  ...lakeshore,
  [365, -468],
  [348, -493],
  [333, -505],
  [319, -513],
  [303, -509],
  [290, -510],
  [276, -528],
  [273, -542],
  [284, -551],
]
export const marshBank = parallelPath(gallery, bankOffset).slice(2, 39)
export const eastMarsh = [
  ...marshBank,
  [424, -470],
  [449, -481],
  [455, -511],
  [473, -558],
  [464, -603],
  [432, -629],
  [411, -636],
  [389, -627],
  [378, -612],
]
export const basins = [westPond, eastMarsh]
export function pondCrossing(z, outline = westPond) {
  const xs = []
  for (let i = 0; i < outline.length; i++) {
    const [x1, z1] = outline[i],
      [x2, z2] = outline[(i + 1) % outline.length]
    if (z1 > z !== z2 > z) xs.push(x1 + ((x2 - x1) * (z - z1)) / (z2 - z1))
  }
  return xs.sort((a, b) => a - b)
}
export const canal = { z: 93, d: 13 }
export const stops = [
  ['north', '北门广场', ...spawn, 'flag', '先跟志愿者打招呼'],
  ['library', '图书馆', ...byId.library.door, 'book', '读完一本书'],
  ['track', '田径场', track.x, track.z + 80, 'run', '完成跑道挑战'],
  ['d3', '学生公寓', ...byId.d3.door, 'home', '在公寓休息片刻'],
  ['food', '第一、第二饭堂', ...byId.food.door, 'meal', '在饭堂点餐'],
  ['plaza', '齿轮雕塑', sculpture[0], sculpture[1] + 3.2, 'spark', '点亮金色齿轮'],
  ['teach', '修德楼', ...byId.teach.door, 'school', '到教室上一堂课'],
  ['gate', '西门广场', ...W(-11, 0), 'flag', '看一看校园西门'],
].map(([id, name, x, z, icon, task]) => ({ id, name, x, z, icon, task }))
export const academicStops = [
  'innovate',
  'office',
  'westhall',
  'gym',
  'auto',
  'elect',
  'cnc',
  'info',
  'workshop',
  'food3',
]
export const landmarks = ['center', 'd1', ...academicStops].map((id) => ({
  id,
  x: byId[id].door[0],
  z: byId[id].door[1],
  name: byId[id].name,
  task: '前往' + byId[id].name,
}))
const [gx, gz] = gallery[Math.floor(gallery.length * 0.45)]
landmarks.push({ id: 'gallery', x: gx, z: gz, name: '体育馆长廊', task: '前往体育馆长廊' })
landmarks.push({ id: 'court', x: 473, z: -143, name: '文化广场', task: '前往文化广场' })
export const stop = (id) =>
  stops.find((s) => s.id === id) ??
  landmarks.find((s) => s.id === id) ??
  lifeStops.find((s) => s.id === id) ??
  parcelStops.find((s) => s.id === id)
export function inside(x, z) {
  let ok = false
  for (let i = 0, j = bounds.length - 1; i < bounds.length; j = i++) {
    const [a, b] = bounds[i],
      [c, d] = bounds[j]
    if (z > b != z > d && x < ((c - a) * (z - b)) / (d - b) + a) ok = !ok
  }
  return ok
}
export const near = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
export function within(x, z, X, Z, w, d, a = 0, extra = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  return Math.abs((x - X) * c - (z - Z) * s) < w / 2 + extra && Math.abs((z - Z) * c + (x - X) * s) < d / 2 + extra
}
export function region(p) {
  for (const s of Object.values(services)) if (near(s, p) < 4.2) return s.name
  for (const b of entrances)
    if (b.diningName && Math.hypot(p.x - b.door[0], p.z - b.door[1]) < 3.1) return b.diningName
  const { x, z } = p,
    b = buildings.find((b) => within(x, z, b.x, b.z, b.w, b.d, b.a, 4))
  if (b) return b.name
  if (within(x, z, ...W(70, 113), 81, 15, westAxis)) return '强能楼前'
  if (x >= 322 && x <= 401 && z >= -25 && z <= -10) return '第一饭堂前广场'
  const [u, v] = N.local(x, z)
  if (v < 199 && Math.abs(u) < 76) return v < 42 ? '北门广场' : v < 112 ? '北门林荫道' : '图书馆大道'
  if (z < -451 && z > -607 && x > 320 && gallery.some(([u, v]) => Math.hypot(u - x, v - z) < 9.4))
    return '体育馆长廊'
  if (near(p, stop('center')) < 48) return '大礼堂'
  if (near(p, byId.gym) < 52) return '体育馆'
  if (Math.hypot(x - 302, z + 139) < 21) return '操场南环岛'
  if (z > -465 && z < -232 && x >= 346 && x < 438) return '球场东侧校道'
  if (x > 324 && z >= -598 && z < -465) return '湖畔弯道'
  if (z < -594) return '图书馆片区'
  if (z < -485) return '湖畔绿道'
  if (within(x, z, track.x, track.z, track.w, track.d, 0, 2)) return '田径场'
  if ((z < -240 && x < 440) || (z < -156 && x > 154 && x < 351)) return '运动区'
  if (x > 442 && x < 516 && z < -218 && z > -246) return '第三食堂前广场'
  if (x >= 432 && x <= 499 && z >= -161 && z <= -116) return '文化广场'
  if ((x >= 460 && x <= 502 && z > -225 && z < -161) || (x >= 414 && x < 452 && z > -116 && z < -31))
    return '宿舍内街'
  if (x > 317) return '学生生活区'
  if (near(p, stop('plaza')) < 40) return '齿轮雕塑'
  if (x < 36 && Math.abs(W.local(x, z)[1]) < 25) return '西门广场'
  return '教学实训区'
}
