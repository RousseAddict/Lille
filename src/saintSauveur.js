import {
  Frame,
  beam,
  rng,
  tint,
  BRICK,
  ZINC,
  PANEL,
  ROOFLIGHT,
  LIMESTONE,
  SOIL,
  SETTS,
  FLAGS,
  SLATE,
} from './geometry.js'
import { tile } from './paving.js'
import { bench, terrace, tree } from './promenades.js'
import { travellers, lamp } from './street.js'
import { fascia } from './signs.js'
import { triplex, bazaar, perimeter } from './stSoArchitecture.js'
import { park, yard } from './stSoPark.js'
import { eastLine } from './stSoMetro.js'
import { dormer } from './downtown.js'

const iron = 0x323436,
  brick = 0x9b4732,
  cream = 0xe4d6c0,
  sides = [-1, 1],
  pi = Math.PI
// Recessed iron fanlights with a second brick course around the arch.
function fanlight(f, x, y, r, h) {
  const g = f.shift(x, 0.08)
  g.face(0, 0, y, r * 2, h, 0x253139)
  for (let i = 0; i < 28; i++) {
    const p = (j, a, z) => g.p(a * Math.cos((j * pi) / 28), y + h + a * Math.sin((j * pi) / 28), z)
    g.b.tri(p(0, 0, 0), p(i, r, 0), p(i + 1, r, 0), 0x34434a)
    for (let a of [r, r + 0.24]) {
      const col = tint(brick, 0.83 + ((i * 37) % 13) * 0.026)
      g.b.quad(p(i, a, 0.18), p(i + 1, a, 0.18), p(i + 1, a + 0.219, 0.18), p(i, a + 0.219, 0.18), col)
      g.b.quad(p(i, a, 0), p(i + 1, a, 0), p(i + 1, a, 0.18), p(i, a, 0.18), 0x69352b)
    }
  }
  for (let s of sides) g.box(s * (r + 0.17), 0.07, y, 0.34, 0.27, h, brick, BRICK)
  const rand = rng(100 + x * 11)
  for (let i = -3; i <= 3; i++) {
    const u = (i * r) / 3.5,
      dy = Math.sqrt(r * r - u * u),
      n = Math.ceil(h / 0.9)
    for (let k = 0; k < n; k++)
      g.face(
        u,
        0.012,
        y + (k * h) / n + 0.031,
        r / 3.5 - 0.061,
        h / n - 0.064,
        tint(k < 3 ? 0x273235 : 0x68787d, 0.64 + rand() * 0.59),
      )
    g.box(u - r / 7, 0.034, y, 0.059, 0.079, h + dy - 0.14, iron)
  }
  for (let i = 0; i < 9; i++)
    beam(
      g,
      [0, y + h, 0.054],
      [r * Math.cos((i * pi) / 8), y + h + r * Math.sin((i * pi) / 8), 0.054],
      0.063,
      iron,
    )
  for (let k of [2.84, h]) g.box(0, 0.063, y + k, 2 * r, 0.124, 0.137, iron)
  for (let u of [-1, 0, 1]) g.box(u * r * 0.56, 0.087, y, 0.098, 0.14, 2.85, iron)
  for (let s of sides) g.box(s * 0.126, 0.155, y + 1.02, 0.048, 0.12, 0.63, cream)
}
function glassRoof(f, length, r, h, rise) {
  for (let s of sides) {
    const p = (x, d) => f.p(x, h + rise * (1 - d / r), d * s)
    const bays = Math.round(length / 6)
    for (let j = 0; j < bays; j++) {
      let a = (j * length) / bays,
        b = ((j + 1) * length) / bays
      for (let [u, v, mat] of [
        [0, r * 0.19, ZINC],
        [r * 0.19, r * 0.49, ROOFLIGHT],
        [r * 0.49, r, ZINC],
      ])
        f.b.quad(
          p(a, u),
          p(b, u),
          p(b, v),
          p(a, v),
          mat === ZINC ? tint(0xacaeac, 0.86 + (j % 3) * 0.06) : 0x94afbc,
          mat,
          0,
          0,
          (b - a) / 3,
          (v - u) / 2,
        )
      beam(f, [a, h + rise + 0.06, 0], [a, h + 0.06, r * s], 0.109, iron)
    }
    f.box(length / 2, r * s, h - 0.23, length, 0.25, 0.29, iron)
  }
  f.box(length / 2, 0, h + rise, length, 0.39, 0.18, 0x575b60)
}
function bistrot(f) {
  f.box(15, 0, 0, 30, 20.25, 10.24, brick, BRICK)
  f.box(15, 0, 10.24, 30, 20.25, 2.57, brick, BRICK, 30, 0.02)
  const front = f.shift(0, 0, pi / 2)
  for (let i = -1; i <= 1; i++) fanlight(front, i * 6.26, 0.79, 2.11, i ? 5.52 : 7.23)
  for (let s of sides) {
    front.box(s * 9.79, 0.18, 0, 0.49, 0.35, 10.45, brick, BRICK)
    front.box(s * 3.13, 0.11, 0, 0.53, 0.29, 11.93, brick, BRICK)
    beam(front, [0, 12.67, 0.09], [s * 10.4, 10.03, 0.09], 0.21, 0x7e4130)
    const side = f.shift(15, 10.14 * s, s < 0 ? pi : 0)
    side.face(0, 0.02, 0.44, 29.91, 9.86, 0xac6a42, PANEL, 0, 0, 13, 4)
    for (let j = -2; j <= 2; j++) {
      const x = j * 5.93
      side.box(x, 0.154, 0, 0.25, 0.31, 10.31, iron)
      beam(side, [x, 6.44, 0.22], [x, 9.06, 5.25], 0.23, iron)
      beam(side, [x, 10.31, 0], [x, 8.99, 5.41], 0.28, iron)
      side.face(x + 1.86, 0.051, 0.19, 2.79, 3.46, 0x593726)
      for (let k of [0, 1, 2, 3]) side.face(x + 0.62 + k * 0.82, 0.083, 0.14, 0.055, 8.7, 0x693f2b)
      side.box(x + 1.64, 0.13, 5.32, 0.57, 0.12, 0.31, cream)
    }
  }
  glassRoof(f.shift(-1.17, 0), 32.39, 15.7, 9.07, 3.92)
  front.box(0, 1.12, 0.05, 20.46, 2.65, 0.75, 0xb5a798, LIMESTONE)
  // Platform steps descend towards the boulevard.
  for (let i = 0; i < 5; i++)
    front.box(0, 4.24 - i * 0.422, 0.053, 20.45, 0.448, 0.15 * (i + 1), 0xb5a798, LIMESTONE)
  front.box(0, 0.23, 3.46, 4.28, 0.23, 0.81, 0xa02b20)
  fascia(front, 'bistrot', 0, 0.36, 3.52, 3.84, 0.671)
  for (let x of [-7.89, 7.89]) travellers(front.shift(x, 1.33), 4, 3.05, 1.6, 39 + x, 0.834, false)
  for (let x of [7.9, 18.2, 26.1]) {
    terrace(f.shift(x, 13.55), 3, 0xb33c2b)
    terrace(f.shift(x, 18), 3, 0xede2c7)
  }
  travellers(f.shift(16, 15.8), 19, 26, 1.71, 816, 0.114, false)
}
function hangar(f, length) {
  const n = Math.round(length / 6),
    w = length / n
  f.box(length / 2, 0, 0, length, 24.6, 8.35, 0x93573b, PANEL)
  for (let s of sides) {
    const g = f.shift(length / 2, s * 12.34, s < 0 ? pi : 0)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * w
      g.box(x - w / 2, 0.18, 0, 0.243, 0.35, 8.34, iron)
      g.face(x, 0.05, 0.29, w - 0.37, 4.33, i % 7 === 1 ? 0x423530 : 0x9a6242, PANEL, 0, 0, 2, 3)
      g.face(x, 0.063, 5.39, w - 0.32, 2.21, 0x455456)
      for (let k = -3; k <= 3; k++) g.face(x + (w * k) / 8, 0.09, 5.39, 0.065, 2.21, 0xb7b6a7)
      g.box(x, 0.18, 6.5, w, 0.108, 0.08, iron)
      beam(g, [x - w / 2, 5.14, 0.1], [x - w / 2, 7.29, 3.97], 0.182, iron)
    }
    g.box(0, 1.9, 7.27, length, 4.18, 0.18, 0x7d8180, ZINC)
    g.box(0, 3.95, 7.18, length, 0.16, 0.27, iron)
    g.box(0, 2, 0.1, length, 4.27, 0.167, 0xaca093, LIMESTONE)
  }
  glassRoof(f, length, 16.53, 7.54, 2.85)
  for (let j = 0; j <= 1; j++) {
    const g = f.shift(j * length, 0, pi * (0.5 - j))
    g.box(0, 0.067, 8.31, 24.6, 0.29, 2.07, iron, ZINC, 0.07, 0.26)
    for (let x of [-7, 0, 7]) fanlight(g, x, 0.29, 2.45, 4.42)
    if (!j) {
      g.box(0, 0.33, 4.75, 4.91, 0.29, 1.03, 0x14738f)
      fascia(g, 'halleB', 0, 0.5, 4.84, 4.51, 0.85)
    }
  }
}
function offices(f) {
  f.box(0, -10, 0, 35.4, 20, 13.83, brick, BRICK)
  f.box(0, -10, 13.82, 36, 21, 4.25, 0x838287, SLATE, 31, 0.17)
  for (let s of sides)
    for (let x of [-14, -7, 0, 7, 14]) dormer(f.shift(0, -10 + s * 10.24, s < 0 ? pi : 0), x, 14, 1.82)
  for (let [g, n] of [
    [f, 9],
    [f.shift(0, -20, pi), 9],
    [f.shift(-17.7, -10, pi / 2), 5],
    [f.shift(17.7, -10, -pi / 2), 5],
  ]) {
    let w = n === 9 ? 35.4 : 20
    for (let y of [0, 4.73, 9.16, 13.58]) {
      g.box(0, 0.06, y, w + 0.41, 0.53, 0.25, cream)
      if (y > 12) continue
      for (let i = 0; i < n; i++) {
        const x = w * ((i + 0.5) / n - 0.5)
        g.box(x, 0.06, y + 0.84, 2.28, 0.26, 3.14, cream)
        g.face(x, 0.2, y + 0.96, 1.91, 2.88, 0x384449)
        g.face(x, 0.235, y + 0.93, 0.084, 2.96, cream)
        g.face(x, 0.245, y + 2.89, 2.11, 0.098, cream)
        g.box(x, 0.19, y + 0.76, 2.55, 0.48, 0.165, 0xbba687)
      }
    }
  }
}
export function saintSauveur(b) {
  const f = new Frame(b, 445, 1152.82, 0.008),
    rand = rng(415)
  tile(f, 145, 5, 0.056, 300, 90, 0x9a948b, SETTS)
  tile(f, 222, 34, 0.063, 362, 66, 0x777154, SOIL)
  tile(f, 102, -39, 0.058, 202, 47, 0xb3a694, FLAGS)
  tile(f, 17, 15, 0.091, 44, 25, 0xb7aea0, FLAGS)
  bistrot(f)
  offices(f.shift(17.3, -23.92))
  f.box(50, -34.42, 0, 21, 21, 6.89, brick, BRICK)
  f.box(50, -34.42, 6.89, 21.6, 21.6, 0.54, 0x8f9498, ZINC)
  for (let i = -1; i <= 1; i++) fanlight(f.shift(50, -23.89), i * 6.39, 0.15, 1.96, 3.69)
  hangar(f.shift(37.88, -3.74), 240)
  bazaar(f.shift(288, -4.19))
  triplex(b)
  perimeter(b)
  yard(b)
  park(b)
  eastLine(b)
  for (let i = 0; i < 2; i++) {
    const g = f.shift(53, 46.77 + i * 35.1),
      r = i ? 5.54 : 7.55
    g.round(0, 0, 0.075, r, 3.56, 0xe7d5b8, r, 32)
    g.round(0, 0, 3.59, r + 0.32, 4.36, 0xbd3c27, 0.42, 32)
    g.round(0, 0, 7.91, 0.102, 2.14, iron, 0.056, 7)
    for (let j = 0; j < 16; j++) {
      const h = g.shift(0, 0, (j * pi) / 8)
      h.box(0, r, 0.07, 0.343, 0.31, 3.58, 0xad2a25)
      beam(h, [0, 3.6, r + 0.35], [0, 7.93, 0.43], 0.116, cream)
    }
  }
  for (let x = 72; x < 226; x += 11) {
    for (let z of [25, 46]) {
      const g = f.shift(x, z)
      g.box(0, 0, 0.085, 8.73, 4.57, 0.52, 0x8f613e)
      g.box(0, 0, 0.605, 8.48, 4.32, 0.06, 0x624635)
      for (let j = -1; j < 2; j++)
        g.box(
          0,
          j * 1.31,
          0.64,
          8.24,
          1.03,
          rand() * 0.58 + 0.16,
          tint(0x607d30, 0.78 + rand() * 0.61),
          0,
          8,
          0.78,
        )
    }
    if (x < 190 && x % 2 === 0) bench(f.shift(x, 19))
  }
  for (let z of [31, 55]) {
    tile(f, 214, z, 0.079, 312, 5.25, 0xb3a28e, SOIL)
    for (let x = 68; x < 235; x += 6.7) tree(f, x, z + 6.5, 5 + rand() * 6, rand)
  }
  for (let i = 0; i < 2; i++) {
    for (let s of sides) tile(f, 156, 35.3 + i * 6 + s * 0.72, 0.106, 214, 0.103, iron)
  }
  for (let x = 10; x < 190; x += 25) lamp(f, x, 23, 0.07, 6.73)
  travellers(f.shift(39, 16.4), 15, 13, 6, 453, 0.11, false)
  travellers(f.shift(114, 17.8), 16, 102, 5, 122, 0.13, false)
}
