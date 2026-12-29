import { icon } from './icons.js'

// Keep analogue input independent of key presses. The world canvas handles the
// second finger for camera look, including when the first one has pointer capture.
export function touchControls(g, hud) {
  const stick = document.createElement('button'),
    jump = document.createElement('button'),
    mount = document.createElement('button')
  stick.id = 'stick'
  stick.setAttribute('aria-label', '移动摇杆')
  stick.innerHTML = '<span></span>'
  jump.id = 'padAction'
  mount.id = 'padBike'
  jump.className = mount.className = 'round'
  mount.innerHTML = icon('bike', 22)
  mount.title = '骑车'
  mount.setAttribute('aria-label', '骑车')
  mount.hidden = true
  mount.onclick = () => {
    if (!g.ui.modal && !g.busy) g.mount()
  }
  hud.append(stick, jump, mount)
  const coarse = matchMedia('(pointer: coarse)')
  let active = false,
    held = null,
    braking = null
  function enable() {
    active = true
    hud.classList.add('touch')
  }
  if (coarse.matches) enable()
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (!active && e.pointerType === 'touch') enable()
    },
    { capture: true },
  )
  function track(e) {
    if (e.pointerId !== held) return
    const r = stick.getBoundingClientRect()
    const x = (e.clientX - r.x - r.width / 2) / (r.width * 0.397)
    const y = (e.clientY - r.y - r.height / 2) / (r.height * 0.397)
    const length = Math.hypot(x, y),
      clamp = Math.max(length, 1)
    const power = Math.min(1, Math.max(0, (length - 0.13) / 0.87))
    input.x = (power * x) / (length || 1)
    input.y = (-power * y) / (length || 1)
    input.fast = power > 0.81
    stick.firstChild.style.transform =
      'translate(' + (x * r.width * 0.305) / clamp + 'px,' + (y * r.height * 0.305) / clamp + 'px)'
  }
  stick.onpointerdown = (e) => {
    if (g.ui.modal || g.busy || held !== null) return
    held = e.pointerId
    stick.setPointerCapture(held)
    stick.classList.add('pressed')
    track(e)
  }
  stick.onpointermove = track
  const end = (e) => {
    if (e.pointerId === held) center()
    if (e.pointerId === braking) {
      braking = null
      input.brake = false
    }
  }
  jump.onpointerdown = (e) => {
    if (g.ui.modal || g.busy) return
    braking = e.pointerId
    jump.setPointerCapture(braking)
    if (g.bike.riding) input.brake = true
    else if (!g.lift.moving) g.p.jump()
  }
  jump.onpointerup = jump.onpointercancel = jump.onlostpointercapture = end
  stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = end
  function center() {
    held = null
    input.x = input.y = 0
    input.fast = false
    stick.firstChild.style.transform = ''
    stick.classList.remove('pressed')
  }
  const input = {
    get active() {
      return active
    },
    x: 0,
    y: 0,
    fast: false,
    brake: false,
    reset() {
      center()
      braking = null
      input.brake = false
    },
    refresh() {
      jump.textContent = g.bike.riding ? '刹车' : '跳跃'
      jump.setAttribute('aria-label', jump.textContent)
    },
    showMount(offer) {
      if (active) mount.hidden = !offer
    },
  }
  input.refresh()
  window.addEventListener('blur', input.reset)
  window.addEventListener('orientationchange', input.reset)
  document.addEventListener('visibilitychange', input.reset)
  return input
}
