import { createGame } from './game.js'
import { soundscape } from './audio.js'
import { atmosphere } from './weather.js'

async function enableLocalBackup() {
  if (!['127.0.0.1', 'localhost'].includes(location.hostname)) return
  if (!('serviceWorker' in navigator) || !document.querySelector('meta[name="naiwa-backup"]')) return
  const script = new URL('/naiwa-worker.js', location.origin)
  const registration = await navigator.serviceWorker.getRegistration('/')
  const current = registration?.installing || registration?.waiting || registration?.active
  if (current && current.scriptURL !== script.href) return
  await navigator.serviceWorker.register(script, { updateViaCache: 'none' })
}

async function run() {
  const g = await createGame(soundscape())
  const air = atmosphere(g)
  if (import.meta.env.DEV) {
    window.game = g
    enableLocalBackup().catch((e) => console.warn('浏览器未启用离线备用页', e))
  }
  let last = performance.now()
  function frame(t) {
    const dt = Math.max(0.0001, Math.min(0.075, (t - last) / 1000))
    last = t
    g.update(dt)
    air(g.busy || g.ui.modal ? 0 : dt)
    g.w.draw(g.p.pos, g.time, !!g.room, (g.host?.room === 'dorm' && !g.room?.bedroom) || g.host?.id === 'office')
    requestAnimationFrame(frame)
  }
  frame(last)
  document.getElementById('boot')?.remove()
  if (g.touch.active) g.ui.toast('左手推摇杆 · 右手滑动转向 · 双指缩放', 4200)
}
run().catch((e) => {
  console.error(e)
  window.showStartupError(
    /webgl/i.test(e.message)
      ? '当前设备未能启动 3D 画面，请用支持 WebGL 2 的浏览器打开。'
      : '游戏未能启动，请检查网络后重新加载。',
  )
})
