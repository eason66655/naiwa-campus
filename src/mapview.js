import {
  buildings,
  byId,
  courtRoof,
  stops,
  landmarks,
  academicStops,
  lifeStops,
  parcelStops,
  allFlights,
  escalator,
  bounds,
  roads,
  plazas,
  courts,
  track,
  fenceRuns,
  ponds,
  basins,
  paved,
  circleCenter,
  roofLines,
  extent,
  W,
  N,
  westAxis,
  northAxis,
  canal,
  sculpture,
} from './map.js'
import { stairs, amphitheatre } from './relief.js'
const tau = 2 * Math.PI
// Label centres on the 780 x 966 campus map. The lines start at actual door
// coordinates, with labels on opposite sides of the crowded west entrance.
const callouts = {
  innovate: [137, 137],
  office: [538, 141],
  westhall: [150, 241],
  gym: [540, 298],
  cnc: [93, 578],
  elect: [93, 686],
  auto: [122, 804],
  workshop: [216, 885],
  info: [244, 499],
  food3: [640, 714],
}
const districtPins = {
  water: [458, 627],
  clinic: [572, 538],
  mart: [484, 73],
  parcel: [697, 484],
  first: [306, 738],
  firstEast: [540, 789],
  foodDeck: [643, 685],
  second: [493, 704],
  third: [674, 131],
  fourth: [337, 160],
}
export function paint(el, p, yaw, route, target, won, big = false, bike = null, directory = false) {
  const c = el.getContext('2d'),
    w = el.width,
    h = el.height
  const district = big && directory === 'life'
  const s = district
    ? 1.46
    : big
      ? Math.min((w - 190) / (extent.right - extent.left), (h - 98) / (extent.bottom - extent.top))
      : w / 132
  const cx = district ? 374 : big ? (extent.left + extent.right) / 2 : p.x,
    cz = district ? -53 : big ? (extent.top + extent.bottom) / 2 : p.z
  const X = (x) => (x - cx) * s + w / 2,
    Z = (z) => (z - cz) * s + h / 2
  const circle = (x, z, r, col) => {
    c.fillStyle = col
    c.beginPath()
    c.arc(X(x), Z(z), r, 0, tau)
    c.fill()
  }
  const rect = (x, z, W, D, col, r = 0, a = 0) => {
    c.save()
    c.translate(X(x), Z(z))
    c.rotate(-a)
    c.fillStyle = col
    c.beginPath()
    c.roundRect((-W * s) / 2, (-D * s) / 2, W * s, D * s, r)
    c.fill()
    c.restore()
  }
  const line = (pts, col, thick) => {
    c.strokeStyle = col
    c.beginPath()
    for (let [x, z] of pts) c.lineTo(X(x), Z(z))
    c.lineWidth = thick
    c.stroke()
  }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.fillStyle = '#b0d6a1'
  c.fillRect(0, 0, w, h)
  for (let j = 0; j < 147; j++)
    circle(((j * 397) % 965) - 210, ((j * 373) % 1373) - 1000, 12 + (j % 25), j % 2 ? '#a1cb90' : '#a4cf9d')
  c.fillStyle = '#d1e6aa'
  c.beginPath()
  for (let [x, z] of bounds) c.lineTo(X(x), Z(z))
  c.closePath()
  c.fill()
  rect(...N(0, canal.z), 159, canal.d, '#6ac3d4', 1, northAxis)
  for (const [d, ...pts] of roads) line(pts, '#fff9db', d * s)
  for (const [x, z, w, d, a] of plazas) rect(x, z, w, d, '#fff6d9', 2, a)
  for (const a of courts) rect(...a, '#64b9be', 3)
  for (let side of [-1, 1]) {
    rect(...W(0, side * 13), 3.8, 3.2, '#e29b66', 3, westAxis)
    rect(...N(side * 21.1, 0), 4.9, 3.3, '#dfac76', 3, northAxis)
  }
  rect(...W(0, 3.1), 2.3, 12.19, '#a05743', 3, westAxis)
  rect(...N(0, 0), 16, 2, '#a05743', 4, northAxis)
  for (const [lo, hi] of [
    [7, 84],
    [102, 121],
    [137, 195],
  ])
    rect(...N(0, (lo + hi) / 2), 14.6, hi - lo, '#82b34f', 5, northAxis)
  circle(...sculpture, s * 3, '#f1ad39')
  for (const pond of ponds)
    rect(pond[0], pond[1], pond[2] * 2, pond[3] * 2, '#78cbde', Math.min(pond[2], pond[3]) * s)
  for (const [i, outline] of basins.entries()) {
    c.beginPath()
    for (const [x, z] of outline) c.lineTo(X(x), Z(z))
    c.closePath()
    c.fillStyle = i ? '#8abda7' : '#65bdbf'
    c.fill()
  }
  for (const [width, ...points] of paved) line(points, '#bac3bc', width * 0.72 * s)
  for (const linePts of roofLines) line(linePts, '#307e70', big ? 3.35 : 3.35 * s)
  circle(...circleCenter, 8 * s, '#6ca349')
  rect(track.x, track.z, track.w, track.d, '#e58568', track.w * 0.5 * s)
  for (const section of fenceRuns) line(section, '#2d6762', big ? 2 : 1.35)
  rect(track.x, track.z, track.w - 24, track.d - 24, '#94c881', track.w * 0.38 * s)
  for (const { start, end, z } of stairs) {
    rect((start + end) / 2, z, end - start, 4.6, '#fffce9')
    for (let x = start + 1; x < end; x += 3) rect(x, z, 0.85, 4.2, '#ad976b')
  }
  const { x: cx0, z: cz0, r: r0 } = amphitheatre
  for (let j = 0; j < 5; j++) {
    const r = r0 + j * 1.45
    line(
      Array.from({ length: 16 }, (_, i) => [
        cx0 - r * Math.cos((i * Math.PI) / 30),
        cz0 + r * Math.sin((i * Math.PI) / 30),
      ]),
      '#b58360',
      s * 0.59,
    )
  }
  rect((courtRoof.start + courtRoof.end) * 0.5, courtRoof.z, courtRoof.end - courtRoof.start, 3.64, '#b2593c', 1)
  for (const b of buildings) {
    rect(b.x, b.z, b.w + 7, b.d + 7, '#fff9da', 4, b.a)
    if (b.wings) {
      for (const [u, U, v, V, n] of b.wings)
        rect(...W((u + U) / 2, (v + V) / 2), U - u, V - v, n === 5 ? '#cd7050' : '#ec9463', 1, westAxis)
      rect(...W(192, 0), 6, 38, '#d5a27c', 1, westAxis)
      rect(...W(144, 5), 12, 10, '#c7a384', 1, westAxis)
      continue
    }
    rect(b.x, b.z + 2, b.w, b.d, '#ba886b', 3, b.a)
    rect(b.x, b.z, b.w, b.d, b.style === 'dorm' ? '#ffbb83' : b.style === 'food' ? '#ffdc72' : '#ed9969', 3, b.a)
    if (['auto', 'elect', 'cnc', 'info', 'westhall', 'office', 'workshop'].includes(b.id))
      rect(b.x, b.z, b.w - 18, b.d - 18, '#a8cf8c', 1, b.a)
    if (b.style === 'hall') {
      rect(b.x, b.z, b.w, b.d, '#b9624a', 3, b.a)
      rect(b.x + 7.5 * (b.c + b.s), b.z + 7.5 * (b.c - b.s), b.w - 15, b.d - 15, '#fed195', 2, b.a)
    }
  }
  for (const { b, width, run, landing, offset = 0 } of allFlights) {
    const d = (b.d + run + landing) / 2
    rect(b.x + b.s * d + b.c * offset, b.z + b.c * d - b.s * offset, width, run + landing, '#c6a591', 1, b.a)
  }
  rect(escalator.x, escalator.z + 9, 2.8, 18, '#248583', 1, 0)
  rect(escalator.x - 4, escalator.centre, 11, 4.9, '#248583', 1, 0)
  if (!big && p.z < -500) {
    const hall = byId.center
    c.font = 'bold 24px Microsoft YaHei'
    c.textAlign = 'center'
    c.fillStyle = '#683e29'
    c.fillText(hall.name, X(hall.x), Z(hall.z) + 8)
  }
  if (district) {
    c.font = 'bold 22px Microsoft YaHei'
    c.textAlign = 'center'
    c.fillStyle = '#684537'
    c.strokeStyle = '#fff6e1'
    c.lineWidth = 5
    c.fillStyle = '#316456'
    for (const [label, x, z] of [
      ['文化广场', 472, -140],
      ['田径场', 270, -239],
      ['宿舍内街', 422, -98],
    ]) {
      c.strokeText(label, X(x), Z(z))
      c.fillText(label, X(x), Z(z))
    }
  }
  if (!big && p.x > 300 && p.z > -330) {
    c.font = 'bold 25px Microsoft YaHei'
    c.textAlign = 'center'
    c.fillStyle = '#683e29'
    for (const b of buildings) {
      if (!/^d[1-5]$/.test(b.id) && b.id !== 'food1') continue
      const X0 = b.id === 'food1' ? b.x : b.x + b.s * 20
      c.fillText(b.id === 'food1' ? '三、四食堂' : b.name.slice(0, 2), X(X0), Z(b.z) + 9)
    }
  }
  if (!big) {
    c.font = 'bold 22px Microsoft YaHei'
    c.textAlign = 'center'
    c.lineWidth = 4
    c.strokeStyle = '#ffebcf'
    c.fillStyle = '#743f31'
    for (const id of academicStops) {
      const b = byId[id]
      if (Math.hypot(b.x - p.x, b.z - p.z) > 90) continue
      c.strokeText(b.name, X(b.x), Z(b.z) + 7)
      c.fillText(b.name, X(b.x), Z(b.z) + 7)
    }
  }
  if (big && !directory && target !== 'gym') {
    const gym = buildings.find((b) => b.id === 'gym')
    c.font = 'bold 21px Microsoft YaHei'
    c.textAlign = 'left'
    c.lineWidth = 6
    c.strokeStyle = '#fffce9'
    c.fillStyle = '#184b49'
    c.strokeText('体育馆', X(gym.x) + 18, Z(gym.z) + 4)
    c.fillText('体育馆', X(gym.x) + 18, Z(gym.z) + 4)
  }
  if (route.length) {
    line(route, '#fff9e8', big ? 10 : 9)
    c.setLineDash([9, 9])
    line(route, '#018d80', big ? 6 : 5)
    c.setLineDash([])
  }
  const pins = []
  if (!directory) {
    for (const a of [...lifeStops, ...parcelStops]) {
      if (a.id !== target && (big || !a.anchor || Math.hypot(a.x - p.x, a.z - p.z) > 61)) continue
      if (stops.some((v) => v.id === a.id) || landmarks.some((v) => v.id === a.id)) continue
      const hi = target === a.id
      circle(a.x, a.z, hi ? 15 : 8, '#fff8d7')
      circle(a.x, a.z, hi ? 11 : 6, hi ? '#ffb228' : '#007671')
    }
  }
  for (let a of district ? lifeStops : [...stops, ...landmarks]) {
    if (directory) {
      const pos = (district ? districtPins : callouts)[a.id]
      if (pos) {
        const [x, y] = pos
        const active = target === a.id || (a.id === 'parcel' && target === 'locker')
        const ink = active ? '#b8780a' : '#10645e'
        c.beginPath()
        c.moveTo(X(a.x), Z(a.z))
        c.lineTo(x, y)
        c.lineWidth = 7
        c.strokeStyle = '#fffef0'
        c.stroke()
        c.lineWidth = 3
        c.strokeStyle = ink
        c.stroke()
        circle(a.x, a.z, district ? 9 : 14, '#fffef0')
        circle(a.x, a.z, district ? 6 : 10, active ? '#ffb11b' : ink)
        pins.push({ id: a.id, name: a.name, left: (100 * x) / w, top: (100 * y) / h })
      } else if (district && a.icon === 'home') {
        const b = byId[a.id]
        pins.push({
          id: a.id,
          name: a.name.slice(0, -2),
          left: (100 * X(b.x)) / w,
          top: (100 * Z(b.z)) / h,
          house: true,
        })
      } else if (['north', 'library', 'track', 'gate'].includes(a.id)) {
        c.textAlign = a.id === 'library' ? 'left' : 'right'
        c.font = 'bold 21px Microsoft YaHei'
        c.lineWidth = 6
        c.strokeStyle = '#fffce9'
        c.fillStyle = '#346460'
        const x = X(a.x) + (a.id === 'library' ? 21 : -22)
        c.strokeText(a.name, x, Z(a.z) + 7)
        c.fillText(a.name, x, Z(a.z) + 7)
      }
      continue
    }
    if (academicStops.includes(a.id) && target !== a.id) continue
    if (a.id === 'court' && !big && target !== 'court') continue
    const hi = target === a.id
    const r = big ? 14 : hi ? 14 : 9
    circle(a.x, a.z, r + 4, '#ffffef')
    circle(a.x, a.z, r, hi ? '#ffbb2b' : won.includes(a.id) ? '#158b76' : '#255960')
    if (big && !academicStops.includes(a.id)) {
      c.font = 'bold 23px Microsoft YaHei'
      c.lineWidth = 7
      c.strokeStyle = '#fffce9'
      c.fillStyle = '#154450'
      const right = ['food', 'd3', 'd1', 'gallery', 'library', 'plaza'].includes(a.id)
      c.textAlign = right ? 'left' : 'right'
      const x = X(a.x) + (right ? 21 : -21),
        y = Z(a.z) + (a.id === 'plaza' ? -10 : a.id === 'd3' ? 9 : 8)
      const title = a.id === 'food' ? '一、二饭堂' : a.name
      c.strokeText(title, x, y)
      c.fillText(title, x, y)
    }
  }
  if (bike && !bike.riding && Math.hypot(p.x - bike.x, p.z - bike.z) * s > 26) {
    c.save()
    circle(bike.x, bike.z, 21, '#fff9e8')
    circle(bike.x, bike.z, 17, '#dc572b')
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = 'bold 25px Arial'
    c.fillText('9', X(bike.x), Z(bike.z) + 9)
    c.restore()
  }
  c.save()
  c.translate(X(p.x), Z(p.z))
  c.rotate(yaw)
  c.beginPath()
  c.moveTo(0, -24)
  c.lineTo(17, 17)
  c.lineTo(0, 11)
  c.lineTo(-17, 17)
  c.closePath()
  c.lineWidth = 6
  c.strokeStyle = '#fffdf0'
  c.stroke()
  c.fillStyle = '#047c8c'
  c.fill()
  c.restore()
  if (big) {
    const metres = district ? 50 : 200,
      width = metres * s
    c.save()
    c.translate(w - width - 40, h - 47)
    c.fillStyle = '#174953'
    c.textAlign = 'center'
    c.font = 'bold 21px Microsoft YaHei'
    c.fillText(metres + ' m', width / 2, -12)
    c.fillRect(0, 0, width, 5)
    for (const p of [0, 0.5, 1]) c.fillRect(width * p - 2, -4, 4, 13)
    c.restore()
  }
  return pins
}
export function roomMap(el, p, yaw, blocks, action, stalls, bedroom, visit) {
  const c = el.getContext('2d'),
    w = el.width,
    h = el.height
  const width = bedroom ? 12 : 24,
    depth = bedroom ? 12 : 23.5
  c.fillStyle = '#d4e4b8'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#ffefd4'
  c.fillRect(w * (bedroom ? 0.25 : 0.125), h * 0.075, w * (bedroom ? 0.5 : 0.75), h * 0.85)
  for (const b of blocks) {
    c.fillStyle = b.h > 4 ? '#718e89' : '#dea674'
    c.fillRect(
      w * (0.5 + (b.x - b.w) / width),
      h * (0.5 + (b.z - b.d) / depth),
      (w * b.w * 2) / width,
      (h * b.d * 2) / depth,
    )
  }
  c.fillStyle = '#10867e'
  c.fillRect(w * 0.355, h * 0.842, w * 0.29, 18)
  c.fillStyle = '#f9ad23'
  c.beginPath()
  for (const station of stalls || (visit ? [action, visit] : [action])) {
    c.beginPath()
    c.fillStyle = station === action ? '#f9ad23' : '#229488'
    c.arc(w * (0.5 + station.x / width), h * (0.5 + station.z / depth), station === action ? 13 : 8, 0, tau)
    c.fill()
  }
  c.translate(w * 0.5 + (p.x * w) / width, h * 0.5 + (p.z * h) / depth)
  c.rotate(yaw)
  c.fillStyle = '#174a5a'
  c.strokeStyle = 'white'
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(0, -22)
  c.lineTo(16, 16)
  c.lineTo(0, 11)
  c.lineTo(-16, 16)
  c.closePath()
  c.stroke()
  c.fill()
  c.resetTransform()
}
