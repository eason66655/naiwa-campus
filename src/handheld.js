import * as T from 'three'
import { Kit } from './art.js'

function packageModel() {
  const box = new T.Group(),
    k = new Kit(box)
  box.name = '小夏的包裹'
  k.box(0, 0, 0, 0.563, 0.329, 0.36, 0xd99548)
  k.box(0, 0.15, 0, 0.575, 0.04, 0.367, 0xeda95a)
  k.box(0, 0.17, 0, 0.569, 0.007, 0.079, 0xffce80)
  k.box(0, 0.173, 0, 0.069, 0.007, 0.378, 0xffe1a1)
  for (const side of [-1, 1]) {
    k.box(0, 0, 0.181 * side, 0.069, 0.338, 0.008, 0xfee4aa)
    k.sign(
      0.149 * side,
      0.031,
      0.187 * side,
      0.19,
      0.1,
      'B-07',
      '#205571',
      '#fffbeb',
      undefined,
      false,
      side < 0 ? Math.PI : 0,
    )
    k.box(-0.149 * side, 0.07, 0.184 * side, 0.154, 0.07, 0.009, 0x2283a7)
    k.box(-0.176 * side, -0.014, 0.184 * side, 0.1, 0.012, 0.009, 0x75402b)
    k.box(-0.149 * side, -0.048, 0.184 * side, 0.154, 0.012, 0.009, 0x75402b)
    k.box(0.283 * side, 0, 0, 0.009, 0.328, 0.081, 0xf2ce8b)
  }
  k.flush()
  const belts = new T.Group(),
    rope = new Kit(belts)
  box.add(belts)
  for (const side of [-1, 1]) {
    rope.box(side * 0.181, 0.179, 0, 0.034, 0.012, 0.396, 0x274352)
    rope.box(side * 0.181, 0, 0.194, 0.034, 0.364, 0.014, 0x183e44)
    rope.box(side * 0.181, 0, -0.194, 0.034, 0.364, 0.014, 0x183e44)
    rope.box(side * 0.181, 0.022, -0.204, 0.055, 0.052, 0.017, 0xe4c177)
    rope.beam([side * 0.182, -0.176, -0.168], [side * 0.179, -0.228, 0.034], 0.027, 0x324654)
  }
  rope.box(0, -0.181, 0, 0.49, 0.04, 0.414, 0x384953)
  rope.flush()
  return { box, belts }
}
function cupModel() {
  const cup = new T.Group(),
    k = new Kit(cup)
  cup.name = '随行杯'
  k.cyl(0, 0, 0, 0.236, 0.325, 0.236, 0x46aab5)
  k.cyl(0, 0.018, 0, 0.24, 0.167, 0.24, 0xfff4ce)
  k.ball(0, 0.012, 0.119, 0.112, 0.116, 0.012, 0xffbc24)
  k.cyl(0, 0.164, 0, 0.256, 0.043, 0.256, 0xffffec)
  k.cyl(0, 0.188, 0, 0.206, 0.024, 0.206, 0xffd880)
  k.beam([0, 0.17, 0], [0, 0.308, -0.038], 0.026, 0xff7944)
  k.beam([0, 0.308, -0.038], [0, 0.345, -0.155], 0.026, 0xff7944)
  k.flush()
  return cup
}
export function handheld(parent) {
  const { box, belts } = packageModel(),
    cup = cupModel()
  const palms = [new T.Vector3(), new T.Vector3()]
  parent.add(box, cup)
  return {
    box,
    cup,
    belts,
    update(m, carry, rack) {
      const drink = m.action === 'drink'
      cup.visible = drink
      box.visible = carry && !m.action
      if (!box.visible && !drink) return
      if (box.parent !== (rack || parent)) (rack || parent).add(box)
      belts.visible = !!rack
      if (rack) {
        box.position.set(0, 1.055, -0.886)
        box.rotation.set(0, 0, 0)
        return
      }
      const prop = drink ? cup : box
      if (drink) {
        const lift = (Math.sin(m.t * 5.15) + 1) * 0.5
        prop.position.set(0, 1.025 + lift * 0.141, 0.512 - 0.049 * lift)
        prop.rotation.set(-0.08 * lift, 0, 0)
      } else {
        m.action = 'carry'
        const sway = Math.cos(m.cycle * Math.PI * 2) * m.walk
        prop.position.set(
          0.029 * sway,
          1.023 + 0.018 * Math.sin(m.t * 2.61) + m.walk * (0.045 * sway * sway - 0.053) - m.land * 0.112,
          0.555 + m.walk * 0.065,
        )
        prop.rotation.set(-0.055 - 0.085 * m.air, 0.062 * sway, 0.052 * sway - 0.074 * m.turn)
      }
      for (const [i, s] of [
        [0, -1],
        [1, 1],
      ]) {
        prop.localToWorld(palms[i].set(s * (drink ? 0.132 : 0.289), drink ? 0.01 : -0.042, drink ? 0.018 : 0))
      }
      m.hands = palms
    },
  }
}
