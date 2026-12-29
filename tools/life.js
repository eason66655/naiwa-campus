import assert from 'node:assert/strict'

export async function visitLife(page, shot = async () => {}) {
  const key = (k) => page.keyboard.press(k)
  const until = (mode) => page.waitForFunction((m) => game.ui.modal === m, mode, { timeout: 3600 })
  const closed = () => page.waitForFunction(() => !game.busy && !game.ui.modal)
  const warp = async (id, z = 0) =>
    page.evaluate(
      async ([id, z]) => {
        const { stop } = await import('/src/map.js')
        const s = stop(id),
          g = game,
          c = g.cam
        g.p.reset(s.x, s.z + z, (s.a ?? 0) + Math.PI)
        c.yaw = -(s.a ?? 0)
        c.pitch = 0.05
        c.zoom = 4.8
        c.update(0, g.p.pos, g.space, false, true)
        g.update(0.02)
        return [g.nearby?.label, g.p.pos.y]
      },
      [id, z],
    )
  const goto = async (id, pin = false) => {
    await key('m')
    await page.locator('#life').click()
    if (id === 'parcel') {
      assert.equal(await page.locator('[data-pin]').count(), 20)
      assert.equal(await page.locator('[data-nav]').count(), 20)
      await shot('map_life')
    }
    await page.locator('[' + (pin ? 'data-pin' : 'data-nav') + '=' + id + ']').click()
    await closed()
    assert(await page.evaluate((id) => game.target === id && game.path.length > 0, id), id)
  }
  const exit = async () => {
    await page.evaluate(() => {
      const g = game
      g.space.move(g.p.pos, -g.p.pos.x, 8.61 - g.p.pos.z)
      g.update(0.02)
      if (!g.nearby?.label.startsWith('离开')) throw Error('door ' + g.host.id)
    })
    await key('e')
    await page.waitForFunction(() => !game.room && !game.busy)
  }
  const before = await page.evaluate(() => game.won.join(','))
  await goto('parcel', true)
  console.log('station', await warp('parcel', 1.13))
  await shot('station')
  await key('e')
  await until('parcel')
  await shot('pickup')
  await key('e')
  await closed()
  assert.equal(await page.evaluate(() => game.target), 'locker')
  await page.evaluate(() => {
    const g = game
    g.space.move(g.p.pos, 6.19, 0)
    g.update(0.02)
    if (!g.nearby?.label.includes('取件柜')) throw Error('no locker ' + g.nearby?.label)
  })
  await shot('at_locker')
  await key('e')
  await until('locker')
  await page.locator('.opt').nth(1).click()
  await until('retry')
  await key('e')
  await until('locker')
  await key('e')
  await closed()
  await page.waitForTimeout(320)
  await shot('package')
  assert(
    await page.evaluate(() => game.p.props.box.visible && game.life.stage === 'carry' && game.target === 'xia'),
  )
  await page.reload()
  await page.waitForFunction(() => window.game?.p && !game.busy)
  assert(await page.evaluate(() => game.p.carry && game.target === 'xia'))
  await page.evaluate(() => {
    const b = game.bike
    game.p.reset(b.x + 1.64, b.z, b.angle)
    game.update(0.016)
  })
  await key('f')
  await page.keyboard.down('w')
  await page.waitForTimeout(365)
  await page.keyboard.up('w')
  await shot('delivery_ride')
  assert(
    await page.evaluate(
      () => game.bike.riding && game.p.props.belts.visible && game.p.props.box.parent === game.bike.rack,
    ),
  )
  await key('e')
  assert(await page.evaluate(() => !game.bike.riding && game.p.props.box.visible && !game.p.props.belts.visible))
  console.log('recipient', await warp('xia'))
  await key('e')
  await until('delivery')
  await key('e')
  await until('postcard')
  await shot('thanks')
  await key('e')
  await closed()
  assert(await page.evaluate(() => game.life.stage === 'done' && !game.p.carry))
  for (const id of ['water', 'clinic']) {
    await goto(id)
    console.log(id, await warp(id))
    await key('e')
    await until(id)
    await key('e')
    await closed()
    await page.waitForTimeout(220)
    await shot(id)
    if (id === 'water') assert(await page.evaluate(() => game.p.props.cup.visible))
  }
  assert.equal(await page.evaluate(() => game.won.join(',')), before)
  for (const id of ['mart', 'first', 'firstEast', 'second', 'third', 'fourth']) {
    await goto(id, id !== 'mart')
    console.log(id, await warp(id))
    await shot('door_' + id)
    await key('e')
    await page.waitForFunction(() => game.room && !game.busy, null, { timeout: 4200 })
    assert.equal(await page.evaluate(() => game.host.navId ?? game.host.id), id)
    await shot('room_' + id)
    if (id === 'first') {
      const clearance = await page.evaluate(() => {
        const { cam, p, w, space } = game
        p.reset(0, 2.29, Math.PI)
        cam.pitch = 0.085
        const spans = []
        for (const yaw of [1.34, -1.34]) {
          cam.yaw = yaw
          cam.update(0, p.pos, space, true, true)
          spans.push(Math.hypot(w.camera.position.x - p.pos.x, w.camera.position.z - p.pos.z))
        }
        cam.yaw = 0
        cam.pitch = 0.167
        return spans
      })
      assert(
        clearance.every((r) => r > 3.6),
        'chair blocked the camera ' + clearance,
      )
    }
    if (id !== 'mart') {
      for (const lane of [0, 2, 1]) {
        const name = await page.evaluate((lane) => {
          const g = game,
            { name, x, z } = g.room.stalls[lane]
          g.p.reset(x, z, Math.PI)
          g.update(0.016)
          if (!g.space.clear(x, z) || !g.nearby?.label.includes(name)) throw Error('wrong window ' + name)
          return name
        }, lane)
        await key('e')
        await until('activity')
        assert.equal(await page.locator('h2').innerText(), name)
        await key('Escape')
        await closed()
      }
      await page.evaluate(() => game.p.reset(0, 4.87, Math.PI))
    }
    await page.evaluate(() => {
      const g = game
      g.space.move(g.p.pos, 0, g.room.action.z - g.p.pos.z)
      g.update(0.016)
      if (!g.nearby || Math.abs(g.p.pos.z - g.room.action.z) > 0.08) throw Error('no aisle ' + g.host.id)
    })
    await key('e')
    await until('activity')
    await shot('menu_' + id)
    await key('e')
    if (await page.evaluate(() => game.ui.modal === 'stamp')) await key('e')
    await closed()
    await exit()
    assert(await page.evaluate(() => game.space.clear(game.p.pos.x, game.p.pos.z)))
    assert(
      await page.evaluate(async (id) => {
        const { stop } = await import('/src/map.js')
        const s = stop(id)
        return Math.hypot(game.p.pos.x - s.x, game.p.pos.z - s.z) < 4.5
      }, id),
      'return to ' + id,
    )
  }
  await goto('foodDeck', true)
  assert.match((await warp('foodDeck'))[0], /扶梯直达三楼/)
  const ride = async (up) => {
    await key('e')
    await page.waitForFunction(() => game.lift.moving)
    await key('Space')
    await page.evaluate((up) => {
      const g = game
      for (let i = 0; i < 600 && g.lift.moving; i++) {
        const y = g.p.pos.y
        g.update(1 / 60)
        const delta = (g.p.pos.y - y) * (up ? 1 : -1)
        if (!g.p.ground || delta < -0.05 || delta > 0.085) throw Error('uneven ride ' + delta)
      }
      if (g.lift.moving || g.lift.onDeck() !== up) throw Error('missed landing')
    }, up)
  }
  await ride(true)
  await page.evaluate(async () => {
    const { terraceDoor } = await import('/src/map.js')
    const g = game
    g.space.move(g.p.pos, terraceDoor.door[0] - g.p.pos.x, 0)
    g.update(0.02)
    if (!g.nearby?.label.includes('进入三楼餐厅')) throw Error('3F entry')
  })
  await key('e')
  await page.waitForFunction(() => game.host?.navId === 'foodDeck' && !game.busy)
  await page.evaluate(() => {
    const g = game
    g.space.move(g.p.pos, 0, g.room.action.z - g.p.pos.z)
    g.update(0.02)
    if (!g.nearby?.label.includes('广式煲仔饭')) throw Error('3F menu')
  })
  await key('e')
  await until('activity')
  await key('e')
  await closed()
  await exit()
  await page.evaluate(async () => {
    const { escalator } = await import('/src/map.js')
    const g = game
    if (!g.lift.onDeck()) throw Error('lost upper landing')
    g.space.move(g.p.pos, escalator.x - g.p.pos.x, 0)
    g.update(0.02)
  })
  await ride(false)
  assert(await page.evaluate(() => game.space === game.w.space && game.space.clear(game.p.pos.x, game.p.pos.z)))
  console.log('3F escalator, walkway, lunch and ride down passed.')
  await page.reload()
  await page.waitForFunction(() => window.game?.p && !game.busy)
  assert.equal(await page.evaluate(() => game.life.stage), 'done')
  console.log('Life district, locker, carry, scooter, persistence, four canteens and shop passed.')
}
