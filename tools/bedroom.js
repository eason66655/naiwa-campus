import assert from 'node:assert/strict'
export async function visitBedroom(page, shot = async () => {}) {
  const key = (k) => page.keyboard.press(k),
    wait = (f) => page.waitForFunction(f, null, { timeout: 5500 })
  const move = async (x, z, yaw = 0, pitch = 0.067, zoom = 4.3) => {
    await page.evaluate(
      ([x, z, a, b, l]) => {
        const g = game,
          p = g.p.pos,
          c = g.cam
        g.space.move(p, x - p.x, z - p.z)
        if (Math.hypot(x - p.x, z - p.z) > 0.025) throw Error('blocked ' + [x, z, p.x, p.z].join(','))
        c.yaw = a
        c.pitch = b
        c.zoom = l
        c.update(0, p, g.space, true, true)
        g.update(0.016)
      },
      [x, z, yaw, pitch, zoom],
    )
  }
  for (const id of ['d3', 'd4']) {
    await page.evaluate(async (id) => {
      const { entrances } = await import('/src/map.js'),
        g = game
      const b = entrances.find((b) => b.id === id && !!b.secondary === (id === 'd3'))
      if (id === 'd4') {
        const [x, z] = b.door,
          bike = g.bike
        bike.x = x + b.s * 2.066
        bike.z = z + b.c * 2.066
        bike.angle = b.a + Math.PI
        bike.first = false
        bike.park()
      }
      g.p.reset(...b.door, b.a + Math.PI)
      g.update(0.016)
    }, id)
    await key('e')
    await wait(() => game.room && !game.busy)
    if (id === 'd3') {
      if (!(await page.evaluate(() => game.w.climate.rain))) await page.locator('#weather').click()
      await wait(() => game.w.scene.getObjectByName('天井与阳台外阵雨').visible)
      await shot('rainCourtyard')
      await page.locator('#weather').click()
      await wait(() => !game.w.scene.getObjectByName('天井与阳台外阵雨').visible)
      await shot('sample_yard')
      await move(0, -6.35)
      await move(2.67, -6.35)
      await move(2.67, -7.945)
      await shot('sample_entry')
      assert.equal(await page.evaluate(() => game.nearby?.label), '参观六人间')
      await key('e')
    } else {
      await move(0, -3.61)
      await key('e')
      await page.locator('.opt').nth(1).click()
    }
    await wait(() => game.room?.bedroom && !game.busy)
    await move(0, 1.155, 0, 0.075)
    await page.waitForTimeout(250)
    await shot('bedroom')
    await move(0, 0.052, -0.84, 0.081)
    await shot('sample_desk')
    await move(0, -1.45, 2.976, 0.073)
    await shot('sample_bunks')
    await move(0, -3.588, 0.342, 0.126)
    await shot('sample_balcony')
    if (id === 'd4') {
      await page.locator('#weather').click()
      await wait(() => game.w.scene.getObjectByName('天井与阳台外阵雨').visible)
      assert(
        await page.evaluate(() => {
          const geo = game.w.scene.getObjectByName('天井与阳台外阵雨').geometry
          const xyz = geo.attributes.position
          for (let i = 0; i < geo.drawRange.count; i++) if (xyz.getZ(i) > -5.1) return false
          return true
        }),
      )
      await shot('rainBalcony')
      await page.locator('#weather').click()
    }
    await move(0, -0.309, 0, 0.136)
    await key('e')
    await wait(() => game.ui.modal === 'bedroom')
    await key('e')
    await wait(() => !game.ui.modal && game.done)
    await shot('sample_read')
    await move(0, 3.89, Math.PI)
    await key('e')
    await wait(() => game.room?.visit && !game.busy)
    assert.equal(await page.evaluate(() => game.host.id), id)
    await move(0, -6.623, Math.PI)
    await move(0, 8.412, Math.PI)
    await key('e')
    await wait(() => !game.room && !game.busy)
    assert(
      await page.evaluate(async (id) => {
        const { entrances } = await import('/src/map.js'),
          g = game
        const b = entrances.find((b) => b.id === id && !!b.secondary === (id === 'd3'))
        return (
          g.space.clear(g.p.pos.x, g.p.pos.z) &&
          Math.hypot(g.p.pos.x - b.door[0], g.p.pos.z - b.door[1]) < (id === 'd4' ? 0.05 : 5) &&
          (id !== 'd4' || g.nearby?.label.includes('F 骑车'))
        )
      }, id),
    )
  }
  console.log('Bedroom through dorm courtyard, balcony, desk, front and rear exits passed.')
}
