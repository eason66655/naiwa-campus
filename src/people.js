import { umbrellas } from './umbrellas.js'
import * as T from 'three'
import { elevation } from './relief.js'
import { Kit, rand, pick } from './art.js'
import { near, N, W, sheltered } from './map.js'
import { passingStudents } from './walkers.js'
const profiles = [
  [
    ...N(-13.26, -10.51),
    '小穗',
    '迎新志愿者',
    '奶娃，欢迎来北校区！这里是北门。沿着校名墙右边的路直走，穿过绿化带旁的小桥，就到图书馆啦。每到一处记得打开手册，今天要集齐八枚印章。',
    0xe54826,
  ],
  [
    ...W(136, -8.5),
    '阿程',
    '机电社成员',
    '台阶左边可以穿到内院。想上课的话，楼下和大台阶上面都有入口。',
    0x1f8796,
  ],
  [
    278,
    -73,
    '小麦',
    '摄影社成员',
    '我最喜欢在齿轮雕塑旁等日落。两道金色的轮圈和远处的屋顶，刚好能放在同一个取景框里。',
    0xff993b,
  ],
  [343, -18, '阿欣', '美食社成员', '一饭两边都能进。走彩梯去二饭，想吃煲仔饭就到生活超市对面，坐扶梯直上三楼！', 0xd54561],
  [
    418.96,
    -58.26,
    '小夏',
    '宿舍楼长',
    '学三就在这儿。往北走，经过学五和学二，顺着弧形台阶下去就是文化广场。',
    0x168672,
  ],
  [
    258,
    -167,
    '嘉树',
    '田径队队员',
    '跑道上的旗标是一组接力点。到起点按 E 开跑，按住 Shift 冲刺，记得按顺序经过每一站。',
    0x296dc0,
  ],
  [
    378,
    -450,
    '阿沐',
    '自然社成员',
    '沿两侧有顶棚的长廊往南，过篮球场左转去宿舍，右转经过操场南环岛去教学区。下雨时可以走在棚下。',
    0xeca532,
  ],
  [
    ...N(14.8, 213),
    '小书',
    '图书馆志愿者',
    '想借书就去正门里面的服务台。今天给你留了一本关于机械的小书。',
    0x2f8089,
  ],
]
export function people(group, space) {
  const walkers = passingStudents(group, space),
    covers = umbrellas(group, profiles.length)
  const cast = []
  for (let [x, z, name, job, dialog, col] of profiles) {
    const actor = new T.Group(),
      k = new Kit(actor),
      skin = 0xffc28d,
      navy = 0x253957,
      hair = pick([0x452d22, 0x302122, 0x68361e])
    k.ao(0, 0, 1.34, 1.06)
    k.shape('round', 0, 0.97, 0, 0.59, 0.64, 0.42, col)
    k.box(0, 0.74, 0, 0.55, 0.19, 0.41, navy)
    k.ball(0, 1.56, 0, 0.74, 0.73, 0.67, skin)
    k.ball(0, 1.765, -0.039, 0.788, 0.45, 0.754, hair)
    k.ball(0, 1.609, -0.147, 0.756, 0.676, 0.556, hair)
    k.shape('round', -0.15, 1.732, 0.275, 0.297, 0.141, 0.102, hair, 0, 0, 0.24)
    k.box(0, 1.411, 0.312, 0.106, 0.027, 0.03, 0xa2432d)
    k.box(0, 1.02, 0.232, 0.166, 0.227, 0.041, 0xffffff)
    k.box(0, 1.094, 0.26, 0.131, 0.043, 0.018, 0x1baaac)
    for (let s of [-1, 1]) {
      k.ball(s * 0.14, 1.526, 0.316, 0.069, 0.093, 0.048, 0x21171b)
      k.ball(s * 0.207, 1.473, 0.273, 0.105, 0.044, 0.036, 0xf49471)
      k.box(s * 0.153, 0.41, 0, 0.21, 0.61, 0.28, navy)
      k.shape('round', s * 0.153, 0.139, 0.06, 0.242, 0.19, 0.426, 0xfff4d8)
      k.beam([s * 0.268, 1.201, 0], [s * 0.389, 0.91, 0], 0.211, col)
      k.beam([s * 0.389, 0.91, 0], [s * 0.39, 0.71, 0.055], 0.163, skin)
      k.ball(s * 0.389, 0.715, 0.055, 0.19, 0.21, 0.2, skin)
      k.beam([s * 0.112, 1.26, 0.221], [0, 1.07, 0.224], 0.024, 0xffefbb)
    }
    if (!cast.length) {
      k.ball(0, 1.895, 0, 0.82, 0.376, 0.779, col)
      k.box(0, 1.861, 0.331, 0.64, 0.059, 0.34, col)
      k.box(0, 1.952, 0.36, 0.153, 0.09, 0.02, 0xffecc1)
    }
    k.flush()
    group.add(actor)
    actor.position.set(x, elevation(x, z) + 0.012, z)
    actor.rotation.y = -1.2
    cast.push({ actor, x, z, col, name, job, dialog, phase: rand() * 5 })
  }
  return {
    cast,
    update(p, time, rain) {
      walkers(p, time, rain)
      for (let q of cast) {
        let d = near(p, q)
        q.actor.visible = d < 46
        if (d > 46) continue
        q.actor.scale.y = 1 + Math.sin(time * 2.13 + q.phase) * 0.012
        if (d < 10) q.actor.rotation.y = Math.atan2(p.x - q.x, p.z - q.z)
        if (rain && !sheltered(q.x, q.z)) {
          q.actor.updateMatrixWorld()
          covers.add(q.actor, 2.043, q.col)
        }
      }
      covers.flush()
    },
  }
}
