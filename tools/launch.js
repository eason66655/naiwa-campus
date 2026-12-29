// Simulate a stopped local server, not merely a disconnected internet connection.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { access } from 'node:fs/promises'

await access(new URL('../../奶娃-广东机电校园漫游记.html', import.meta.url))
const options = {
  server: { host: '127.0.0.1', port: 5196, strictPort: true, open: false },
}
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
let server
try {
  server = await createServer(options)
  await server.listen()
  const url = server.resolvedUrls.local[0]
  const context = await browser.newContext({ viewport: { width: 1280, height: 760 } })
  const errors = []
  context.on('weberror', (e) => errors.push(e.error().message))
  context.setDefaultTimeout(16000)
  const open = async (link, cached) => {
    const page = await context.newPage()
    const res = await page.goto(link)
    assert.equal(res.status(), 200)
    assert.equal(res.headers()['x-naiwa-backup'] === '1', cached)
    assert.equal(page.url(), link)
    await page.locator('#zone').filter({ hasText: '北门广场' }).waitFor()
    assert.equal(await page.evaluate(() => !!window.game), !cached)
    return page
  }
  const first = await open(url, false)
  await first.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated')
  await first.keyboard.down('w')
  try {
    await first.locator('#prompt').filter({ hasText: '小穗' }).waitFor()
  } finally {
    await first.keyboard.up('w')
  }
  await first.keyboard.press('e')
  await first.getByText('领取报到印章').click()
  await first.getByText('继续漫游').click()
  await first.close()
  await server.close()
  server = null
  await assert.rejects(fetch(url, { signal: AbortSignal.timeout(2500) }))
  console.log('Test server stopped. Opening the same URL from a fresh tab.')
  const offline = await open(url, true)
  await offline.locator('#badge').filter({ hasText: '1 / 8' }).waitFor()
  await offline.keyboard.press('e')
  await offline.locator('#speed').waitFor()
  await offline.keyboard.press('m')
  await offline.locator('#big').waitFor()
  await offline.close()
  const index = await open(url + 'index.html', true)
  await index.close()
  server = await createServer(options)
  await server.listen()
  const online = await open(url, false)
  await online.locator('#badge').filter({ hasText: '1 / 8' }).waitFor()
  assert.deepEqual(errors, [])
  console.log('Live page, saved stamp, offline launch, scooter, map and restored live page passed.')
} finally {
  await browser.close()
  await server?.close()
}
