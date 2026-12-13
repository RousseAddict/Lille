import { Frame, beam, BRICK, LIMESTONE, SLATE, SETTS, FLAGS } from './geometry.js'
import { dormer, street } from './downtown.js'
import { archHead, sash } from './stonework.js'
import { arch } from './auditoriums.js'
import { tile } from './paving.js'
import { travellers } from './street.js'
import { sign } from './signs.js'
const pi = Math.PI,
  sides = [-1, 1],
  stone = 0xb8a88d,
  cream = 0xeee0c4,
  roof = 0x777a82,
  iron = 0x353638
function cross(f, y) {
  f.box(0, 0, y, 0.112, 0.112, 2.56, iron)
  f.box(0, 0, y + 1.74, 1.62, 0.118, 0.147, iron)
}
function pediment(g, w, y, rise) {
  g.b.tri(
    g.p(-w / 2, y, 0.14),
    g.p(w / 2, y, 0.14),
    g.p(0, y + rise, 0.14),
    stone,
    LIMESTONE,
    [0, 0],
    [w / 5, 0],
    [w / 10, rise / 5],
  )
  for (let s of sides)
    for (let [delta, c] of [
      [0, cream],
      [-0.46, stone],
    ])
      beam(g, [s * (w / 2 + 0.35), y + delta, 0.45], [0, y + rise + 0.21 + delta, 0.45], 0.36, c, 0.51)
  g.box(0, 0.29, y - 0.164, w + 0.76, 0.92, 0.38, cream)
}
function lancet(f, x, y, r, h) {
  const g = f.shift(x, 0)
  arch(g, 0, 0.084, y, r, h, 0.239, cream)
  g.box(0, 0.126, y - 0.171, 2 * r + 0.69, 0.553, 0.266, stone)
  for (let i = -1; i <= 1; i++) {
    const a = i * r * 0.64
    g.box(a, 0.226, y, 0.104, 0.151, h + 0.59, cream)
    for (let j = 1; j <= 6; j++) g.face(a, 0.249, y + (j * h) / 7, r * 0.62, 0.075, 0x716f65)
    for (let j = 0; j < 8; j++) {
      const p = (k) => [
        a + r * 0.302 * Math.cos((k * pi) / 8),
        y + h - 0.47 + r * 0.36 * Math.sin((k * pi) / 8),
        0.244,
      ]
      beam(g, p(j), p(j + 1), 0.143, cream)
    }
  }
}
function choir(f, h) {
  for (let i = 0; i < 5; i++) {
    const g = f.shift(0, 0, (i * pi) / 5 + pi / 10).shift(0, 5.59)
    g.box(0, -2.82, 0, 3.75, 5.73, h, cream, BRICK)
    g.b.tri(g.p(-1.91, h, 0.23), g.p(1.91, h, 0.23), g.p(0, h + 7.71, -5.59), roof, SLATE)
    lancet(g, 0, 3.38, 1.28, h - 5.62)
    g.box(-1.79, 0.32, 0, 0.77, 0.98, h - 0.21, stone, LIMESTONE, 0.59, 0.59)
  }
}
function catherine(b) {
  const f = new Frame(b, -460, -256, -0.435)
  tile(f, 2, 0, 0.067, 65, 40, 0x9f9385, SETTS)
  for (let i = -1; i <= 1; i++) {
    const z = i * 9.36
    f.box(-0.5, z, 0, 48, 9.61, 13.62, cream, BRICK)
    f.box(-0.5, z, 13.6, 48.7, 10.07, 8.86, roof, SLATE, 48.7, 0.09)
    f.box(-0.5, z, 22.46, 48.86, 0.31, 0.219, 0x92959a)
    for (let x of [-18, -7, 4, 15])
      for (let s of sides) dormer(f.shift(x, z + s * 3.84, s < 0 ? pi : 0), 0, 15.94, 1.28, false)
    for (let s of sides) {
      const g = f.shift(-0.5 + 24.02 * s, z, -s * pi * 0.5)
      pediment(g, 9.48, 13.63, 8.86)
      if (i !== 0) lancet(g, 0, 4.17, 2.02, 5.94)
      g.face(0, 0.32, 16.23, 1.09, 1.24, iron)
    }
  }
  for (let s of sides) {
    const g = f.shift(-0.5, 14.25 * s, s === 1 ? 0 : pi)
    for (let j = -3; j <= 3; j++) {
      lancet(g, j * 6.72, 3.36, 2.18, 6.56)
      const x = (j - 0.5) * 6.72
      g.box(x, 0.54, 0.02, 0.92, 1.92, 12.1, stone, LIMESTONE, 0.69, 0.97)
      g.box(x, 0.54, 12.09, 0.83, 1.12, 0.82, cream, 0, 0.86, 0.06)
      for (let y of [1.79, 5.94, 10.72]) g.box(x, 0.66, y, 1.04, 1.65, 0.23, cream)
    }
    g.box(0, 0, 13.35, 49.11, 0.89, 0.311, cream)
  }
  choir(f.shift(23, 0, -pi / 2), 13.69)
  const tower = f.shift(-29.33, 0, pi / 2)
  tower.box(0, 0, 0, 10.69, 10.21, 34.29, cream, BRICK)
  for (let i = 0; i < 4; i++) {
    const g = tower.shift(0, 0, i * pi * 0.5).shift(0, i % 2 ? 5.36 : 5.13)
    for (let y of [1.17, 10.57, 18.86, 24.44, 32.39, 33.28, 34.14])
      g.box(0, 0.14, y, 11.28, 0.76, 0.31, stone)
    for (let s of sides) {
      g.box(4.93 * s, 0.442, 0, 1.16, 1.14, 33.12, stone, LIMESTONE, 0.81, 0.72)
      arch(g, s * 2.14, 0.14, 25.01, 1.37, 4.65, 0.265, stone)
      for (let j = 0; j < 13; j++) g.box(s * 2.14, 0.29, 25.22 + j * 0.34, 2.56, 0.25, 0.167, 0x554e44)
    }
    if (i !== 2) {
      sign(g, 'clock', 0, 0.64, 19.74, 3.69, 3.69)
      lancet(g, 0, 10.94, 1.89, 5.13)
      arch(g, 0, 0.28, 0.18, 2.24, 4.33, 0.55, stone)
    }
  }
  tower.box(0, 0, 34.37, 11.25, 11.25, 1.66, roof, SLATE, 6.7, 6.71)
  tower.box(0, 0, 35.91, 6.74, 6.76, 0.81, roof, SLATE, 0.21, 0.21)
  cross(tower, 36.7)
}
function andre(b) {
  const f = new Frame(b, -681, -848, -0.443)
  f.box(2, 1.19, 0, 54, 27.05, 16.91, stone, BRICK)
  f.box(2, 1.19, 16.81, 54.8, 27.55, 9.46, roof, SLATE, 53.7, 0.13)
  choir(f.shift(-32, 1.16, pi / 2), 16.79)
  for (let s of sides) {
    const g = f.shift(2, 1.19 + s * 13.59, s < 0 ? pi : 0)
    for (let j = -3; j <= 3; j++) {
      lancet(g, j * 6.49, 4.65, 1.84, 8.21)
      g.box(j * 6.49 + 3.24, 0.33, 0, 0.911, 0.844, 16.65, cream, LIMESTONE)
    }
    g.box(0, 0.12, 16.24, 54, 0.79, 0.42, stone)
  }
  const front = f.shift(29.33, 1.25, -pi * 0.5)
  front.box(0, 0, 0, 27.7, 1.33, 14.36, cream, LIMESTONE)
  front.box(0, 0.16, 14.36, 13.29, 1.46, 9.56, cream, LIMESTONE)
  pediment(front.shift(0, 1.32), 13.93, 23.74, 3.19)
  arch(front, 0, 0.97, 14.68, 2.78, 4.99, 0.43, stone)
  arch(front, 0, 0.86, 0.238, 3.369, 5.61, 0.69, stone)
  front.box(0, 1.13, 0.18, 5.48, 0.32, 6.62, 0x503322)
  for (let s of sides) {
    for (let j = 0; j < 2; j++)
      for (let y of [1.18, 3.81]) front.box(s * (0.82 + j * 1.2), 1.34, y, 1.06, 0.18, 2.09, 0x6f4426)
    arch(front, s * 9.27, 0.83, 3.18, 1.49, 4.96, 0.36, stone)
    for (let a of [4.29, 6.03, 11.73, 13.04]) {
      for (let [y, h] of a < 7
        ? [
            [0, 12.47],
            [14.46, 8.54],
          ]
        : [[0, 12.47]]) {
        const x = s * a
        front.box(x, 1.31, y, 1.64, 1.41, 1.55, stone, LIMESTONE)
        front.round(x, 1.51, y + 1.55, 0.62, h - 2.69, cream, 0.526, 14, LIMESTONE)
        for (let j = 0; j < 4; j++)
          front.round(x, 1.51, y + h - 1.14 + j * 0.21, 0.57 + j * 0.07, 0.23, stone, 0.67 + j * 0.059, 11)
        front.box(x, 1.52, y + h - 0.323, 1.77, 1.61, 0.36, cream)
      }
    }
    for (let j = 0; j < 14; j++) {
      const p = (i) => [s * (6.5 + i * 0.445), 14.51 + 6.34 * (1 - Math.sin((i * pi) / 28)), 1.044]
      beam(front, p(j), p(j + 1), 0.46, cream)
    }
    front.round(s * 11.91, 0.92, 14.34, 0.71, 1.46, stone, 0.23, 8)
  }
  for (let y of [12.46, 13.34, 14.04]) front.box(0, 1.04, y, 28.38, 2.52, 0.431, stone)
  pediment(front.shift(0, 1.37), 8.44, 9.87, 1.49)
  cross(front, 26.87)
  const tower = f.shift(10, -14)
  tower.box(0, 0, 0, 9.2, 9.53, 29, stone, LIMESTONE)
  for (let i = 0; i < 4; i++) {
    const g = tower.shift(0, 0, i * pi * 0.5).shift(0, 4.85)
    arch(g, 0, 0.14, 22, 2.13, 4, 0.364, cream)
    for (let k = 0; k < 11; k++) g.box(0, 0.31, 22.18 + 0.36 * k, 4.12, 0.32, 0.2, 0x5d574a)
    for (let s of sides) g.box(s * 3.68, 0.07, 17.44, 0.93, 1.04, 11.42, cream)
  }
  for (let [y, r, h, t, c] of [
    [28.85, 7, 0.72, 6.76, cream],
    [29.57, 5.75, 5.86, 5.71, stone],
    [35.43, 6.29, 0.64, 6.22, cream],
    [36.07, 5.89, 2.71, 4.78, roof],
    [38.78, 4.78, 1.8, 2.73, roof],
    [40.58, 2.73, 0.91, 0.82, roof],
  ])
    tower.round(0, 0, y, r, h, c, t, 24)
  for (let i = 0; i < 8; i++) {
    const g = tower.shift(0, 0, (i * pi) / 4)
    sign(g, 'clock', 0, 5.82, 30.79, 3.63, 3.63)
    g.round(2.19, 5.38, 29.51, 0.31, 6.39, cream, 0.26, 8)
  }
  cross(tower, 41.37)
}
function gand(b) {
  const f = street(b, [304.1, -740.4], [318.9, -727.2])
  const w = f.w
  // The three passages run all the way through to the outer face.
  f.box(0, -8.7, 6.94, w, 17.42, 5.76, stone, BRICK)
  for (let i = -1; i <= 1; i++) {
    const x = (i * w) / 3,
      r = 2.43
    for (let s of sides) f.box(x + (s * (r + w / 6)) / 2, -8.69, 0, w / 6 - r, 17.4, 7, stone, LIMESTONE)
    for (let j = 0; j < 24; j++) {
      const p = (a, z, k = r) => f.p(x + k * Math.cos((a * pi) / 24), 4.55 + k * Math.sin((a * pi) / 24), z)
      f.b.quad(p(j, 0), p(j, -17.4), p(j + 1, -17.4), p(j + 1, 0), 0x70614f, LIMESTONE)
      for (let z of [0, -17.4]) {
        const u = (a) => f.p(x + r * Math.cos((a * pi) / 24), 7.38, z)
        f.b.quad(p(j, z), p(j + 1, z), u(j + 1), u(j), stone)
        const k = z === 0 ? 0.18 : -17.58
        f.b.quad(p(j, k), p(j + 1, k), p(j + 1, k, r + 0.58), p(j, k, r + 0.58), j % 2 ? cream : stone)
      }
    }
    tile(f, x, -8.7, 0.233, 4.84, 17.5, 0x927f6c, SETTS)
    for (let s of sides) {
      f.box(x + s * r, 0, 0, 0.46, 0.46, 4.55, cream)
      f.box(x + s * (r + 0.29), 0.12, 4.51, 0.84, 0.71, 0.34, cream)
      const u = x + s * 1.26
      f.box(u, 0.12, 8.41, 1.97, 0.25, 2.79, stone, LIMESTONE)
      f.face(u, 0.28, 8.57, 1.55, 2.46, 0x413e3a)
      f.face(u, 0.31, 8.57, 0.091, 2.46, cream)
      f.face(u, 0.33, 10.21, 1.55, 0.097, cream)
      for (let k = 0; k < 4; k++) f.box(u + s * 0.99, 0.162, 8.61 + k * 0.61, 0.31, 0.25, 0.201, cream)
    }
  }
  for (let y of [7.51, 11.77, 12.39]) f.box(0, 0, y, w + 0.46, 0.77, 0.283, cream)
  f.box(0, -8.69, 12.62, w + 0.77, 18.23, 5.66, roof, SLATE, w - 5.42, 0.24)
  dormer(f.shift(0, 0.06), 0, 12.96, 2.87)
  for (let s of sides) {
    f.box(s * 8.59, -8.7, 12.81, 1.16, 1.41, 6.32, stone, BRICK)
    f.box(s * 8.59, -8.7, 19.13, 1.42, 1.72, 0.34, stone)
  }
  const g = f.shift(0, -17.41, pi)
  g.box(0, 0.32, 7.38, 3.61, 0.74, 4.74, stone, LIMESTONE)
  pediment(g.shift(0, 0.72), 3.74, 12.08, 1.71)
  g.box(0, 0.76, 8.28, 2.47, 0.37, 3.11, cream)
  g.box(0, 1.02, 8.57, 0.16, 0.11, 2.61, 0xac2f22, 0, 1.88, 0.12)
  for (let s of sides) g.box(6 * s, 0.26, 8.43, 2.47, 0.41, 2.55, stone, LIMESTONE)
  travellers(f.shift(-3, 5.34), 6, 12, 2.41, 37, 0.14, false)
}
// The surveyed building spans the entire lane. Carry its upper floors over
// a vaulted, paved passage, leaving the street open on both sides.
function coveredLane(b) {
  const f = street(b, [-50.2, -114.3], [-45.2, -116.3])
  const depth = 7.09
  f.box(0, -depth / 2, 4.65, f.w, depth, 10.71, 0xa66a4c, BRICK)
  f.box(0, -depth / 2, 15.36, f.w + 0.33, depth + 0.29, 0.92, roof, SLATE, f.w - 0.3, 0.089)
  f.slab(0, -depth / 2, 4.65, f.w, depth, stone, LIMESTONE)
  for (const s of sides) {
    f.box(s * 2.408, -depth / 2, 0.04, 0.553, depth, 4.68, stone, LIMESTONE)
    f.box(s * 2.409, -depth / 2, 0.04, 0.64, depth, 0.836, 0x847567)
    const g = s > 0 ? f : f.shift(0, -depth, pi)
    archHead(g, 0, 0.015, 3.09, 2.17, 1.57, 0.329, cream, null, 0.22)
    for (let y of [5.13, 8.48, 11.83]) {
      g.box(0, 0.043, y - 0.196, f.w + 0.18, 0.31, 0.186, cream)
      for (const t of sides) {
        const x = t * 1.14
        sash(g, x, 0.055, y, 1.621, 2.496, 0x40505e, stone, 4, 5)
        for (const q of sides) g.box(x + 0.897 * q, 0.119, y, 0.177, 0.24, 2.49, cream)
        g.box(x, 0.105, y + 2.47, 2.11, 0.29, 0.168, stone)
      }
    }
    g.box(0, 0.122, 15.037, f.w + 0.166, 0.413, 0.32, cream)
  }
  const at = (a, d) => f.p(Math.cos(a) * 2.17, 3.09 + Math.sin(a) * 1.57, d)
  for (let j = 0; j < 18; j++) {
    const a = (pi * j) / 18,
      c = (pi * (j + 1)) / 18
    b.quad(at(a, 0), at(c, 0), at(c, -depth), at(a, -depth), stone, LIMESTONE, 0, 0, 0.36, depth)
    for (let z of [0, -depth])
      b.quad(
        at(a, z),
        at(c, z),
        f.p(Math.cos(c) * 2.17, 4.66, z),
        f.p(Math.cos(a) * 2.17, 4.66, z),
        0xa66a4c,
        BRICK,
      )
  }
}
export function oldMonuments(b) {
  coveredLane(b)
  // The deep parcel east of the passage shares a roof but has three street fronts.
  for (const [a, c] of [
    [
      [-49.5, -127.3],
      [-38, -98.5],
    ],
    [
      [-37, -95.9],
      [-31.5, -82.3],
    ],
    [
      [-31.2, -82.4],
      [-22.3, -59],
    ],
  ]) {
    const f = street(b, a, c)
    const n = Math.round(f.w / 2.74),
      dx = f.w / n
    f.box(0, 0.106, 0.03, f.w, 0.31, 12.97, 0x9e4c38, BRICK)
    f.box(0, 0.264, 0.14, f.w, 0.2, 3.81, iron)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n * 0.5) * dx
      sash(f, x, 0.374, 0.36, dx - 0.267, 2.85, 0x374753, 0x83775f, 2, 3)
      f.box(x, 0.37, 3.28, dx - 0.23, 0.139, 0.45, 0x645241)
      for (let j = 0; j < 3; j++) {
        const y = 4.42 + j * 2.82
        sash(f, x, 0.285, y, 1.53, 2.12, 0x465864, stone, 4, 5)
        for (let s of sides) f.box(x + s * 0.861, 0.308, y, 0.177, 0.29, 2.16, stone)
        f.box(x, 0.364, y - 0.117, 2.05, 0.319, 0.148, cream)
        archHead(f, x, 0.291, y + 2.12, 0.787, 0.173, 0.136, cream, 0x4f504b, 0.128, 7)
        if (j === 0) {
          for (let k = -4; k <= 4; k++) f.face(x + k * 0.178, 0.562, y, 0.03, 0.55, iron)
          f.box(x, 0.561, y + 0.54, 1.637, 0.065, 0.049, iron)
        }
      }
    }
    for (let y of [3.94, 7.08, 9.87, 12.64]) f.box(0, 0.298, y, f.w + 0.093, 0.385, 0.195, cream)
    f.box(0, 0.368, 12.87, f.w + 0.219, 0.52, 0.303, stone)
  }
  catherine(b)
  andre(b)
  gand(b)
}
