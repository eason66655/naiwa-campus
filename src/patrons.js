// Counter staff and seated readers share scale, facial style and materials with outdoor students.
const ink = 0x2e2030,
  cream = 0xfffae7,
  peach = 0xffc289,
  hair = [0x472f24, 0x2d2430, 0x693524]
export function patron(k, x, z, a, shirt, n = 0, role = 'seat') {
  const sitting = role === 'seat',
    cook = role === 'cook'
  const h = sitting ? 1.386 : 1.61,
    cut = hair[n % 3]
  k.frame(x, z, a)
  k.ao(0, 0, 1.23, 1.01)
  k.shape('round', 0, h - 0.507, 0, 0.572, 0.59, 0.45, shirt)
  k.ball(0, h, 0, 0.674, 0.683, 0.621, peach)
  k.ball(0, h + 0.04, -0.151, 0.708, 0.665, 0.482, cut)
  k.ball(0, h + 0.188, -0.017, 0.725, 0.376, 0.682, cut)
  k.shape('round', 0.145, h + 0.172, 0.26, 0.274, 0.129, 0.102, cut, 0, 0, -0.32)
  if (cook) {
    k.cyl(0, h + 0.315, 0, 0.727, 0.187, 0.65, cream)
    k.ball(0, h + 0.427, -0.031, 0.707, 0.192, 0.675, cream)
    k.box(0, h + 0.247, 0.328, 0.343, 0.049, 0.021, shirt)
    k.box(0, h - 0.593, 0.232, 0.409, 0.289, 0.03, cream)
  } else if (n % 3 === 1) {
    k.ball(0, h + 0.27, -0.284, 0.376, 0.372, 0.319, cut)
    k.box(0, h + 0.304, -0.274, 0.356, 0.058, 0.187, shirt)
  }
  k.box(0, h - 0.122, 0.29, 0.093, 0.024, 0.022, 0xb45040)
  const pants = 0x2c4050
  for (const d of [-1, 1]) {
    k.ball(d * 0.128, h - 0.027, 0.291, 0.058, 0.081, 0.036, ink)
    k.ball(d * 0.186, h - 0.084, 0.253, 0.081, 0.029, 0.027, 0xf49e81)
    k.beam([d * 0.249, h - 0.36, 0], [d * 0.372, h - 0.571, 0.129], 0.2, shirt)
    const reach = d === 1 && sitting ? 0.464 : 0.341
    k.beam([d * 0.372, h - 0.571, 0.129], [d * 0.287, h - 0.275, reach], 0.138, cook ? cream : peach)
    k.ball(d * 0.287, h - 0.275, reach, 0.163, 0.177, 0.18, peach)
    if (sitting) {
      k.shape('round', d * 0.15, 0.621, 0.152, 0.187, 0.193, 0.545, pants)
      k.box(d * 0.15, 0.36, 0.335, 0.191, 0.553, 0.211, pants)
      k.shape('round', d * 0.15, 0.141, 0.401, 0.212, 0.182, 0.357, cream)
    } else {
      k.box(d * 0.164, 0.436, 0, 0.241, 0.787, 0.305, pants)
      k.shape('round', d * 0.164, 0.122, 0.051, 0.252, 0.169, 0.44, cream)
    }
  }
  k.frame()
}
