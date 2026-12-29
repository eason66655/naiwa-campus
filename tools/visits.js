import assert from 'node:assert/strict'

// Walk local approaches at a fixed time step. Use real keys for the doors and the activities.
export async function visitBuildings(page, shot = async () => {}) {
  const key = (k) => page.keyboard.press(k)
  const wait = (f) => page.waitForFunction(f)
  const places = await page.evaluate(async () => {
    const { elevation } = await import('/src/relief.js')
    const { academicStops, allFlights, W, westAxis } = await import('/src/map.js')
    const { p, space, cam, w } = game
    for (const { b, width, run, rise, landing, offset = 0 } of allFlights) {
      const approach = b.d / 2 + run + landing + 1
      for (const sign of [-1, 1]) {
        const side = offset + sign * width * 0.19
        p.reset(b.x + b.c * side + b.s * approach, b.z - b.s * side + b.c * approach, b.a + Math.PI)
        for (const dir of [-1, 1]) {
          cam.yaw = dir === -1 ? -b.a : Math.PI - b.a
          cam.pitch = 0.13
          for (let i = 0; i < 210; i++) {
            p.update(1 / 60, b.s * dir, b.c * dir, true, space)
            cam.update(1 / 60, p.pos, space, false, i === 0)
            const d = (p.pos.x - b.x) * b.s + (p.pos.z - b.z) * b.c - b.d / 2
            if (w.camera.position.y < 0.11) throw Error('camera ' + b.id)
            if (dir === -1 ? d < landing - 0.39 : d > run + landing + 0.25) break
            if (i === 209) throw Error('obstruction ' + b.id + ' ' + d)
          }
          if (Math.abs(p.pos.y - elevation(p.pos.x, p.pos.z) - (dir === -1 ? rise : 0) - 0.044) > 0.05)
            throw Error('elevation ' + b.id)
        }
      }
    }
    p.reset(...W(63.25, 109.96), westAxis)
    for (const [u, v] of [
      [63.25, 119.66],
      [70, 119.66],
    ]) {
      const [x, z] = W(u, v)
      space.move(p.pos, x - p.pos.x, z - p.pos.z)
      if (Math.hypot(x - p.pos.x, z - p.pos.z) > 0.05) throw Error('blocked ramp turn')
    }
    game.update(0.02)
    if (!game.nearby?.label.includes('强能楼')) throw Error('ramp entry')
    p.reset(game.start.x, game.start.z, Math.PI)
    game.update(0.02)
    return academicStops.filter((id) => id !== 'food3')
  })
  for (const id of places) {
    await key('m')
    if (id === places[0]) await shot('Mstart')
    await page.locator('#directory').click()
    if (id === places[0]) {
      assert.equal(await page.locator('[data-pin]').count(), places.length + 1)
      await shot('Mnav')
    }
    const label = page.locator('[data-pin=' + id + ']')
    const item = page.locator('[data-nav=' + id + ']')
    assert((await item.innerText()).includes(await label.innerText()))
    await (places.indexOf(id) % 2 ? item : label).click()
    await page.waitForFunction((id) => game.target === id && !game.ui.modal, id)
    const info = await page.evaluate(async (id) => {
      const { byId } = await import('/src/map.js')
      const b = byId[id],
        g = game,
        c = g.cam
      const [x, z] = b.door
      const route = g.path.length
      g.p.reset(x, z, b.a + Math.PI)
      c.yaw = -b.a
      c.pitch = 0.07
      c.update(0, g.p.pos, g.space, false, true)
      g.update(0.016)
      g.ui.refresh()
      return [b.name, route, g.nearby?.label]
    }, id)
    assert(info[1] > 0 && info[2]?.includes(info[0]), JSON.stringify(info))
    await key('e')
    await wait(() => game.room && !game.busy)
    assert.equal(await page.evaluate(() => game.host.id), id)
    await page.evaluate(() => {
      game.cam.pitch = 0.025
      game.cam.update(0, game.p.pos, game.space, true, true)
      document.getElementById('toast').style.opacity = 0
    })
    await shot('Room_' + id)
    await page.evaluate(() => {
      const g = game
      g.space.move(g.p.pos, 0, g.room.action.z - g.p.pos.z)
      g.cam.update(0, g.p.pos, g.space, true, true)
      g.update(0.016)
      if (!g.nearby || Math.abs(g.p.pos.z - g.room.action.z) > 0.08) throw Error('no aisle ' + g.host.id)
    })
    await key('e')
    await wait(() => game.ui.modal === 'activity')
    await key('e')
    await wait(() => game.done && !game.ui.modal)
    if (id !== 'gym') await page.waitForTimeout(990)
    await shot('Use_' + id)
    if (id === 'gym') await wait(() => document.getElementById('toast').textContent.includes('入网'))
    await page.evaluate(() => {
      const g = game
      g.space.move(g.p.pos, 0, 8.45 - g.p.pos.z)
      g.update(0.016)
      if (!g.nearby?.label.startsWith('离开')) throw Error('exit ' + g.host.id)
    })
    await key('e')
    await wait(() => !game.room && !game.busy)
    assert(await page.evaluate(() => game.space.clear(game.p.pos.x, game.p.pos.z)))
    console.log('Visited ' + id)
  }
  await page.reload()
  await wait(() => window.game?.p && !game.busy)
}
