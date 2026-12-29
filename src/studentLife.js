import { services, stop } from './map.js'
import { icon } from './icons.js'

const key = 'naiwa.studentLife.v1'
const route = {
  idle: ['parcel', '去学四快递站接委托'],
  collect: ['locker', '取件号 B-07 · 到右手边的黄柜取件'],
  carry: ['xia', '送到学三东侧 · 找宿舍楼长小夏'],
  done: ['parcel', '已送达 · 可以再帮一次忙'],
}

// Kept separate from the eight stamps. Pausing, going indoors and using a different
// navigation target never consume the package.
export function studentLife(g, pose, resume) {
  const { p, ui, audio } = g
  let stage = 'idle',
    open = 0
  try {
    const saved = localStorage.getItem(key)
    if (Object.hasOwn(route, saved)) stage = saved
  } catch {}
  p.carry = stage === 'carry'
  function advance(to) {
    stage = to
    p.carry = stage === 'carry'
    try {
      localStorage.setItem(key, stage)
    } catch {
      ui.toast('本次委托仅在当前页面保留')
    }
    if (stage === 'done') resume()
    else g.track(job.destination)
  }
  function order() {
    if (job.active) {
      ui.card('parcel', '学四 · 校园快递站', '小夏的包裹', '<p>' + job.note + '。</p>', [
        ['继续委托', () => g.track(job.destination), 'parcel'],
        ['逛逛生活区', () => ui.atlas(true, 'life'), 'map'],
      ])
      return
    }
    ui.card(
      'parcel',
      '学四 · 快递站留言板',
      '小夏的包裹',
      '<p>“奶娃，我在学三东侧的饮用水站等新同学，能帮我捎下包裹吗？是给大家准备的明信片。”</p><div class="ticket">' +
        icon('parcel', 23) +
        '黄柜　·　B-07</div>',
      [
        [
          stage === 'done' ? '再送一次' : '帮小夏取件',
          () => {
            advance('collect')
            audio.fx('open')
          },
          'parcel',
        ],
        ['下次再来', () => {}],
      ],
    )
  }
  function locker() {
    ui.card(
      'locker',
      '校园快递站 · B 区',
      '取件号是多少？',
      '<p>柜门上贴了一排小标签。选中小夏留言里的号码。</p>',
      ['B-07', 'B-17', 'B-01'].map((code) => [
        code,
        () => {
          if (code !== 'B-07') {
            audio.fx('lock')
            ui.card(
              'retry',
              '小夏的留言',
              '再对一下号码',
              '<p>黄柜 B 区，编号 07。其他同学的包裹留在原处吧。</p>',
              [['再试一次', locker]],
            )
            return
          }
          open = 2.65
          audio.fx('unlock')
          advance('carry')
          p.angle = -g.cam.yaw
          ui.toast('拿到了！去学三东侧找小夏　·　骑车时会自动绑好包裹', 4200)
        },
      ]),
    )
  }
  function deliver() {
    ui.card(
      'delivery',
      '宿舍楼长 · 小夏',
      '找到你啦，奶娃！',
      '<p>“谢谢你一路把包裹送过来。快看，这是我画的宿舍内街。背面还有给新同学的留言。”</p>',
      [
        [
          '递给小夏',
          () => {
            advance('done')
            pose('wave', 2.35)
            audio.fx('stamp')
            postcard()
          },
          'parcel',
        ],
        ['等一下', () => {}],
      ],
    )
  }
  function postcard() {
    ui.card(
      'postcard',
      '小夏的包裹 · 已送达',
      '来自学三的明信片',
      '<div class="postcard"><i>广东机电 · 北校区</i><b>愿你在这条小街上，<br>遇到一起吃饭、一起回家的人。</b><em>—— 小夏</em></div><p>以后在学三找小夏，可以再看这张卡。</p>',
      [
        ['收好明信片', () => {}, 'check'],
        ['去便利超市', () => g.track('mart'), 'basket'],
      ],
    )
  }
  function drink(message) {
    p.angle = -g.cam.yaw
    pose('drink', 3.1)
    audio.fx('drink')
    ui.toast(message)
  }
  function windowAt(id) {
    if (g.target === id && !g.room) resume()
    const s = services[id]
    switch (id) {
      case 'water':
        ui.card(
          'water',
          s.where + ' · 饮用水站',
          '接一杯水吧',
          '<p>从文化广场一路走上坡，正好在学三楼下歇歇脚。</p>',
          [
            ['接水喝', () => drink('咕噜咕噜，一口气喝完啦。'), 'drop'],
            ['找小夏聊聊', () => g.track('xia'), 'talk'],
          ],
        )
        break
      case 'clinic':
        ui.card(
          'clinic',
          s.where + ' · 医务室',
          '窗边有空位',
          '<p>沿校道往西走就是学三。想找快递站，可以从文化广场往学四那边走。</p>',
          [
            [
              '在窗边歇脚',
              () => {
                p.angle = -g.cam.yaw
                pose('rest', 3)
                ui.toast('凉风吹过来，奶娃眯起了眼睛。')
              },
              'home',
            ],
            ['去饮用水站', () => g.track('water'), 'drop'],
            ['找快递站', () => g.track('parcel'), 'parcel'],
          ],
        )
        break
      case 'mart':
        ui.card(
          'activity',
          '第三食堂一楼 · 便利超市',
          '冰柜里挑一杯',
          '<p>收银台旁的冷柜刚补了货，杯子外面还挂着小水珠。</p>',
          [
            [
              '冻柠茶',
              () => {
                g.done = true
                drink('一片柠檬，满满一杯冰。')
              },
              'drop',
            ],
            [
              '吃个小饭团',
              () => {
                g.done = true
                p.angle = -g.cam.yaw
                pose('eat', 2.6)
                ui.toast('吃饱了，沿内街继续出发！')
              },
              'meal',
            ],
          ],
        )
        break
    }
  }
  const job = {
    get stage() {
      return stage
    },
    get active() {
      return stage === 'collect' || stage === 'carry'
    },
    get destination() {
      return route[stage][0]
    },
    get note() {
      return route[stage][1]
    },
    update(dt) {
      open = Math.max(0, open - dt)
      g.w.locker(dt, p.pos, open > 0)
    },
    interact(id) {
      if (id === 'parcel') return order()
      if (id === 'locker' && stage === 'collect') return locker()
      if (id === 'xia') {
        if (stage === 'carry') return deliver()
        if (stage === 'collect') return order()
        if (stage === 'done') return postcard()
      }
      windowAt(id)
    },
    points() {
      return [
        [services.parcel, '查看快递站留言'],
        [services.water, '在饮用水站接水'],
        [services.clinic, '医务室值班窗口'],
        ...(stage === 'collect' ? [[stop('locker'), '打开 B 区取件柜']] : []),
      ]
    },
  }
  return job
}
