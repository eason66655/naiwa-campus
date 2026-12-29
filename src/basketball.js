import * as T from 'three'
// Training half-court. The path runs from the actual shooting spot to the rim.
export function basketball(k) {
  const white = 0xfff7db,
    blue = 0x2674ae,
    ink = 0x284055
  for (let j = -22; j <= 22; j++) {
    k.box(j * 0.392, 0.019, 0, 0.39, 0.033, 19.53, [0xe6ad6b, 0xf0bc76, 0xe3a75c, 0xf3bf79][(j + 22) % 4])
  }
  k.box(0, 0.039, -5.9, 4.93, 0.008, 5.94, blue)
  for (let s of [-1, 1]) {
    k.box(0, 0.047, 8.88 * s, 14.1, 0.009, 0.067, white)
    k.box(7.04 * s, 0.047, 0, 0.067, 0.009, 17.82, white)
    k.box(2.46 * s, 0.047, -5.9, 0.063, 0.009, 5.99, white)
    for (let j = 0; j < 3; j++) {
      const x = (7.48 + 0.51 * j) * s
      k.box(x, 0.28 + 0.39 * j, 0, 0.54, 0.52, 16, blue)
      for (let i = -10; i <= 10; i++)
        k.shape('round', x, 0.62 + 0.39 * j, i * 0.72, 0.418, 0.154, 0.59, j % 2 ? 0x4eabdb : 0x33658f)
    }
    k.block(s * 8, 0.01, 1.55, 16, 1.43)
    k.box(0, 6.79, s * 9.97, 18, 4.6, 0.3, 0xdde5ea)
    k.box(s * 8.96, 6.79, 0, 0.41, 4.6, 20, 0xbacee0)
    for (let j = -3; j <= 3; j++) {
      k.box(s * 8.73, 6.68, j * 2.58, 0.13, 2.81, 2.3, 0x6399ab)
      for (let a = -2; a <= 2; a++) k.box(s * 8.64, 6.66, j * 2.58 + a * 0.412, 0.084, 2.85, 0.054, white)
    }
  }
  k.box(0, 9.04, 0, 18, 0.21, 20, ink)
  for (let i = -4; i <= 4; i++) {
    k.box(0, 8.7, i * 2.32, 18, 0.36, 0.19, 0x597084)
    for (let s of [-1, 1]) k.box(s * 4.71, 8.44, i * 2.32, 3.56, 0.16, 0.64, white)
  }
  for (const [radius, z] of [
    [1.84, -2.92],
    [6.14, -6.96],
  ]) {
    const n = radius > 4 ? 36 : 72
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * Math.PI) / 36
      k.box(Math.cos(a) * radius, 0.054, z + Math.sin(a) * radius, 0.061, 0.006, radius * 0.09, white, -a)
    }
  }
  k.box(0, 0.056, -2.92, 4.94, 0.006, 0.081, white)
  k.block(0, -8.41, 1.48, 2, 3.9)
  k.box(0, 1.48, -8.67, 0.69, 2.92, 0.69, blue)
  k.box(0, 2.88, -7.85, 0.31, 0.29, 2.1, ink)
  k.box(0, 3.58, -7.32, 2.35, 1.46, 0.18, white)
  k.box(0, 3.58, -7.21, 1.11, 0.84, 0.045, ink)
  k.box(0, 3.58, -7.17, 1, 0.71, 0.05, white)
  k.shape('ring', 0, 3.05, -6.81, 0.67, 0.67, 0.51, 0xe54c13, 0, Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    k.beam(
      [0.3 * Math.sin(a), 3.04, -6.81 + 0.3 * Math.cos(a)],
      [0.19 * Math.sin(a + 0.46), 2.57, -6.81 + 0.19 * Math.cos(a + 0.46)],
      0.018,
      white,
      'box',
    )
  }
  k.sign(0, 5.85, -9.76, 6.1, 1.34, '广东机电  ·  篮球场', '#ffffff', '#135490')
  const ball = new T.Mesh(new T.SphereGeometry(0.143, 24, 16), new T.MeshStandardMaterial({ color: 0xf17721 }))
  for (let i = 0; i < 3; i++) {
    const seam = new T.Mesh(new T.TorusGeometry(0.142, 0.006, 5, 28), new T.MeshBasicMaterial({ color: ink }))
    seam.rotation.set(i === 0 ? Math.PI / 2 : 0, i === 1 ? Math.PI / 2 : 0, 0)
    ball.add(seam)
  }
  k.group.add(ball)
  const origin = new T.Vector3()
  return {
    action: { x: 0, z: -2.38 },
    shoot(p) {
      origin.copy(p)
      origin.y += 1.46
    },
    lights(remaining) {
      ball.visible = remaining > 0
      if (!ball.visible) return
      const t = 2.45 - remaining,
        flight = 1.27,
        dt = t - flight,
        g = 9.81
      ball.rotation.x = -t * 8.3
      const v = (3.05 - origin.y) / flight + (g * flight) / 2
      if (t <= flight)
        ball.position.set(
          origin.x * (1 - t / flight),
          origin.y + v * t - (g * t * t) / 2,
          origin.z + ((-6.81 - origin.z) * t) / flight,
        )
      else {
        const down = g * flight - v,
          bounce = (Math.sqrt(down * down + 2 * g * 2.86) - down) / g
        const u = dt - bounce
        ball.position.set(
          0,
          u < 0 ? 3.05 - down * dt - (g * dt * dt) / 2 : 0.19 + u * (4.1 - g * u * 0.5),
          -6.81 + Math.max(0, u) * 2.3,
        )
      }
    },
  }
}
