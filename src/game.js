import { bedroom } from './bedroom.js'
import { escalatorControl } from './escalator.js'
import { studentLife } from './studentLife.js'
import { exhibits } from './studios.js'
import { createWorld } from './world.js'
import { ninebot } from './ninebot.js'
import { naiwa } from './player.js'
import { follow } from './camera.js'
import { people } from './people.js'
import { interfaceUI } from './ui.js'
import { createRoom } from './rooms.js'
import {
  near,
  stops,
  stop,
  lifeStops,
  entrances,
  terraceDoor,
  half,
  northView,
  westAxis,
  byId,
  track,
  landmarks,
} from './map.js'
import { icon } from './icons.js'
const saveKey = 'naiwa.guide.v1'
const checkpoints = []
// Eight targets per quarter keep the chords on the running surface.
for (let side of [1, -1]) {
  for (let i = 1; i <= 6; i++) {
    const a = (i * Math.PI) / 12
    checkpoints.push([track.x + side * 42.5 * Math.sin(a), track.z + side * (40 + 42.5 * Math.cos(a))])
  }
  for (let i = 1; i <= 4; i++) checkpoints.push([track.x + side * 42.5, track.z + side * (40 - i * 20)])
  for (let i = 1; i <= 6; i++) {
    const a = (i * Math.PI) / 12
    checkpoints.push([track.x + side * 42.5 * Math.cos(a), track.z - side * (40 + 42.5 * Math.sin(a))])
  }
}
const verbs = {
  hall: '听一段校园音乐会',
  shop: '挑选一份零食',
  food: '在窗口点餐',
  dorm: '在客厅休息',
  library: '在服务台借书',
  class: '参加随堂测验',
}
const awards = {
  food: '开饭啦！',
  d3: '睡了个好觉',
  teach: '齿轮小达人',
  library: '书页里的秘密',
  north: '新生报到',
  plaza: '灵感齿轮',
  track: '跑道上的风',
  gate: '从北门到西门',
}
const stampFor = { class: 'teach', food: 'food', library: 'library', dorm: 'd3' }
export async function createGame(audio) {
  const w = createWorld(),
    keys = new Set(),
    p = await naiwa(w.scene, audio.fx),
    npc = people(w.out, w.space),
    bike = ninebot(w)
  for (const { x, z } of npc.cast) if (w.space.clear(x, z, 0.5)) w.space.box(x, z, 0.52, 0.42, 1.9)
  const cam = follow(w.camera, w.renderer.domElement, () => !ui.modal && !g.busy)
  const rooms = {},
    start = stop('north')
  let saved = [],
    arrows = true
  try {
    arrows = localStorage.getItem('naiwa.arrows') !== 'hide'
    saved = JSON.parse(localStorage.getItem(saveKey)) || []
  } catch {}
  const g = {
    audio,
    bike,
    p,
    w,
    cam,
    keys,
    npc,
    won: stops.filter((s) => saved.includes(s.id)).map((s) => s.id),
    target: null,
    selected: null,
    arrows,
    toggleArrows() {
      g.arrows = !g.arrows
      if (g.arrows) g.selected = g.target
      try {
        localStorage.setItem('naiwa.arrows', g.arrows ? 'show' : 'hide')
      } catch {}
      if (!ui.modal) ui.toast(g.arrows ? '路面箭头已开启' : '已隐藏路面箭头，地图导航仍然保留')
    },
    space: w.space,
    path: [],
    room: null,
    host: null,
    nearby: null,
    race: null,
    busy: false,
    time: 0,
    notes: {
      north: '面朝北门，从校名墙右侧进校。和穿红马甲的志愿者小穗聊聊，领取你的第一枚印章。',
      teach:
        '从西门穿过广场即可看见白色竖格栅。大台阶左侧可穿过教学楼内院，也可以走上台阶进教室。体育馆方向经长廊和操场南环岛到楼后。',
      plaza: '教学区和生活区之间的开放广场。找到金色齿轮，唤醒它的灵感。',
      food: '一饭从学三内街或生活超市那侧都能进，彩梯通二饭。靠超市的扶梯直达三楼餐厅。到任一档口点餐。',
      d3: '从体育馆穿过长廊，沿球场外侧走到尽头，左转到第三食堂，过斑马线进入内街。经过学一和文化广场，往斜右方上台阶，沿内街走到学三。进入任一公寓即可休息。',
      track: '运动区的红色环形跑道。到南端起点按 E，按顺序经过四面旗，完成一圈。',
      library: '从北门沿绿化带旁的道路走到图书馆正门，进去借一本书。',
      gate: '从修德楼沿主路向西走，经过伸缩门，在校名墙外按 E 留念。',
    },
    outPos: () => (g.room ? { x: g.host.door[0], z: g.host.door[1] } : p.pos),
    weather() {
      w.climate.rain = !w.climate.rain
      ui.refresh()
      ui.toast(w.climate.rain ? '一场岭南阵雨' : '雨过天晴')
    },
    quality() {
      w.climate.low = !w.climate.low
      try {
        localStorage.setItem('naiwa.quality', w.climate.low ? 'low' : 'high')
      } catch {}
      w.resize()
    },
    mount,
    track(id) {
      g.race = null
      g.target = g.selected = id
      pathTimer = 0
      route()
      if (id)
        ui.toast(
          (g.room ? '离开建筑后导航至' : '已标记 · ') +
            (id === 'bike' ? '九号电动车' : (lifeStops.find((s) => s.id === id) ?? stop(id)).name),
        )
    },
    travel(id) {
      ui.fade(() => {
        if (g.room) leave()
        lift.reset()
        if (bike.riding) bike.park()
        audio.motor(0)
        const s = stop(id)
        cam.yaw = id === 'north' ? northView : id === 'gate' ? half - westAxis : byId[id] ? -byId[id].a : 0
        if (id === 'north') {
          const [x, z] = bike.home
          bike.x = x
          bike.z = z
          bike.angle = bike.homeAngle
          bike.first = true
          bike.park()
        }
        p.reset(s.x, s.z, -cam.yaw)
        g.race = null
        g.target = next()
        snap()
        ui.toast('已到达 · ' + s.name)
      })
    },
    goal() {
      if (g.room) {
        if (g.room.bedroom)
          return g.done ? { ...g.room.exit, text: '回到公寓天井' } : { ...g.room.action, text: '在书桌旁看书' }
        if (g.done) return { ...g.room.exit, text: '返回校园' }
        return {
          ...g.room.action,
          text: g.room.stalls
            ? '到「' + g.room.action.name + '」点餐'
            : (exhibits[g.host.id]?.[1] ?? verbs[g.host.room]),
        }
      }
      if (g.race) {
        const [x, z] = checkpoints[g.race.index]
        return { x, z, text: '第 ' + (Math.floor(g.race.index / 8) + 1) + ' 段 · 沿跑道前进' }
      }
      if (lift.occupied()) return lift.goal()
      if (!g.target) return null
      if (g.target === 'bike') return { x: bike.x, z: bike.z, text: '找到九号电动车' }
      if (g.target === 'north') return { ...npc.cast[0], text: '与志愿者小穗交谈' }
      const s = (g.target === g.selected && lifeStops.find((s) => s.id === g.target)) || stop(g.target)
      return { ...s, text: s.task }
    },
    markers() {
      if (g.room)
        return [
          ...(g.room.visit
            ? [{ ...g.room.visit, y: 2.49, range: 18, text: '参观六人间', icon: 'home', active: false }]
            : []),
          {
            ...g.room.action,
            x:
              g.room.action.x +
              (g.host.room === 'library' ? 2.27 : g.host.room === 'class' ? 2.47 : exhibits[g.host.id] ? 1.97 : 0),
            y: 1.94,
            range: 19,
            text: g.room.bedroom
              ? '在书桌旁看书'
              : g.room.stalls
                ? g.room.action.name
                : (exhibits[g.host.id]?.[1] ?? verbs[g.host.room]),
            icon:
              exhibits[g.host.id] || g.host.room === 'hall'
                ? 'spark'
                : g.host.room === 'shop'
                  ? 'meal'
                  : stop(stampFor[g.host.room]).icon,
            active: !g.done,
          },
          {
            ...g.room.exit,
            y: 2.54,
            range: 20,
            text: g.room.bedroom ? '返回天井' : '返回校园',
            icon: 'door',
            active: g.done,
          },
        ]
      if (lift.occupied()) return lift.markers()
      if (g.race) return [{ ...g.goal(), y: 2.2, range: 90, icon: 'flag', active: true }]
      let marks = npc.cast.map((s, i) => ({
        x: s.x,
        z: s.z,
        y: w.climate.rain ? 2.661 : 2.24,
        range: s.name === '小夏' && g.target === 'xia' ? 62 : i ? 9 : 12,
        icon: 'talk',
        text: i ? s.name : '志愿者 · 小穗',
        active: (i === 0 && g.target === 'north') || (s.name === '小夏' && g.target === 'xia'),
      }))
      if (!bike.riding)
        marks.push({
          x: bike.x,
          z: bike.z,
          y: 1.82,
          range: 40,
          icon: 'bike',
          text: '九号电动车',
          active: g.target === 'bike',
        })
      for (const [s] of life.points()) {
        if (g.target === s.id || s.id === 'locker') {
          marks.push({ ...s, range: 70, y: 2.02, text: s.name, active: true, store: true })
        }
      }
      marks.push(...lift.markers())
      for (const b of entrances)
        if (b.room) {
          const tracked =
            (b.navId != null && b.navId === g.target) || ((!b.secondary || b.annex) && g.target === b.id)
          marks.push({
            x: b.door[0],
            z: b.door[1],
            y: 2.37,
            store: !!(b.diningName || b.annex),
            range: tracked ? 93 : b.secondary ? 14 : b.id === 'center' ? 58 : 20,
            icon: 'door',
            text: b.navId === 'firstEast' ? '一饭侧门' : (b.diningName ?? b.name),
            active: tracked,
          })
        }
      for (const id of ['gate', 'plaza', 'track'])
        marks.push({
          ...stop(id),
          range: g.target === id ? 106 : 20,
          icon: stop(id).icon,
          text: stop(id).name,
          y: 2.2,
          active: g.target === id,
        })
      if (g.target === 'court')
        marks.push({
          ...stop('court'),
          y: 2.7,
          text: stop('court').name,
          range: 83,
          icon: 'compass',
          active: true,
        })
      if (g.target === 'gallery')
        marks.push({ ...stop('gallery'), y: 2.85, text: '体育馆长廊', range: 80, icon: 'compass', active: true })
      return marks
    },
    interact() {
      if (!g.busy && !ui.modal) nearby()?.go()
    },
  }
  const lift = (g.lift = escalatorControl(g, enter))
  const ui = (g.ui = interfaceUI(g))
  let pathTimer = 0,
    actionTime = 0
  const life = (g.life = studentLife(g, pose, () => {
    g.target = next()
    pathTimer = 0
    route()
  }))
  function next() {
    if (life.active) return life.destination
    return stops.find((s) => !g.won.includes(s.id))?.id || null
  }
  function route() {
    if (lift.occupied()) {
      g.path = []
      g.walkLength = 0
      return
    }
    if (g.race) {
      g.path = [[p.pos.x, p.pos.z], ...checkpoints.slice(g.race.index)]
      return
    }
    const s = g.goal()
    const origin = g.outPos()
    g.path = g.room
      ? g.target
        ? w.space.route(origin, g.target === 'bike' ? bike : stop(g.target))
        : []
      : s
        ? w.space.route(origin, s)
        : []
    g.walkLength = 0
    if (!g.room && s && g.path.length) {
      let x = origin.x,
        z = origin.z
      for (const [X, Z] of g.path) {
        g.walkLength += Math.hypot(X - x, Z - z)
        x = X
        z = Z
      }
      g.walkLength += Math.hypot(s.x - x, s.z - z)
    }
  }
  function snap() {
    g.nearby = null
    ui.refresh()
    cam.pitch = g.room ? 0.167 : 0.113
    cam.update(0, p.pos, g.space, !!g.room, true)
    route()
  }
  function enter(b) {
    g.parkReturn = canMount() ? [p.pos.x, p.pos.z] : null
    ui.fade(() => {
      const key =
        b.room === 'studio' || b.annex
          ? b.id
          : b.id === 'teach'
            ? b.upstairs
              ? 'xiudeUp'
              : 'xiude'
            : (b.diningName ?? (/^d[1-5]$/.test(b.id) ? 'courtDorm' : b.room))
      const r = (rooms[key] ??= createRoom(b))
      p.action = ''
      actionTime = 0
      g.host = b
      g.room = r
      g.space = r.space
      g.done = false
      g.race = null
      w.scene.add(r.group)
      w.out.visible = false
      p.reset(0, 4.87, Math.PI)
      cam.yaw = 0
      snap()
      ui.toast('已进入 · ' + (b.diningName ?? b.name))
    })
  }
  // A nested visit retains the original exterior entrance, parking position and stamp status.
  function changeFloor() {
    const back = g.room.bedroom
    ui.fade(() => {
      w.scene.remove(g.room.group)
      actionTime = 0
      if (back) {
        g.room = g.yard.room
        g.done = g.yard.done
        g.yard = null
        p.reset(2.67, -6.623, 0)
        cam.yaw = Math.PI
      } else {
        g.yard = { room: g.room, done: g.done }
        g.room = rooms['bedroom-' + g.host.id] ??= bedroom(byId[g.host.id])
        g.done = false
        p.reset(0, 1.152, Math.PI)
        cam.yaw = 0
      }
      g.space = g.room.space
      w.scene.add(g.room.group)
      snap()
      ui.toast((back ? '回到 · ' : '') + g.host.name + (back ? '天井' : ' · 六人间开放日'))
    })
  }
  function leave() {
    g.yard = null
    p.action = ''
    actionTime = 0
    w.scene.remove(g.room.group)
    g.room = null
    g.space = w.space
    let b = g.host
    if (g.target === b.navId || (b.annex && g.target === b.id)) g.target = next()
    g.host = null
    if (b === terraceDoor) {
      g.parkReturn = null
      lift.leave()
      w.out.visible = true
      snap()
      return
    }
    let [x, z] = g.parkReturn ?? b.door
    if (!g.parkReturn) {
      const steps = Math.round((b.exitOffset ?? 4.18) / 0.19)
      for (let i = 0; i < steps && w.space.clear(x + b.s * 0.19, z + b.c * 0.19, 0.5); i++) {
        x += b.s * 0.19
        z += b.c * 0.19
      }
      // Leave the entrance clear if the player parked in front of it.
      if (bike.clearance(x, z) < 0.72) {
        for (const side of [-1, 1]) {
          const u = x + side * b.c * 1.62,
            v = z - side * b.s * 1.62
          if (w.space.clear(u, v, 0.5) && bike.clearance(u, v) > 0.72) {
            x = u
            z = v
            break
          }
        }
      }
    }
    g.parkReturn = null
    p.reset(x, z, b.a)
    cam.yaw = Math.PI - b.a
    w.out.visible = true
    snap()
  }
  function pose(kind, duration = 1.3) {
    p.action = kind
    actionTime = duration
  }
  function earn(id, extra, action = 'wave') {
    if (g.room) {
      g.done = true
      p.angle = -cam.yaw
    }
    pose(action, 2.6)
    if (g.won.includes(id)) {
      if (g.target === id || g.target === g.host?.id || g.target === g.host?.navId) g.target = next()
      ui.toast(extra || awards[id])
      route()
      return
    }
    g.won.push(id)
    try {
      localStorage.setItem(saveKey, JSON.stringify(g.won))
    } catch {
      ui.toast('本次进度只在当前页面保留')
    }
    g.target = next()
    route()
    audio.fx('stamp')
    ui.refresh()
    const all = g.won.length === stops.length
    ui.card(
      'stamp',
      '漫游手册　/　' + g.won.length + ' 枚印章',
      all ? '八枚印章，集齐了！' : awards[id],
      '<div class="stamp">' +
        icon(all ? 'star' : stop(id).icon, 25) +
        (all ? '北校区漫游家' : stop(id).name + ' · 已盖章') +
        '</div><p>' +
        extra +
        (all ? ' 你走遍了八个探索地点，手册已解锁全部快速前往点。' : '') +
        '</p>',
      [
        [g.room ? '继续室内漫游' : '继续漫游', () => {}],
        ...(g.room ? [['回到室外', () => ui.fade(leave), 'door']] : []),
        ['查看手册', () => ui.atlas(false), 'book'],
      ],
    )
  }
  function talk(s) {
    if (s.name === '小夏' && life.stage !== 'idle') return life.interact('xia')
    if (s.name === '小夏' && g.target === 'xia') g.target = next()
    audio.fx('open')
    ui.card(
      'dialog',
      s.job + '　/　' + s.name,
      s === npc.cast[0] ? '同学，你好呀！' : '和' + s.name + '聊聊',
      '<p>' + s.dialog + '</p>',
      [
        [
          s === npc.cast[0] && !g.won.includes('north') ? '领取报到印章' : '谢谢你！',
          () =>
            s === npc.cast[0] ? earn('north', '沿绿化带走，屋顶有红色校名的那栋楼就是图书馆。') : pose('wave'),
        ],
        ['打开漫游手册', () => ui.atlas(false), 'book'],
      ],
    )
  }
  function activity() {
    if (g.host.id === 'mart') return life.interact('mart')
    const info = '北校区　/　' + (g.host.diningName ?? g.host.name)
    if (exhibits[g.host.id]) {
      const [name, verb, feedback] = exhibits[g.host.id]
      const gym = g.host.id === 'gym'
      if (actionTime > 0 && gym) return
      ui.card(
        'activity',
        info,
        name,
        '<p>' +
          (gym
            ? '站在罚球区，看准篮筐，试投一球。'
            : g.host.id === 'office'
              ? feedback
              : '按 E 体验「' + verb + '」。结束后可以再试一次，或从原门返回校园。') +
          '</p>',
        [
          [
            g.host.id === 'office' ? '知道了' : verb,
            () => {
              g.done = true
              if (g.room.focus) {
                const [x, z] = g.room.focus
                cam.yaw = Math.atan2(x - p.pos.x, p.pos.z - z)
                cam.pitch = 0.137
                p.angle = Math.PI - cam.yaw
              }
              if (gym) {
                g.room.shoot(p.pos)
                cam.yaw = Math.atan2(-p.pos.x, p.pos.z + 6.81)
                cam.pitch = -0.08
                p.angle = Math.PI - cam.yaw
                p.jump()
              }
              pose('wave', gym ? 2.45 : 5)
              audio.fx(gym ? 'jump' : 'open')
              if (!gym && g.host.id !== 'office') ui.toast(feedback)
              route()
            },
            'spark',
          ],
          ['再逛逛', () => {}],
        ],
      )
      return
    }
    switch (g.host.room) {
      case 'hall':
        ui.card('activity', info, '校园音乐会', '<p>舞台灯亮起来了。奶娃踮起脚，等着听开场的第一段旋律。</p>', [
          [
            '开始演奏',
            () => {
              g.done = true
              audio.fx('concert')
              pose('wave', 4.4)
              ui.toast(audio.on ? '♪  北门的风  ·  开场曲' : '舞台灯已亮起，打开声音可以听到演奏。')
            },
            'spark',
          ],
          ['再逛逛', () => {}],
        ])
        break
      case 'class':
        ui.card(
          'activity',
          info,
          '齿轮的秘密',
          '<p>两个外齿轮直接啮合。左边的齿轮顺时针转动时，右边的齿轮会往哪个方向转？</p>',
          [
            [
              '顺时针',
              () =>
                ui.card(
                  'retry',
                  '机械小课堂',
                  '再想一想',
                  '<p>两个轮齿在接触点沿同一方向移动。试着用两根手指模拟一下。</p>',
                  [['再试一次', activity]],
                ),
            ],
            ['逆时针', () => earn('teach', '答对了！两个直接啮合的外齿轮转向相反。')],
          ],
        )
        break
      case 'shop':
        ui.card('activity', info, '骑累了，补给一下', '<p>冷柜旁摆着刚烤好的面包，空气里都是椰香。</p>', [
          [
            '选一份椰蓉包',
            () => {
              g.done = true
              pose('eat', 2)
              ui.toast('面包还热着，带上它继续逛校园吧。')
            },
            'meal',
          ],
          ['再逛逛', () => {}],
        ])
        break
      case 'food': {
        const stall = g.room.action
        ui.card(
          'activity',
          info + '　/　0' + (stall.index + 1) + ' 窗口',
          stall.name,
          '<p>“同学，这边刚出锅，想吃点什么？”</p>',
          [
            ...stall.choices.map((dish) => [
              dish,
              () => earn('food', '点了一份' + dish + '。' + stall.reply, 'eat'),
              'meal',
            ]),
            ['换个窗口看看', () => {}],
          ],
        )
        break
      }
      case 'library':
        ui.card(
          'activity',
          info,
          '《看得见的机械》',
          '<p>自行车的脚踏带动大链轮，链条把力传到后轮。骑上坡时，换到更大的后链轮，踩起来就更省力了。</p><p>奶娃忽然想起西门那排黄色自行车。</p>',
          [['读完这一页', () => earn('library', '夹好书签，把书轻轻放回了服务台。', 'read'), 'book']],
        )
        break
      case 'dorm':
        if (g.room.bedroom) {
          ui.card(
            'bedroom',
            g.host.name + '　/　六人间',
            '书桌上的便签',
            '<p>“欢迎来串门！四个上铺，两个下铺。窗边放了两本新书，挑一本看吧。”</p>',
            [
              [
                '翻开《岭南草木》',
                () => {
                  g.done = true
                  p.angle = -cam.yaw
                  pose('read', 4)
                  ui.toast('翻到木棉那一页，夹着一朵小红花。', 3700)
                },
                'book',
              ],
              [
                '翻开《机电手绘地图》',
                () => {
                  g.done = true
                  p.angle = -cam.yaw
                  pose('read', 4)
                  ui.toast('原来从学三走到北门，中间要经过两片水面。', 3700)
                },
                'map',
              ],
              ['回到公寓天井', changeFloor, 'door'],
            ],
          )
          return
        }
        ui.card('activity', info, '歇一小会儿', '<p>走廊里吹来一阵凉风，长椅上正好有个空位。</p>', [
          ['闭眼打个盹', () => earn('d3', '奶娃揉揉眼睛，又有精神出发了。', 'rest'), 'home'],
          ...(g.room.visit ? [['参观六人间', changeFloor, 'door']] : []),
        ])
        break
    }
  }
  function spot(id) {
    if (id === 'track') {
      ui.card(
        'run',
        '运动区　/　田径场',
        '跑一圈吧！',
        '<p>从南侧起点出发，依次经过东、北、西、南四处旗标。按住 Shift 加速，跟着小地图上的虚线跑。</p>',
        [
          [
            '开始计时',
            () => {
              cam.yaw = 1.48
              g.race = { index: 0, clock: 0 }
              g.target = 'track'
              route()
              audio.fx('jump')
            },
          ],
          ['待会儿再跑', () => {}],
        ],
      )
    } else if (id === 'plaza') {
      g.spin = 4
      earn('plaza', '齿轮开始转动，广场上响起一串清脆的音符。')
    } else earn('gate', '从北门到西门，回头就能看到修德楼和教学区。')
  }
  function canMount() {
    if (lift.occupied()) return false
    if (bike.riding || g.room || g.race || !p.ground || near(p.pos, bike) >= 2.72) return false
    for (let i = 1; i < 8; i++)
      if (!g.space.clear(p.pos.x + ((bike.x - p.pos.x) * i) / 8, p.pos.z + ((bike.z - p.pos.z) * i) / 8, 0.24))
        return false
    return true
  }
  function mount() {
    if (!canMount()) return
    keys.clear()
    actionTime = 0
    g.touch.reset()
    bike.mount(p)
    audio.fx('unlock')
    if (g.target === 'bike') g.target = next()
    cam.freeLook = 0
    ui.refresh()
    pathTimer = 0
  }
  function nearby() {
    if (lift.occupied()) return lift.prompt()
    const a = []
    function add(s, label, go, r = 2.55) {
      const d = near(p.pos, s)
      if (d <= r) a.push({ label, go, d })
    }
    if (bike.riding)
      return {
        label: '停车下车',
        go() {
          if (!bike.riding || !bike.dismount(p, g.space)) {
            ui.toast('这里太窄，骑到空地再下车')
            return
          }
          keys.clear()
          g.touch.reset()
          audio.motor(0)
          audio.fx('lock')
          ui.refresh()
          pathTimer = 0
        },
      }
    if (g.room) {
      if (g.room.visit) add(g.room.visit, '参观六人间', changeFloor, 1.92)
      if (g.room.bedroom) {
        add(g.room.exit, '返回公寓天井', changeFloor, 1.83)
        add(g.room.action, '在书桌旁看书', activity, 2.24)
        return a.sort((x, y) => x.d - y.d)[0]
      }
      add(g.room.exit, '离开' + (g.host.diningName ?? g.host.name), () => ui.fade(leave), 2.18)
      add(
        g.room.action,
        g.room.stalls ? '在「' + g.room.action.name + '」点餐' : (exhibits[g.host.id]?.[1] ?? verbs[g.host.room]),
        activity,
        2.6,
      )
    } else if (!g.race) {
      const ride = lift.prompt()
      if (ride) a.push({ ...ride, d: 0 })
      for (const s of npc.cast)
        add(s, s.name === '小夏' && p.carry ? '把包裹交给小夏' : '与' + s.name + '交谈', () => talk(s), 3.36)
      for (const [s, label] of life.points())
        add(s, label, () => life.interact(s.id), s.id === 'locker' ? 2.84 : 2.68)
      for (const b of entrances)
        if (b.room)
          add(
            { x: b.door[0], z: b.door[1] },
            '进入' + (b.diningName ?? b.name),
            () => enter(b),
            b.upstairs && b.diningName ? 1.68 : 2.55,
          )
      for (const id of ['gate', 'track', 'plaza']) add(stop(id), stop(id).task, () => spot(id), 3.2)
    }
    if (canMount()) {
      if (!a.length) return { label: '骑上九号电动车', go: mount }
      for (const action of a) action.label += '　/　F 骑车'
    }
    return a.sort((a, b) => a.d - b.d)[0]
  }
  function key(e) {
    if (g.busy) return
    const c = e.code
    if (e.ctrlKey || e.altKey || e.metaKey) return
    if (['Space', 'KeyE', 'Escape', 'KeyM', 'KeyB'].includes(c)) e.preventDefault()
    if (e.repeat) return
    if (c === 'Escape') {
      if (ui.modal) ui.clear()
      else ui.pause()
      return
    }
    if (c === 'KeyM' || c === 'KeyB') {
      if (ui.modal === (c === 'KeyM' ? 'map' : 'book')) ui.clear()
      else ui.atlas(c === 'KeyM')
      return
    }
    if (ui.modal) {
      if (c === 'KeyG' && ui.modal === 'map') document.getElementById('route-toggle')?.click()
      if (c === 'KeyE' || (c === 'Enter' && document.activeElement === document.body)) ui.choose()
      return
    }
    if (c === 'KeyG') g.toggleArrows()
    else if (c === 'KeyE') g.interact()
    else if (c === 'KeyF') mount()
    else if (c === 'Space' && !bike.riding && !lift.moving) p.jump()
    else keys.add(c)
  }
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => keys.clear())
  function update(dt) {
    if (ui.modal || g.busy) return
    g.time += dt
    if (g.host?.room === 'gym' && actionTime > 1.17 && actionTime - dt <= 1.17) {
      audio.fx('stamp')
      ui.toast(exhibits.gym[2])
    }
    actionTime -= dt
    g.room?.tick?.(g.time, dt)
    if (g.room?.lights) g.room.lights(actionTime)
    if (actionTime <= 0) p.action = ''
    const held = (k) => keys.has(k)
    const pad = g.touch
    const horizontal = held('KeyD') - held('KeyA') || pad.x
    const forward = held('KeyW') - held('KeyS') || pad.y
    const [dx, dz] = cam.axes(horizontal, forward)
    const fast = held('ShiftLeft') || held('ShiftRight')
    if (bike.riding) {
      bike.update(dt, p, Math.abs(forward) > 0.15 ? forward : 0, horizontal, fast, held('Space') || pad.brake)
      cam.chase(dt, p.angle)
      audio.motor(Math.abs(bike.speed))
    } else if (!lift.moving) p.update(dt, dx, dz, fast || pad.fast, g.space, g.room || lift.onDeck() ? null : bike)
    const riding = lift.moving
    lift.update(dt)
    if (riding) pathTimer = 0
    if (!g.room && landmarks.some((s) => g.target === s.id && near(p.pos, s) < (s.id === 'gallery' ? 8 : 5))) {
      ui.toast('已到达 · ' + stop(g.target).name)
      g.target = next()
      pathTimer = 0
    }
    if (g.room?.stalls) {
      g.room.action = g.room.stalls[p.pos.x < -2.84 ? 0 : p.pos.x > 2.84 ? 2 : 1]
    }
    life.update(dt)
    if (!g.room) npc.update(p.pos, g.time, w.climate.rain)
    if (g.race) {
      const r = g.race
      r.clock += dt
      if (near(p.pos, g.goal()) < 3.6) {
        r.index++
        if (r.index % 8 === 0) audio.fx('jump')
        pathTimer = 0
        if (r.index === checkpoints.length) {
          g.race = null
          earn('track', '一圈完成，用时 ' + r.clock.toFixed(1) + ' 秒。')
        } else if (r.index % 8 === 0) ui.toast('已通过第 ' + r.index / 8 + ' 面旗', 1000)
      }
    }
    pathTimer -= dt
    if (pathTimer <= 0) {
      route()
      pathTimer = 0.34
    }
    cam.update(dt, p.pos, g.space, !!g.room)
    w.camera.updateMatrixWorld()
    g.nearby = nearby()
    ui.update(dt, g.time)
  }
  g.target = next()
  if (life.active) g.selected = g.target
  cam.yaw = northView
  snap()
  g.update = update
  g.start = start
  return g
}
