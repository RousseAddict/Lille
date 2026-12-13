import { opera } from './opera.js'
import { pedestrian } from './street.js'
import {
  Batch,
  beam,
  Frame,
  rng,
  tint,
  SLATE,
  SPECIAL,
  GOTHIC,
  ZINC,
  CLOCK,
  WATER,
  BRICK,
  WALLPLAIN,
  LIMESTONE,
  CURTAIN,
} from './geometry.js'

const cream = 0xe6d6be,
  beige = 0xc6af90,
  copper = 0x475351,
  dark = 0x2a3035,
  gold = 0xffc859,
  white = 0xffffff,
  slate = 0xb2b1ba,
  brick = 0xb45c40
const rand = rng(1718)
const both = [-1, 1]

function tower(b) {
  const t = new Frame(b, 71.75, -59.4, -0.084)
  const tier = (y, w, h, c, top = w) => t.box(0, 0, y, w, w, h, c, 0, top, top)
  t.box(0, 0, 0, 9.6, 9.6, 51, white, BRICK)
  for (let i = 0; i < 4; i++) {
    const f = t.shift(0, 0, (i * Math.PI) / 2)
    f.box(4.4, 4.4, 0, 1.25, 1.25, 51, cream)
    for (let j = 0; j < 49; j++) {
      f.box(4.53, 4.53, j + 0.2, 1.06, 1.06, 0.45, j < 26 ? brick : beige)
    }
    f.box(0, 4.85, 1, 7, 0.7, 9, beige)
    f.face(0, 5.22, 1, 6, 8, white, SPECIAL, 0.01, 0.35, 0.28, 0.13)
    f.box(0, 4.85, 10, 6.5, 0.6, 18, cream)
    f.face(0, 5.18, 10, 6, 18, white, SPECIAL, 0.006, 0.473, 0.202, 0.19)
    f.box(0, 5, 28, 7, 1, 0.46, beige)
    f.box(0, 5, 28.46, 6.2, 1, 2.6, cream, 0, 0.08, 0.42)
    f.face(0, 5.02, 32, 1.2, 1.6, cream)
    f.face(0, 5.04, 32.1, 0.86, 1.35, dark)
    f.face(0, 5.05, 32, 0.1, 1.5, beige)
    f.box(0, 4.82, 40.6, 6.8, 0.7, 7.5, cream)
    f.box(0, 5, 40.5, 7.3, 0.88, 0.35, beige)
    f.face(0, 5.21, 41, 6.6, 6.6, white, CLOCK)
    for (const s of both) f.round(3.3 * s, 5.32, 40.7, 0.24, 7.2, beige, 0.18, 8)
    f.round(4.46, 4.46, 45, 0.28, 5, beige, 1.62, 8)
    f.round(4.46, 4.46, 49.8, 1.66, 1.1, cream, 1.58, 8)
    f.round(4.46, 4.46, 50.9, 1.35, 9.7, cream, 1.14, 8)
    for (let j = 0; j < 6; j++)
      f.round(4.46, 4.46, 51.4 + j * 1.5, 1.37 - j * 0.03, 0.29, beige, 1.37 - j * 0.03, 8)
    f.round(4.46, 4.46, 60.4, 1.32, 2.8, dark, 0.24, 8)
    f.round(4.46, 4.46, 63.2, 0.12, 1.31, gold, 0.025, 6)
    f.face(0, 4.75, 51.8, 7.5, 4.45, 0x191b1d)
    for (let j = -1; j <= 1; j++)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 12,
          d = ((k + 1) * Math.PI) / 12
        const curve = (q, r) => f.p(j * 2.48 + Math.cos(q) * r, 54.55 + Math.sin(q) * r, 5.09)
        b.quad(curve(a, 1.02), curve(d, 1.02), curve(d, 1.31), curve(a, 1.31), cream)
      }
    for (let j = -5; j <= 5; j++) {
      f.box(j * 0.65, 5.32, 48.02, 0.27, 0.37, 0.43, beige)
      f.round(j * 0.65, 5.25, 39.9, 0.094, 0.6, gold, 0.18, 7)
    }
    f.box(0, 5.18, 39.83, 4.65, 0.52, 0.35, cream)
    f.round(0, 5.24, 38.5, 0.18, 1.56, gold, 0.54, 8)
    f.round(0, 5.19, 48.46, 0.9, 0.92, beige, 0.42, 9)
    for (const s of both) f.round(s * 3.08, 4.94, 30.54, 0.28, 9.6, cream, 0.21, 7)
    for (let j = 0; j <= 3; j++) {
      const x = (j - 1.5) * 2.48
      f.round(x, 4.85, 51.9, 0.26, 4.35, cream, 0.22, 10)
      f.box(x, 4.9, 55.6, 0.77, 0.66, 0.58, beige, 0.1, 0.66)
      f.box(x, 4.9, 55.39, 0.66, 0.74, 0.25, cream)
    }
    for (let j = 0; j < 18; j++) f.box(j * 0.42 - 3.57, 5.25, 50.9, 0.12, 0.17, 1.2, cream)
    f.box(0, 5.22, 52, 7.9, 0.31, 0.22, cream)
    f.face(0, 3.21, 60, 3.3, 4.5, cream)
    f.face(0, 3.23, 60.25, 2.6, 3.8, 0x1d2225)
    f.box(2.85, 2.85, 59, 0.92, 0.92, 6.7, cream)
    f.round(2.86, 2.86, 65.6, 0.54, 1.5, beige, 0.04, 8)
  }
  for (const y of [1, 9.9, 14, 27.7, 49.7, 50.35, 51, 56.25, 57.2, 57.8, 58.3])
    tier(y, y < 40 ? 10.66 : 11.2, 0.38, cream)
  tier(50, 9.25, 6.4, 0x343133)
  tier(56.3, 10.55, 2.3, beige)
  tier(58.6, 9.9, 1.2, slate, 7.3)
  t.box(0, 0, 59.5, 6.3, 6.3, 6.2, white, BRICK)
  tier(65.4, 7.1, 0.55, cream)
  tier(65.95, 7.36, 1.96, 0x38414a, 4.65)
  tier(67.91, 4.65, 2.35, 0x47525b, 3.4)
  tier(70.26, 3.4, 1.42, 0x33393e, 0.32)
  t.round(0, 0, 71.6, 0.16, 3.8, gold, 0.056, 8)
  t.round(0, 0, 72.3, 0.49, 0.71, gold, 0.3, 10)
  t.face(0.7, 0, 74, 1.43, 0.53, gold)
}

function dormers(f, z, y, length, n, scale = 1) {
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) / n - 0.5) * length
    f.box(x, z - 1, y, 1.17 * scale, 2, 1.46 * scale, beige)
    f.face(x, z + 0.01, y + 0.08, 0.81 * scale, 1.25 * scale, dark)
    f.face(x, z + 0.02, y + 0.08, 0.07, 1.24 * scale, cream)
    f.box(x, z - 0.94, y + 1.42 * scale, 1.54 * scale, 2.44, 0.97 * scale, 0x45464d, 0, 0.03, 2.3)
    f.box(x, z - 0.07, y + 1.4 * scale, 1.28 * scale, 0.29, 0.93 * scale, cream, 0, 0.05, 0.29)
    f.round(x, z - 0.07, y + 2.3 * scale, 0.093, 0.56, beige, 0.02, 5)
  }
}
function commerce(b) {
  for (const [x1, z1, x2, z2] of [
    [32, -100, 71, -55],
    [75, -57, 96, -95],
    [96, -95, 95, -131],
    [95, -131, 51, -123],
    [51, -123, 32, -100],
  ]) {
    const w = Math.hypot(x2 - x1, z2 - z1)
    const f = new Frame(b, (x1 + x2) / 2, (z1 + z2) / 2, Math.atan2(z2 - z1, x2 - x1))
    f.box(0, -6.25, 0, w, 12.5, 24.3, beige)
    f.face(0, 0.035, 0, w, 24.3, white, SPECIAL, 0.004, 0.336, 0.99, 0.326)
    for (let i = 0; i <= 9; i++) {
      const x = (i / 9 - 0.5) * w
      f.box(x, 0.12, 7.55, 0.56, 0.48, 16.9, cream)
      f.box(x, 0.14, 24.45, 2.5, 0.65, 3.31, cream, 0, 0.35, 0.65)
      f.box(x, 0.46, 24.6, 0.84, 0.2, 1.7, dark)
      f.round(x, 0.14, 27.7, 0.16, 0.9, beige, 0.08, 6)
    }
    for (const y of [1, 7.24, 8, 22.92, 24, 24.53]) f.box(0, 0.11, y, w + 0.48, 0.92, 0.35, cream)
    f.box(0, -6.2, 24.6, w + 0.44, 12.9, 8.75, slate, SLATE, w - 6, 0.45)
    f.box(0, -6.2, 33.3, w - 5, 0.5, 0.36, 0x8c8984)
    dormers(f, -0.92, 26, w - 1, 10, 0.82)
    dormers(f, -3.44, 29.6, w - 4, 9, 0.56)
  }
  const c = new Frame(b, 67, -101, -0.28)
  c.box(0, 0, 0, 34, 32, 21, 0x998f83)
  c.box(0, 0, 21, 34, 32, 8, 0xa7b7bc, ZINC, 0.1, 0.1)
  tower(b)
}

// The Bourse has a stone arch below the double-height window of each central bay.
function portal(f) {
  const stone = 0x82766a,
    highlight = 0xaba096,
    ochre = 0xd4a663,
    tile = 0x9c4836
  const disk = (x, z, y, r, col, n = 16) => {
    const at = (i) => f.p(x + r * Math.cos((i * Math.PI * 2) / n), y + r * Math.sin((i * Math.PI * 2) / n), z)
    for (let i = 0; i < n; i++) f.b.tri(at(i), at(i + 1), f.p(x, y, z), col)
  }
  f.box(0, 0.39, 0, 4.14, 0.42, 4.76, stone, LIMESTONE)
  f.face(0, 0.62, 0, 2.54, 3.02, 0x18191d)
  for (let i = 0; i < 24; i++) {
    const arc = (j, r, z) => f.p(r * Math.cos((j * Math.PI) / 24), 3 + r * Math.sin((j * Math.PI) / 24), z)
    f.b.tri(arc(i, 1.28, 0.64), arc(i + 1, 1.28, 0.64), f.p(0, 3, 0.64), 0x191b1e)
    for (const [inner, outer, z, c] of [
      [1.28, 1.42, 0.74, highlight],
      [1.42, 1.67, 0.71, stone],
      [1.67, 1.726, 0.8, highlight],
    ]) {
      f.b.quad(
        arc(i, inner, z),
        arc(i + 1, inner, z),
        arc(i + 1, outer, z),
        arc(i, outer, z),
        i % 2 ? tint(c, 0.94) : c,
      )
    }
  }
  for (const s of both) {
    const x = s * 1.72
    f.box(x, 0.74, 0.05, 0.69, 0.7, 0.66, stone)
    f.round(x, 0.77, 0.71, 0.324, 0.174, highlight, 0.295, 12)
    f.round(x, 0.77, 0.876, 0.246, 3.5, highlight, 0.219, 16)
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 5
      f.round(x + 0.225 * Math.cos(a), 0.77 + 0.225 * Math.sin(a), 0.9, 0.029, 3.5, stone, 0.024, 5)
    }
    f.round(x, 0.77, 4.34, 0.22, 0.26, stone, 0.353, 10)
    f.box(x, 0.76, 4.58, 0.753, 0.744, 0.19, highlight)
    beam(f, [s * 2.24, 4.89, 0.914], [0, 6.26, 0.914], 0.247, stone, 0.39)
    beam(f, [s * 2.32, 4.98, 0.99], [0, 6.39, 0.99], 0.09, highlight, 0.36)
  }
  f.box(0, 0.57, 4.72, 4.52, 1.12, 0.21, stone)
  f.box(0, 0.58, 4.99, 4.22, 0.45, 1.29, stone, 0, 0.03, 0.46)
  f.box(0, 0.48, 5.12, 3.65, 0.23, 8.95, ochre)
  f.face(0, 0.637, 6.43, 2.98, 6.56, 0x35302d)
  f.face(0, 0.647, 7.07, 2.74, 5.55, 0x37404b, CURTAIN, 0, 0, 6, 10)
  for (const s of both) {
    f.box(s * 1.68, 0.63, 5.39, 0.42, 0.23, 7.67, tile)
    f.box(s * 1.51, 0.7, 6.43, 0.116, 0.24, 6.48, ochre)
    f.box(s * 0.49, 0.71, 7.12, 0.084, 0.14, 5.63, stone)
    for (const y of [5.86, 13.1]) {
      disk(s * 1.37, 0.947, y, 0.46, ochre)
      disk(s * 1.37, 0.965, y, 0.32, 0x905637)
      disk(s * 1.37, 0.973, y, 0.22, ochre)
    }
    beam(f, [s * 1.71, 12.92, 0.87], [s * 0.4, 13.78, 0.87], 0.142, cream)
  }
  for (const y of [7.1, 8.83, 10.78, 12.69]) f.box(0, 0.69, y, 2.97, 0.18, 0.103, stone)
  for (const [y, z] of [
    [5.67, 1.15],
    [13.36, 0.95],
  ]) {
    disk(0, z, y, 0.491, ochre)
    disk(0, z + 0.026, y, 0.375, 0x922d29)
    beam(f, [-0.24, y - 0.24, z + 0.05], [0.24, y + 0.24, z + 0.05], 0.105, cream)
    f.box(0, z, y + 0.381, 0.67, 0.27, 0.19, gold, 0, 0.83, 0.22)
    for (const x of [-0.3, 0, 0.3]) f.round(x, z, y + 0.57, 0.086, 0.113, gold, 0.04, 6)
  }
  f.box(0, -0.83, 14.13, 3.78, 2.46, 2.86, 0x7a6b5a)
  for (const s of both) {
    const x = s * 0.698
    f.face(x, 0.421, 14.36, 1.13, 2.29, 0x344147, CURTAIN, 0, 0, 3, 5)
    f.box(s * 1.576, 0.451, 14.12, 0.315, 0.38, 2.84, ochre)
    beam(f, [s * 2.12, 17.09, 0.49], [0, 18.87, 0.49], 0.148, stone)
  }
  f.box(0, 0.47, 14.21, 0.2, 0.19, 2.81, beige)
  f.box(0, -0.8, 16.92, 4.43, 2.95, 0.241, stone)
  f.box(0, -0.8, 17.16, 4.24, 2.93, 1.77, 0x4d5055, 0, 0.045, 2.9)
  f.round(0, 0.48, 18.89, 0.145, 0.51, ochre, 0.01, 6)
}

function lantern(t) {
  const terracotta = 0xab5035
  for (const [y, r, h, c, rt] of [
    [17.5, 2.12, 3.61, terracotta, 2.12],
    [21.11, 2.28, 0.38, cream, 2.3],
    [21.49, 2.22, 0.79, slate, 1.47],
    [22.28, 1.41, 1.8, 0x382e2a, 1.41],
    [24.08, 1.86, 0.227, 0xba8553, 1.83],
    [24.307, 1.82, 0.69, 0x48464a, 0.91],
    [24.997, 0.91, 0.41, copper, 0.69],
    [25.407, 0.69, 0.73, copper, 0.93],
    [26.137, 0.93, 0.6, 0x6b6460, 0.53],
    [26.737, 0.53, 1.14, copper, 0.09],
    [27.877, 0.075, 1.46, gold, 0.041],
  ])
    t.round(0, 0, y, r, h, c, rt, 8)
  for (let i = 0; i < 8; i++) {
    const g = t.shift(0, 0, ((i + 0.5) * Math.PI) / 4)
    g.box(0.776, 1.923, 18.06, 0.131, 0.149, 3.08, beige)
    g.box(0, 2.15, 21.98, 1.81, 0.107, 0.072, 0x3b3936)
    for (let j = -3; j <= 3; j++) g.box(0.266 * j, 2.15, 21.38, 0.038, 0.081, 0.61, dark)
    for (const s of both) {
      g.box(s * 0.436, 1.32, 22.27, 0.24, 0.22, 1.86, terracotta)
      g.box(s * 0.416, 1.34, 23.84, 0.419, 0.29, 0.24, cream)
    }
  }
  t.round(0, 0, 27.97, 0.233, 0.351, gold, 0.175, 7)
  t.face(0.267, 0, 29.02, 0.61, 0.273, gold)
}

function exchange(b) {
  const t = new Frame(b, 55.5, 11.98, -0.615)
  for (let k = 0; k < 4; k++) {
    const w = k % 2 ? 35 : 39.6,
      d = k % 2 ? 39.6 : 35
    const f = t.shift(0, 0, (k * Math.PI) / 2).shift(0, d / 2)
    f.box(0, -4.3, 0, w, 8.6, 14.2, 0xb98350)
    f.face(0, 0.05, 0, w, 14.2, white, SPECIAL, 0.006, 0.668, 0.958, 0.33)
    f.face(0, -8.65, 0, w - 16, 14.2, white, SPECIAL, 0.01, 0.669, 0.601, 0.328)
    for (const y of [0.5, 3.8, 8.95, 13.9]) f.box(0, 0.13, y, w + 0.23, 0.65, 0.24, 0xe0b56e)
    for (let j = 0; j <= 9; j++) {
      const x = (j / 9 - 0.5) * w
      f.box(x, 0.24, 4, 0.34, 0.44, 10, 0xce9b58)
      f.box(x, 0.31, 12.95, 0.64, 0.58, 0.61, 0xe3bc75)
    }
    f.box(0, -4.33, 14.13, w + 0.52, 9.15, 5.1, 0x958984, SLATE, w - 8.16, 0.22)
    f.box(0, -4.33, 19.21, w - 7.6, 0.33, 0.27, 0x98867a)
    portal(f)
    for (let j = -4; j <= 4; j++) {
      if (!j) continue
      const x = (w * j) / 9
      f.box(x, -0.76, 14.18, 1.68, 2.31, 2.16, 0x8e382a)
      f.face(x, 0.408, 14.3, 1.34, 1.84, 0x475364, CURTAIN, 0, 0, 3, 5)
      f.box(x, -0.79, 16.31, 2.08, 2.58, 1.07, 0x454347, 0, 0.03, 2.39)
      f.box(x, 0.36, 16.27, 2.11, 0.42, 0.107, dark)
      f.round(x, 0.24, 17.38, 0.086, 0.51, gold, 0.025, 6)
      for (const y of [4.41, 9.42]) {
        f.box(x, 0.26, y, 1.7, 0.24, 0.09, 0xd9aa5e)
        for (const s of both) {
          const u = x + s * 1.42
          f.box(u, 0.29, y - 0.32, 0.22, 0.22, 4.14, 0xd9aa5e)
          f.box(u, 0.34, y + 3.44, 0.33, 0.31, 0.315, cream, 0, 0.46, 0.33)
        }
      }
    }
    for (let j = 0; j < 5; j++) {
      if (j === 2 && k === 1) continue
      const x = (w * (j - 2)) / 5.63
      f.box(x, -3.8, 17, 0.49, 1, 3.06, 0xaf8669)
      f.box(x, -3.8, 20, 0.63, 1.19, 0.2, cream)
      f.round(x, -3.8, 20.2, 0.19, 0.74, brick, 0.17, 6)
    }
  }
  lantern(t.shift(-15.4, 0))
}

function cathedral(b) {
  const f = new Frame(b, -53, -347, -0.606)
  for (const [g, w] of [
    [f, 98],
    [f.shift(0, 0, Math.PI / 2), 54],
  ]) {
    g.box(0, 0, 0, w, 31, 16, beige, GOTHIC)
    g.box(0, 0, 16, w, 31, 6, slate, SLATE, w, 15)
    g.box(0, 0, 21, w, 14.8, 9, cream, GOTHIC)
    g.box(0, 0, 30, w + 0.5, 15.3, 9, 0x928e8c, SLATE, w + 0.5, 0.2)
    for (let i = -w / 2 + 2; i < w / 2; i += 5.3) {
      for (const s of both) {
        g.box(i, s * 15.4, 0, 0.7, 1.8, 20, cream)
        g.box(i, s * 15.4, 20, 1.02, 1.95, 3.5, beige, 0, 0.05, 0.05)
        g.box(i, s * 7.4, 16, 0.55, 0.68, 14.8, cream)
        g.face(i + 2.45, s * 7.5, 22.3, 3.57, 6.51, cream, GOTHIC, 0, 0, 0.5, 0.5)
        g.face(i + 2.45, s * 7.51, 22.3, 0.21, 6.51, beige)
        g.face(i + 2.45, s * 15.55, 5, 3.57, 9.5, cream, GOTHIC, 0, 0, 0.5, 0.5)
      }
    }
  }
  for (let i = -47; i <= 44; i += 6.3)
    for (const s of both) {
      f.box(i, s * 11.7, 16, 0.48, 7.72, 10, 0xb2a797, 0, 0.48, 1)
      f.box(i, s * 8.1, 18, 0.79, 1.39, 13, beige)
      f.box(i, s * 8.1, 31, 1.05, 1.76, 3.5, cream, 0, 0.08, 0.08)
    }
  for (const x of [-49, 49]) {
    const side = f.shift(x, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2)
    for (let j = -1; j <= 1; j++) {
      side.face(j * 3.89, 0.08, 21.1, 3.95, 8.76, cream, GOTHIC, 0, 0, 0.5, 0.5)
      side.box(j * 3.89, 0.04, 30.15, 0.56, 0.36, 4.5 - 2.3 * Math.abs(j), 0x615646)
    }
    for (const z of both) {
      side.box(z * 6.91, 0.06, 0, 1.38, 1.38, 30.56, beige)
      side.box(z * 6.91, 0.06, 30.56, 1.51, 1.51, 3.6, cream, 0, 0.05, 0.05)
    }
  }
  // Ribbed stonework and lancets on the garden side of the choir.
  const east = f.shift(49, 0, -Math.PI / 2)
  for (let i = -3; i <= 3; i++) {
    const x = i * 4.3
    east.box(x, 0, 0, 4.34, 0.44, 15.95, 0xcdc0ab, LIMESTONE)
    east.box(x - 2.07, 0.49, 0, 0.51, 1.47, 16.33, cream)
    east.box(x - 2.07, 0.49, 16.33, 0.74, 1.54, 2.27, beige, 0, 0.04, 0.06)
    east.box(x, 0.29, 3.79, 3.88, 0.69, 0.35, cream)
    east.box(x, 0.29, 0.03, 4.32, 0.86, 1.26, beige, LIMESTONE)
    for (let s of both) {
      const u = x + s * 0.769
      east.face(u, 0.251, 4.17, 1.27, 8.94, 0x39444c)
      b.tri(
        east.p(u - 0.636, 13.11, 0.251),
        east.p(u + 0.636, 13.11, 0.251),
        east.p(u, 14.93, 0.251),
        0x39444c,
      )
      for (let j of both) beam(east, [u + 0.71 * j, 13.09, 0.316], [u, 15.13, 0.316], 0.151, cream, 0.21)
      for (let j = 0; j < 7; j++) east.box(u, 0.298, 5 + j * 1.21, 1.27, 0.082, 0.065, 0x8b887f)
      east.box(u, 0.304, 4.16, 0.062, 0.12, 9.79, 0x8c8474)
    }
  }
  east.box(0, 0.34, 15.55, 31, 0.96, 0.41, cream)
  const west = f.shift(-49, 0, Math.PI / 2)
  west.box(0, 0, 0, 32.5, 1.2, 16.3, 0xbcb5aa, LIMESTONE)
  west.box(0, 0.1, 16.3, 32.5, 1.21, 7, 0xbcb5aa, 0, 14.4, 1.21)
  west.box(0, 0.2, 23.3, 15.2, 1.4, 6.7, 0xb6b0aa)
  west.box(0, 0.2, 30, 15.2, 1.4, 9, 0xb6b0aa, 0, 0.11, 1.4)
  const arch = (g, x, y, r, h, depth, color) => {
    g.face(x, depth, y, 2 * r, h, color)
    for (let i = 0; i < 20; i++) {
      const at = (j, v) =>
        g.p(x + v * Math.cos((j * Math.PI) / 20), y + h + v * 1.34 * Math.sin((j * Math.PI) / 20), depth)
      b.tri(at(i, r), at(i + 1, r), at(0, 0), color)
      b.quad(at(i, r), at(i + 1, r), at(i + 1, r + 0.2), at(i, r + 0.2), beige)
    }
    for (const s of both) g.box(x + s * r, depth, y, 0.18, 0.15, h, beige)
  }
  // Luminous marble screen and the radial framing of the west rose.
  arch(west, 0, 0, 6.09, 24.1, 1.08, 0xd1c8b9)
  for (let j = -4; j <= 4; j++) {
    const x = j * 1.31
    const top = 24.1 + 8.11 * Math.sqrt(1 - (x / 6.09) ** 2)
    west.box(x, 1.103, 0, 0.042, 0.085, top, 0x867a6f)
  }
  for (let s of both) {
    for (let j = 0; j < 8; j++) {
      const x = s * (7.74 + j * 1.01)
      const h = 16.17 + Math.min(6.9, (16.19 - Math.abs(x)) * 0.781)
      west.box(x, 0.69, 0, 0.109, 0.23, h, 0xaaa095)
    }
    for (let j = 0; j < 8; j++) west.box(s * 10.32, 0.789, 3.68 + 0.81 * j, 4.83, 0.24, 0.057, 0x897867)
    for (let j = -2; j <= 2; j++) west.box(s * 10.32 + j * 0.872, 0.793, 3.67, 0.065, 0.25, 7.17, 0x897867)
  }
  for (let j = 1; j <= 16; j++) {
    const w = j <= 12 ? 12 : 12 * Math.sqrt(Math.max(0, 1 - ((j - 12) / 4.12) ** 2))
    west.box(0, 1.1, j * 1.98, w, 0.08, 0.066, 0x908677)
  }
  for (const s of both) {
    west.box(6.38 * s, 1, 0, 0.51, 1.19, 24.44, cream)
    arch(west, 10.32 * s, 0, 2.46, 10.7, 0.69, 0xb2aba3)
    west.box(10.32 * s, 0.79, 0, 3.14, 0.44, 3.53, 0x443e38)
    for (let j = 0; j < 5; j++) west.box(10.32 * s + (j - 2) * 0.58, 1.03, 0, 0.087, 0.06, 3.56, 0x89644c)
    west.box(15.23 * s, 0.24, 0, 1.43, 1.7, 18.4, cream)
    west.box(15.23 * s, 0.24, 18.4, 1.46, 1.76, 3.42, beige, 0, 0.05, 0.05)
  }
  west.box(0, 1.26, 0, 5.3, 0.56, 6.8, 0x353635)
  for (let i = -3; i <= 3; i++) {
    west.box(i * 0.73, 1.59, 0, 0.08, 0.12, 6.86, 0x736658)
    west.box(0, 1.59, 3.6 + i * 0.86, 5.42, 0.13, 0.08, 0x736658)
  }
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36,
      d = a + Math.PI / 36
    const pos = (a, r, h = 1.29) => west.p(Math.cos(a) * r, 24 + Math.sin(a) * r, h)
    const glass = [0x3b515c, 0x326376, 0x393348, 0x182b37, 0x6e5351, 0x2b5052]
    b.tri(pos(a, 4.21), pos(d, 4.21), pos(a, 0), glass[(i * 5) % 6])
    for (const [r, w, color] of [
      [1.3, 0.14, copper],
      [3.2, 0.17, copper],
      [4.17, 0.22, dark],
      [4.39, 0.3, beige],
    ])
      b.quad(pos(a, r, 1.34), pos(d, r, 1.34), pos(d, r + w, 1.34), pos(a, r + w, 1.34), color)
    if (i % 3 === 0) b.tri(pos(a, 0, 1.32), pos(a - 0.02, 4.3, 1.32), pos(a + 0.02, 4.3, 1.32), copper)
  }
  // The detached brick campanile south of the nave.
  const tower = new Frame(b, -33, -302, -0.606)
  tower.box(0, 0, 0, 8.3, 8.3, 31.8, white, BRICK)
  for (let j = 0; j < 4; j++) {
    const g = tower.shift(0, 0, (j * Math.PI) / 2)
    for (const s of both) {
      g.box(s * 3.92, 4.12, 0, 0.68, 0.69, 32.36, beige)
      arch(g, s * 1.19, 14, 0.77, 3, 4.23, dark)
      arch(g, s * 1.19, 19, 0.77, 2.7, 4.23, dark)
    }
    for (const x of [-2, 0, 2]) {
      arch(g, x, 24, 0.75, 5.5, 4.23, dark)
      for (let i = 0; i < 8; i++) g.box(x, 4.29, 24.17 + i * 0.68, 1.5, 0.32, 0.19, 0x837468)
    }
    for (const y of [13.61, 18.64, 23.67, 30.95, 31.56]) g.box(0, 4.22, y, 8.64, 0.45, 0.23, cream)
    const p = (x, y) => g.p(x, y, 4.18)
    b.tri(p(-4.16, 31.81), p(4.16, 31.81), p(0, 35.47), beige)
    arch(g, 0, 31.95, 0.51, 0.74, 4.21, dark)
  }
  tower.box(0, 0, 31.83, 8.34, 8.34, 3.63, slate, SLATE, 0.02, 0.02)
}

// Brick ribs, observation gallery and octagonal lantern of the Hôtel de Ville.
function cityHall(b) {
  const hall = new Frame(b, 444, 726, -0.76)
  hall.box(0, 0, 0, 11.6, 11.6, 64, white, BRICK, 10.45, 10.45)
  for (let j = 0; j < 4; j++) {
    const g = hall.shift(0, 0, (j * Math.PI) / 2)
    for (const x of [-5.35, -3.3, -1.72, 1.72, 3.3, 5.35]) {
      g.box(x, 5.61, 0, 0.54, 0.66, 62, 0xbca78d, 0, 0.39, 0.54)
      g.box(x, 5.92, 15, 0.17, 0.22, 45.7, 0xe6d5bb)
    }
    for (let k = 0; k < 12; k++) {
      g.face(0, 5.77, 8 + k * 4.39, 1.55, 2.8, copper)
      g.face(0, 5.81, 8 + k * 4.39, 0.15, 2.8, beige)
    }
  }
  hall.box(0, 0, 60.5, 12.8, 12.8, 2.4, beige, 0, 14.5, 14.5)
  hall.box(0, 0, 62.9, 14.15, 14.15, 15.5, 0x847561)
  for (let j = 0; j < 4; j++) {
    const g = hall.shift(0, 0, (j * Math.PI) / 2)
    for (let i = -3; i <= 3; i++) {
      for (const [y, h] of [
        [64, 4.65],
        [70, 1.79],
        [73.33, 4.09],
      ])
        g.face(i * 1.82, 7.11, y, 1.39, h, 0x5b6469, CURTAIN)
      g.box(i * 1.82 + 0.9, 7.16, 63, 0.32, 0.48, 15.17, beige)
    }
    for (const x of [-6.42, -3.16, 3.16, 6.42]) {
      g.box(x, 7.03, 61.91, 0.81, 0.81, 17.5, 0xcfb89f)
      g.box(x, 7.03, 79.41, 0.81, 0.81, 1.63, beige, 0, 0.14, 0.14)
    }
  }
  for (const y of [63.1, 69.19, 72.45, 78.15]) hall.box(0, 0, y, 14.85, 14.85, 0.49, 0xbfa98e)
  hall.box(0, 0, 78.63, 14.17, 14.17, 4, 0xa18b79, 0, 7.36, 7.36)
  hall.round(0, 0, 82.6, 4.18, 6.3, white, 3.16, 8, BRICK)
  for (let i = 0; i < 8; i++) {
    const g = hall.shift(0, 0, (i * Math.PI) / 4)
    g.box(0, 3.18, 82.4, 0.48, 0.54, 16.82, beige)
    g.box(0, 3.17, 99.1, 0.5, 0.55, 1.3, beige, 0, 0.13, 0.17)
  }
  for (const y of [88.39, 92.9, 98.31]) hall.round(0, 0, y, 3.79, 0.36, beige, 3.74, 8)
  hall.round(0, 0, 98.64, 3.21, 3.17, copper, 1.38, 8)
  hall.round(0, 0, 101.81, 1.38, 1.55, dark, 0.29, 8)
}

// The park outline follows the bastions in the IGN orthophoto.
// The Colonne de la Déesse. The offsets in each horizontal ring describe the
// contrapposto, folded skirt, mantle and head of the bronze figure.
function goddess(g) {
  const t = g.shift(0, 0, -0.54),
    bronze = 0x39433f,
    patina = 0x56605a,
    stoneShadow = 0x776e60
  function drape(rings, shade) {
    function point([y, x, z, rx, rz, pleat = 0], j) {
      const a = (j * Math.PI) / 24
      const fold = 1 + pleat * (Math.cos(a * 11 + y * 1.74) + 0.32 * Math.sin(a * 16))
      return t.p(x + rx * Math.cos(a) * fold, y, z + rz * Math.sin(a) * fold)
    }
    for (let i = 1; i < rings.length; i++)
      for (let j = 0; j < 48; j++) {
        const p = rings[i - 1],
          q = rings[i]
        t.b.quad(point(p, j), point(p, j + 1), point(q, j + 1), point(q, j), shade)
      }
  }
  t.round(0, 0, 16.64, 1.14, 0.29, patina, 0.989, 32)
  drape(
    [
      [16.93, -0.05, -0.09, 0.77, 0.73, 0.073],
      [17.58, -0.046, -0.03, 0.743, 0.68, 0.09],
      [18.25, 0.064, 0.104, 0.689, 0.68, 0.065],
      [18.86, 0.05, 0.03, 0.61, 0.53, 0.082],
      [19.31, -0.084, -0.024, 0.74, 0.567, 0.065],
      [19.93, -0.11, 0, 0.55, 0.446, 0.05],
      [20.08, -0.094, 0.018, 0.576, 0.48, 0.08],
      [20.43, -0.067, 0.036, 0.736, 0.524, 0.046],
      [20.83, -0.03, 0.005, 0.714, 0.403, 0.045],
      [21.02, 0, 0.024, 0.526, 0.323, 0.073],
      [21.086, 0.016, 0.033, 0.197, 0.21],
      [21.34, 0.016, 0.063, 0.187, 0.19],
    ],
    bronze,
  )
  drape(
    [
      [17.18, 0.391, -0.468, 0.21, 0.148, 0.12],
      [17.64, 0.37, -0.49, 0.61, 0.269, 0.076],
      [18.7, 0.18, -0.497, 0.78, 0.31, 0.1],
      [19.82, 0.064, -0.452, 0.77, 0.279, 0.08],
      [20.95, 0.052, -0.172, 0.75, 0.357, 0.04],
      [21.14, 0, -0.043, 0.23, 0.214],
    ],
    patina,
  )
  const head = [
    [21.15, 0.031, 0.23, 0.103, 0.124],
    [21.29, 0.06, 0.19, 0.232, 0.23],
    [21.51, 0.095, 0.108, 0.31, 0.359],
    [21.76, 0.056, 0.059, 0.34, 0.354],
    [21.95, 0.046, 0.022, 0.23, 0.24],
    [22.01, 0.046, 0.022, 0.042, 0.07],
  ]
  drape(head, patina)
  t.round(0.034, -0.084, 21.31, 0.24, 0.37, bronze, 0.363, 16)
  t.round(0.054, 0.435, 21.47, 0.068, 0.158, bronze, 0.034, 7)
  t.round(0.05, 0.038, 21.839, 0.38, 0.123, bronze, 0.395, 16)
  for (let j = 0; j < 8; j++) {
    const u = t.shift(0.051, 0.033, (j * Math.PI) / 4)
    u.box(0, 0.317, 21.919, 0.165, 0.14, 0.211, bronze)
    u.box(0, 0.316, 22.124, 0.183, 0.153, 0.043, patina)
  }
  // Tapered arm segments and the torch handle
  function arm(points) {
    for (let i = 1; i < points.length; i++) {
      const [x, y, z, r] = points[i - 1],
        [u, v, w, s] = points[i]
      const angle = Math.atan2(w - z, u - x),
        f = t.shift(x, z, angle)
      const d = Math.hypot(w - z, u - x),
        h = Math.hypot(d, v - y)
      const edge = (j, r, a) =>
        f.p(
          a * d - ((v - y) * r * Math.cos((j * Math.PI) / 5)) / h,
          y + a * (v - y) + (d * r * Math.cos((j * Math.PI) / 5)) / h,
          r * Math.sin((j * Math.PI) / 5),
        )
      for (let j = 0; j < 10; j++)
        f.b.quad(edge(j, r, 0), edge(j + 1, r, 0), edge(j + 1, s, 1), edge(j, s, 1), bronze)
    }
  }
  arm([
    [0.48, 20.83, 0.01, 0.244],
    [0.717, 20.67, 0.074, 0.23],
    [0.873, 20.07, 0.536, 0.177],
    [1, 19.89, 1.169, 0.106],
    [0.96, 19.82, 1.276, 0.14],
    [0.864, 19.64, 1.397, 0.05],
    [0.83, 19.52, 1.41, 0.017],
  ])
  arm([
    [-0.46, 20.81, 0.03, 0.248],
    [-0.71, 20.62, 0.098, 0.217],
    [-0.823, 19.93, 0.13, 0.165],
    [-0.88, 19.24, 0.29, 0.115],
    [-0.893, 19.02, 0.29, 0.15],
    [-0.89, 18.92, 0.31, 0.014],
  ])
  beam(t, [-0.18, 19.22, 0.06], [-2.27, 18.59, 0.8], 0.081, bronze)
  beam(t, [-1.985, 18.67, 0.7], [-2.44, 18.544, 0.83], 0.147, bronze)
  beam(t, [-2.44, 18.544, 0.83], [-2.49, 18.29, 0.84], 0.041, bronze)
  for (let j = 0; j < 28; j++) {
    const u = t.shift(0, 0, (j * Math.PI) / 14)
    beam(u, [0, 6.67, 1.17], [0, 15.58, 0.93], 0.047, 0xd9c8b1, 0.046)
    u.box(0, 1.42, 16.32, 0.098, 0.207, 0.151, stoneShadow)
    if (j % 2 === 0) u.box(0, 1.237, 16.62, 0.39, 0.41, 0.228, beige)
  }
  for (let i = 0; i < 4; i++) {
    const u = t.shift(0, 0, (i * Math.PI) / 2)
    u.box(0, 2.198, 2.23, 2.38, 0.478, 2.52, cream, LIMESTONE)
    u.face(0, 2.449, 2.34, 2.13, 2.27, 0xb7aa96)
    for (let j = 0; j < 9; j++)
      u.face(0, 2.456, 2.66 + j * 0.187, 1.16 + 0.49 * Math.cos(j * 6.9), 0.047, stoneShadow)
  }
  for (const [y, r] of [
    [6.42, 1.38],
    [6.62, 1.29],
    [15.41, 1.062],
    [15.91, 1.44],
    [16.29, 1.59],
  ])
    t.round(0, 0, y, r, 0.111, cream, r, 32)
}

function square(b) {
  const g = new Frame(b, -4.9, 25.2)
  g.round(0, 0, 0.08, 8.94, 0.51, 0x918a80, 8.9, 64)
  g.round(0, 0, 0.6, 8.98, 0.22, 0xddd1be, 8.98, 64)
  g.round(0, 0, 0.82, 8.39, 0.04, 0xa2c7bd, 8.39, 64, WATER)
  for (const [y, r, h, c, rt] of [
    [0.86, 3.61, 0.45, beige, 3.35],
    [1.31, 3.05, 0.61, cream, 2.49],
    [1.92, 2.45, 3.24, beige, 2.19],
    [5.16, 2.6, 0.48, cream, 2.51],
    [5.64, 1.6, 1, beige, 1.17],
    [6.64, 1.17, 8.95, cream, 0.93],
    [15.59, 1.12, 0.75, beige, 1.53],
    [16.34, 1.53, 0.3, cream, 1.53],
  ])
    g.round(0, 0, y, r, h, c, rt, 32)
  goddess(g)
  for (let j = 0; j < 54; j++) {
    const u = g.shift(0, 0, (j * Math.PI) / 27)
    u.box(0, 8.662, 0.62, 0.033, 0.56, 0.204, 0x807972)
  }
  for (let j = 0; j < 38; j++) {
    const f = g.shift(0, 0, (j * Math.PI) / 19)
    f.round(0, 5, 0.87, 0.068, 0.48 + rand() * 0.73, 0xbacec5, 0.027, 5)
    f.round(0, 5, 0.864, 0.255, 0.016, 0xdde5db, 0.067, 9)
  }
  const parasols = [
    [40, -64, 1.06, 3, 1],
    [48, -52, -0.56, 2, 1],
    [55, -43, -0.56, 2, 2],
    [64, -31, -0.56, 3, 2],
    [93, -81, -1.09, 3, 1],
    [-5.8, -24.6, 0.95, 3, 1],
    [0, -13, 0.95, 2, 2],
    [-26, 26, 1.11, 3, 2],
    [24.2, 17.6, 0.95, 2, 1],
  ]
  for (const [x, z, a, n, m] of parasols) {
    const f = new Frame(b, x, z, a)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const l = (i - (n - 1) / 2) * 4.51,
          q = (j - (m - 1) / 2) * 4.51,
          c = x >= 40 ? 0xc22324 : 0xfaf0d5
        f.round(l, q, 0, 0.08, 3.4, dark, 0.08, 6)
        f.box(l, q, 2.7, 4.45, 4.45, 0.27, tint(c, 0.76))
        f.box(l, q, 2.97, 4.45, 4.45, 0.87, tint(c, 0.88 + rand() * 0.2), 0, 0.13, 0.13)
        for (const s of both)
          for (const p of both) {
            const table = f.shift(l + s, q + p, p < 0 ? Math.PI : 0)
            table.round(0, 0, 0, 0.07, 0.686, dark, 0.067, 6)
            table.round(0, 0, 0.686, 0.421, 0.083, 0xb39a7b, 0.412, 9)
            table.box(0, 0.657, 0.432, 0.468, 0.467, 0.089, 0x774938)
            table.box(0, 0.862, 0.514, 0.456, 0.075, 0.414, 0x744936)
            for (const side of both) table.box(side * 0.183, 0.659, 0, 0.056, 0.344, 0.44, dark)
          }
      }
  }
  for (let i = 0; i < 480; i++) {
    const f = rand() < 0.61 ? g : new Frame(b, 76, -27, 0.93)
    const x = (rand() - 0.5) * (f === g ? 51 : 101),
      z = (rand() - 0.5) * (f === g ? 103 : 29)
    if (f === g && (Math.hypot(x, z) < 9.6 || x - 0.52 * z > 28 || x - 0.52 * z < -29)) continue
    const cloth = [0x414042, 0x2f3744, 0xd0b69f, 0xe4ddd0, 0x8c5647, 0x323134, 0xb62d25][
      Math.floor(rand() * 7)
    ]
    const h = 1.38 + rand() * 0.35
    pedestrian(f.shift(x, z, 2 * Math.PI * rand()), h, cloth, 5467 + i * 143)
  }
  for (const [x, z] of [
    [-16, -12],
    [12, 58],
    [6, -7],
    [15, 5],
    [73, -15],
    [54, -51],
    [-28, 4],
    [-11, 63],
  ]) {
    const f = new Frame(b, x, z)
    f.round(0, 0, 0, 0.21, 6, 0x353939, 0.073, 8)
    f.round(0, 0, 6, 0.16, 0.68, 0xffe5b6, 0.39, 6)
    f.round(0, 0, 6.68, 0.49, 0.4, dark, 0.05, 6)
  }
  for (const [x, z, h] of [
    [22, -85, 13],
    [21, -91, 9],
    [137, -17, 11],
    [109, -127, 15],
    [118, -134, 14],
    [120, -143, 13],
    [127, -150, 14],
    [133, -157, 11],
  ])
    b.tree(x, z, h, rand)
}

export function landmarks() {
  const b = new Batch()
  exchange(b)
  commerce(b)
  opera(b)
  cathedral(b)
  cityHall(b)
  square(b)
  return b.finish()
}
