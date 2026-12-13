import { Frame, beam, BRICK, LIMESTONE, SLATE, ROOFLIGHT, FLAGS, SOIL, rng } from './geometry.js'
import { archHead, sash } from './stonework.js'
import { tree, bench } from './promenades.js'
import { tile } from './paving.js'
import { travellers } from './street.js'

const red = 0xb65c4e,
  stone = 0xeaddc6,
  buff = 0xbda990,
  shadow = 0x403c39,
  slate = 0x4f4d52,
  glass = 0x405866
const sides = [-1, 1],
  pi = Math.PI
function arcade(g, x, y, w, h, r) {
  g.face(x, 0.05, y, w, h, shadow)
  archHead(g, x, 0.053, y + h, w / 2, r, 0.18, stone, shadow, 0.29, 11)
  for (const s of sides) {
    const u = x + s * w * 0.5
    g.box(u, 0.13, y, 0.23, 0.37, h, stone)
    g.box(u, 0.19, y + h - 0.16, 0.36, 0.44, 0.21, buff)
  }
}
function cornice(f, w, z, y) {
  f.box(0, z, y, w, 0.69, 0.22, buff)
  f.box(0, z, y + 0.36, w + 0.39, 0.99, 0.26, stone)
  const n = Math.floor(w / 0.56)
  for (let i = 0; i < n; i++)
    f.box(((i + 0.5 - n / 2) * w) / n, z + 0.27, y - 0.28, 0.18, 0.43, 0.59, stone, 0, 0.29, 0.61)
}
function pavilion(f) {
  const w = 17.81
  f.box(0, -6.7, 0, w, 8.26, 16.46, red, BRICK)
  f.face(0, -2.54, 0, 9.9, 10.92, 0x867768)
  for (let k = 0; k < 6; k++) {
    const g = f.shift(0, -2.44 + k * 0.39)
    archHead(g, 0, 0.03, 6.04, 4.49, 4.45, 0.27, k % 2 ? stone : buff, k ? null : 0x64594d, 0.405, 29)
    for (const s of sides) g.box(s * 4.52, 0.21, 0, 0.28, 0.42, 6.11, k % 2 ? stone : buff)
  }
  for (let i = 0; i < 14; i++) {
    const y = 0.19 + i * 0.637
    const span = y < 6.04 ? 8.75 : 2 * Math.sqrt(4.44 ** 2 - (y - 6.04) ** 2)
    f.face(0, -2.401, y, span, 0.598, i % 2 ? 0xa9947b : 0xb6a289)
  }
  for (let i = 0; i < 5; i++) arcade(f.shift(0, -2.23), 1.38 * (i - 2), 6.42, 1.21, 1.17, 0.44)
  for (let i = -17; i <= 17; i++) f.box(i * 0.207, -1.8, 5.73, 0.092, 0.074, 0.82, stone)
  f.box(0, -1.81, 5.62, 7.6, 0.76, 0.23, stone)
  f.box(0, -1.82, 6.55, 7.47, 0.27, 0.14, stone)
  f.face(0, -2.37, 0.18, 2.95, 4.08, shadow)
  for (const s of sides) {
    sash(f, s * 0.71, -2.31, 0.24, 1.31, 3.93, glass, stone, 2, 3)
    f.round(s * 1.88, -2.16, 0.06, 0.28, 4.31, buff, 0.235, 12)
    beam(f, [0, 5.39, -2.21], [s * 2.41, 4.27, -2.21], 0.22, stone, 0.59)
  }
  f.box(0, -2.07, 4.12, 4.7, 0.78, 0.31, stone)
  f.round(0, -2.08, 5.06, 0.52, 1.11, stone, 0.28, 10)
  for (const s of sides) {
    const t = f.shift(s * 6.74, 0)
    t.box(0, -2.32, 0, 4.32, 4.64, 16.86, red, BRICK)
    t.box(0, -2.32, 0, 4.58, 4.94, 1.18, buff, LIMESTONE)
    for (let k = 0; k < 19; k++) t.box(0, -2.32, 1.4 + k * 0.79, 4.46, 4.78, 0.292, stone)
    for (const y of [2.11, 8.67, 13.35]) {
      t.box(0, 0.128, y - 0.29, 1.97, 0.26, 2.43, stone)
      sash(t, 0, 0.267, y, 1.21, 1.86, glass, stone, 2, 4)
      t.box(0, 0.26, y - 0.16, 1.97, 0.49, 0.19, buff)
    }
    t.box(0, -2.32, 16.43, 4.77, 5.13, 0.43, stone)
    t.box(0, -2.32, 16.84, 3.7, 3.7, 3.95, red, BRICK)
    for (let i = 0; i < 4; i++) {
      const g = t.shift(0, -2.32, (pi * i) / 2).shift(0, 1.86)
      for (const u of [-0.74, 0.74]) arcade(g, u, 17.19, 1.18, 1.94, 0.67)
      cornice(g, 4.45, 0, 20.27)
    }
    t.box(0, -2.32, 20.86, 4.52, 4.56, 3.42, slate, SLATE, 0.115, 0.115)
    t.round(0, -2.32, 24.17, 0.16, 1.4, shadow, 0.042, 8)
  }
  f.box(0, -1.16, 10.71, 9.88, 2.31, 1.52, stone, LIMESTONE)
  archHead(f, 0, 0.12, 6.04, 4.56, 4.57, 0.45, stone, null, 0.34, 31)
  cornice(f, 18.35, 0.21, 11.94)
  f.box(0, -1.37, 12.51, 9.4, 2.76, 3.73, buff, LIMESTONE)
  for (let i = -2; i <= 2; i++) arcade(f, i * 1.68, 12.79, 1.36, 1.83, 0.72)
  f.box(0, 0, 16.12, 18.11, 0.74, 0.27, stone)
}

function glasshouse(f) {
  const center = f.shift(0, -93.24)
  center.round(0, 0, 0, 10.47, 4.81, red, 10.47, 32, BRICK)
  center.round(0, 0, 4.81, 10.67, 0.38, stone, 10.67, 32)
  const dome = (a, t) => [
    Math.cos(a) * 10.52 * Math.cos(t),
    5.22 + 7.91 * Math.sin(t),
    Math.sin(a) * 10.52 * Math.cos(t),
  ]
  for (let k = 0; k < 32; k++) {
    const a = (k * pi) / 16,
      next = ((k + 1) * pi) / 16,
      g = center.shift(0, 0, a).shift(0, 10.46)
    sash(g, 0, 0.028, 1.13, 1.81, 3.57, glass, stone, 2, 4)
    g.box(0.945, 0.038, 0.95, 0.14, 0.18, 3.86, stone)
    for (let j = 0; j < 8; j++) {
      const t = (j * pi) / 16,
        u = ((j + 1) * pi) / 16
      const p = dome(a, t),
        q = dome(a, u)
      f.b.quad(
        center.p(...p),
        center.p(...dome(next, t)),
        center.p(...dome(next, u)),
        center.p(...q),
        0xa5b6b9,
        ROOFLIGHT,
      )
      beam(center, p, q, 0.101, stone)
      if (j % 2 === 0) beam(center, p, dome(next, t), 0.084, buff)
    }
  }
  center.round(0, 0, 12.96, 1.87, 0.58, slate, 1.8, 32)
  center.round(0, 0, 13.54, 1.87, 0.89, buff, 0.18, 32)
}

export function rameau(b) {
  const f = new Frame(b, -996.26, 285.68, 2.272)
  const random = rng(233)
  tile(f, 0, -43, 0.071, 68, 132, 0x768749, SOIL)
  tile(f, 0, -44, 0.086, 44, 87, 0xd0be9c, FLAGS)
  tile(f, 0, 8, 0.091, 13.39, 27, 0xbeb39f, FLAGS)
  for (let s of sides) {
    tile(f, s * 23, -49, 0.089, 3.92, 106, 0xd2c5ab, FLAGS)
    for (let i = 0; i < 10; i++) {
      const z = -i * 10 - 1
      tree(f, s * (28 + random() * 3), z, 9 + random() * 6, random)
      if (i % 2) bench(f.shift(s * 24.8, z, (s * pi) / 2))
    }
    for (let i = 0; i < 3; i++) {
      const x = s * (10 + 5 * i)
      f.round(x, 5, 0.1, 2.04, 2.84, 0x475636, 0.38, 11)
      f.round(x, 5, 2.91, 0.41, 0.52, 0x566e3b, 0.1, 11)
    }
  }
  f.box(0, -46.4, 0, 34.1, 70.72, 11.44, red, BRICK)
  f.box(0, -46.4, 11.41, 34.42, 70.91, 3.42, 0x747779, SLATE, 18.4, 70.8)
  f.box(0, -46.4, 14.79, 18.53, 70.9, 3.09, 0xabbabe, ROOFLIGHT, 0.12, 70.9)
  f.box(0, -46.4, 17.83, 0.23, 71, 0.22, slate)
  for (const s of sides) {
    const side = f.shift(s * 17.07, -46.4, (-s * pi) / 2)
    cornice(side, 70.92, 0.09, 11.21)
    for (let j = -5; j <= 5; j++) {
      const x = j * 6.34
      side.box(x - 3.12, 0.18, 0.09, 0.88, 0.76, 11.29, stone, LIMESTONE)
      for (let u of [-1.31, 1.31]) {
        arcade(side, x + u, 2.69, 2.17, 6.1, 1.21)
        sash(side, x + u, 0.088, 2.69, 2.15, 6.1, glass, buff, 3, 7)
      }
      side.box(x, 0.1, 2.42, 6.4, 0.51, 0.23, stone)
      for (let k = 0; k < 3; k++)
        beam(
          f,
          [0, 17.92, -46.4 + x + k * 2.1 - 2.1],
          [9.24 * s, 14.85, -46.4 + x + k * 2.1 - 2.1],
          0.088,
          stone,
        )
    }
    const end = f.shift(0, -46.4 + s * 35.38, s > 0 ? 0 : pi)
    for (let t of sides)
      for (let i = 0; i < 3; i++) {
        const x = t * (9.93 + 2.57 * i)
        arcade(end, x, 2.49, 2.23, 6.41, 1.15)
        sash(end, x, 0.087, 2.49, 2.19, 6.41, glass, stone, 3, 7)
      }
    cornice(end, 34.42, 0.06, 11.22)
  }
  f.box(0, -84.1, 0, 15.73, 6.29, 9.32, red, BRICK)
  f.box(0, -84.1, 9.32, 16, 6.41, 3.11, slate, SLATE, 0.1, 6.4)
  pavilion(f)
  glasshouse(f)
  travellers(f.shift(0, 6), 9, 10.4, 8, 24, 0.104, false)
}

export function avila(b) {
  const f = new Frame(b, -1102.78, 692.18, -0.609)
  f.box(0, -11.9, 0, 9.65, 23.8, 9.55, red, BRICK)
  f.box(0, -11.9, 9.53, 10, 24, 4.58, slate, SLATE, 0.16, 24)
  f.box(0, -11.9, 14.09, 0.22, 24, 0.16, buff)
  for (const s of sides) {
    const g = f.shift(s * 4.84, -11.9, (-s * pi) / 2)
    for (let i = -2; i <= 2; i++) {
      const x = i * 4.67
      arcade(g, x, 2.67, 2.3, 4.42, 1.53)
      sash(g, x, 0.082, 2.68, 2.27, 4.42, glass, buff, 3, 5)
      g.box(x - 2.17, 0.19, 0, 0.62, 0.99, 8.68, buff, 0, 0.52, 0.39)
    }
    beam(f, [0, 14.11, 0.15], [s * 5, 9.55, 0.15], 0.22, stone)
  }
  f.b.tri(f.p(-4.88, 9.53, 0.131), f.p(4.88, 9.53, 0.131), f.p(0, 14.12, 0.131), red, BRICK)
  arcade(f, 0, 0.18, 2.4, 3.18, 1.35)
  for (const x of [-1.55, 0, 1.55]) arcade(f, x, 5.62, 1.2, 2.6, 0.96)
  f.box(0, 0, 14.1, 0.12, 0.16, 1.63, shadow)
  f.box(0, 0, 15.12, 0.87, 0.16, 0.12, shadow)
}
