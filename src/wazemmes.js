import {
  Frame,
  tint,
  beam,
  rng,
  BRICK,
  CURTAIN,
  LIMESTONE,
  SLATE,
  ZINC,
  FLAGS,
  SETTS,
  ROOFLIGHT,
} from './geometry.js'
import { street } from './downtown.js'
import { sash, archHead } from './stonework.js'
import { tile } from './paving.js'
import { arch } from './auditoriums.js'
import { tree, bench } from './promenades.js'
import { travellers, lamp } from './street.js'
import { fascia, sign } from './signs.js'
import { plaque } from './streetsWest.js'

const pi = Math.PI,
  sides = [-1, 1],
  iron = 0x284841,
  stone = 0xd9c8aa,
  pale = 0xe7dfcb,
  brick = 0xa85036,
  glass = 0x738f98,
  slate = 0x8b929e
function clock(f, y, z, r) {
  f.box(0, z, y - r, 2 * r, 0.17, r * 2, iron)
  sign(f, 'clock', 0, z + 0.104, y - r, r * 2, r * 2)
}
function industrialBay(g, w, h, center) {
  g.box(0, -0.139, 0, w, 0.259, h, glass, CURTAIN)
  if (!center) g.box(0, 0, 0.06, w, 0.23, 2.17, brick, BRICK)
  else {
    g.face(0, 0.025, 0.1, w, 3.6, 0x25282a)
    for (let i = -2; i <= 2; i++) g.box((i * w) / 5, 0.134, 0.05, 0.093, 0.18, 3.62, iron)
    for (let s of sides) g.box(s * w * 0.321, 0.068, 0.286, w * 0.32, 0.09, 3.21, 0x7d8d8a, CURTAIN)
  }
  const r = w * 0.439
  for (let i = 0; i < 19; i++) {
    const p = (a, d) => [Math.cos((pi * a) / 19) * d, h - 2.45 + Math.sin((pi * a) / 19) * d * 0.598, 0.188]
    beam(g, p(i, r), p(i + 1, r), 0.11, iron)
    if (i % 2) beam(g, [0, h - 2.45, 0.138], p(i, r), 0.041, iron)
  }
  for (let i = -4; i <= 4; i++)
    g.box((i * w) / 9, 0.136, center ? 3.64 : 2.14, 0.062, 0.128, h - (center ? 3.64 : 2.14), iron)
  for (let y of [2.21, 3.66, h - 2.45, h - 0.13])
    if (!center || y > 3) g.box(0, 0.153, y, w, 0.255, 0.128, iron)
  for (let s of sides) g.box(w * 0.5 * s, 0.134, 0, 0.19, 0.327, h, iron)
}
function hallFront(g) {
  for (let s of sides) {
    for (let i = 0; i < 3; i++) industrialBay(g.shift(s * (10.11 + 7.36 * i), 0), 7.34, 7.86, false)
    for (let j = 0; j < 2; j++) {
      const p = g.shift(s * (j ? 27.59 : 5.362), 0.218)
      p.box(0, -0.45, 0.077, 1.92, 1.13, j ? 7.9 : 9.914, brick, BRICK)
      for (let y of [0.72, 1.36, 4.01, 6.821, 7.61]) p.box(0, 0.116, y, 1.926, 0.18, 0.137, stone)
      for (let k of [2.67, 5.428])
        for (let a of [-1, 1])
          for (let b of [-1, 1]) beam(p, [0, k + 1.196 * a, 0.212], [b * 0.757, k, 0.212], 0.113, stone)
      for (let t of sides) p.box(t * 0.884, 0.237, 0, 0.112, 0.201, j ? 8 : 10.07, iron)
    }
  }
  industrialBay(g, 8.94, 10.27, true)
  g.box(0, -0.07, 10.2, 12.677, 0.417, 2.36, glass, CURTAIN, 0.09, 0.29)
  for (let s of sides) beam(g, [0, 12.61, 0.22], [6.74 * s, 10.09, 0.22], 0.244, iron)
  for (let i = -5; i <= 5; i++) g.box(i, 0.228, 10.267, 0.075, 0.129, 2.28 - Math.abs(i) * 0.365, iron)
  g.box(0, 0.267, 6.916, 9.2, 0.25, 1.01, iron)
  fascia(g, 'halles', 0, 0.406, 7.04, 8.76, 0.778)
  clock(g, 10.56, 0.424, 0.723)
  g.box(0, 0.677, 3.763, 9.65, 1.881, 0.212, iron)
  for (let j = -7; j <= 7; j++) g.box(j * 0.606, 0.758, 3.981, 0.071, 1.796, 0.054, stone)
}
export function stall(f, random) {
  const colour = [0xa54632, 0xf1ede2, 0xb78647, 0x41685c, 0xf2ebe0, 0xb63430][Math.floor(random() * 6)]
  f.box(0, 0, 2.342, 4.54, 3.271, 0.938, colour, 0, 3.24, 0.046)
  f.box(0, 0, 2.105, 4.54, 3.269, 0.256, colour)
  for (let s of sides) {
    for (let t of sides) f.box(s * 2.088, t * 1.36, 0.13, 0.057, 0.058, 2.26, iron)
    f.box(s * 1.62, 0.751, 0.139, 0.082, 1.003, 0.77, iron)
  }
  f.box(0, 0.738, 0.897, 4.15, 1.103, 0.123, stone)
  for (let j = -2; j <= 2; j++) {
    f.box(j * 0.776, 0.74, 1.017, 0.731, 0.976, 0.162, 0x885f32)
    f.box(
      j * 0.776,
      0.74,
      1.179,
      0.657,
      0.934,
      0.151,
      [0x75803d, 0xb63722, 0xd49628, 0x52682f, 0xa33d24][Math.floor(random() * 5)],
      0,
      0.516,
      0.667,
    )
  }
}
export function halles(b) {
  const f = new Frame(b, -1006, 1164, -0.4),
    random = rng(679)
  tile(f, 0, 26, 0.029, 78, 208, 0xb5a89a, SETTS)
  tile(f, 0, 58, 0.041, 64, 79, 0xad9f90, FLAGS)
  for (let x = -30; x < 32; x += 6.15) tile(f, x, 58, 0.052, 0.208, 79, 0x807773, SETTS)
  for (let s of sides) {
    hallFront(f.shift(0, s * 18.52, s < 0 ? pi : 0))
    const end = f.shift(28.36 * s, 0, (-s * pi) / 2)
    for (let j = 0; j < 5; j++) industrialBay(end.shift((j - 2) * 7.4, 0), 7.39, 7.82, false)
    for (let i = 0; i < 2; i++) {
      const g = f.shift(s * (11.68 + i * 11.13), 0, pi / 2)
      g.box(0, 0, 7.69, 37.5, 11.24, 2.34, 0xbac5c8, ZINC, 37.5, 0.095)
      g.box(0, 0, 9.41, 36.39, 3.21, 1.121, glass, ROOFLIGHT, 36.39, 0.097)
      for (let j = -8; j <= 8; j++) g.box(j * 2.12, 0, 9.379, 0.094, 3.339, 1.223, iron, 0, 0.094, 0.083)
    }
    for (let j = -1; j <= 6; j++) {
      const z = 28 + 10.24 * j
      if (j % 2 === 0) lamp(f, 30.2 * s, z, 0.11, 8.87)
      if (j > 0) tree(f, 29.423 * s, z, 9.14 + random() * 3, random)
      if (j > 1 && j % 2 === 0) bench(f.shift(27 * s, z, (s * pi) / 2))
    }
  }
  f.box(0, 0, 7.71, 55.86, 36.89, 0.254, iron)
  f.box(0, 0, 7.77, 12.63, 36.92, 2.471, glass, CURTAIN)
  f.box(0, 0, 10.228, 13.36, 37.71, 2.44, 0x98a3ab, ZINC, 0.083, 37.71)
  for (let x of [-23.81, -16.18, -8.55, 8.55, 16.18, 23.81]) {
    for (let j = 0; j < 10; j++) {
      if (j === 4 || (j === 8 && random() < 0.51)) continue
      stall(f.shift(x, 32.8 + 6.376 * j, x < 0 ? -pi / 2 : pi / 2), random)
    }
  }
  for (let x of [-20.42, -4.56, 4.56, 20.42])
    travellers(f.shift(x, 60), 19, 2.95, 57, 256 + x * 10, 0.147, false)
  for (let x of [-24, -19, -14, -9, -4, 4, 9, 14, 19, 24]) {
    stall(f.shift(x, 91.3, pi), random)
    stall(f.shift(x, 101.34, pi), random)
  }
  travellers(f.shift(0, 96), 24, 49.2, 4.3, 5677, 0.127, false)
  for (let s of sides)
    for (let j = 0; j < 6; j++) stall(f.shift(s * 12.465, 34 + j * 6.211, (-s * pi) / 2), random)
  travellers(f.shift(0, 22.2), 28, 44, 5.9, 188, 0.155, false)
  plaque(f, 'marche', -24.65, 18.85, 2.722, 2.77)
}

function rose(f, x, y, z, r) {
  for (let j = 0; j < 32; j++) {
    const p = (i, rad, d) => f.p(x + rad * Math.cos((i * pi) / 16), y + rad * Math.sin((i * pi) / 16), d)
    f.b.tri(p(0, 0, z), p(j, r, z), p(j + 1, r, z), j % 4 === 0 ? 0x8e4a3e : 0x384353)
    for (let [width, d, c] of [
      [1, 0.05, stone],
      [0.42, 0.069, pale],
    ])
      f.b.quad(
        p(j, r * width, z + d),
        p(j + 1, r * width, z + d),
        p(j + 1, r * width + 0.18, z + d),
        p(j, r * width + 0.18, z + d),
        c,
      )
    if (j % 2 === 0)
      beam(
        f,
        [x, y, z + 0.096],
        [x + r * Math.cos((j * pi) / 16), y + r * Math.sin((j * pi) / 16), z + 0.096],
        0.078,
        stone,
      )
  }
}
function naveWindow(f, x, y, r, h) {
  arch(f, x, 0.06, y, r, h, 0.267, stone)
  for (const s of sides) f.box(x + s * r * 0.5, 0.193, y, 0.088, 0.127, h, stone)
  f.box(x, 0.156, y - 0.217, r * 2 + 0.79, 0.478, 0.221, stone)
}
function transept(f) {
  f.box(0, -0.376, 0.04, 12.46, 0.738, 16.67, brick, BRICK)
  f.box(0, -0.378, 16.69, 12.46, 0.748, 5.126, brick, BRICK, 0.045, 0.754)
  for (const s of sides) {
    f.box(s * 5.724, 0.26, 0.126, 1.056, 1.375, 16.67, brick, BRICK, 0.804, 0.768)
    for (let y of [0.986, 6.84, 15.606, 16.448]) f.box(5.754 * s, 0.236, y, 1.232, 1.475, 0.305, stone)
    beam(f, [0, 21.886, 0.112], [6.541 * s, 16.71, 0.112], 0.301, stone)
  }
  for (let j = -2; j <= 2; j++) naveWindow(f, j * 1.763, 1.973, 0.582, 4.574)
  rose(f, 0, 11.84, 0.174, 3.613)
}
export function saints(b) {
  // The tower faces Gambetta. Side aisles and the two transepts face the market and Rue Racine.
  const f = new Frame(b, -894, 1224, -0.392)
  f.box(-0.39, -3.034, 0, 26.71, 66.62, 9.21, brick, BRICK)
  f.box(-0.39, -3.082, 9.21, 27.62, 66.78, 3.558, slate, SLATE, 11.42, 66.63)
  f.box(-0.38, -3.25, 9.263, 12.48, 66.75, 7.527, brick, BRICK)
  f.box(-0.38, -3.25, 16.79, 13.09, 67.47, 5.401, slate, SLATE, 0.168, 67.37)
  f.box(-0.4, 5.288, 0.04, 42.2, 12.51, 16.781, brick, BRICK)
  f.box(-0.4, 5.288, 16.821, 42.88, 13.08, 5.502, slate, SLATE, 42.758, 0.113)
  for (let s of sides) {
    transept(f.shift(s * 21.08 - 0.4, 5.29, (-s * pi) / 2))
    for (let z of [-32.87, -26.628, -20.31, -14.036, -7.786, -2.392, 15.2, 21.423, 27.365]) {
      const g = f.shift(s * 13.365 - 0.39, z, (-s * pi) / 2)
      for (let j of [-1, 0, 1]) naveWindow(g, j * 1.36, 1.884, 0.465, 4.577)
      g.box(2.914, 0.237, 0.05, 1.036, 1.4, 9.571, brick, BRICK, 0.852, 0.775)
      for (let y of [0.88, 6.44, 8.92]) g.box(2.914, 0.345, y, 1.227, 1.358, 0.207, stone)
      const upper = g.shift(0, -7.08)
      for (let j of [-1, 1]) naveWindow(upper, j * 0.986, 13.14, 0.658, 1.87)
      beam(g, [2.917, 9.743, 0.304], [2.917, 13.145, -7.681], 0.423, stone)
    }
    const front = f.shift(-0.39, s * 36.432, s < 0 ? pi : 0)
    if (s === -1) for (let x of [-9.301, 9.301]) naveWindow(front, x, 1.412, 1.546, 5.922)
  }
  f.round(-0.39, 29.51, 0, 8.201, 15.783, brick, 8.201, 10, BRICK)
  f.round(-0.39, 29.51, 15.776, 8.727, 5.54, slate, 1.221, 10, SLATE)
  const tower = f.shift(-0.46, -33.521)
  tower.box(0, 0, 0, 11.404, 10.46, 21.283, brick, BRICK)
  tower.box(0, 0, 21.28, 9.831, 9.831, 6.376, stone, LIMESTONE)
  for (let i = 0; i < 4; i++) {
    const g = tower.shift(0, 0, (i * pi) / 2).shift(0, 4.964)
    for (let x of [-2.886, 0, 2.886]) naveWindow(g, x, 22.183, 0.803, 3.285)
    for (let s of sides) {
      g.box(s * 4.562, 0, 20.591, 0.869, 1.007, 7.823, stone)
      g.round(s * 4.556, 0, 28.411, 0.825, 3.981, stone, 0.054, 8)
    }
    if (i === 2) {
      const porch = g.shift(0, 0.401)
      arch(porch, 0, 0.116, 0.46, 2.836, 5.497, 0.412, pale)
      for (let s of sides) {
        porch.box(1.274 * s, 0.252, 0.367, 2.406, 0.141, 5.077, 0x6e4630)
        beam(porch, [0, 11.08, 0.561], [5.91 * s, 7.778, 0.561], 0.393, pale)
      }
      rose(porch, 0, 15, 0.11, 3.129)
    }
  }
  for (let y of [20.82, 21.42, 27.403]) tower.box(0, 0, y, 11.475, 11.302, 0.409, pale)
  tower.round(0, 0, 27.71, 5.273, 9.072, stone, 4.626, 8, LIMESTONE)
  for (let j = 0; j < 8; j++) {
    const g = tower.shift(0, 0, (j * pi) / 4 + pi / 8).shift(0, 4.976)
    arch(g, 0, 0, 29.119, 1.042, 4.73, 0.251, pale)
    for (let k = 0; k < 9; k++) g.box(0, 0.15, 29.384 + k * 0.488, 2.11, 0.164, 0.141, iron)
  }
  tower.round(0, 0, 36.81, 5.015, 1.07, pale, 5.252, 8)
  tower.round(0, 0, 37.87, 5.084, 23.06, 0xc6c3b7, 0.196, 8, ZINC)
  for (let i = 0; i < 8; i++)
    beam(
      tower,
      [Math.cos((i * pi) / 4) * 5.1, 37.93, Math.sin((i * pi) / 4) * 5.1],
      [0, 61.35, 0],
      0.148,
      pale,
    )
  tower.round(0, 0, 60.63, 0.137, 2.862, iron, 0.062, 7)
  tower.box(0, 0, 62.531, 1.593, 0.136, 0.126, iron)
}

// The folded stainless skin and former mill face each other across the public alley.
export function folie(b) {
  const f = street(b, [-1105.5, 1377.4], [-1090.4, 1427])
  const steel = 0xbec5c1
  f.box(0, -6.61, 0.12, 51.56, 12.75, 12.63, brick, BRICK)
  f.box(4.77, -8.96, 0.14, 41.78, 14.93, 12.68, 0x393d40)
  f.box(4.77, -8.96, 12.8, 42.11, 15.37, 1.12, 0xa7acaf, ZINC, 40.9, 1.02)
  const cover = f.shift(4.77, -16.41, pi)
  cover.face(0, 0.106, 0.183, 41.94, 12.76, 0x48606c, CURTAIN, 0, 0, 16, 4)
  function wave(g, w) {
    const point = (i, j) => {
      const u = i / 120,
        v = j / 36
      const swell = 0.93 + 1.08 * Math.sin(5 * pi * u + 2.22 * v) + 0.51 * Math.sin(10 * v + 7 * u)
      const recess = 2.27 * Math.exp(-((u - 0.64) ** 2 * 62 + v * v * 23))
      return [(u - 0.5) * w, 0.287 + 13.11 * v, 2.27 + 0.68 * swell - recess]
    }
    for (let i = 0; i < 120; i++) {
      for (let j = 0; j < 36; j++) {
        const a = point(i, j),
          q = point(i + 1, j),
          c = point(i + 1, j + 1),
          d = point(i, j + 1)
        const mat = tint(steel, (i % 10 === 0 ? 0.76 : 0.94) + 0.055 * Math.sin(i * 93))
        b.quad(g.p(...a), g.p(...q), g.p(...c), g.p(...d), mat, ZINC, i * 0.081, j * 0.08, 0.081, 0.08)
        if (i % 10 === 0) beam(g, a, d, 0.079, 0xcacdc3)
        if (!i || i === 119) {
          const [u, v] = i ? [q, c] : [a, d]
          b.quad(g.p(...u), g.p(...v), g.p(v[0], v[1], 0), g.p(u[0], u[1], 0), 0x3a4244)
        }
        if (j === 35) b.quad(g.p(...d), g.p(...c), g.p(c[0], c[1], 0), g.p(d[0], d[1], 0), 0xa1a6a8, ZINC)
      }
    }
  }
  wave(cover.shift(-4.21, 0), 30.61)
  wave(f.shift(3.41, 0), 39.31)
  const yard = f.shift(-9.71, -20.28)
  tile(yard, 0, 0, 0.119, 46.61, 12.18, 0xb4a694, SETTS)
  const mill = yard.shift(-1.02, -5.51)
  mill.box(0, -1.1, 0.07, 36, 2.57, 8.67, brick, BRICK)
  for (let j = -4; j <= 4; j++) {
    const x = j * 3.86
    mill.box(x - 1.86, 0.23, 0.136, 0.56, 0.58, 8.58, brick, BRICK)
    for (const y of [0.53, 4.62]) {
      sash(mill, x, 0.222, y, 2.52, 2.69, 0x4d5458, iron, 5, 6)
      archHead(mill, x, 0.224, y + 2.69, 1.26, 0.533, 0.252, 0x763628, 0x4d5458, 0.173, 11)
      mill.box(x, 0.31, y - 0.144, 2.96, 0.51, 0.147, stone)
    }
  }
  for (const y of [4.06, 8.43]) mill.box(0, 0.19, y, 36.28, 0.744, 0.22, 0x813f2c)
  const g = f.shift(-18.21, -16.47, pi)
  g.box(0, 0.19, 0.29, 6.61, 0.633, 4.56, 0x20292d)
  sash(g, 0, 0.544, 0.34, 5.74, 3.15, 0x3f5058, iron, 4, 2)
  fascia(g, 'folieW', 0, 0.578, 3.67, 6.11, 0.753)
  const stack = yard.shift(15.43, -3.04)
  stack.round(0, 0, 0.14, 1.45, 25.37, brick, 0.83, 24, BRICK)
  for (let j = 0; j < 8; j++)
    stack.round(0, 0, 2.86 + j * 3.129, 1.44 - j * 0.071, 0.12, iron, 1.44 - j * 0.071, 24)
  stack.round(0, 0, 25.39, 1.073, 0.476, brick, 1.081, 24, BRICK)
  stack.round(0, 0, 25.864, 0.717, 0.019, 0x30201c, 0.702, 22)
  for (const x of [-13, -3, 7]) {
    const a = yard.shift(x, -1.26)
    a.round(0, 0, 0.112, 1.24, 0.366, 0x835f51, 1.38, 18)
    a.round(0, 0, 0.466, 1.21, 0.528, 0x647831, 0.754, 14)
  }
  travellers(yard, 9, 24, 2.2, 19, 0.147, false)
}
