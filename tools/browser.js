import { touchTour } from './touch.js'
import { rideGuide } from './rideguide.js'
import { visitBedroom } from './bedroom.js'
import { visitLife } from './life.js'
// Real WebGL smoke test. Drive the player on its navigation mesh with normal movement and collision.
import { visitBuildings } from './visits.js'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const server = await createServer({ server: { host: '127.0.0.1', port: 5186, open: false } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1360, height: 800 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && /shader|webgl|framebuffer/i.test(m.text())) errors.push(m.text().slice(0, 420))
  })
  page.setDefaultTimeout(9000)
  const key = (k) => page.keyboard.press(k),
    wait = (fn) => page.waitForFunction(fn)
  const ready = () => wait(() => window.game?.p && !game.busy)
  const dialog = (mode) => page.waitForFunction((mode) => game.ui.modal === mode, mode)
  await page.goto(server.resolvedUrls.local[0])
  await ready()
  for (const [width, height, low] of [
    [1024, 650, true],
    [1360, 800, false],
  ]) {
    await page.setViewportSize({ width, height })
    await key('Escape')
    await page.locator('.opt').filter({ hasText: '画质' }).click()
    await key('Escape')
    await page.waitForFunction((low) => game.w.climate.low === low, low)
    assert.equal(
      await page.evaluate(async () => {
        await new Promise(requestAnimationFrame)
        const gl = game.w.renderer.getContext()
        return gl.getError()
      }),
      0,
    )
  }
  const check = await page.evaluate(async () => {
    const {
      entrances,
      stops,
      landmarks,
      lifeStops,
      parcelStops,
      near,
      inside,
      W,
      byId,
      roofLines,
      gallery,
      sheltered,
      region,
    } = await import('/src/map.js')
    const w = game.space,
      dest = [
        ...stops,
        ...landmarks,
        ...lifeStops,
        ...parcelStops,
        ...entrances.map((b) => ({ id: b.id, x: b.door[0], z: b.door[1] })),
      ]
    const blocked = []
    for (const s of dest) {
      const v = game.p.pos.clone(),
        path = w.route(v, s)
      if (!w.clear(s.x, s.z) || !path.length) {
        blocked.push(s.id)
        continue
      }
      for (const [x, z] of path) {
        w.move(v, x - v.x, z - v.z)
        if (Math.hypot(x - v.x, z - v.z) > 0.05) {
          blocked.push(s.id + ' obstacle')
          break
        }
      }
      if (near(v, s) > 2) blocked.push(s.id + ' endpoint')
    }
    const [left, right] = roofLines
    for (const lane of [left, gallery, right]) {
      const pos = game.p.pos.clone().set(lane[0][0], 0.044, lane[0][1])
      for (const [x, z] of lane) {
        w.move(pos, x - pos.x, z - pos.z)
        if (Math.hypot(pos.x - x, pos.z - z) > 0.03 || !w.clear(x, z, 0.69)) blocked.push('gallery path ' + x)
        if (sheltered(x, z) !== (lane !== gallery) || region({ x, z }) !== '体育馆长廊')
          blocked.push('roof footprint ' + x)
        if (lane !== gallery) {
          game.cam.pitch = 0.91
          game.cam.yaw = 2.21
          game.cam.update(0, pos, w, false, true)
          if (game.w.camera.position.y > 2.69) blocked.push('ceiling ' + x)
        }
      }
    }
    for (const lane of [left, right]) {
      for (const i of [4, 12, 21, 30, 36]) {
        const [x, z] = lane[i],
          dx = x - gallery[i][0],
          dz = z - gallery[i][1]
        const v = { x, z }
        w.move(v, dx, dz)
        if (Math.hypot(v.x - x, v.z - z) > 1.8 || w.clear(x + dx, z + dz)) blocked.push('bank ' + i)
      }
    }
    for (const s of ['teach', 'd1', 'd3']) {
      const v = { x: byId.gym.door[0], z: byId.gym.door[1] }
      const goal = { x: byId[s].door[0], z: byId[s].door[1] }
      const path = w.route(v, goal)
      if (!path.some(([x, z]) => Math.hypot(x - gallery[19][0], z - gallery[19][1]) < 8))
        blocked.push('bypass ' + s)
      for (const [x, z] of path) {
        w.move(v, x - v.x, z - v.z)
        if (Math.hypot(v.x - x, v.z - z) > 0.05) {
          blocked.push('gym route ' + s)
          break
        }
      }
      if (near(v, goal) > 2) blocked.push('gym destination ' + s)
    }
    game.cam.pitch = 0.113
    game.cam.yaw = (await import('/src/map.js')).northView
    game.cam.update(0, game.p.pos, w, false, true)
    if (game.start.id !== 'north' || near(game.p.pos, game.start) > 0.01 || game.target !== 'north')
      blocked.push('start')
    const test = { x: -9, z: -4.65 }
    w.move(test, -100, 0)
    if (!inside(test.x, test.z)) blocked.push('boundary')
    // Aim at the bare facade between the portal and the first planter.
    ;[test.x, test.z] = W(145, -10)
    const [wx, wz] = W(185, -10)
    w.move(test, wx - test.x, wz - test.z)
    if (Math.abs(W.local(test.x, test.z)[0] - 149.38) > 0.22) blocked.push('wall')
    for (let u = 137; u <= 222; u += 0.25) if (!w.clear(...W(u, -3.6))) blocked.push('Xiude archway ' + u)
    for (const [z, open] of [
      [-276, false],
      [-260, true],
    ]) {
      const point = { x: 313, z }
      w.move(point, 7, 0)
      if (open ? point.x < 319.9 : point.x >= 316.5 || point.x < 315) blocked.push('fence ' + z)
    }
    return blocked
  })
  assert.deepEqual(check, [])
  console.log('Both covered walks, open lane, roof clearance and gym routes to teaching and dorm areas passed.')
  // Ride with keyboard input, then exercise each bend with the same vehicle physics at a fixed timestep.
  await page.getByText('骑上九号电动车', { exact: false }).waitFor()
  await key('e')
  await wait(() => game.bike.riding)
  await page.keyboard.down('w')
  await wait(() => game.bike.speed === 40 / 3.6 && document.querySelector('#speed b').textContent === '40')
  await page.keyboard.down('Shift')
  await wait(() => game.bike.speed === 25 && document.querySelector('#speed b').textContent === '90')
  await page.keyboard.up('Shift')
  await page.keyboard.up('w')
  await page.keyboard.down('Space')
  await wait(() => game.bike.speed === 0 && game.bike.braking)
  await page.keyboard.up('Space')
  await page.keyboard.down('s')
  await wait(() => game.bike.speed < -1)
  await page.keyboard.up('s')
  await wait(() => game.bike.speed === 0)
  await page.keyboard.down('d')
  await wait(() => game.bike.angle < game.bike.homeAngle - 0.15)
  await page.keyboard.up('d')
  await key('e')
  await wait(() => !game.bike.riding && game.p.ground)
  await key('f')
  await wait(() => game.bike.riding)
  await key('Escape')
  await dialog('pause')
  await key('Escape')
  const result = await page.evaluate(async () => {
    const { N, hallDrive, lakeDrive, dormDrive, southFork } = await import('/src/map.js')
    const { bike: b, p } = game
    ;[b.x, b.z] = b.home
    b.angle = b.homeAngle
    b.park()
    b.mount(p)
    for (let i = 0; i < 1150; i++) b.update(1 / 60, p, 1, 0, true, false)
    const fail = []
    if (N.local(b.x, b.z)[1] < 215 || b.speed !== 0 || !game.space.clear(b.x, b.z))
      fail.push('bridge or library wall')
    for (const boost of [false, true]) {
      ;[b.x, b.z] = b.home
      b.angle = b.homeAngle
      b.park()
      b.mount(p)
      for (let i = 0; i < 100; i++) b.update(1 / 60, p, 1, 0, boost, false)
      const { x: bx, z: bz, speed } = b
      for (let i = 0; i < 30; i++) b.update(1 / 60, p, 0, 0, false, true)
      if (
        speed !== (boost ? 25 : 40 / 3.6) ||
        b.speed !== 0 ||
        Math.hypot(b.x - bx, b.z - bz) > (boost ? 5.6 : 1.13)
      )
        fail.push('braking distance')
      for (const tail of [dormDrive, southFork]) {
        const pts = [...hallDrive, ...lakeDrive.slice(1), ...tail.slice(1)]
        ;[b.x, b.z] = pts[0]
        b.angle = Math.atan2(pts[1][0] - b.x, pts[1][1] - b.z)
        b.park()
        b.mount(p)
        let j = 1
        for (let i = 0; i < 5000; i++) {
          while (j < pts.length && Math.hypot(pts[j][0] - b.x, pts[j][1] - b.z) < 8) j++
          if (j === pts.length) break
          const [x, z] = pts[j],
            d = b.angle - Math.atan2(x - b.x, z - b.z)
          const steer = Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 2.9))
          b.update(1 / 60, p, 1, steer, boost, false)
          if (!b.speed) break
        }
        if (j !== pts.length) fail.push('road at ' + j + ' of ' + pts.length)
      }
    }
    return fail
  })
  assert.deepEqual(result, [])
  await key('e')
  for (const id of ['center', 'gallery', 'd1', 'court', 'bike']) {
    await key('m')
    await page.locator('[data-nav=' + id + ']').click()
    assert(await page.evaluate((id) => game.target === id && !!game.goal(), id))
  }
  // Park by the dorm door, go inside, leave, find the parked bike and ride away.
  await page.evaluate(async () => {
    const { stop } = await import('/src/map.js')
    const b = game.bike,
      s = stop('d1')
    b.x = s.x
    b.z = s.z + 1.8
    b.angle = Math.PI
    b.mount(game.p)
    game.update(0.016)
  })
  await key('e')
  await wait(() => game.nearby?.label.includes('学一公寓'))
  await key('e')
  await wait(() => !game.busy && game.host?.id === 'd1')
  await page.keyboard.down('s')
  await wait(() => game.p.pos.z > 7)
  await page.keyboard.up('s')
  await key('e')
  await wait(() => !game.room && !game.busy)
  await key('f')
  await wait(() => game.bike.riding)
  const relief = await page.evaluate(async () => {
    const { walkingLevel, elevation } = await import('/src/relief.js')
    const { p, bike: b, space: w, cam } = game,
      fail = []
    Object.assign(b, { x: 406, z: -230, angle: Math.PI / 2 })
    b.mount(p)
    let slope = false
    const grounded = () => Math.abs(p.pos.y - walkingLevel(p.pos.x, p.pos.z) - 0.044) < 0.0001
    for (let i = 0; i < 180; i++) {
      b.update(1 / 60, p, 1, 0, true, false)
      if (Math.abs(b.pitch) > 0.055) slope = true
      if (!grounded()) fail.push('ride height')
    }
    if (!slope || b.x < 432 || p.pos.y < 3.9) fail.push(['ride grade', b.x, b.z, p.pos.y])
    b.park()
    for (const [x, z, end, endZ = z] of [
      [321, -128, 346],
      [339, -188, 373],
      [325, -171, 346, -161],
      [346, -161, 325, -171],
      [346, -161, 371],
      [371, -161, 346],
    ]) {
      const sign = Math.sign(end - x)
      const a = Math.atan2(end - x, endZ - z)
      cam.yaw = Math.PI - a
      cam.pitch = 0.11
      p.reset(x, z, a)
      for (let i = 0; i < 360 && (end - p.pos.x) * sign > 0; i++) {
        p.update(1 / 60, Math.sin(a), Math.cos(a), true, w)
        cam.update(1 / 60, p.pos, w, false, i === 0)
        const eye = game.w.camera.position
        if (!grounded() || eye.y < elevation(eye.x, eye.z) + 0.12) {
          fail.push(['slope', p.pos.x, p.pos.z])
          break
        }
      }
      if (Math.hypot(end - p.pos.x, endZ - p.pos.z) > 0.2) fail.push(['blocked', x, z, p.pos.x])
    }
    // Walk across the entire inner street through the curved step court and out the other end.
    for (const [x, z, end, endZ] of [
      [482, -236, 482, -144],
      [482, -144, 473, -143],
      [473, -143, 455, -125],
      [455, -125, 438, -112],
      [438, -112, 433, -38],
    ]) {
      const length = Math.hypot(end - x, endZ - z),
        a = Math.atan2(end - x, endZ - z)
      p.reset(x, z, a)
      cam.yaw = Math.PI - a
      cam.pitch = 0.29
      for (let i = 0; i < (length * 60) / 6.72 + 4; i++) {
        p.update(1 / 60, Math.sin(a), Math.cos(a), true, w)
        cam.update(1 / 60, p.pos, w, false, i === 0)
        if (!grounded()) {
          fail.push('inner street floor')
          break
        }
      }
      if (Math.hypot(end - p.pos.x, endZ - p.pos.z) > 0.45) fail.push(['blocked mall', x, z, p.pos.x, p.pos.z])
    }
    p.reset(334, -166, 1.57)
    p.jump()
    let max = 0
    for (let i = 0; i < 100; i++) {
      p.update(1 / 60, 1, 0, true, w)
      max = Math.max(max, p.pos.y - walkingLevel(p.pos.x, p.pos.z))
    }
    if (!p.ground || max < 0.6 || !grounded()) fail.push('uphill jump')
    return fail
  })
  assert.deepEqual(relief, [])
  for (const id of ['d1', 'd2', 'd3', 'food1', 'food']) {
    const entry = await page.evaluate(async (id) => {
      const { entrances } = await import('/src/map.js')
      const b = entrances.find((b) => b.id === id && b.secondary)
      game.p.reset(...b.door, b.a + Math.PI)
      game.update(0.016)
      return { name: b.name, door: b.door, prompt: game.nearby?.label }
    }, id)
    assert(entry.prompt?.includes(entry.name), JSON.stringify(entry))
    await key('e')
    await wait(() => game.host?.secondary && !game.busy)
    assert.equal(await page.evaluate(() => game.host.name), entry.name)
    const clear = await page.evaluate(() => {
      const { p, space, room } = game
      space.move(p.pos, 0, room.action.z - p.pos.z)
      const reachable = Math.abs(p.pos.z - room.action.z) < 0.015
      space.move(p.pos, 0, 8.7 - p.pos.z)
      game.update(0.016)
      return reachable && game.nearby?.label.includes('离开')
    })
    assert(clear, 'central aisle ' + id)
    await key('e')
    await wait(() => !game.room && !game.busy)
    assert(
      await page.evaluate(([x, z]) => Math.hypot(game.p.pos.x - x, game.p.pos.z - z) < 4.4, entry.door),
      'wrong door ' + id,
    )
  }
  console.log('Three courtyard side entrances and both upstairs dining areas passed.')
  const stairsCheck = await page.evaluate(async () => {
    const { W, westAxis, xiudeHeight, xiudeCover } = await import('/src/map.js')
    const { p, cam, w, space } = game
    for (const v of [2.5, 7.4]) {
      for (const dir of [1, -1]) {
        const start = dir === 1 ? 136 : 152.6
        const yaw = westAxis + (dir * Math.PI) / 2
        p.reset(...W(start, v), yaw)
        cam.yaw = Math.PI - yaw
        cam.pitch = 0.16
        for (let i = 0; i < 170; i++) {
          p.update(1 / 60, Math.sin(yaw), Math.cos(yaw), true, space)
          cam.update(1 / 60, p.pos, space, false, i === 0)
          const eye = w.camera.position
          if (Math.abs(p.pos.y - 0.044 - xiudeHeight(p.pos.x, p.pos.z)) > 0.001) return 'feet'
          if (eye.y < xiudeHeight(eye.x, eye.z) + 0.15) return 'camera'
          const [u] = W.local(p.pos.x, p.pos.z)
          if (dir === 1 ? u > 152.2 : u < 136.5) break
          if (i === 169) return 'blocked stair'
        }
      }
    }
    for (const u of [152, 158, 191.5]) {
      p.reset(...W(u, -3.6), westAxis + Math.PI / 2)
      cam.pitch = 0.93
      cam.update(0, p.pos, space, false, true)
      if (w.camera.position.y > xiudeCover(p.pos.x, p.pos.z) - 0.4) return 'bridge camera'
    }
    return 'ok'
  })
  assert.equal(stairsCheck, 'ok')
  for (const side of [2.5, 7.5]) {
    const prompt = await page.evaluate(async (side) => {
      const { W, westAxis } = await import('/src/map.js')
      const { p, cam, space } = game
      p.reset(...W(153, side), westAxis + Math.PI / 2)
      cam.pitch = 0.1
      cam.yaw = Math.PI / 2 - westAxis
      cam.update(0, p.pos, space, false, true)
      game.update(0.016)
      return game.nearby?.label
    }, side)
    assert.equal(prompt, '进入修德楼二楼')
    await key('e')
    await wait(() => game.host?.id === 'teach' && game.host.upstairs && !game.busy)
    await page.keyboard.down('s')
    await wait(() => game.p.pos.z > 7.2)
    await page.keyboard.up('s')
    await key('e')
    await wait(() => !game.room && !game.busy)
    assert(
      await page.evaluate(async (side) => {
        const { W } = await import('/src/map.js')
        const { x, y, z } = game.p.pos
        return y > 4.4 && Math.abs(W.local(x, z)[1] - side) < 0.05 && game.space.clear(x, z)
      }, side),
    )
  }
  console.log('Xiude stairs, both upper doors, archway, bridge and camera passed.')
  const hallCheck = await page.evaluate(async () => {
    const { byId, stop, N } = await import('/src/map.js')
    const hall = byId.center
    const { p, w, space } = game
    const { sheltered } = await import('/src/map.js')
    if (!sheltered(...hall.door) || sheltered(...N(-69, 281))) return 'awning footprint'
    game.cam.pitch = 0.93
    game.cam.yaw = -hall.a
    game.cam.update(0, p.pos.clone().set(hall.door[0], 0.044, hall.door[1]), space, false, true)
    if (w.camera.position.y > 3.69) return 'awning camera'
    game.cam.pitch = 0.113
    const view = { x: byId.gym.door[0], z: byId.gym.door[1] }
    const points = space.route(view, stop('center'))
    for (const [x, z] of points) space.move(view, x - view.x, z - view.z)
    if (Math.hypot(view.x - hall.door[0], view.z - hall.door[1]) > 2) return 'route'
    const building = w.kit.cells.filter(([, range]) => range === 580)
    if (!building.length) return 'missing hall geometry'
    for (const [x, z] of [byId.gym.door, N(-69, 211), N(-12, -16)]) {
      w.kit.update({ x, z }, 0.75)
      if (!building.every(([m]) => m.visible)) return 'culled'
    }
    p.reset(...hall.door, hall.a + Math.PI)
    game.update(0.016)
    return game.nearby?.label
  })
  assert.equal(hallCheck, '进入大礼堂')
  await key('e')
  await wait(() => game.host?.room === 'hall' && !game.busy)
  await page.keyboard.down('w')
  await wait(() => game.nearby?.label.includes('校园音乐会'))
  await page.keyboard.up('w')
  await key('e')
  await dialog('activity')
  await key('e')
  await wait(() => game.done && !game.ui.modal)
  await page.keyboard.down('s')
  await wait(() => game.nearby?.label.includes('离开大礼堂'))
  await page.keyboard.up('s')
  await key('e')
  await wait(() => !game.room && !game.busy)
  assert(
    await page.evaluate(async () => {
      const { near, stop } = await import('/src/map.js')
      return near(game.p.pos, stop('center')) < 4.4 && !game.won.length
    }),
  )
  console.log('Auditorium visibility, gym approach, entry, concert and return to the library lane passed.')
  console.log(
    'Fence and gate collision, both staircases, ramp in both directions, jump, camera and scooter grade passed.',
  )
  await page.reload()
  await ready()
  console.log('Scooter keyboard, gate, bridge, parking, landmarks, dorm and roundabout routes passed.')
  // Check the rendered look direction, independently of the controller's angle conventions.
  const look = () =>
    page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return game.w.camera.getWorldDirection(game.p.pos.clone()).toArray()
    })
  const initial = await look()
  await page.mouse.move(680, 400)
  await page.mouse.down()
  await page.mouse.move(800, 340, { steps: 4 })
  const turned = await look()
  assert(initial[0] * turned[2] - initial[2] * turned[0] > 0.3, 'drag right to look right')
  assert(turned[1] > initial[1] + 0.1, 'drag up to look up')
  const [dx, dz] = await page.evaluate(() => game.cam.axes(0, 1))
  assert(dx * turned[0] + dz * turned[2] > 0.95, 'W follows the rotated camera')
  await page.mouse.move(680, 400, { steps: 4 })
  await page.mouse.up()
  const restored = await look()
  assert(
    restored.every((v, i) => Math.abs(v - initial[i]) < 0.01),
    'left and down restore view',
  )
  console.log('Mouse drag directions and camera-relative movement passed.')
  await key('m')
  await dialog('map')
  await key('Escape')
  await key('b')
  await dialog('book')
  await key('Escape')
  await key('Escape')
  await dialog('pause')
  await page.getByText('北门 · 关闭迎新布置').click()
  await wait(() => !game.w.welcome.event.visible)
  assert(await page.evaluate(async () => game.space.clear(...(await import('/src/map.js')).N(-16.94, -1.55))))
  await page.getByText('北门 · 开启迎新布置').click()
  await wait(() => game.w.welcome.event.visible)
  assert(await page.evaluate(async () => !game.space.clear(...(await import('/src/map.js')).N(-16.94, -1.55))))
  await key('Escape')
  await page.keyboard.down('w')
  await wait(() => game.p.pos.z > game.start.z + 2.85)
  await page.keyboard.up('w')
  await key('Space')
  await wait(() => game.p.pos.y > 0.8)
  await wait(() => game.p.ground)
  await key('e')
  await dialog('dialog')
  await key('e')
  await dialog('stamp')
  await key('e')
  assert(await page.evaluate(() => game.won.includes('north')))
  console.log('North gate, keyboard, dialogs, jump and boundary checks passed.')
  await page.evaluate(async () => {
    const { byId } = await import('/src/map.js')
    game.p.reset(...byId.food3.door, 0)
    game.update(0.016)
  })
  await key('e')
  await wait(() => !game.busy && game.host?.room === 'shop')
  await page.keyboard.down('w')
  await wait(() => game.p.pos.z < -3.4)
  await page.keyboard.up('w')
  await key('e')
  await dialog('activity')
  await key('e')
  await wait(() => game.done)
  await page.keyboard.down('s')
  await wait(() => game.p.pos.z > 7)
  await page.keyboard.up('s')
  await key('e')
  await wait(() => !game.room && !game.busy)
  assert(await page.evaluate(() => game.won.length === 1))
  await page.reload()
  await ready()
  const walk = async (id) => {
    const result = await page.evaluate(async (id) => {
      const { stop, near } = await import('/src/map.js'),
        g = game,
        to = stop(id)
      const nodes = g.space.route(g.p.pos, to)
      for (const [x, z] of nodes) {
        let dx = x - g.p.pos.x,
          dz = z - g.p.pos.z,
          len = Math.hypot(dx, dz)
        if (len < 0.01) continue
        g.space.move(g.p.pos, dx, dz)
        if (Math.hypot(x - g.p.pos.x, z - g.p.pos.z) > 0.1) return 'blocked at ' + [x, z].join(',')
      }
      g.update(0.016)
      if (near(g.p.pos, to) > 1.8 || !g.nearby) return 'missed ' + id
      return 'ok'
    }, id)
    assert.equal(result, 'ok', id + ' ' + result)
  }
  const room = async (id) => {
    await key('e')
    await wait(() => game.room && !game.busy)
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await wait(() => game.p.pos.z < -3.5)
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await key('e')
    await dialog('activity')
    if (id === 'teach') {
      await key('e')
      await dialog('retry')
      await key('e')
      await dialog('activity')
      await page.getByText('逆时针', { exact: true }).click()
    } else await key('e')
    await dialog('stamp')
    await key('e')
    await page.keyboard.down('Shift')
    await page.keyboard.down('s')
    await wait(() => game.p.pos.z > 7.13)
    await page.keyboard.up('s')
    await page.keyboard.up('Shift')
    await key('e')
    await wait(() => !game.room && !game.busy)
    assert(await page.evaluate(() => game.w.camera.position.distanceTo(game.p.pos) > 2.5), 'camera exit ' + id)
  }
  for (const id of ['library', 'track', 'd3', 'food', 'plaza', 'teach', 'gate']) {
    await walk(id)
    if (['teach', 'food', 'd3', 'library'].includes(id)) await room(id)
    else {
      await key('e')
      if (id === 'track') {
        await dialog('run')
        await key('e')
        await page.evaluate(() => {
          const g = game
          for (let i = 0; i < 1500 && g.race; i++) {
            const goal = g.goal(),
              v = g.p.pos
            g.cam.yaw = Math.atan2(goal.x - v.x, v.z - goal.z)
            g.keys.add('KeyW')
            g.keys.add('ShiftLeft')
            g.update(0.05)
          }
          g.keys.clear()
        })
      }
      await dialog('stamp')
      await key('e')
    }
    assert(await page.evaluate((id) => game.won.includes(id), id))
    console.log('Earned', id)
  }
  await page.reload()
  await ready()
  assert.equal(await page.evaluate(() => game.won.length), 8)
  // Sample the visible meshes and world-space footfall under the real motion controller.
  const motion = await page.evaluate(async () => {
    const { N, spawn, northView } = await import('/src/map.js')
    const g = game,
      h = g.p,
      root = h.object
    const v = h.pos.clone(),
      foot = root.getObjectByName('FootL'),
      body = root.getObjectByName('Body')
    // Following the initial view must carry a player through the arch and over the bridge.
    const [x, z] = g.cam.axes(0, 1)
    for (let mode = 0; mode < 2; mode++) {
      h.reset(...spawn, -northView)
      for (let i = 0; i < 2150; i++) h.update(1 / 60, x, z, true, g.space)
      if (N.local(h.pos.x, h.pos.z)[1] < 221) throw Error('North approach blocked ' + h.pos.toArray())
      g.w.welcome.toggle()
    }
    const sizes = [],
      travel = [],
      contact = []
    const stride = (run, fps) => {
      h.reset(266, -260, 0)
      const anchor = v.clone()
      let held = false,
        n = 0,
        slip = 0
      for (let i = 0; i < 2 * fps; i++) {
        h.update(1 / fps, 0, 1, run, g.space)
        if (i < fps) continue
        const phase = h.motion.cycle % 1
        if (phase > 0.025 && phase < (run ? 0.25 : 0.41)) {
          foot.getWorldPosition(v)
          if (!held) {
            anchor.copy(v)
            held = true
          }
          slip = Math.max(slip, v.distanceTo(anchor))
          n++
        } else held = false
      }
      contact.push({ n, slip })
      travel.push(260 + h.pos.z)
      root.updateMatrixWorld(true)
      body.getVertexPosition(7500, v)
      body.localToWorld(v)
      sizes.push(v.distanceTo(h.pos))
    }
    for (const run of [false, true]) for (const fps of [30, 60, 120]) stride(run, fps)
    h.reset(266, -260, 0)
    h.jump()
    let load = 0,
      land = 0,
      height = 0
    for (let i = 0; i < 84; i++) {
      h.update(1 / 60, 0, 0, false, g.space)
      load = Math.max(load, h.motion.load)
      land = Math.max(land, h.motion.land)
      height = Math.max(height, h.pos.y)
    }
    return { skinned: body.isSkinnedMesh, sizes, travel, contact, load, land, height, ground: h.ground }
  })
  assert(motion.skinned && motion.sizes.every((y) => y > 0.5 && y < 1.9))
  assert(motion.ground && motion.land > 0.3 && motion.height > 1 && motion.load > 0.8)
  assert(
    motion.contact.every((c) => c.n >= 4 && c.slip < 0.015),
    JSON.stringify(motion),
  )
  for (const start of [0, 3]) {
    const sample = motion.travel.slice(start, start + 3)
    assert(Math.max(...sample) - Math.min(...sample) < 0.09)
  }
  console.log('Skinning, jump compression and foot contact passed at 30/60/120 simulation steps per second.')
  await key('Escape')
  await page.getByText('回到北门广场').click()
  await wait(() => !game.busy && Math.hypot(game.p.pos.x - game.start.x, game.p.pos.z - game.start.z) < 0.05)
  await key('m')
  await page.locator('[data-place=food]').click()
  await page.getByText('快速前往', { exact: true }).click()
  await wait(() => !game.busy && game.p.pos.x > 320)
  await page.locator('#weather').click()
  await page.locator('#music').click()
  assert(await page.evaluate(() => game.w.climate.rain && !game.audio.on))
  await visitBuildings(page)
  await visitLife(page)
  await visitBedroom(page)
  await rideGuide(page)
  await touchTour(browser, server.resolvedUrls.local[0])
  if (process.argv.includes('--offline')) {
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(resolve('../奶娃-广东机电校园漫游记.html')).href)
    await page.locator('#radar').waitFor()
    await key('e')
    await page.locator('#speed').waitFor()
    await key('e')
    await page.locator('#speed').waitFor({ state: 'hidden' })
    await page.reload()
    await page.locator('#radar').waitFor()
    await key('m')
    await page.locator('#big').waitFor()
    await page.getByText('北门广场', { exact: true }).first().waitFor()
    await key('Escape')
    await page.keyboard.down('w')
    try {
      await page.locator('#prompt').filter({ hasText: '小穗' }).waitFor()
    } finally {
      await page.keyboard.up('w')
    }
    await key('e')
    await page.getByText('领取报到印章').click()
    await page.getByText('继续漫游').click()
    await key('Escape')
    await page.getByText('北门 · 关闭迎新布置').click()
    await page.reload()
    await page.locator('#radar').waitFor()
    await key('Escape')
    await page.getByText('北门 · 开启迎新布置').waitFor()
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('naiwa.guide.v1'))), ['north'])
    console.log('Portable build starts offline.')
  }
  assert.deepEqual(errors, [])
  console.log('All eight stamps, building visits, reload and fast travel passed.')
} finally {
  await browser?.close()
  await server.close()
}
