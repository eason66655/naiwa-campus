// Smoke test the public build without dev hooks or an authenticated session.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { join } from 'node:path'

const url = process.argv[2] || 'https://eason66655.github.io/naiwa-campus/'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  for (const phone of [true, false]) {
    const page = await browser.newPage({
      viewport: phone ? { width: 360, height: 740 } : { width: 1360, height: 800 },
      hasTouch: phone,
      isMobile: phone,
      deviceScaleFactor: phone ? 3 : 1,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    const capture = async (name) => {
      if (process.env.SHOT_DIR)
        await page.screenshot({ path: join(process.env.SHOT_DIR, name + '.jpg'), scale: 'css' })
    }
    const response = await page.goto(url, { timeout: 60000 })
    assert.equal(response.status(), 200)
    await page.locator('#zone').filter({ hasText: '北门' }).waitFor()
    await page.locator('#boot').waitFor({ state: 'detached' })
    await page.locator('#prompt').waitFor()
    if (phone) {
      await capture('livePortrait')
      await page.tap('#prompt')
      await page.locator('#speed').waitFor()
      const cd = await page.context().newCDPSession(page)
      const pad = await page.locator('#stick').boundingBox()
      const point = { x: pad.x + pad.width / 2, y: pad.y + pad.height / 2, id: 1 }
      const dispatch = (type, ...touchPoints) => cd.send('Input.dispatchTouchEvent', { type, touchPoints })
      await dispatch('touchStart', point)
      await dispatch('touchMove', { ...point, y: point.y - 45 })
      await page.waitForFunction(() => Number(document.querySelector('#speed b').textContent) > 1)
      await dispatch('touchEnd')
      await page.setViewportSize({ width: 800, height: 360 })
      await page.waitForFunction(() => document.querySelector('#world').clientWidth === 800)
      await capture('liveWide')
      await page.tap('#radar')
      await page.tap('#life')
      await page.tap('[data-nav="foodDeck"]')
      await page.locator('#target').filter({ hasText: '三楼' }).waitFor()
      await page.tap('#pause')
      await page.locator('.opt').filter({ hasText: '画质 · 流畅' }).waitFor()
      await page.locator('.opt').filter({ hasText: '操作说明' }).tap()
      await page.getByText('走路和视角').waitFor()
    } else {
      await capture('liveDesktop')
      await page.keyboard.press('e')
      await page.locator('#speed').waitFor()
      await page.keyboard.press('m')
      await page.locator('#big').waitFor()
    }
    assert.deepEqual(errors, [])
    console.log(
      phone
        ? 'Mobile portrait, ride, landscape, navigation and help passed'
        : 'Desktop entry, riding and map passed',
    )
    await page.close()
  }
} finally {
  await browser.close()
}
