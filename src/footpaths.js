import * as T from 'three'
import { N, W, roofLines, lakeDrive, southFork } from './map.js'
// Local campus road coordinates. Clip the samples to the walkable lane so a new
// bollard, service counter or planter will also affect the passing students.
export function footpaths(space) {
  const segments = []
  function add(number, points) {
    const path = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)))
    const count = Math.ceil(path.getLength() / 0.44)
    let start = 0
    function finish(end) {
      if (end - start < 35) return
      const length = (path.getLength() * (end - start)) / count,
        num = Math.min(number, Math.max(1, Math.round(length / 14)))
      const bounds = new T.Box3().setFromPoints(path.points).expandByScalar(3)
      segments.push({ path, bounds, length, num, start: start / count, span: (end - start) / count })
    }
    for (let j = 0; j <= count; j++) {
      const { x, z } = path.getPointAt(j / count)
      if (!space.clear(x, z, 0.87)) {
        finish(j - 1)
        start = j + 1
      }
    }
    finish(count)
  }
  for (const line of roofLines) add(4, line)
  add(3, [
    [466, -192],
    [475, -193],
    [480, -209],
    [482, -223],
    [482, -238],
  ])
  add(4, [
    [488, -218],
    [487, -184],
    [485, -165],
    [477, -145],
    [493, -149],
  ])
  add(3, [
    [437, -130],
    [440, -119],
    [437, -91],
    [432, -65],
    [422, -64],
  ])
  add(3, [
    [433, -43],
    [430, -70],
    [433, -87],
    [444, -88],
  ])
  add(3, [
    [516, -125],
    [508, -127],
    [497, -136],
    [486, -140],
  ])
  add(2, [
    [437, -31],
    [417, -32],
    [371, -30],
    [332, -29],
  ])
  for (const s of [-1, 1]) {
    add(4, [N(s * 14.45, 9), N(s * 14.45, 83), N(s * 14.45, 144), N(s * 14.45, 209)])
    add(2, [N(s * 3, 211), N(s * 33, 211), N(s * 69, 211)])
    add(2, [N(s * 68.7, 199), N(s * 68.7, 254), N(s * 68.7, 291)])
    add(2, [W(19, s * 3.7), W(84, s * 3.7), W(130, s * 3.7)])
  }
  add(2, [N(-69, 295), N(0, 295), N(67, 295)])
  add(2, [N(-44, 350), N(-32, 350), N(-28, 363)])
  add(3, [W(15, -128), W(16, -54), W(15, -9)])
  add(2, [W(21, -74), W(72, -74), W(119, -74)])
  add(2, [W(121, -54), W(121, -6), W(121, 93)])
  add(3, [W(9, 106), W(121, 109), W(202, 105)])
  add(2, [W(142, -3.62), W(188, -3.62), W(221, -3.62)])
  add(3, [
    [321, -347],
    [321, -273],
    [321, -231],
  ])
  add(2, [
    [323, -230],
    [382, -230],
    [432, -230],
  ])
  add(3, lakeDrive)
  add(3, southFork)
  return segments
}
