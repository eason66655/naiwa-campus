// A small plucked-key score, wind, filtered rain and bird calls. No external files.
export function soundscape() {
  let ctx,
    master,
    rainGain,
    rainFilter,
    cover = 'open',
    motorGain,
    engine,
    index = 0,
    rain = false
  let concertUntil = 0
  function tone(freq, len, vol, delay = 0, end = 0, wave = 'sine') {
    if (!ctx || !api.on) return
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = ctx.createGain()
    o.type = wave
    o.frequency.setValueAtTime(freq, t)
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + len)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.013)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(master)
    o.start(t)
    o.stop(t + len + 0.05)
  }
  function play() {
    if (!ctx || ctx.state !== 'running' || !api.on || ctx.currentTime < concertUntil) return
    const i = index % 32,
      j = i >> 3,
      melody = [
        76, 0, 79, 81, 79, 76, 72, 0, 74, 76, 0, 72, 69, 0, 67, 0, 69, 72, 76, 79, 81, 0, 84, 0, 79, 76, 74, 0, 72,
        0, 0, 0,
      ]
    const note = (n) => 440 * 2 ** ((n - 69) / 12)
    const root = [48, 43, 45, 41][j],
      n = melody[i]
    if (n) tone(note(n), 1.29, 0.045)
    if (i % 4 === 0) {
      tone(note(root), 2.1, 0.055)
      tone(note(root + 7), 1.4, 0.025, 0.11)
      tone(note(root + 12), 1.21, 0.017, 0.22)
    }
    if (!rain && cover === 'open' && index % 19 === 3) {
      tone(2150, 0.15, 0.018, 0, 3590)
      tone(2510, 0.19, 0.014, 0.23, 3070)
    }
    index++
  }
  function start() {
    if (!api.on) return
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0.6
      master.connect(ctx.destination)
      const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
        d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      const noise = ctx.createBufferSource()
      noise.buffer = b
      noise.loop = true
      rainFilter = ctx.createBiquadFilter()
      rainFilter.type = 'lowpass'
      rainGain = ctx.createGain()
      rainGain.gain.value = 0
      noise.connect(rainFilter).connect(rainGain).connect(master)
      mix()
      noise.start()
      engine = ctx.createOscillator()
      motorGain = ctx.createGain()
      engine.type = 'sine'
      motorGain.gain.value = 0
      engine.connect(motorGain).connect(master)
      engine.start()
      setInterval(play, 335)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }
  function mix() {
    if (!ctx) return
    const indoor = cover === 'room',
      roof = cover === 'roof'
    rainFilter.frequency.setTargetAtTime(indoor ? 860 : roof ? 1630 : 2600, ctx.currentTime, 0.19)
    rainGain.gain.setTargetAtTime(
      rain ? (indoor ? 0.036 : roof ? 0.064 : 0.087) : indoor ? 0 : 0.003,
      ctx.currentTime,
      0.24,
    )
  }
  const api = {
    on: true,
    toggle() {
      api.on = !api.on
      if (api.on) start()
      if (master) master.gain.setTargetAtTime(api.on ? 0.6 : 0, ctx.currentTime, 0.04)
    },
    rain(on, place) {
      if (rain === on && place === cover) return
      rain = on
      cover = place
      mix()
    },
    motor(speed) {
      if (!engine) return
      engine.frequency.setTargetAtTime(80 + speed * 7.4, ctx.currentTime, 0.07)
      motorGain.gain.setTargetAtTime(Math.min(0.04, speed * 0.0031), ctx.currentTime, 0.095)
    },
    fx(s) {
      if (s === 'concert' && ctx && api.on && ctx.currentTime >= concertUntil) {
        concertUntil = ctx.currentTime + 4.4
        const notes = [392, 523, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1047, 988, 784, 659, 523]
        notes.forEach((n, i) => tone(n, i === 15 ? 1.29 : 0.79, 0.092, i * 0.211))
        ;[131, 110, 87, 98, 131].forEach((n, i) => {
          tone(n, 1.11, 0.067, i * 0.844)
          tone(n * 1.5, 0.91, 0.041, i * 0.844 + 0.067)
        })
      }
      if (s === 'unlock' || s === 'lock') {
        tone(s === 'unlock' ? 660 : 988, 0.152, 0.076)
        tone(s === 'unlock' ? 988 : 660, 0.206, 0.072, 0.113)
      }
      if (s === 'drink')
        [225, 340, 255, 392, 313].forEach((f, i) => tone(f, 0.19, 0.077, 0.2 + i * 0.26, f * 2.62))
      if (s === 'step') tone(123, 0.083, 0.055, 0, 48, 'triangle')
      if (s === 'land') tone(146, 0.145, 0.128, 0, 44, 'triangle')
      if (s === 'jump') tone(310, 0.24, 0.096, 0, 990)
      if (s === 'open') tone(630, 0.23, 0.072, 0, 850)
      if (s === 'stamp') [523, 659, 784, 1046].forEach((n, i) => tone(n, 0.63, 0.105, i * 0.084))
    },
  }
  for (let event of ['pointerdown', 'keydown'])
    window.addEventListener(event, start, { once: true, capture: true })
  document.addEventListener('visibilitychange', () => {
    if (ctx) {
      if (document.hidden) ctx.suspend()
      else if (api.on) ctx.resume()
    }
  })
  return api
}
