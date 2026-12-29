import { patron } from './patrons.js'

const frame = 0x294956,
  chalk = 0xfaf4dd,
  wood = 0xc88149,
  mint = 0x188379,
  white = 0xf6faff
const stock = [0x37ac95, 0xfcb82d, 0x618fd0, 0xb4ce46, 0xe45932, 0x8b65af, 0xf39237]
function rack(k, x, z, w, back) {
  k.block(x, z, w, 1.07, 2.23)
  k.ao(x, z, w * 1.66, 2.57)
  k.box(x, 1.114, z - 0.484, w, 2.16, 0.097, back)
  for (const d of [-1, 1]) k.box(x + d * w * 0.487, 1.12, z, 0.111, 2.17, 1.01, frame)
  for (let j = 0; j <= 4; j++) {
    const y = 0.177 + j * 0.495
    k.box(x, y, z, w, 0.073, 1.028, chalk)
    k.box(x, y - 0.026, z + 0.515, w, 0.089, 0.04, frame)
    if (j === 4) continue
    for (let i = 0; i < 10; i++) {
      const u = x + (i - 4.5) * (w - 0.31) * 0.098
      k.box(u, y - 0.029, z + 0.538, 0.167, 0.055, 0.023, i % 3 ? 0xffc44f : chalk)
    }
  }
}
function fridge(k, x, z, col, label) {
  rack(k, x, z, 4.45, 0x233d50)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 15; i++) {
      const u = x + (i - 7) * 0.271,
        y = 0.212 + j * 0.495
      const hue = stock[(j * 3 + Math.floor(i / 5) + col) % stock.length]
      if (j === 1) {
        k.box(u, y + 0.164, z + 0.211, 0.213, 0.328, 0.317, hue)
        k.box(u, y + 0.213, z + 0.378, 0.176, 0.073, 0.019, white)
        k.box(u, y + 0.361, z + 0.184, 0.158, 0.071, 0.212, chalk)
      } else {
        k.cyl(u, y + 0.159, z + 0.214, 0.191, 0.31, 0.191, hue)
        k.cyl(u, y + 0.315, z + 0.214, 0.127, 0.106, 0.127, hue)
        k.cyl(u, y + 0.386, z + 0.214, 0.149, 0.051, 0.149, white)
        k.cyl(u, y + 0.182, z + 0.214, 0.198, 0.112, 0.198, chalk)
      }
    }
  for (let i of [-1.5, -0.5, 0.5, 1.5]) {
    const u = x + i * 1.391
    k.box(u, 1.263, z + 0.558, 0.059, 2.427, 0.088, frame)
    k.box(u + 0.034, 1.111, z + 0.596, 0.026, 1.954, 0.027, white)
    if (i > -1) k.box(u - 0.099, 1.185, z + 0.64, 0.054, 0.612, 0.094, frame)
  }
  k.box(x, 2.412, z, 4.446, 0.538, 1.161, frame)
  k.sign(x, 2.391, z + 0.59, 4.26, 0.388, label, '#fffbcd', col === 0 ? '#16878c' : '#326eb9')
}
function snacks(k, x, z, kind) {
  rack(k, x, z, 4.82, wood)
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++) {
      const y = 0.212 + j * 0.495,
        u = x + (i - 5.5) * 0.372
      const col = stock[(kind * 2 + Math.floor(i / 3) + j) % stock.length]
      if (kind === 1 && j % 2 === 0) {
        k.cyl(u, y + 0.171, z + 0.21, 0.337, 0.342, 0.337, col)
        k.cyl(u, y + 0.349, z + 0.21, 0.353, 0.04, 0.353, chalk)
        k.cyl(u, y + 0.186, z + 0.21, 0.342, 0.095, 0.342, white)
      } else {
        k.box(u, y + 0.191, z + 0.137, 0.344, 0.371, 0.526, col)
        k.box(u, y + 0.202, z + 0.414, 0.253, 0.153, 0.034, chalk)
        k.box(u, y + 0.115, z + 0.434, 0.185, 0.052, 0.026, 0xffb139)
        k.box(u, y + 0.211, z + 0.441, 0.147, 0.044, 0.026, col)
      }
    }
}
function fruit(k, x, z, citrus) {
  k.box(x, 0.483, z, 4.435, 0.923, 1.408, wood)
  k.block(x, z, 4.46, 1.49, 1.47)
  k.ao(x, z, 6.39, 3)
  for (const s of [-1, 1]) {
    k.box(x, 0.982, z + s * 0.733, 4.495, 0.227, 0.08, 0xf4ba69)
    k.box(x + s * 2.211, 0.954, z, 0.136, 0.327, 1.532, 0xe1a467)
  }
  for (const i of [-1, 0, 1]) {
    const u = x + i * 1.436
    k.box(u, 0.951, z, 1.345, 0.079, 1.305, frame)
    for (let n = -1; n <= 1; n++)
      for (let m = -1; m <= 1; m++) {
        const a = u + m * 0.414,
          b = z + n * 0.392,
          c = (citrus ? [0xf5ac27, 0xe25939, 0xa4ca39] : [0x74b64e, 0x8a5234, 0xffb542])[i + 1]
        k.ball(a, 1.154, b, 0.403, 0.373, 0.406, c)
        k.box(a + 0.064, 1.343, b, 0.141, 0.037, 0.075, 0x4b8e4d, 0, 0, 0.36)
      }
    k.sign(
      u,
      1.046,
      z + 0.788,
      1.125,
      0.287,
      (citrus ? ['鲜橙', '苹果', '青梨'] : ['青柠', '奇异果', '蜜柚'])[i + 1],
      '#5f3920',
      '#ffec9f',
    )
  }
}
function hanging(k, x, z, name, shade) {
  for (const d of [-1, 1]) k.cyl(x + d * 1.55, 4.081, z, 0.04, 1.16, 0.04, frame)
  k.box(x, 3.433, z, 3.944, 0.602, 0.124, shade)
  k.sign(x, 3.432, z + 0.069, 3.62, 0.511, name)
}
function bakery(k, x, z) {
  k.ao(x, z, 6.51, 2.99)
  k.box(x, 0.39, z, 4.57, 0.76, 1.46, wood)
  k.block(x, z, 4.66, 1.465, 1.341)
  for (let i = 0; i < 3; i++) {
    const y = 0.82 + i * 0.293
    k.box(x, y, z - 0.502 * i, 4.626, 0.095, 1.467 - i * 0.45, chalk)
    for (let n = -4; n <= 4; n++) {
      const u = x + n * 0.479,
        v = z + 0.396 - i * 0.63
      k.ball(u, y + 0.169, v, 0.478, 0.272, i === 1 ? 0.475 : 0.682, 0xeaa558)
      if (i !== 1) {
        for (const d of [-1, 0, 1]) k.box(u, y + 0.313, v + d * 0.132, 0.217, 0.023, 0.059, 0xffd588, 0.23)
      } else k.box(u, y + 0.302, v, 0.182, 0.02, 0.183, 0xa84e23)
    }
  }
  k.sign(x, 0.547, z + 0.741, 3.648, 0.327, '今 日 现 烤    ·    椰 蓉 包', '#633a20', '#fff4d9')
}
export function market(k, north) {
  const trim = north ? mint : 0xb04c2a
  k.box(0, 2.822, -9.636, 17.58, 3.714, 0.33, 0xffe6ac)
  for (let i = -22; i < 23; i++) k.box(i * 0.39, 2.791, -9.436, 0.033, 3.674, 0.079, 0xd7b477)
  k.box(0, 3.565, -9.361, 16.298, 0.941, 0.146, trim)
  k.sign(0, 3.565, -9.264, 6.08, 0.847, north ? '便 利 超 市  ·  收 银 台' : '生 活 超 市  ·  收 银 台')
  k.ao(0, -6.854, 10.36, 3.67)
  k.box(0, 0.598, -7.115, 7.919, 1.183, 1.017, trim)
  k.box(0, 1.189, -7.115, 8.003, 0.126, 1.136, 0xffebd3)
  k.box(0, 0.152, -6.591, 7.913, 0.184, 0.035, frame)
  k.block(0, -7.75, 7.969, 2.43, 2.11)
  k.sign(0, 0.756, -6.578, 2.19, 0.539, '请 在 此 结 账')
  patron(k, 0.412, -8.08, 0, trim, north ? 1 : 2, 'staff')
  for (const side of [-1, 1]) {
    const u = 1.682 * side
    k.box(u, 1.296, -7.146, 0.817, 0.113, 0.646, frame)
    k.box(u, 1.456, -7.151, 0.158, 0.431, 0.188, frame)
    k.box(u, 1.749, -7.1, 0.924, 0.558, 0.137, frame)
    k.box(u, 1.751, -7.022, 0.836, 0.466, 0.034, 0x6ac0c4)
    k.box(u - 0.183, 1.849, -6.997, 0.362, 0.059, 0.02, white)
    k.box(u, 1.712, -6.997, 0.728, 0.069, 0.02, 0xfdd565)
    for (let i = 0; i < 6; i++) k.box(side * (2.55 + i * 0.208), 1.415, -7.094, 0.198, 0.328, 0.302, stock[i])
    const x = side * 4.862
    fridge(k, side * 6.571, -8.452, side < 0 ? 0 : 3, side < 0 ? '冷 藏 饮 品' : '乳 品 鲜 奶')
    snacks(k, x, 1, side > 0 ? 1 : 2)
    if (north) fridge(k, x, -3.725, side < 0 ? 1 : 0, side < 0 ? '冰 镇 柠 茶' : '果 汁 苏 打')
    else snacks(k, x, -3.725, side > 0 ? 3 : 0)
    hanging(k, x, 1, side < 0 ? '01　·　膨化零食' : '02　·　速食面点', trim)
    hanging(
      k,
      x,
      5.557,
      side < 0 ? '03　·　时令水果' : north ? '04　·　当季鲜果' : '04　·　现烤面包',
      side < 0 ? 0x629342 : 0xe69638,
    )
    if (north || side < 0) fruit(k, x, 5.443, side < 0)
    else bakery(k, x, 5.443)
  }
  for (const side of [-1, 1]) {
    k.box(side * 1.923, 0.023, 0, 0.075, 0.02, 14.62, trim)
    k.box(side * 1.923, 0.023, 7.31, 0.73, 0.02, 0.08, trim)
  }
}
