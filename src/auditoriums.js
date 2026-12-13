import {
  Frame,
  beam,
  rng,
  BRICK,
  FLANDRE,
  LIMESTONE,
  SLATE,
  TILE,
  ZINC,
  CURTAIN,
  CLOCK,
  SETTS,
  ROAD,
  FLAGS,
} from './geometry.js'
import { tile, lights } from './paving.js'
import { print } from './downtown.js'
import { fascia } from './signs.js'
import { terrace, bench } from './promenades.js'
import { travellers } from './street.js'

const pi = Math.PI,
  sides = [-1, 1],
  stone = 0xd4c4ad,
  pale = 0xf3e8d7,
  iron = 0x36373a,
  zinc = 0xa8acb3,
  white = 0xffffff

export function arch(f, x, z, y, r, h, edge, trim) {
  f.face(x, z, y, 2 * r, h, 0x263137)
  for (let j = 0; j < 18; j++) {
    const p = (i, r) => f.p(x + r * Math.cos((i * pi) / 18), y + h + r * Math.sin((i * pi) / 18), z)
    f.b.tri(p(0, 0), p(j, r), p(j + 1, r), 0x303c40)
    f.b.quad(p(j, r), p(j + 1, r), p(j + 1, r + edge), p(j, r + edge), j % 3 ? trim : stone)
  }
  for (const s of sides) f.box(x + s * (r + edge * 0.5), z, y, edge, 0.23, h, trim)
  f.box(x, z + 0.07, y, 0.11, 0.14, h + r, trim)
  f.box(x, z + 0.07, y + h, 2 * r, 0.12, 0.13, trim)
}

export function sebastopol(b) {
  const f = new Frame(b, -397, 899, 0.697).shift(0, -31.3, pi)
  tile(f, 0, 7, 0.094, 138, 14.6, 0xb3a698, SETTS)
  tile(f, 0, -37, 0.081, 138, 77, 0x93887b, SETTS)
  for (const s of sides) {
    tile(f, 39 * s, -27, 0.092, 37, 73, 0xaba395, FLAGS)
    for (let x = 6; x < 58; x += 8) tile(f, x * s, -26, 0.111, 0.41, 75, 0xe0d8c5, FLAGS)
    for (let z = -53; z <= 9; z += 15) {
      lights(f, s * 20, z)
      tile(f, s * 38, z, 0.114, 39, 0.46, 0xdacbb5, FLAGS)
    }
  }
  f.box(0, -28.9, 0, 32.5, 54.6, 12.6, white, BRICK)
  f.box(0, -24.5, 12.6, 32.9, 44.3, 5.6, zinc, SLATE, 16, 37)
  f.box(0, -24.5, 18.2, 16, 37, 2.2, zinc, ZINC, 4, 37)
  f.box(0, -49.4, 0, 22.7, 10, 24.2, stone, LIMESTONE)
  f.box(0, -49.4, 24.2, 23.1, 10.4, 2.74, zinc, ZINC, 23, 0.19)
  for (let s of sides) {
    const g = f.shift(11.39 * s, -49.4, (-s * pi) / 2)
    for (let j of [-1, 0, 1]) {
      g.box(j * 3.05, 0, 13.62, 0.36, 0.52, 10.69, stone)
      g.face(j * 3.05 + 1.49, 0.09, 17.05, 1.45, 3.63, 0x657075, CURTAIN)
    }
    for (let h of [16.48, 21.3, 23.74]) g.box(0, 0.09, h, 10.22, 0.61, 0.28, pale)
    tile(f, 64 * s, -31, 0.12, 8.28, 86, 0x605d58, ROAD)
    for (let k = -71; k < 8; k += 6) tile(f, 64 * s, k, 0.134, 0.12, 2.4, pale, FLAGS)
  }
  tile(f, 0, -66, 0.129, 130, 8.91, 0x655e58, ROAD)
  for (let x = -60; x < 60; x += 6) tile(f, x, -66, 0.144, 2.44, 0.119, pale, FLAGS)
  for (let i = 0; i < 7; i++) f.box(0, -24.3 + 4.6 * (i - 3), 19.95, 4.5, 1.57, 0.66, 0x596775, CURTAIN)
  for (const s of sides) {
    const g = f.shift(16.31 * s, -28.9, (-s * pi) / 2)
    for (let j = -5; j <= 5; j++) {
      let x = j * 4.83
      g.box(x - 2.28, 0.03, 0, 0.53, 0.49, 12.69, stone)
      arch(g, x, 0.13, 5, 1.21, 4.38, 0.29, pale)
      g.face(x, 0.12, 0.51, 2.14, 3.12, iron)
      g.box(x, 0.18, 3.66, 2.58, 0.29, 0.34, stone)
    }
    g.box(0, 0.13, 12.11, 54.8, 0.57, 0.61, pale)
    f.round(14.42 * s, -8.4, 0, 3.67, 11.81, white, 3.67, 24, BRICK)
    f.round(14.42 * s, -8.4, 11.81, 3.82, 2.19, zinc, 1.19, 24, SLATE)
    f.round(14.42 * s, -8.4, 14, 1.24, 0.69, iron, 0.1)
    const x = 11.66 * s
    f.box(x, -5.43, 0, 7.57, 9.64, 12.57, white, BRICK)
    f.box(x, -5.43, 12.57, 7.94, 9.95, 2.12, white, TILE, 6.14, 4.2)
    for (let y of [0.4, 1.05, 2, 4.62, 10.82, 11.88, 12.39])
      f.box(x, -0.608, y, 7.72, 0.68, y === 0.4 ? 0.59 : 0.22, pale)
    arch(f, x, -0.14, 5.11, 1.36, 3.75, 0.42, pale)
    for (const k of sides) f.box(x + k * 0.53, -0.14, 2.23, 0.82, 0.15, 2.08, iron)
    f.box(x, -0.06, 6.2, 0.67, 0.85, 1.19, stone, 0, 0.42, 0.51)
    f.round(x, 0.1, 7.39, 0.27, 1.15, stone, 0.43, 9)
    for (let t of sides) beam(f, [x + t * 0.346, 8.36, 0.09], [x + t * 0.49, 7.56, 0.31], 0.14, stone)
    for (let j = 0; j < 7; j++) f.box(x, -0.117, 5.23 + j * 0.717, 2.58, 0.123, 0.059, 0x7e7063)
    f.box(x, 0.15, 5.03, 3.54, 0.47, 0.26, pale)
    for (let k of sides) f.box(x + 1.48 * k, -0.026, 8.61, 0.63, 0.37, 0.28, pale)
    f.round(x, -0.05, 8.52, 0.34, 0.51, stone, 0.24)
    f.box(x, -0.03, 6.04, 1.3, 1.05, 0.23, pale)
    for (let j = -4; j <= 4; j++) f.box(x + 0.81 * j, -0.32, 11.94, 0.25, 0.66, 0.46, pale)
  }
  f.box(0, -3.81, 0, 15.74, 7.85, 17.54, stone, LIMESTONE)
  print(f, FLANDRE, [3, 3, 624, 623], 1.38, 15.73, 0, 15.42, 0.187)
  for (const s of sides) {
    f.box(s * 7.41, 0.28, 1.26, 0.61, 0.75, 15.61, pale)
    for (let j = 0; j < 12; j++) f.box(s * 7.33, 0.51, 6.94 + j * 0.707, 0.89, 0.42, 0.27, stone)
    f.box(7 * s, 0.29, 16.94, 2.43, 1.23, 0.48, pale)
    f.round(7 * s, 0.29, 17.42, 0.86, 0.64, stone, 0.51)
    f.round(7 * s, 0.29, 18.06, 0.51, 0.52, pale, 0.033)
    f.round(1.81 * s, 0.35, 1.47, 0.349, 4.55, pale, 0.261)
    for (let y of [1.48, 5.86]) f.box(1.81 * s, 0.35, y, 0.81, 0.94, 0.39, stone)
    f.box(5.96 * s, 2.44, 0, 0.89, 4.81, 1.66, stone)
    beam(f, [5.96 * s, 2.29, 0.5], [5.96 * s, 0.84, 5.83], 0.43, pale, 0.67)
    for (let x of [2.64, 5.43]) {
      for (let j = 0; j < 4; j++) f.box(x * s, 1 + j * 1.37, 1.59 - j * 0.356, 0.069, 0.069, 0.91, iron)
      beam(f, [x * s, 2.51, 0.68], [x * s, 1.16, 5.79], 0.079, iron)
    }
    lights(f, 7.68 * s, 4.23)
  }
  for (let j = 0; j < 9; j++)
    f.box(0, 2.93 - j * 0.275, 0.094 + 0.157 * j, 11.38, 5.78 - j * 0.55, 0.157, 0x7c7771)
  f.box(0, 0.39, 16.53, 16.1, 0.96, 0.47, pale)
  f.box(0, 0.31, 16.99, 10.21, 1.04, 1.48, stone)
  f.box(0, 0.28, 18.47, 10.51, 1.22, 0.19, pale)
  fascia(f, 'sebasto', 0, 0.852, 17.16, 9.52, 1.04)
  travellers(f.shift(0, 8.31), 10, 29, 3.41, 71, 0.128, false)
}

export function siecle(b) {
  // The small freestanding pavilion at the bend in Rue de Pas.
  const kiosk = new Frame(b, -188.4, -24.6, 0.47)
  kiosk.box(0, 0, 0, 5.28, 4.23, 3.98, 0x737879, ZINC)
  for (const a of [0, pi / 2, pi, (3 * pi) / 2]) {
    const front = kiosk.shift(0, 0, a)
    const d = a % pi === 0 ? 2.12 : 2.65,
      w = a % pi === 0 ? 5.28 : 4.23
    front.face(0, d + 0.025, 0.51, w - 0.46, 2.63, 0x61707a, CURTAIN, 0, 0, 5, 1)
    front.box(0, d, 3.16, w + 0.17, 0.46, 0.46, iron)
    for (let i = -2; i <= 2; i++) front.box((i * (w - 0.2)) / 5, d + 0.06, 0.32, 0.091, 0.128, 2.92, 0xdec7a2)
  }
  kiosk.box(0, 0, 3.96, 5.74, 4.68, 2.82, 0x6b737e, SLATE, 2.14, 0.48)
  kiosk.box(0, 0, 6.77, 2.28, 0.56, 0.19, iron)
  tile(kiosk, -1.13, 2, 0.039, 38, 22, 0xb4ab9c, SETTS)
  const f = new Frame(b, -232, 2, -0.665),
    random = rng(135)
  tile(f, 0, 6, 0.035, 129, 104, 0xb3a899, SETTS)
  tile(f, 0, 46, 0.052, 87, 23, 0xbeb6a7, FLAGS)
  for (let j = -7; j <= 7; j++) tile(f, 5.8 * j, 45, 0.066, 0.32, 24, 0x857b6d, SETTS)
  f.round(0, 0, 0, 36.8, 20.77, stone, 36.8, 96, LIMESTONE)
  f.round(0, 0, 20.77, 35.5, 0.46, 0xa89b88, 35.5, 96)
  f.round(0, 0, 21.23, 26.4, 3.22, zinc, 26.4, 96, ZINC)
  f.round(0, 0, 24.45, 26.6, 2.75, zinc, 4.5, 96, ZINC)
  f.round(0, 0, 27.2, 4.58, 0.44, stone, 4.1, 48)
  // Recessed shopfronts and the pavement wrapping around to Rue de Pas.
  for (const i of [-28, -23, -18, -13, -8, 10, 16]) {
    const g = f.shift(0, 0, (i * pi) / 48)
    const h = g.shift(0, 41.38)
    if (i === -18 || i === 10) terrace(h, 4, i > 0 ? 0x415248 : 0xa23421)
    else {
      bench(h.shift(-1, 0, Math.PI))
      lights(h, 1, 0)
    }
    travellers(h.shift(0, 1.95), 4, 6, 1.52, 373 + i, 0.115, false)
  }
  const count = 96
  for (let i = 0; i < count; i++) {
    const g = f.shift(0, 0, (2 * pi * i) / count)
    const base = 37.85,
      w = 2 * base * Math.tan(pi / count),
      h = 21.3 + (i > 25 && i < 69 ? 0 : 3.14)
    g.box(0, base - 0.54, 4.12, w + 0.1, 1.14, h - 4.12, 0xe5ded0, LIMESTONE)
    g.face(0, base - 0.19, 0, w, 4.32, white, CURTAIN, 0, 0, 2, 1)
    if (i > 9 && i < 88) {
      g.box(0, base + 0.11, 3.56, w + 0.049, 0.92, 0.45, 0x3a3d40)
      g.face(0, base - 0.105, 0.31, w - 0.27, 0.079, 0xd1c9b9)
      g.box(0, base - 0.098, 0.15, 0.08, 0.126, 3.46, iron)
      if (i % 5 === 2) g.box(0, base + 0.52, 3.37, w, 1.58, 0.163, 0x877c6c)
    }
    for (let y = 4.68; y < h - 0.96; y += 3.14) {
      g.face(0, base + 0.06, y, w, 1.95, 0xe4ebf1, CURTAIN, 0, 0, 2, 1)
      g.box(0, base + 0.073, y - 0.11, w + 0.055, 0.27, 0.13, stone)
    }
    g.box(-w * 0.5, base + 0.15, 0, i % 4 ? 0.32 : 0.58, i % 4 ? 0.74 : 1.38, h + 0.87, pale)
    g.box(0, base, h - 0.23, w + 0.11, 0.89, 0.32, white)
    if (i % 4 === 0) {
      g.box(0, 32, 21.22, 0.42, 10.5, h - 20.68, stone)
      g.box(2.26, 31, 21.24, 3.53, 5.03, 0.54, 0xabaca8, ZINC)
      beam(g, [0, 24.46, 26.51], [0, 27.23, 4.5], 0.14, 0x6e757a)
    }
    if (i % 16 === 5) g.box(0, 37.2, 0, 3.8, 5.2, h + 2.72, 0xece2d0, LIMESTONE)
  }
  for (let i = -8; i <= 8; i++) {
    const g = f.shift(0, 0, (i * pi) / 48)
    g.box(0, 38.42, 4.8, 2.5, 0.61, 0.31, stone)
    g.box(-1.08, 38.42, 4.64, 0.196, 0.41, 19.71, pale)
  }
  f.box(0, 39.8, 0, 22, 7.22, 4.74, 0xc2d2d7, CURTAIN)
  f.box(0, 41.43, 4.74, 26.42, 10.78, 1.31, 0x464340)
  f.box(0, 41.43, 6.05, 26.68, 10.96, 0.29, 0x797570)
  for (let i = -6; i <= 6; i++) {
    f.box(i * 2, 46.81, 4.79, 0.053, 0.16, 1.17, 0x817c73)
    if (i % 3 === 0) f.box(i * 2, 45.59, 0, 0.35, 0.51, 4.79, iron)
    if (i % 2) lights(f, i * 3.62, 52.3)
  }
  fascia(f, 'siecle', 0, 46.922, 4.91, 12.33, 1.03)
  for (let s of sides) {
    const x = s * 18.5
    f.box(x, 42, 0, 6, 5.29, 0.59, stone)
    const [u, , v] = f.p(x, 0, 42)
    b.tree(u, v, 11, random)
    for (let i = 0; i < 3; i++) {
      f.round(s * (14.48 + i * 2.12), 48, 0, 0.069, 9.41, iron, 0.049, 7)
      f.face(s * (14.48 + i * 2.12) + 0.73, 48, 6.24, 1.46, 3.12, [0xb72d2c, 0xeae1db, 0x22416d][i])
    }
  }
  travellers(f.shift(0, 49.2), 13, 23, 5.62, 85, 0.075, false)
}

export function saintMichel(b) {
  const f = new Frame(b, -156, 1101, pi)
  tile(f, 0, 23, 0.103, 72, 67, 0xc6b49e, SETTS)
  tile(f, 0, -35, 0.094, 45, 72, 0xa29a8e, FLAGS)
  f.box(0, -34, 0, 25.6, 59, 12.2, stone, LIMESTONE)
  f.box(0, -35, 12.2, 26, 59, 3.32, zinc, SLATE, 13.4, 59)
  f.box(0, -35, 14.3, 13.47, 59, 6.7, white, BRICK)
  f.box(0, -35, 21, 14.41, 60, 5.13, zinc, SLATE, 0.07, 60)
  f.box(0, -47, 0, 31.4, 15, 20.61, white, BRICK)
  f.box(0, -47, 20.61, 32.13, 15.74, 5.63, zinc, SLATE, 32, 0.13)
  f.round(0, -47, 20.7, 8.89, 5.61, stone, 8.89, 32, LIMESTONE)
  for (let i = 0; i < 8; i++) {
    const r = (k) => 8.94 * Math.cos((k * pi) / 16),
      y = (k) => 26.31 + 7.94 * Math.sin((k * pi) / 16)
    f.round(0, -47, y(i), r(i), y(i + 1) - y(i), zinc, r(i + 1), 32, ZINC)
  }
  for (const s of sides) {
    const g = f.shift(s * 12.86, -22, (-s * pi) / 2)
    for (let j = -3; j <= 3; j++) {
      const x = 4.72 * j
      g.box(x - 2.21, 0.07, 0, 0.46, 0.49, 12.42, pale)
      arch(g, x, 0.15, 4, 1.34, 4.83, 0.29, pale)
      arch(g, x, -6.06, 15.87, 1.38, 3.11, 0.26, pale)
    }
    g.box(0, 0, 11.88, 35, 0.69, 0.39, pale)
    g.box(0, -5.99, 20.56, 36, 0.79, 0.41, pale)
    arch(f, s * 9.11, -4.29, 3.17, 1.66, 3.81, 0.34, pale)
    beam(f, [s * 5.2, 17.6, -4.19], [s * 13.14, 12.14, -4.19], 0.51, stone, 0.71)
  }
  f.box(0, -5.82, 0, 11.58, 11.7, 25.82, stone, LIMESTONE)
  f.box(0, -5.82, 25.82, 9.71, 9.71, 10.72, stone, LIMESTONE)
  f.box(0, -5.82, 36.54, 10.57, 10.57, 9.5, zinc, SLATE, 3, 3)
  for (let i = 0; i < 4; i++) {
    let g = f.shift(0, -5.82, (i * pi) / 2)
    for (let j = -1; j <= 1; j++) {
      arch(g, j * 2.68, 4.94, 27.04, 0.91, 6.83, 0.316, pale)
      arch(g, j * 1.47, 5.94, 11.73, 0.49, 4.56, 0.152, pale)
    }
    for (let y of [10.23, 17.6, 24.89, 25.62, 35.28, 36]) {
      const w = y > 30 ? 10.65 : 12.48
      g.box(0, w / 2 - 0.34, y, w, 1.17, 0.51, pale)
    }
    for (let s of sides) {
      g.box(s * 5.16, 5.31, 0, 1.33, 1.97, 25.18, pale)
      g.box(s * 4.48, 4.51, 25.71, 0.97, 1.24, 11.28, pale)
      g.box(s * 4.48, 4.51, 36.99, 1.17, 1.37, 2.44, stone, 0, 0.05, 0.05)
      beam(g, [0, 40.77, 4.98], [s * 3.1, 36.51, 4.98], 0.45, pale, 0.62)
    }
    g.face(0, 6, 19.13, 3.65, 3.65, white, CLOCK)
  }
  f.round(0, -5.82, 45.63, 1.92, 3.52, stone, 1.43, 8)
  f.round(0, -5.82, 49.15, 1.9, 2.73, iron, 0.11, 8)
  f.box(0, -5.82, 51.88, 0.17, 0.17, 2.17, iron)
  f.box(0, -5.82, 53.16, 1.54, 0.19, 0.16, iron)
  arch(f, 0, 0.35, 0, 3.13, 5.08, 0.54, pale)
  for (let s of sides) {
    beam(f, [0, 11.08, 0.86], [s * 4.58, 7.69, 0.86], 0.54, stone, 0.89)
    f.round(s * 3.73, 0.66, 0, 0.43, 7.83, stone, 0.31, 12)
  }
  for (let i = 0; i < 5; i++)
    f.box(0, 2.7 - i * 0.28, 0.11 + i * 0.16, 11.86 - i * 0.55, 4.93 - i * 0.56, 0.16, stone)
  const rnd = rng(284)
  for (let s of sides)
    for (let i = 0; i < 4; i++) {
      let [x, , z] = f.p(s * (12 + i * 2), 0, 9 + i * 7)
      b.tree(x, z, 11 + 5 * rnd(), rnd)
    }
}
