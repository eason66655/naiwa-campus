import assert from 'node:assert/strict'

// Touch events go through Chromium's hit-testing and pointer capture, as on a phone.
export async function touchTour(browser, url, snapshot = async () => {}) {
  const ctx = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 392, height: 844 },
    deviceScaleFactor: 2,
  })
  try {
    const t = await ctx.newPage()
    t.setDefaultTimeout(14000)
    const errors = []
    t.on('pageerror', (e) => errors.push(e.message))
    await t.goto(url)
    await t.waitForFunction(() => window.game?.p && game.nearby && !game.busy)
    const cd = await ctx.newCDPSession(t)
    const point = async (selector, id) => {
      const b = await t.locator(selector).boundingBox()
      assert(b, selector)
      return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 }
    }
    const dispatch = (type, ...touchPoints) =>
      cd.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints })
    assert((await t.locator('#stick span').boundingBox()).width >= 36)
    await snapshot(t, 'touchStart')
    await t.tap('#prompt')
    await t.waitForFunction(() => game.bike.riding && game.nearby?.label.includes('下车'))
    const home = await point('#stick', 1),
      gas = { ...home, y: home.y - 46 }
    await dispatch('Start', home)
    await dispatch('Move', gas)
    await t.waitForFunction(() => game.bike.speed > 2)
    const brake = await point('#padAction', 2)
    await dispatch('Start', gas, brake)
    await t.waitForFunction(() => game.touch.brake && game.bike.braking)
    await dispatch('End')
    await t.waitForFunction(() => !game.touch.brake && !game.touch.y)
    await snapshot(t, 'touchRide')
    await t.tap('#prompt')
    await t.waitForFunction(() => !game.bike.riding)
    await t.tap('#padAction')
    await t.waitForFunction(() => !game.p.ground)
    await t.waitForFunction(() => game.p.ground)
    await t.setViewportSize({ width: 844, height: 392 })
    await t.waitForFunction(() => game.w.camera.aspect > 2)
    await snapshot(t, 'touchWide')
    const finger = { x: 324, y: 174, id: 1 },
      other = { x: 508, y: 174, id: 2 }
    const zoom = await t.evaluate(() => game.cam.zoom)
    await dispatch('Start', finger, other)
    await dispatch('Move', finger, { ...other, x: 599 })
    await t.waitForFunction((z) => game.cam.zoom < z - 0.5, zoom)
    await dispatch('Move', finger, other)
    await dispatch('End')
    await t.waitForFunction((z) => Math.abs(game.cam.zoom - z) < 0.01, zoom)
    const origin = await t.evaluate(() => [game.p.pos.x, game.p.pos.z, game.cam.yaw])
    const start = await point('#stick', 1),
      push = { ...start, y: start.y - 46 }
    const camera = { x: 527, y: 184, id: 2 }
    await dispatch('Start', start)
    await dispatch('Move', push)
    await dispatch('Start', push, camera)
    await dispatch('Move', push, { ...camera, x: 589, y: 181 })
    await t.waitForFunction(
      ([x, z, a]) =>
        game.touch.fast && game.cam.yaw > a + 0.1 && Math.hypot(game.p.pos.x - x, game.p.pos.z - z) > 0.16,
      origin,
    )
    await dispatch('End')
    await t.waitForFunction(() => game.touch.y === 0)
    await dispatch('Start', start)
    await dispatch('Move', push)
    await t.waitForFunction(() => game.touch.fast)
    const radar = await point('#radar', 2)
    await dispatch('Start', push, radar)
    await dispatch('End', push)
    await dispatch('End')
    if (!(await t.evaluate(() => !!game.ui.modal))) await t.tap('#radar')
    await t.waitForFunction(() => game.ui.modal === 'map' && game.touch.y === 0)
    await t.locator('#life').tap()
    await t.waitForFunction(() => document.querySelectorAll('.dorm-pin').length >= 10)
    await snapshot(t, 'touchMap')
    await t.locator('.x').tap()
    await t.tap('#daylight')
    await t.tap('#weather')
    await t.waitForFunction(() => game.w.climate.evening && game.w.climate.rain)
    await snapshot(t, 'touchEvening')
    assert.deepEqual(errors, [])
    console.log(
      'Touch controls passed on portrait and landscape Chrome, including simultaneous steering, braking, jump, map and sky switches.',
    )
  } finally {
    await ctx.close()
  }
}
