import assert from 'node:assert/strict'
export async function rideGuide(page, shot = async () => {}) {
  const key = (k) => page.keyboard.press(k)
  const ready = () => page.waitForFunction(() => window.game?.p && !game.busy)
  await page.reload()
  await ready()
  await key('m')
  await page.locator('#life').click()
  await shot('living_map')
  await page.locator('[data-nav="d3"]').click()
  const stats = () =>
    page.evaluate(() => game.w.out.children.filter((m) => m.name === '校道导向' && m.visible).map((m) => m.count))
  await page.waitForTimeout(170)
  assert.equal((await stats()).length, 2)
  await key('g')
  await page.waitForTimeout(130)
  assert.deepEqual(await stats(), [])
  await key('m')
  await page.locator('#route-toggle').click()
  assert.equal(await page.locator('#route-toggle').getAttribute('aria-pressed'), 'true')
  await key('Escape')
  await key('e')
  assert(await page.evaluate(() => game.bike.riding))
  await page.locator('#daylight').click()
  await page.locator('#weather').click()
  await page.waitForTimeout(1050)
  await key('w')
  assert(await page.evaluate(() => game.bike.headlight.intensity > 0 && game.w.climate.rain))
  await page.evaluate(() => {
    const g = game,
      b = g.bike
    const path = g.path
    const state = (window.routeTest = { i: 0, t: 0, dist: 0, top: 0, clear: 0, path })
    window.drive = (distance) => {
      let steps = 0
      for (; state.dist < distance && steps++ < 2600;) {
        while (state.i < path.length - 1 && Math.hypot(b.x - path[state.i][0], b.z - path[state.i][1]) < 1.57)
          state.i++
        const [x, z] = path[state.i],
          d = Math.hypot(b.x - x, b.z - z)
        if (state.i === path.length - 1 && d < 1.36) break
        const a = b.angle - Math.atan2(x - b.x, z - b.z)
        const turn = Math.atan2(Math.sin(a), Math.cos(a))
        const bx = b.x,
          bz = b.z
        const throttle = Math.abs(turn) < 0.21 ? 1 : 0
        const brake = (Math.abs(turn) > 0.39 && b.speed > 2.15) || (Math.abs(turn) > 0.24 && b.speed > 5.3)
        b.update(1 / 45, g.p, throttle, Math.max(-1, Math.min(1, turn * 4.12)), false, brake)
        state.top = Math.max(state.top, Math.abs(b.speed * 3.6))
        state.dist += Math.hypot(bx - b.x, bz - b.z)
        if (!g.space.clear(b.x, b.z, 0.405)) throw Error('bike through collision')
        state.t += 1 / 45
      }
      const c = g.cam
      c.yaw = Math.PI - b.angle
      c.pitch = 0.151
      c.update(0, g.p.pos, g.space, false, true)
      g.track('d3')
      g.update(0.012)
      document.getElementById('toast').style.opacity = 0
      return {
        i: state.i,
        n: path.length,
        x: b.x,
        z: b.z,
        distance: state.dist,
        top: state.top,
        t: state.t,
        next: path.slice(state.i, state.i + 3),
        steps,
      }
    }
  })
  let result
  for (const [d, name] of [
    [95, 'rain_lane'],
    [207, 'evening_library'],
    [370, 'library_back'],
    [537, 'gym_route'],
    [633, 'gallery_route'],
    [829, 'ball_route'],
    [970, 'dorm_route'],
    [1500, 'dorm_stop'],
  ]) {
    result = await page.evaluate((d) => window.drive(d), d)
    if (result.steps >= 2600) console.log(name, JSON.stringify(result))
    await shot(name)
    if (result.i === result.n - 1 || result.steps >= 2600) break
    if (d === 95) await page.locator('#weather').click()
    if (d === 370) await page.locator('#daylight').click()
  }
  assert.equal(result.i, result.n - 1)
  assert.equal(Math.round(result.top), 40)
  assert(await page.evaluate(() => game.goal().text.includes('学三公寓')))
  console.log(
    'North gate to dorm by scooter ' +
      Math.round(result.distance) +
      ' game metres, 40 km/h, daylight, rain, headlight and guidance passed.',
  )
  await page.reload()
  await ready()
}
