// Exercise the portable game with all network requests disabled. Use the HUD
// compass for steering, never the development game object or a position reset.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1024, height: 640 } })
  p.setDefaultTimeout(9500)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const url = new URL('../../奶娃-广东机电校园漫游记.html', import.meta.url).href
  await p.context().setOffline(true)
  await p.addInitScript(() => {
    const anim = window.requestAnimationFrame
    let t
    window.requestAnimationFrame = (cb) =>
      anim.call(window, (now) => {
        // Advance simulated time at fixed steps while leaving movement and collision active.
        if (t === undefined) t = now
        t += 50
        cb(t)
      })
  })
  await p.goto(url)
  await p.waitForSelector('#radar')
  await p.keyboard.press('m')
  await p.click('#life')
  await p.click('[data-nav="parcel"]')
  await p.waitForFunction(() => document.querySelector('#target span').textContent.includes('快递'))
  const walk = async (label) => {
    await p.mouse.move(449, 280)
    await p.mouse.down()
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    try {
      const result = await p.evaluate(async (label) => {
        const tag = document.querySelector('#target'),
          bar = document.querySelector('#prompt'),
          cam = document.querySelector('#world')
        const pos = () => [tag.textContent, document.getElementById('zone').textContent]
        let x = 449,
          best = 9999,
          delay = 0,
          drift = 0
        for (let i = 0; i < 5400; i++) {
          await new Promise(requestAnimationFrame)
          if (!bar.hidden && bar.innerText.includes(label)) {
            window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
            return [i, 'arrived', pos(), bar.innerText]
          }
          const d = parseFloat(tag.querySelector('b').textContent)
          if (d < best - 0.3) {
            delay = 0
            best = d
          } else delay++

          if (delay > 400) return [i, 'lost', pos(), bar.innerText]
          if (i % 2 === 0) {
            const a = parseFloat(tag.querySelector('svg').style.transform.slice(7))
            drift = delay > 38 ? Math.sin(delay * 0.102) * 1.39 : 0
            x += Math.min(2.61, Math.max(-2.61, a + drift)) / 0.005
            cam.dispatchEvent(
              new PointerEvent('pointermove', {
                clientX: x,
                clientY: 280,
                pointerId: 1,
                bubbles: true,
                buttons: 1,
              }),
            )
          }
        }
        return ['time', pos()]
      }, label)
      console.log(result)
      assert.equal(result[1], 'arrived')
    } finally {
      await p.keyboard.up('w')
      await p.keyboard.up('Shift')
      await p.mouse.up()
    }
    assert((await p.innerText('#prompt')).includes(label), label)
  }
  const e = () => p.keyboard.press('e')
  await walk('快递站')
  await e()
  await p.locator('button.opt').first().click()
  await p.waitForFunction(() => document.querySelector('#target span').textContent.includes('取快递'))
  await walk('取件柜')
  await e()
  await p.locator('.opt').filter({ hasText: 'B-07' }).click()
  await p.waitForFunction(() => document.querySelector('#target span').textContent.includes('小夏'))
  await walk('交给小夏')
  await e()
  await p.locator('.opt').filter({ hasText: '递给小夏' }).click()
  assert.equal(await p.evaluate(() => localStorage.getItem('naiwa.studentLife.v1')), 'done')
  await p.reload()
  await p.waitForSelector('#radar')
  assert.equal(await p.evaluate(() => localStorage.getItem('naiwa.studentLife.v1')), 'done')
  assert.deepEqual(errors, [])
  console.log('Passed full offline route, delivery and reload')
} finally {
  await browser.close()
}
