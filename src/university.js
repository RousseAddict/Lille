// The 60 boulevard Vauban courtyard. Local +Z faces the iron gates.
import {
  Frame,
  beam,
  rng,
  BOULEVARD,
  CURTAIN,
  CIVIC,
  FLAGS,
  SETTS,
  BRICK,
  SLATE,
  LIMESTONE,
  SOIL,
} from './geometry.js'
import { moulding, pediment, pinnacle } from './civic.js'
import { print } from './downtown.js'
import { tile, lights } from './paving.js'
import { sign, fascia } from './signs.js'
import { tree, bench } from './promenades.js'
import { travellers } from './street.js'
const pi = Math.PI,
  sides = [-1, 1],
  brick = 0x964537,
  slate = 0x92949d,
  iron = 0x303438,
  stone = 0xd3c3ab,
  light = 0xf0dfc3,
  dark = 0x283038
const bays = [656, 801, 946, 1088, 1231]
function finial(g, y, h) {
  g.box(0, 0, y, 0.085, 0.09, h, iron)
  g.box(0, 0, y + h * 0.67, h * 0.54, 0.098, 0.086, iron)
  g.round(0, 0, y + 0.16, 0.18, 0.44, 0xad8d4c, 0.08, 8)
}

function arch(g, y, w, rise, z, t, col = light) {
  for (let s of sides) {
    const pt = (u) => [w * 0.5 * s * (1 - u * u), y + u * rise, z]
    for (let j = 0; j < 9; j++) beam(g, pt(j / 9), pt((j + 1) / 9), t, col, t * 1.38)
  }
}
function tracery(g, w, h, y) {
  g.face(0, 0.046, y, w, h * 0.707, dark)
  for (let s of sides)
    g.b.tri(g.p(0, y + h, 0.046), g.p(0, y + h * 0.69, 0.046), g.p(s * w * 0.5, y + h * 0.69, 0.046), dark)
  for (let s of sides) {
    g.box(w * 0.5 * s, 0.129, y, 0.15, 0.241, h * 0.7, stone)
    g.box(w * 0.256 * s, 0.117, y, 0.084, 0.133, h * 0.587, stone)
    arch(g.shift(s * w * 0.25, 0), y + h * 0.59, w * 0.49, h * 0.199, 0.137, 0.099)
  }
  g.box(0, 0.121, y, 0.11, 0.203, h * 0.635, stone)
  g.box(0, 0.129, y + h * 0.277, w, 0.14, 0.067, stone)
  arch(g, y + h * 0.689, w, h * 0.31, 0.14, 0.17)
  moulding(g, 0, y + h * 0.821, 0.153, w * 0.103, 0.07, light, 14)
}

function elevation(g, w, n, dormers = true) {
  const dx = w / n
  g.box(0, 0.094, 0, w, 0.47, 1.74, 0xafa89a, LIMESTONE)
  for (let j = 0; j < n; j++) {
    const i = j % 4,
      x = (j + 0.5 - n * 0.5) * dx
    for (let [a, b, y, h] of [
      [978, 1251, 1.74, 6.61],
      [803, 978, 8.35, 5.43],
      [634, 803, 13.78, 5.46],
    ])
      print(g, BOULEVARD, [bays[i], a, bays[i + 1], b], y, h, x, dx, 0.064, 0xf6eadf)
    g.face(x, 0.35, 0.36, dx * 0.42, 0.847, dark)
    for (let k = -2; k <= 2; k++) g.face(x + k * 0.251, 0.36, 0.362, 0.052, 0.831, iron)
    g.box(x, 0.34, 1.19, dx * 0.51, 0.31, 0.164, stone)
    g.box(x - dx / 2, 0.082, 1.62, 0.214, 0.398, 17.41, brick, BRICK)
    for (let y of [1.69, 6.15, 8.25, 13.75, 18.79]) g.box(x - dx / 2, 0.166, y, 0.312, 0.48, 0.253, stone)
    for (let y of [8.47, 13.91]) g.box(x, 0.169, y, dx * 0.726, 0.367, 0.132, light)
    if (dormers) {
      g.box(x, -1.34, 19.29, 1.97, 3.14, 2.52, stone)
      g.box(x, -1.36, 21.76, 2.12, 3.23, 1.73, slate, SLATE, 0.054, 3.2)
      pediment(g.shift(x, 0), 2.08, 21.77, 1.71, 0.273)
      g.face(x, 0.266, 19.47, 1.23, 2.04, dark)
      g.face(x, 0.282, 20.92, 1.23, 0.13, light)
      moulding(g, x, 22.163, 0.313, 0.086, 0.124, iron, 10)
      for (let k of sides) moulding(g, x + 0.163 * k, 22.001, 0.313, 0.081, 0.094, iron, 10)
      g.round(x, 0.18, 23.446, 0.106, 0.35, iron, 0.063, 6)
    }
  }
  for (let y of [1.48, 8.14, 13.61, 18.79, 19.14]) g.box(0, 0.107, y, w, 0.713, 0.21, stone)
}

function block(f, w, d, frontBays, endBays) {
  f.box(0, 0, 0, w, d, 19.3, brick, BRICK)
  f.box(0, 0, 19.3, w + 0.63, d + 0.74, 5.98, slate, SLATE, w - 4, 0.18)
  f.box(0, 0, 25.25, w - 4, 0.24, 0.167, iron)
  for (let s of sides) {
    elevation(f.shift(0, (s * d) / 2, s < 0 ? pi : 0), w, frontBays)
    elevation(f.shift(w * 0.5 * s, 0, (-s * pi) / 2), d, endBays, false)
    for (let j = 8; j < w / 2; j += 17) {
      f.box(j * s, -2.27, 22.64, 1.87, 1.08, 3.64, brick, BRICK)
      f.box(j * s, -2.27, 26.22, 2.16, 1.29, 0.207, stone)
    }
  }
}
function portal(g) {
  for (let j = 0; j < 7; j++)
    g.box(0, 3.54 - j * 0.323, 0.32 + j * 0.186, 17.2 - j * 0.31, 5.19 - j * 0.576, 0.19, 0x999793)
  g.box(0, -0.17, 0, 15.2, 3.76, 19.4, stone, LIMESTONE)
  const q = g.shift(0, 1.73)
  for (let i = -1; i <= 1; i++) {
    const t = q.shift(4.49 * i, 0)
    t.face(0, 0.05, 1.6, 4.17, 4.19, 0x3b454a, CURTAIN, 0, 0, 4, 2)
    t.b.tri(t.p(-2.08, 5.76, 0.055), t.p(2.08, 5.76, 0.055), t.p(0, 7.93, 0.055), 0x22272a)
    for (let j = -3; j <= 3; j++) t.box(j * 0.56, 0.089, 1.6, 0.059, 0.098, 4.21, 0x514941)
    for (let y of [1.76, 4.47, 5.31]) t.box(0, 0.136, y, 4.06, 0.159, 0.114, iron)
    for (let j = 0; j < 3; j++)
      arch(t, 5.26, 3.59 + j * 0.336, 2.21 + j * 0.239, 0.164 + j * 0.148, 0.177, j === 1 ? light : stone)
    for (let s of sides) {
      const x = 2.12 * s
      t.round(x, 0.423, 1.58, 0.282, 3.77, light, 0.246, 10)
      for (let y of [1.59, 1.96, 5.1, 5.34]) t.round(x, 0.423, y, 0.334, 0.235, stone, 0.371, 10)
    }
    const n = i ? 2 : 3
    for (let j = 0; j < n; j++) {
      let x = (j - (n - 1) / 2) * 1.65
      tracery(t.shift(x, 0), 1.36, 3.94, 9.36)
      if (i === 0 || j === 0) tracery(t.shift(i === 0 ? x : 0, 0), i ? 2.61 : 1.41, 4.04, 14.37)
    }
    if (i) arch(t, 16.98, 3.19, 1.94, 0.219, 0.176)
  }
  for (let y of [8.21, 9.15, 13.59, 14.01, 19.1]) q.box(0, 0.217, y, 15.2, 0.76, 0.252, light)
  for (let j = -15; j <= 15; j++) {
    q.box(j * 0.421, 0.31, 8.45, 0.096, 0.343, 0.697, light)
    if (j !== 15) moulding(q, j * 0.421 + 0.21, 8.816, 0.43, 0.117, 0.07, iron, 10)
  }
  // The deep gable archivolt wraps around the four attic windows and clock.
  g.box(0, -2.8, 19.32, 15.24, 9.14, 10.66, brick, BRICK, 0.071, 9.14)
  pediment(q, 15.33, 19.38, 10.65, 0.19)
  for (let s of sides) {
    q.b.tri(
      q.p(0, 26.23, 0.246),
      q.p(s * 6.41, 19.33, 0.246),
      q.p(0, 19.33, 0.246),
      brick,
      BRICK,
      [0, 1.38],
      [1.28, 0],
      [0, 0],
    )
    for (let i of [1, 2]) {
      const x = s * (i === 1 ? 1.15 : 4.21)
      q.face(x, 0.277, 19.76, 1.47, 2.12, dark)
      q.box(x, 0.32, 19.76, 0.064, 0.13, 2.15, stone)
      q.box(x, 0.32, 21.25, 1.47, 0.16, 0.11, stone)
      arch(q.shift(x, 0), 21.81, 1.69, 0.92, 0.327, 0.16)
    }
    for (let j = 0; j < 15; j++)
      q.round(s * (7.53 - j * 0.511), 0.172, 19.52 + j * 0.719, 0.152, 0.37, stone, 0.086, 7)
  }
  for (let j = 0; j < 3; j++)
    arch(q, 19.37, 12.55 + j * 0.78, 6.49 + j * 0.42, 0.426 + j * 0.098, 0.264, j === 1 ? stone : light)
  q.box(0, 0.291, 22.1, 3.73, 0.227, 2.49, stone)
  moulding(q, 0, 23.26, 0.475, 1.06, 0.39, light)
  sign(q, 'clock', 0, 0.548, 22.15, 2.22, 2.22)
  moulding(q, 0, 27.59, 0.342, 0.44, 0.166, iron, 12)
  for (let s of sides) {
    const t = q.shift(7.54 * s, 0)
    t.round(0, 0, 0, 1.2, 22.86, stone, 1.07, 12, LIMESTONE)
    for (let y of [1.51, 5.25, 8.18, 8.67, 13.76, 19.08, 22.13, 22.56])
      t.round(0, 0, y, 1.254, 0.29, light, 1.32, 12)
    for (let u = 0; u < 8; u++) {
      const rib = t.shift(0, 0, (pi * (u + 0.5)) / 4)
      for (let y of [10.59, 16.13, 20.02]) rib.face(0, 1.13, y, 0.225, 1.33, iron)
      rib.box(0, 1.09, 21.77, 0.272, 0.33, 0.44, stone, 0, 0.38, 0.52)
    }
    t.round(0, 0, 22.83, 1.38, 4.23, slate, 0.12, 10, SLATE)
    t.round(0, 0, 26.94, 0.123, 1.47, iron, 0.033, 8)
  }
  finial(q.shift(0, 0.18), 29.89, 1.04)
  const t = g.shift(0, -7.63)
  t.round(0, 0, 23.98, 1.87, 4.69, slate, 1.62, 8, SLATE)
  t.round(0, 0, 28.67, 1.98, 8.92, slate, 0.131, 8, SLATE)
  for (let i = 0; i < 4; i++) {
    const u = t.shift(0, 0, (i * pi) / 2)
    u.face(0, 1.738, 25.21, 1.34, 2.03, dark)
    pediment(u, 2.13, 27.21, 2.4, 1.766)
    beam(u, [0, 28.6, 1.94], [0, 37.5, 0.134], 0.089, iron)
  }
  finial(t, 37.37, 2.31)
}

function chapel(g) {
  g.box(0, 0, 0, 54, 19.67, 16.75, brick, BRICK)
  g.box(0, 0, 16.75, 54.17, 19.97, 6.1, slate, SLATE, 53.76, 0.13)
  g.box(-8.84, 0, 0, 12.36, 25.24, 18.46, brick, BRICK)
  g.box(-8.84, 0, 18.46, 12.49, 25.5, 6.69, slate, SLATE, 0.07, 25.5)
  for (const s of sides) {
    const wall = g.shift(0, s * 9.84, s > 0 ? 0 : pi)
    for (let j = 0; j < 13; j++) {
      const x = (j - 6) * 4.15 * s
      if (Math.abs(x + 8.84 * s) < 6) continue
      const q = wall.shift(x, 0)
      for (let y of [1.32, 8.76]) {
        print(q, BOULEVARD, [803, 974, 946, 1251], y, 6.27, 0, 4.144, 0.062)
        arch(q, 5 + y, 3.47, 1.39, 0.132, 0.158)
      }
      q.box(2.03, 0.24, 0.1, 0.51, 0.654, 17.14, brick, BRICK)
      for (let y of [1.06, 5.4, 7.55, 8.56, 13.19, 15.03, 16.61]) q.box(0, 0.069, y, 4.21, 0.65, 0.197, light)
      q.box(2.03, 0.21, 16.99, 0.646, 0.74, 0.77, stone, 0, 0.068, 0.062)
      for (let k = -3; k <= 3; k++) q.face(0.426 * k, 0.317, 15.42, 0.23, 0.923, dark)
    }
    const t = g.shift(-8.84, s * 12.63, s > 0 ? 0 : pi)
    pediment(t, 12.6, 18.45, 6.77, 0.085)
    print(t, CIVIC, [761, 140, 1128, 316], 9.25, 8.91, 0, 9.14, 0.106, 0xebe0ce)
    moulding(t, 0, 13.91, 0.172, 3.44, 0.24, light)
    arch(t, 14.12, 9.37, 6.72, 0.23, 0.26)
    print(t, CIVIC, [790, 317, 1091, 625], 0.377, 7.96, 0, 6.87, 0.052)
    arch(t, 4.43, 5.19, 3.82, 0.21, 0.244)
    for (let j of sides) {
      t.box(j * 5.52, 0.09, 0, 1.07, 1.27, 18.95, brick, BRICK)
      for (let y of [1.25, 5.6, 8.44, 13.26, 17.63, 18.64])
        t.box(j * 5.52, 0.17, y, 1.18, 1.366, 0.227, light)
      pinnacle(t, j * 5.52, 0.15, 18.96, 0.61, 4.14)
      tracery(t.shift(4.19 * j, 0), 1.26, 4.56, 1.73)
    }
    t.box(0, 0.166, 8.25, 12.93, 0.99, 0.39, light)
    for (let i = -12; i <= 12; i++) t.box(i * 0.43, 0.42, 8.63, 0.154, 0.252, 0.696, light)
    t.box(0, 0.386, 9.25, 10.86, 0.34, 0.143, stone)
    finial(t, 25.16, 1.19)
    const end = g.shift(s * 27, 0, (-s * pi) / 2)
    for (let j = -2; j <= 2; j++) {
      const e = end.shift(j * 3.93, 0)
      for (let y of [1.49, 8.69]) print(e, BOULEVARD, [803, 973, 946, 1249], y, 6.44, 0, 3.927)
      e.box(1.96, 0, 0, 0.41, 0.77, 17.13, brick, BRICK)
      pinnacle(e, 1.96, 0, 17, 0.294, 1.46)
    }
    for (let y of [1.23, 7.81, 8.51, 15.13, 16.59]) end.box(0, 0.11, y, 19.99, 0.67, 0.231, stone)
    pediment(end, 19.66, 16.75, 6.15, 0.073, brick)
    print(end, CIVIC, [772, 144, 1117, 320], 16.97, 3.87, 0, 4.43, 0.13)
  }
}

function gates(f) {
  for (let s of sides) {
    const g = f.shift(s * 6.39, 54)
    for (let x of [0, 8.5, 11.24]) {
      g.box(x * s, 0, 0, 0.86, 0.87, 3.29, brick, BRICK)
      g.box(x * s, 0, 3.24, 1.01, 1.08, 0.17, stone)
      g.box(x * s, 0, 3.41, 0.96, 1, 0.67, slate, SLATE, 0.051, 0.83)
    }
    g.box(4.24 * s, 0, 0, 8.64, 0.383, 0.46, stone)
    for (let j = 0; j < 47; j++) {
      const x = (j + 0.5) * 0.181 * s
      g.box(x, 0, 0.43, 0.047, 0.05, 2.03, iron)
      g.round(x, 0, 2.45, 0.062, 0.227, iron, 0.004, 4)
    }
    for (let y of [0.7, 2.03, 2.31]) g.box(4.19 * s, 0, y, 8.57, 0.08, 0.08, iron)
    g.round(0, -2, 0.31, 0.096, 10.47, 0x9c9992, 0.053, 8)
    for (let i = 0; i < 12; i++) {
      const u = i / 12
      const flagpoint = (u, h) => g.p(-2.66 * u, 10.19 + h - 0.29 * u, 0.37 * Math.sin(u * 9) - 2)
      f.b.quad(
        flagpoint(u, 0),
        flagpoint(u + 1 / 12, 0),
        flagpoint(u + 1 / 12, -1.57),
        flagpoint(u, -1.57),
        s === 1 ? [0x1c3887, 0xf5f4ef, 0xd3272d][Math.floor(3 * u)] : 0x17489b,
      )
    }
  }
  f.box(0, 54, 0, 11.96, 0.46, 0.61, stone)
  for (let j = -33; j <= 33; j++) f.box(j * 0.183, 54, 0.56, 0.054, 0.059, 2.03, iron)
  for (let y of [0.72, 2.09, 2.36]) f.box(0, 54, y, 12.64, 0.1, 0.086, iron)
  f.box(0, 54.11, 1.04, 6.42, 0.119, 0.87, 0x162738)
  fascia(f, 'universite', 0, 54.19, 1.16, 6.18, 0.589)
}

export function university(b) {
  const f = new Frame(b, -1231.575, 454.98, 2.15 - pi),
    r = rng(74)
  tile(f, 0, 19, 0.219, 142, 94, 0xb29f8d, SETTS)
  block(f.shift(0, -8.31), 121.6, 16.62, 31, 4)
  block(f.shift(28.24, 26.93, pi / 2), 53.86, 21.77, 14, 6)
  block(f.shift(58.54, 19.36, pi / 2), 40.26, 9.22, 10, 3)
  portal(f)
  chapel(f.shift(-27.93, 27, pi / 2))
  // Limestone apron, cobbled paths and lawn enclosed by the two brick wings.
  tile(f, 0, 28.4, 0.31, 37, 58, 0xc8c0ac, FLAGS)
  tile(f, 0, 33.34, 0.326, 17.34, 40, 0xc3b8a8, SETTS)
  tile(f, 0, 33.34, 0.343, 16.73, 39.48, 0x77864c, SOIL)
  for (let s of sides) {
    tile(f, 11.84 * s, 30, 0.327, 4.93, 53.4, 0xb9ac98, SETTS)
    for (let z of [8, 39]) {
      f.box(s * 8.31, z, 0.32, 1.58, 1.39, 0.87, stone, 0, 1.82, 1.55)
      for (let j = -2; j <= 2; j++)
        f.round(s * 8.31 + j * 0.261, z, 0.98, 0.474, 0.581 + r() * 0.24, 0x576537, 0.265, 8)
    }
    for (let z of [15, 27, 39]) bench(f.shift(14.94 * s, z, s < 0 ? -pi / 2 : pi / 2))
    lights(f, s * 9.02, 45)
    travellers(f.shift(s * 11.73, 28), 9, 2.64, 40, s + 43, 0.336, false)
    tree(f, 7.11 * s, 42.9, s < 0 ? 10.4 : 13.21, r)
    if (s < 0) for (let z of [4, 18, 30, 46]) tree(f, -52, z, 9 + r() * 8, r)
  }
  gates(f)
  travellers(f.shift(-0.55, 9.7), 9, 16, 5, 83, 0.329, false)
}
