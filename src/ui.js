import { touchControls } from './touch.js'
import { walkingLevel as elevation } from './relief.js'
import * as T from 'three'
import { icon } from './icons.js'
import { paint, roomMap } from './mapview.js'
import { academicStops, lifeStops, stops, stop, near, region } from './map.js'
import { wrap } from './player.js'
import { exhibits } from './studios.js'
import './style.css'
const $ = (id) => document.getElementById(id)
const button = (id, title, ic) =>
  '<button class="round ' +
  ic +
  '" id="' +
  id +
  '" title="' +
  title +
  '" aria-label="' +
  title +
  '">' +
  icon(ic, 19) +
  '</button>'
export function interfaceUI(g) {
  $('hud').innerHTML = `<div id="play">
 <div id="pins"></div>
 <button id="radar" title="校园地图 M"><canvas id="mini" width="340" height="340"></canvas><span id="north">N</span><span class="glass" id="zone"></span></button>
 <button class="glass" id="target">${icon('compass', 19)}<span></span><b></b></button>
 <div id="tools"><div class="flex">${button('music', '声音', 'sound')}${button('fullscreen', '全屏', 'expand')}${button('pause', '暂停 Esc', 'pause')}</div>
 <button class="glass" id="manual">${icon('book')}漫游手册 <span id="badge"></span></button></div>
 <div class="glass" id="controls">${[
   ['WASD', '移动'],
   ['Shift', '奔跑'],
   ['Space', '跳跃'],
   ['E', '交互'],
   ['M', '地图'],
   ['B', '手册'],
   ['Esc', '暂停'],
 ]
   .map(([a, b]) => '<span><kbd>' + a + '</kbd>' + b + '</span>')
   .join('')}<span>${icon('mouse', 16)}拖动视角</span></div>
 <div id="speed" class="glass" hidden>${icon('bike', 24)}<span></span><b></b> km/h</div>
 <button id="daylight" class="glass"></button>
 <button id="weather" class="glass"></button>
 <button id="prompt" class="glass" hidden></button><div id="toast" class="glass"></div>
 </div><div id="overlay"></div><div id="veil"></div>`
  const pad = (g.touch = touchControls(g, $('play')))
  if (!document.fullscreenEnabled) $('fullscreen').hidden = true
  const walkHints = $('controls').innerHTML
  const rideHints =
    [
      ['W S', '前进 / 倒车'],
      ['A D', '转向'],
      ['Shift', '加速'],
      ['Space', '刹车'],
      ['E', '下车'],
      ['M', '地图'],
      ['Esc', '暂停'],
    ]
      .map(([a, b]) => '<span><kbd>' + a + '</kbd>' + b + '</span>')
      .join('') +
    '<span>' +
    icon('mouse', 16) +
    '拖动视角</span>'
  const overlay = $('overlay'),
    pins = $('pins'),
    tag = $('target')
  let modal = '',
    toastTimer,
    options = [],
    lastZone = '',
    timer = 0
  const ui = {
    get modal() {
      return modal
    },
    clear() {
      overlay.className = ''
      overlay.innerHTML = ''
      modal = ''
      options = []
      g.keys.clear()
    },
    toast(t, delay = 2600) {
      clearTimeout(toastTimer)
      $('toast').textContent = t
      $('toast').style.opacity = '1'
      toastTimer = setTimeout(() => ($('toast').style.opacity = 0), delay)
    },
    fade(fn) {
      if (g.busy) return
      pad.reset()
      g.busy = true
      g.keys.clear()
      ui.clear()
      $('veil').className = 'on'
      setTimeout(() => {
        fn()
        $('veil').className = ''
        setTimeout(() => (g.busy = false), 250)
      }, 270)
    },
    card(mode, cap, title, body = '', actions = [], wide = false) {
      if (pad.active) body = body.replaceAll('按 E', '点互动提示')
      g.keys.clear()
      pad.reset()
      g.audio.motor(0)
      modal = mode
      options = actions
      overlay.className = 'on'
      overlay.innerHTML = `<section role="dialog" aria-label="${title}" class="card ${wide ? 'wide' : ''}"><header><button aria-label="关闭" class="x">${icon('close')}</button><small>${icon('spark', 15)}${cap}</small></header><h2>${title}</h2>${body}${actions.map(([name, , ic], i) => '<button class="opt ' + (i ? '' : 'primary') + '">' + (ic ? icon(ic) : '') + name + icon('arrow') + '</button>').join('')}</section>`
      overlay.querySelector('.x').onclick = ui.clear
      overlay.querySelectorAll('.opt').forEach((el, i) => (el.onclick = () => ui.choose(i)))
    },
    choose(i = 0) {
      if (options[i]) {
        const fn = options[i][1]
        ui.clear()
        fn()
      }
    },
    pause() {
      ui.card('pause', '广东机电职业技术学院 · 北校区', '暂停漫游', '<p>奶娃：广东机电校园漫游记</p>', [
        ['继续漫游', () => {}, 'arrow'],
        ['校园地图', () => ui.atlas(true), 'map'],
        ['我的漫游手册', () => ui.atlas(false), 'book'],
        ['操作说明', ui.help, 'mouse'],
        [
          g.w.climate.low ? '画质 · 流畅　切换至精细' : '画质 · 精细　切换至流畅',
          () => {
            g.quality()
            ui.pause()
          },
          'spark',
        ],
        [
          g.w.welcome.event.visible ? '北门 · 关闭迎新布置' : '北门 · 开启迎新布置',
          () => {
            if (!g.w.welcome.toggle(g.outPos())) {
              ui.toast('先离开拱门立柱的位置，再开启迎新布置')
              return
            }
            ui.pause()
          },
          'flag',
        ],
        ['回到北门广场', () => g.travel('north'), 'flag'],
      ])
    },
    help() {
      ui.card(
        'help',
        '漫游指南',
        '带奶娃去上学',
        pad.active
          ? '<p><b>走路和视角</b><br>左下摇杆推得越远，奶娃跑得越快。右手拖动画面转向，双指张开放大，合拢拉远。点右下角跳跃。<br><br><b>骑车和探索</b><br>在北门点骑车提示，摇杆前推加速、后拉倒车、左右转向。按住刹车减速，点下车返回步行。靠近门口或同学，点提示就能互动。<br><br><b>校园导航</b><br>点左上角小地图选目的地。橙色 9 是停车处。右上角可查看手册、切换天气或暂停调整画质。盖章进度保存在当前浏览器。</p>'
          : '<p>按住鼠标左键拖动视角，滚轮调整远近。WASD 移动，Shift 奔跑，空格跳跃。靠近人物、门口或标记时按 E 互动。室内转身走到出口按 E 返回。<br><br>北门旁按 E 骑上九号。W 前进，S 减速倒车，A / D 转向，Shift 加速，空格刹车，E 下车。停在门口或同学身边时可按 F 上车。地图上的橙色 9 标记停车处。<br><br>M 查看全校路线，B 打开手册。选择导航地点后，按 G 切换路面箭头。点选地点可以导航，盖章后可以快速前往。点天气和日落按钮切换晴雨和时段，Esc 暂停。<br><br>触屏时用左下摇杆移动，推到底奔跑，拖动画面转向。点提示互动，点小地图导航。盖章和取件进度保存在此浏览器。</p>',
        [['知道了', () => {}]],
      )
    },
    atlas(big = true, directory = false) {
      const district = directory === 'life'
      const n = g.won.length
      let list = `<div id="places"><div class="progress"><div style="width:${n * 12.5}%"></div></div><div class="muted">已集齐 ${n} / 8 枚印章　${n === 8 ? '北校区漫游家' : '点击地点查看详情'}</div>`
      list +=
        stops
          .map(
            (s) =>
              `<button data-place="${s.id}" class="place ${s.id === g.target ? 'selected' : ''}">${icon(s.icon)}${s.name}<em>${g.won.includes(s.id) ? '✓ 已盖章' : s.task}</em></button>`,
          )
          .join('') +
        (big
          ? `<div class="waypoints"><button data-nav="center">${icon('compass', 15)}大礼堂</button><button data-nav="gallery">${icon('compass', 15)}长廊</button><button data-nav="d1">${icon('compass', 15)}学一公寓</button><button data-nav="court">文化广场</button>${g.bike.riding ? '' : '<button data-nav="bike">' + icon('bike', 17) + '找车</button>'}</div>`
          : '') +
        '</div>'
      if (big) {
        const switcher = `<nav class="atlas-tabs" aria-label="地图视图">
        <button id="stampMap" aria-pressed="${!directory}">${icon('book', 15)}印章</button>
        <button id="directory" aria-pressed="${directory === true}">${icon('school', 16)}楼宇导航</button>
        <button id="life" aria-pressed="${district}">${icon('home', 15)}生活区</button></nav>`
        if (district) {
          const destination = g.life?.destination
          const parcel = `<button class="errand" data-errand="${destination || 'parcel'}">${icon('parcel', 22)}<span>小夏的包裹<em>${g.life?.note || '去学四快递站接委托'}</em></span>${icon('arrow', 16)}</button>`
          const dorms = lifeStops.filter((s) => s.icon === 'home').sort((a, b) => +a.id.slice(1) - +b.id.slice(1))
          list = `<div id="places" class="district">${switcher}${parcel}
          ${lifeStops
            .filter((s) => s.where)
            .map(
              (s) =>
                `<button data-nav="${s.id}" class="place ${s.id === g.target ? 'selected' : ''}">${icon(s.icon, 17)}${s.name}<em>${s.where}</em></button>`,
            )
            .join('')}
          <div class="dorm-list">${dorms.map((d) => `<button data-nav="${d.id}" title="${d.name}" class="${g.target === d.id ? 'selected' : ''}">${d.name.slice(0, -2)}</button>`).join('')}</div></div>`
        } else if (directory) {
          list =
            '<div id="places">' +
            switcher +
            academicStops
              .map((id) => {
                const label = id === 'food3' ? '购物补给' : exhibits[id][0]
                return (
                  '<button class="place ' +
                  (id === g.target ? 'selected' : '') +
                  '" data-nav="' +
                  id +
                  '">' +
                  icon('compass', 16) +
                  stop(id).name +
                  '<em>' +
                  label +
                  '</em></button>'
                )
              })
              .join('') +
            '</div>'
        } else list = list.replace('<div id="places">', '<div id="places">' + switcher)
      }
      ui.card(
        big ? 'map' : 'book',
        '广东机电职业技术学院 · 北校区',
        district ? '宿舍与饭堂' : directory ? '楼宇导航' : big ? '校园地图' : '我的漫游手册',
        big
          ? `<div class="mapbody"><div><div class="map-plot"><canvas id="big" width="780" height="966"></canvas></div><div class="muted">↑ 北　 ·　${district ? '生活区　 ·　点楼名或店名即可导航' : directory ? '点击楼名即可导航　 ·　位置近似' : '虚线为导航路线　 ·　位置近似'}</div></div>${list}</div>`
          : list,
        [],
        big,
      )
      if (big) {
        $('stampMap').onclick = () => ui.atlas(true)
        $('directory').onclick = () => ui.atlas(true, true)
        $('life').onclick = () => ui.atlas(true, 'life')
        const guide = document.createElement('button')
        guide.id = 'route-toggle'
        function displayRoute() {
          guide.setAttribute('aria-pressed', g.arrows)
          guide.innerHTML = icon('compass', 15) + ' 路面箭头 · ' + (g.arrows ? '开' : '关') + ' <kbd>G</kbd>'
        }
        guide.onclick = () => {
          g.toggleArrows()
          displayRoute()
        }
        displayRoute()
        overlay.querySelector('section').appendChild(guide)
        const errand = overlay.querySelector('[data-errand]')
        if (errand)
          errand.onclick = () => {
            ui.clear()
            g.track(errand.dataset.errand)
          }
        const plot = $('big')
        const pins = paint(plot, g.outPos(), g.cam.yaw, g.path, g.target, g.won, true, g.bike, directory)
        for (const { id, name, left, top, house } of pins) {
          const el = document.createElement('button')
          el.className = 'campus-pin' + (house ? ' dorm-pin' : '') + (g.target === id ? ' selected' : '')
          el.textContent = name
          el.dataset.pin = id
          el.style.left = left + '%'
          el.style.top = top + '%'
          const item = overlay.querySelector('[data-nav="' + id + '"]')
          el.onclick = () => item.click()
          for (const [source, other] of [
            [el, item],
            [item, el],
          ]) {
            source.onpointerenter = source.onfocus = () => other.classList.add('highlight')
            source.onpointerleave = source.onblur = () => other.classList.remove('highlight')
          }
          plot.parentElement.appendChild(el)
        }
      }
      overlay.querySelectorAll('[data-nav]').forEach(
        (el) =>
          (el.onclick = () => {
            ui.clear()
            g.track(el.dataset.nav)
          }),
      )
      overlay
        .querySelectorAll('[data-place]')
        .forEach((el) => (el.onclick = () => ui.detail(el.dataset.place, big)))
    },
    detail(id, big) {
      const s = stop(id),
        won = g.won.includes(id),
        d = near(s, g.outPos())
      const actions = [['设为导航目的地', () => g.track(id), 'compass']]
      if (won) actions.push(['快速前往', () => g.travel(id), 'flag'])
      actions.push(['返回' + (big ? '地图' : '手册'), () => ui.atlas(big)])
      ui.card(
        'detail',
        '地点信息　/　直线约 ' + Math.round(d) + ' m',
        s.name,
        '<p>' + g.notes[id] + '</p><p><b>' + (won ? '✓ 已盖章　' : '探索目标　') + s.task + '</b></p>',
        actions,
      )
    },
    refresh() {
      pad.refresh()
      $('music').innerHTML = icon(g.audio.on ? 'sound' : 'mute')
      $('music').title = g.audio.on ? '关闭声音' : '开启声音'
      $('weather').innerHTML = g.w.climate.rain ? icon('rain') + ' 阵雨' : icon('sun') + ' 晴天'
      const dusk = g.w.climate.evening
      $('daylight').innerHTML = icon('sunset') + (dusk ? ' 傍晚' : ' 白天')
      $('daylight').setAttribute('aria-pressed', dusk)
      $('daylight').title = dusk ? '切换到白天' : '切换到傍晚'
      $('weather').title = '切换天气'
      $('speed').hidden = !g.bike.riding
      $('controls').innerHTML = g.bike.riding ? rideHints : walkHints
      $('badge').textContent = g.won.length + ' / 8'
    },
    update(dt, time) {
      const p = g.p.pos,
        r = g.room,
        obj = g.goal(),
        a = g.cam.yaw
      timer -= dt
      const interact = g.nearby
      pad.showMount(!!interact?.label.includes('F 骑车'))
      $('prompt').hidden = !interact
      if (interact && $('prompt').dataset.name !== interact.label) {
        $('prompt').dataset.name = interact.label
        $('prompt').innerHTML =
          '<kbd>E</kbd>' + interact.label.replace('　/　F 骑车', '<span class="mountHint">/ F 骑车</span>')
      }
      if (timer <= 0) {
        timer = 0.1
        if (g.bike.riding) {
          $('speed').querySelector('span').textContent = g.bike.braking
            ? '刹车'
            : g.bike.speed < 0
              ? '倒车'
              : '九号'
          $('speed').querySelector('b').textContent = Math.round(3.6 * Math.abs(g.bike.speed))
        }
        const zone = r?.bedroom
          ? g.host.name.slice(0, -2) + ' · 六人间'
          : r
            ? (g.host.diningName ?? g.host.name)
            : g.lift.occupied()
              ? g.lift.zone
              : region(p)
        if (lastZone !== zone) {
          lastZone = zone
          $('zone').innerHTML = icon('pin', 16) + zone
        }
        if (r) roomMap($('mini'), p, a, r.space.blocks, r.action, r.stalls, r.bedroom, r.visit)
        else paint($('mini'), p, a, g.path, g.target, g.won, false, g.bike)
        const arrow = tag.querySelector('svg'),
          b = tag.querySelector('b')
        if (obj) {
          let d = near(p, obj),
            q = !g.race && !r && g.path.length > 6 && d > 6 ? { x: g.path[5][0], z: g.path[5][1] } : obj
          arrow.style.transform = 'rotate(' + wrap(Math.atan2(q.x - p.x, p.z - q.z) - a) + 'rad)'
          tag.querySelector('span').textContent = obj.text
          b.textContent = g.race
            ? Math.floor(g.race.index / 8) + ' / 4　' + g.race.clock.toFixed(1) + ' s'
            : Math.ceil(!r && g.walkLength && d > 8 ? g.walkLength : d) + ' m'
        } else {
          arrow.style.transform = ''
          tag.querySelector('span').textContent = '自由漫游'
          b.textContent = '已集齐'
        }
      }
      let visible = 0
      const labels = []
      for (const m of g.markers().sort((a, b) => Number(b.active) - Number(a.active))) {
        const d = near(m, p)
        if (d > m.range || d < (m.store ? 2.71 : m.id === 'gate' ? 6 : 1.45)) continue
        const compact = m.store && d < 26
        const vec = new T.Vector3(m.x, (compact ? Math.max(1.3, m.y - 0.71) : m.y) + elevation(m.x, m.z), m.z)
        if (g.space.camera(g.w.camera.position, vec) < 0.97) continue
        vec.project(g.w.camera)
        if (vec.z > 1 || vec.z < 0 || Math.abs(vec.x) > 0.91 || vec.y > 0.64 || vec.y < -0.68) continue
        const px = Math.round(((1 + vec.x) * innerWidth) / 2)
        const py = Math.round(((1 - vec.y) * innerHeight) / 2 + Math.sin(time * 2.8) * 3)
        const radius = compact ? 19 : Math.min(107, m.text.length * 6.3 + 14)
        if (
          labels.some(([x, y, r]) => Math.abs(px - x) < radius + r + 6 && Math.abs(py - y) < (compact ? 47 : 71))
        )
          continue
        if (Math.abs(px - innerWidth * 0.5) < innerWidth * 0.058 && py > innerHeight * (r ? 0.54 : 0.57)) continue
        labels.push([px, py, radius])
        let el = pins.children[visible]
        if (!el) {
          el = document.createElement('div')
          pins.appendChild(el)
        }
        if (el.dataset.id !== m.text + !!m.active) {
          el.className = 'marker' + (m.active ? ' active' : '')
          el.innerHTML = '<span>' + m.text + '</span><i>' + icon(m.icon, 17) + '</i>'
          el.dataset.id = m.text + !!m.active
        }
        el.classList.toggle('compact', !!compact)
        el.style.transform = 'translate(-50%,-100%) translate(' + px + 'px,' + py + 'px)'
        visible++
      }
      while (pins.children.length > visible) pins.lastChild.remove()
    },
  }
  $('music').onclick = () => {
    g.audio.toggle()
    ui.refresh()
  }
  $('weather').onclick = g.weather
  $('daylight').onclick = () => {
    const climate = g.w.climate
    climate.evening = !climate.evening
    ui.refresh()
    ui.toast(climate.evening ? '傍晚 · 校道亮灯了' : '白天 · 晨光回到校园')
  }
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      ui.toast('浏览器未允许全屏')
    }
  }
  $('pause').onclick = ui.pause
  $('manual').onclick = () => ui.atlas(false)
  $('radar').onclick = () => ui.atlas(true)
  $('target').onclick = () =>
    ui.atlas(
      true,
      lifeStops.some((s) => s.id === g.target) || g.target === 'locker' || g.target === 'xia'
        ? 'life'
        : academicStops.includes(g.target),
    )
  $('prompt').onclick = g.interact
  overlay.onclick = (e) => {
    if (e.target === overlay) ui.clear()
  }
  ui.refresh()
  return ui
}
