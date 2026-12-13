import {
  Frame,
  beam,
  BRICK,
  SLATE,
  ZINC,
  FLAGS,
  SETTS,
  PANE,
  CLOCK,
  ROOFLIGHT,
  SOIL,
  rng,
  LIMESTONE,
} from './geometry.js'
import { archHead, sash, segmentalCornice } from './stonework.js'
import { bench, tree } from './promenades.js'
import { street } from './downtown.js'
import { travellers, lamp } from './street.js'
import { fascia } from './signs.js'
import { tile, plaza } from './paving.js'
import { parked } from './streetsWest.js'
import { stall } from './wazemmes.js'
import { sidings } from './riverPort.js'
import { east } from './portMap.js'

const brick = 0xa35640,
  red = 0x872f24,
  chalk = 0xe4d6bd,
  buff = 0xb9a692,
  slate = 0x474a51,
  iron = 0x313840,
  glass = 0x384855,
  cream = 0xf4e5c7,
  sides = [-1, 1],
  pi = Math.PI

// A pointed arch has two curved shoulders meeting at the crown.
function lancet(f, x, z, y, w, h, edge, trim, fill) {
  const spring = y + h - w * 0.57
  f.face(x, z, y, w, spring - y, fill)
  for (const s of sides) {
    f.box(x + s * (w + edge) * 0.5, z + 0.056, y, edge, 0.24, spring - y, trim)
    function point(t, d) {
      return [x + s * w * 0.5 * (1 - t * t), spring + t * w * 0.57, z + d]
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8,
        b = (i + 1) / 8
      f.b.tri(f.p(...point(a, 0)), f.p(...point(b, 0)), f.p(x, spring, z), fill)
      beam(f, point(a, 0.069), point(b, 0.069), edge, trim, 0.25)
    }
  }
  f.box(x, z + 0.041, y - 0.16, w + edge * 2.6, 0.41, 0.17, trim)
}

function notreDame(b) {
  const f = new Frame(b, 1737, 353.8, -0.239)
  tile(f, 0, -20, 0.057, 36, 62, 0xa99b8e, SETTS)
  for (let j = 0; j < 4; j++) f.box(0, 1.45 - j * 0.47, 0.078, 9.45 - j * 0.59, 0.51, 0.17 * (j + 1), buff)
  f.box(0, -25.5, 0, 12.46, 42, 15.7, brick, BRICK)
  f.box(0, -25.5, 15.62, 12.99, 42.72, 5.68, slate, SLATE, 0.11, 42.42)
  f.round(0, -46, 0, 6.88, 15.69, brick, 6.88, 10, BRICK)
  f.round(0, -46, 15.61, 7.07, 5.72, slate, 0.034, 10, SLATE)
  for (const s of sides) {
    f.box(s * 9.7, -25, 0, 8.57, 41.88, 9.46, brick, BRICK)
    f.box(s * 9.7, -25, 9.45, 8.98, 42.35, 4.2, slate, SLATE, 0.09, 42.35)
    const side = f.shift(14 * s, -25, (-s * pi) / 2)
    for (const y of [0.24, 2.55, 9.15]) side.box(0, 0, y, 41.94, 0.29, y < 1 ? 1.03 : 0.23, buff)
    for (let j = -3; j <= 3; j++) {
      const x = 5.97 * j
      side.box(x, 0, 8.77, 5.87, 0.41, 3.58, brick, BRICK, 0.036, 0.41)
      for (const t of sides) {
        beam(side, [x + 2.94 * t, 9.18, 0.23], [x, 12.66, 0.23], 0.31, chalk)
        lancet(side, x + t * 0.789, 0.26, 3.05, 1.24, 5.65, 0.125, chalk, glass)
        for (let k = 1; k < 6; k++) side.face(x + t * 0.789, 0.31, 3.05 + 0.81 * k, 1.19, 0.044, iron)
        side.box(x + t * 0.789, 0.29, 3.14, 0.053, 0.05, 5.03, buff)
      }
      lancet(side, x, 0.25, 8.4, 1.15, 1.81, 0.145, buff, glass)
      const g = side.shift(x, -7.71)
      for (let t of sides) lancet(g, t * 0.88, 0, 13.18, 1.42, 2.16, 0.19, chalk, glass)
    }
    for (let j = 0; j <= 7; j++) {
      const x = 5.97 * (j - 3.5)
      side.box(x, 0.26, 0.1, 0.83, 1.65, 8.46, brick, BRICK, 0.72, 0.89)
      for (let y of [1.26, 2.59, 6.1, 8.41]) side.box(x, 0.31, y, 0.93, 1.65 - y * 0.076, 0.23, chalk)
      side.box(x, 0.18, 8.65, 0.75, 0.98, 1.63, buff, 0, 0.08, 0.06)
    }
    const front = f.shift(s * 9.75, -4.01)
    front.box(0, 0, 9.45, 8.56, 0.26, 4.17, brick, BRICK, 0.03, 0.26)
    for (const t of sides) {
      beam(front, [0, 13.79, 0.17], [4.42 * t, 9.43, 0.17], 0.32, chalk)
      lancet(front, t * 1.012, 0.16, 2.86, 1.59, 6.61, 0.209, chalk, glass)
      front.box(t * 3.66, 0.33, 0.06, 0.769, 1.12, 9.82, brick, BRICK)
      front.box(t * 3.66, 0.33, 9.83, 0.96, 1.26, 1.51, buff, 0, 0.11, 0.12)
    }
  }
  // Belfry, clock dials, louvres and four stone-capped pinacles.
  f.box(0, -4.63, 0, 9.19, 9.38, 25.26, brick, BRICK)
  for (const y of [1.42, 8.27, 15.07, 17.96, 24.66, 25.24]) f.box(0, -4.63, y, 9.6, 9.8, 0.265, chalk)
  for (let k = 0; k < 4; k++) {
    const face = f.shift(0, -4.63, (k * pi) / 2)
    for (const s of sides) {
      lancet(face, 1.46 * s, 4.73, 18.61, 2.19, 5.64, 0.289, chalk, 0x171d20)
      for (let j = 0; j < 14; j++)
        face.face(s * 1.46, 4.806, 18.84 + j * 0.318, j > 12 ? 1.64 : 2.13, 0.151, 0x4f4943)
    }
    face.face(0, 4.76, 15.42, 2.34, 2.34, 0xffffff, CLOCK)
    face.box(4.32, 4.44, 0.08, 1.14, 1.22, 25.87, brick, BRICK)
    for (const y of [1.39, 5, 8.25, 12, 15.06, 18.1, 24.67, 25.67])
      face.box(4.32, 4.44, y, 1.27, 1.33, 0.224, chalk)
    face.round(4.32, 4.44, 25.89, 0.87, 4.57, slate, 0.02, 6, SLATE)
  }
  lancet(f, 0, 0.172, 0.71, 5.74, 7.25, 0.45, chalk, iron)
  lancet(f, 0, 0.271, 0.72, 4.74, 6.14, 0.33, buff, red)
  for (const s of sides) {
    f.box(s * 0.95, 0.48, 0.716, 1.81, 0.23, 3.74, 0x662617)
    lancet(f, s * 1.05, 0.153, 8.78, 1.72, 4.8, 0.205, chalk, glass)
    beam(f, [s * 3.76, 10, 0.687], [0, 14.79, 0.687], 0.29, chalk)
    for (let j = 0; j < 2; j++) f.box(s * (3.21 + j * 0.35), 0.361, 0.66, 0.24, 0.54, 5.16, cream)
  }
  f.box(0, -4.63, 25.43, 8.96, 9.03, 1.991, slate, SLATE, 6.63, 6.63)
  f.round(0, -4.63, 26.79, 4.24, 18.94, slate, 0.052, 8, SLATE)
  f.round(0, -4.63, 45.63, 0.153, 1.86, iron, 0.055, 7)
  f.box(0, -4.63, 46.92, 1.18, 0.116, 0.102, iron)
  for (let s of sides) {
    bench(f.shift(8.04 * s, 1.44))
    lamp(f, 13.2 * s, 1.4, 0.07, 6.2)
    travellers(f.shift(6.7 * s, 4), 4, 6.45, 2.38, 41 + s, 0.07, false)
  }
}

function mairie(b) {
  const f = street(b, [1860, 431], [1887, 437])
  f.box(0, -5.45, 0, 27.59, 10.9, 14.09, brick, BRICK)
  f.box(-7.37, -12.68, 0, 13.41, 7.52, 12.21, brick, BRICK)
  f.box(-7.37, -12.68, 12.21, 13.89, 8.18, 3.99, slate, SLATE, 10.28, 0.23)
  f.box(0, -5.45, 14.02, 28.52, 11.68, 3.64, slate, SLATE, 23.16, 0.24)
  for (const [y, h] of [
    [0.09, 1.03],
    [2.85, 0.23],
    [4.39, 0.49],
    [5.39, 0.19],
    [8.69, 0.27],
    [9.78, 0.29],
    [12.81, 0.19],
    [13.23, 0.39],
    [13.84, 0.56],
  ]) {
    f.box(0, -5.45, y, 27.96, 11.54, h, chalk, LIMESTONE)
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 3.79
    if (j !== 0) {
      for (const [y, h] of [
        [1.06, 2.34],
        [5.6, 2.67],
        [10.15, 2.64],
      ]) {
        sash(f, x, 0.073, y, 1.69, h, glass, red, 4, 4)
        if (y < 10) archHead(f, x, 0.075, y + h, 0.86, y < 3 ? 0.74 : 0.31, 0.226, chalk, iron)
        for (const s of sides) {
          f.box(x + s * 0.869, 0.17, y, 0.14, 0.278, h, red)
          f.box(x + s * 1.02, 0.208, y + h - 0.15, 0.27, 0.38, 0.27, chalk)
          f.box(x + s * 0.754, 0.23, y - 0.241, 0.228, 0.35, 0.248, buff)
        }
        f.box(x, 0.225, y - 0.16, 2.27, 0.468, 0.19, chalk)
        if (y > 5) {
          for (let i = -5; i <= 5; i++) f.face(x + 0.149 * i, 0.371, y, 0.031, 0.554, iron)
          f.box(x, 0.39, y + 0.55, 1.73, 0.057, 0.055, iron)
        }
      }
    }
    f.box(x, -0.069, 13.47, 0.396, 0.916, 0.431, buff)
    f.box(x, -0.117, 14.31, 0.613, 0.694, 0.51, buff)
    f.round(x, -0.117, 14.79, 0.277, 0.61, chalk, 0.063, 7)
  }
  for (let s of sides) {
    for (let j = 0; j < 19; j++)
      f.box(s * 13.457, 0.085, 0.38 + j * 0.682, j % 2 ? 0.754 : 0.519, 0.51, 0.593, chalk)
    for (let y of [0.75, 5.51, 10.03]) f.box(s * 2.216, 0.358, y, 0.39, 0.689, 3.53, chalk)
    for (let j = 0; j < 6; j++) f.box(s * (3.78 + j * 1.792), -0.05, 14.46, 1.59, 0.267, 0.254, chalk)
    for (let j = 0; j < 2; j++) {
      const x = s * (4.44 + j * 6.97)
      f.box(x, -4.97, 15.9, 0.96, 1.36, 2.66, brick, BRICK)
      f.box(x, -4.97, 18.45, 1.24, 1.56, 0.33, chalk)
    }
  }
  f.box(0, 0.118, 0.127, 4.35, 0.631, 13.955, brick, BRICK)
  for (const [y, h, rx, ry] of [
    [0.42, 3.1, 1.3, 0.78],
    [5.26, 2.6, 1.667, 1.56],
    [10.29, 2.62, 1.25, 0.34],
  ]) {
    sash(f, 0, 0.473, y, rx * 2, h, glass, red, 6, 5)
    archHead(f, 0, 0.476, y + h, rx, ry, 0.271, chalk, glass, 0.3)
    for (let s of sides) f.box(s * (rx + 0.139), 0.624, y, 0.236, 0.296, h, chalk)
    f.box(0, 0.623, y - 0.205, rx * 2 + 0.92, 0.449, 0.223, chalk)
    f.box(0, 0.581, y, 0.15, 0.147, h + ry, red)
  }
  for (let i = 0; i < 3; i++) f.box(0, 1.31 - i * 0.31, 0.104, 3.74, 0.46, 0.111 * (i + 1), buff)
  f.box(0, 0.798, 4.55, 4.76, 0.463, 0.607, 0x633127)
  fascia(f, 'fives', 0, 1.042, 4.59, 4.53, 0.53)
  f.box(0, 0.648, 13.44, 5.45, 0.874, 0.73, chalk)
  segmentalCornice(f, 0, 0.777, 14.13, 2.31, 5.29, 0.451, chalk, 0.83, buff)
  f.box(0, 1.164, 14.13, 1.19, 0.269, 1.66, red, 0, 1.53, 0.28)
  for (let j = 0; j < 3; j++) f.box((j - 1) * 0.396, 1.31, 14.56, 0.171, 0.086, 1.03, cream)
  beam(f, [0, 5.29, 1.06], [0, 9.32, 4.37], 0.067, iron)
  for (let j = 0; j < 3; j++)
    f.face((j + 0.5) * 0.705, 4.38, 8.02, 0.71, 1.37, [0x243e73, 0xefece1, 0xc3332b][j])
  travellers(f.shift(2, 2.06), 6, 21, 1.47, 811, 0.19, false)
  const p = new Frame(b, 1865, 482, 0.49)
  plaza(
    b,
    [
      [1872, 445],
      [1898, 457],
      [1895, 484],
      [1873, 511],
      [1833, 524],
    ],
    0.49,
    0.074,
    0xc3b5a6,
    FLAGS,
  )
  for (let j = -3; j <= 3; j++) tile(p, 1, j * 8, 0.081, 27, 0.37, buff, SETTS)
  const random = rng(70)
  for (let s of sides)
    for (let j = -1; j < 2; j++) {
      const x = s * 8.3,
        z = j * 16
      p.box(x, z, 0.08, 4.35, 5.43, 0.442, buff)
      tile(p, x, z, 0.53, 4.04, 5.14, 0x727649, SOIL)
      tree(p, x, z, 9.12 + random() * 3, random)
      bench(p.shift(x - s * 2.63, z, (s * pi) / 2))
    }
  for (let j = -1; j <= 1; j++) stall(p.shift(3, j * 5), random)
  travellers(p.shift(-2, 0), 22, 6.35, 51, 503, 0.097, false)
}
function caulier(b) {
  const f = new Frame(b, 1657, 54, 0.206),
    random = rng(230)
  tile(f, 0, 0, 0.107, 79, 39, 0xb4a899, SETTS)
  tile(f, 0, 0.14, 0.115, 68, 29, 0xc1b29e, FLAGS)
  for (let j = -4; j <= 4; j++) tile(f, 7.66 * j, 0, 0.126, 0.31, 33, buff, SETTS)
  for (const s of sides) {
    for (let j = 0; j < 7; j++) {
      const x = j * 9.52 - 28.56,
        z = 12.91 * s
      tile(f, x, z, 0.136, 2.35, 2.32, 0x675647, SOIL)
      tree(f, x, z, 6 + 3.57 * random(), random)
      if (j < 6) bench(f.shift(x + 4.76, z, s < 0 ? 0 : pi))
      if (j % 3 === 0) lamp(f, x + 2.33, z, 0.137, 6.8)
    }
    for (let i = 0; i < 5; i++)
      parked(
        f.shift(i * 5.69 + 4, 8.38 * s),
        [0x504748, 0xbfbbb5, 0x233958, 0xb3573b, 0x64655e][s > 0 ? i : 4 - i],
        0.13,
      )
  }
  const m = f.shift(-20, -3)
  m.box(0, 0, 0.135, 10.36, 5.36, 0.35, buff)
  for (let s of sides) {
    m.box(0, 2.5 * s, 0.435, 10, 0.27, 0.86, iron)
    for (let x = -4.5; x < 5; x += 2.25) m.box(x, 2.49 * s, 0.94, 0.108, 0.108, 2.79, iron)
    beam(m, [-5.46, 3.12, 2.74 * s], [5.46, 3.12, 2.74 * s], 0.188, iron)
    for (let j = 0; j < 6; j++)
      m.box(j * 1.96 - 4.9, s * 1.29, 3.16, 1.959, 2.69, 1.32, 0x8b9e9f, ROOFLIGHT, 1.959, 0.042)
  }
  m.box(0, 2.74, 2.59, 4.38, 0.23, 0.73, red)
  fascia(m, 'caulier', 0, 2.87, 2.69, 4.16, 0.53)
  m.round(6, 2.4, 0.097, 0.084, 4.06, iron)
  m.box(6, 2.4, 3.66, 1.26, 0.3, 1.26, 0xc32d21)
  fascia(m, 'metro', 6, 2.57, 3.75, 1.137, 1.1)
  travellers(f.shift(9, 0), 28, 41, 9, 527, 0.14, false)
  travellers(f.shift(-18, 6), 13, 19, 4.82, 528, 0.14, false)
}
export function fives(b) {
  notreDame(b)
  mairie(b)
  caulier(b)
  sidings(b, east)
}

const ochre = 0xd39830,
  steel = 0x354250,
  enamel = 0x8e382d
function factory(f, width, depth, high, count, colour, school = false) {
  f.box(0, -depth * 0.5, 0, width, depth, high, colour, BRICK)
  const pitch = width / count
  for (const s of sides) {
    const g = s > 0 ? f : f.shift(0, -depth, pi)
    for (const y of [0.16, 4.56, high - 0.59]) g.box(0, 0.041, y, width, 0.32, 0.425, buff)
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5 - count * 0.5) * pitch
      g.box(x - pitch / 2, 0.091, 0.15, 0.514, 0.572, high - 0.03, colour, BRICK)
      sash(g, x, 0.058, 0.45, pitch - 0.91, 4.07, glass, steel, 5, 4)
      sash(g, x, 0.058, 5.54, pitch - 1.32, high - 6.86, glass, steel, 6, 7)
      archHead(g, x, 0.061, high - 1.32, (pitch - 1.32) / 2, 0.62, 0.16, buff, 0x41535c, 0.2, 9)
      g.box(x, 0.157, 5.22, pitch - 0.87, 0.441, 0.27, buff)
    }
  }
  const spans = Math.round(depth / 19),
    span = depth / spans
  for (let i = 0; i < spans; i++) {
    const z = -(i + 0.5) * span
    f.box(
      0,
      z,
      high - 0.04,
      width + 0.47,
      span,
      3.15,
      school ? 0x719394 : 0x858889,
      ZINC,
      width + 0.45,
      0.128,
    )
    if (school) {
      for (const s of sides)
        for (let stripe = 0; stripe < 5; stripe++) {
          const at = (t) => [high + 3.151 - t * 3.19, z + s * t * span * 0.5]
          const [y0, v0] = at(0.04 + stripe * 0.2),
            [y1, v1] = at(0.131 + stripe * 0.2)
          f.b.quad(
            f.p(-width * 0.5, y0, v0),
            f.p(width * 0.5, y0, v0),
            f.p(width * 0.5, y1, v1),
            f.p(-width * 0.5, y1, v1),
            0x456889,
          )
        }
      for (const s of sides) {
        const start = -width * 0.5 + 9.26 + i * 4.36
        f.b.quad(
          f.p(start, high + 2.63, z + span * 0.09 * s),
          f.p(start + width * 0.338, high + 2.63, z + span * 0.09 * s),
          f.p(start + width * 0.338, high + 0.88, z + span * 0.37 * s),
          f.p(start, high + 0.88, z + span * 0.37 * s),
          0x243557,
          ROOFLIGHT,
          0,
          0,
          22,
          3,
        )
      }
    }
    f.box(0, z, high + 2.84, width - 3.94, 2.74, 0.946, 0xb9c8c8, ROOFLIGHT, width - 4.54, 1.84)
    for (let x = 3; x < width - 2; x += 5.98)
      f.box(x - width / 2, z, high + 2.83, 0.108, 2.79, 0.99, steel, 0, 0.108, 1.88)
    for (let s of sides) {
      const g = f.shift(s * width * 0.5, z, (-s * pi) / 2)
      g.box(0, 0.09, high - 0.29, span, 0.46, 3.55, colour, BRICK, 0.07, 0.46)
      for (let t of sides) beam(g, [t * span * 0.5, high, 0.311], [0, high + 3.34, 0.311], 0.25, steel)
      for (let j = -1; j <= 1; j++) {
        const u = j * span * 0.31
        g.box(u - span * 0.15, 0.048, 0.095, 0.488, 0.433, high + 0.11, colour, BRICK)
        for (let y of [1.12, high * 0.46, high * 0.765])
          sash(g, u, 0.12, y, span * 0.263, high * 0.212, glass, steel, 5, 5)
      }
    }
  }
}

// Open trusses spanning the former F7 hall. The centre stays clear for the walk-through.
function passage(f) {
  const half = 36.14,
    pitch = half / 6
  tile(f, 0, 0, 0.148, 2 * half, 18.57, 0xa69f96, FLAGS)
  for (let s of sides) {
    for (let z of [6.24, 7.76]) tile(f, 0, s * z, 0.157, half * 2, 0.17, 0x615957, SETTS)
    f.box(0, 8.41 * s, 7.88, 2 * half, 0.33, 0.889, enamel)
    f.box(0, 8.41 * s, 11.11, 2 * half, 0.49, 0.31, iron)
    f.box(0, 7.69 * s, 6.59, 2 * half, 0.46, 0.542, ochre)
    for (let j = -18; j <= 18; j++) {
      f.box(j * 2, 8.53 * s, 8.76, 0.112, 0.11, 2.39, steel)
      f.box(j * 2, 7.69 * s, 7.11, 0.071, 0.081, 0.91, ochre)
    }
    // Sloped glazed roof with a narrow metal ridge and long glazing bars.
    for (let k = 0; k < 7; k++) {
      const u = k / 7,
        v = (k + 1) / 7
      f.b.quad(
        f.p(-half, 14 - u * 2.72, s * u * 8.76),
        f.p(half, 14 - u * 2.72, s * u * 8.76),
        f.p(half, 14 - v * 2.72, s * v * 8.76),
        f.p(-half, 14 - v * 2.72, s * v * 8.76),
        0x97b4c3,
        ROOFLIGHT,
        0,
        0,
        35,
        1,
      )
      f.box(0, u * s * 8.76, 13.94 - u * 2.72, half * 2, 0.098, 0.152, cream)
    }
  }
  for (let j = -6; j <= 6; j++) {
    const x = j * pitch
    for (let s of sides) {
      const z = 8.34 * s
      f.box(x, z, 0.149, 0.955, 1.18, 0.64, buff)
      for (let t of sides) f.box(x + t * 0.327, z, 0.758, 0.134, 0.549, 10.6, steel)
      for (let i = 0; i < 12; i++) {
        const dx = i % 2 ? 0.32 : -0.32
        beam(f, [x + dx, 0.75 + i * 0.85, z], [x - dx, 1.6 + i * 0.85, z], 0.129, steel)
      }
      beam(f, [x, 11.26, z], [x, 13.95, 0], 0.19, cream)
      beam(f, [x, 10.63, z], [x, 10.63, 0], 0.137, cream)
      beam(f, [x, 7.95, z], [x, 10.61, s * 6.34], 0.189, steel)
      for (let i = 0; i < 5; i++) {
        const a = i * 0.2,
          b = a + 0.2
        beam(f, [x, 10.63, z * a], [x, 13.95 - 2.69 * b, z * b], 0.094, cream)
        beam(f, [x, 10.63, z * b], [x, 13.95 - 2.69 * b, z * b], 0.083, cream)
      }
      if (j < 6) {
        beam(f, [x, 8.79, z], [x + pitch, 11.12, z], 0.128, steel)
        beam(f, [x, 11.12, z], [x + pitch, 8.79, z], 0.128, steel)
        for (let k = 1; k <= 3; k++)
          beam(f, [x + (pitch * k) / 4, 11.32, s * 8.77], [x + (pitch * k) / 4, 14.022, 0], 0.071, steel)
      }
    }
    if (j % 2 === 0) {
      f.round(x, 0, 8.9, 0.034, 1.77, iron)
      f.round(x, 0, 8.74, 0.574, 0.31, iron, 0.226)
      f.round(x, 0, 8.693, 0.486, 0.052, cream)
    }
  }
  for (let s of sides) {
    const g = f.shift(s * half, 0, (-s * pi) / 2)
    g.box(0, 0.08, 9.02, 17.31, 0.31, 1.51, steel)
    fascia(g, 'international', 0, 0.247, 9.31, 13.67, 0.94)
  }
  for (let j = -5; j <= 5; j++) {
    const g = f.shift(j * pitch, 9.061, pi)
    g.box(0, -0.78, 0.13, pitch, 1.65, 6.35, steel)
    sash(g, 0, 0.064, 0.23, pitch - 0.337, 5.7, glass, ochre, 6, 4)
    g.box(0, 0.174, 3.19, 0.25, 0.23, 2.88, ochre)
    if (j === -2 || j === 3) {
      g.box(0, 0.379, 4.71, 8.36, 0.34, 1.084, enamel)
      fascia(g, 'chaud', 0, 0.572, 4.91, 7.71, 0.701)
    }
    const outer = f.shift(j * pitch, 10.754)
    sash(outer, 0, 0, 0.27, pitch - 0.38, 5.94, glass, ochre, 6, 5)
    for (let s of sides) {
      outer.box(s * pitch * 0.477, 0.045, 0.16, 0.241, 0.43, 6.14, iron)
      outer.box(s * 0.95, 0.05, 0.174, 0.097, 0.216, 3.16, ochre)
    }
    outer.box(0, 0.85, 3.49, pitch, 1.85, 0.235, enamel)
    outer.box(0, 0.183, 6.14, pitch, 0.442, 0.48, iron)
    if (j === -2 || j === 3) {
      outer.box(0, 0.24, 4.48, 8.49, 0.286, 1.42, enamel)
      fascia(outer, 'chaud', 0, 0.397, 4.68, 7.83, 1)
    }
    if (j % 2) bench(f.shift(j * pitch, -6.87))
  }
  travellers(f, 43, 68, 10.2, 504, 0.159, false)
}
export function cail(b) {
  const school = street(b, [2045, 1067], [2195, 1009]),
    random = rng(91)
  tile(school, 0, 31, 0.083, 191, 84, 0xb0a89c, SETTS)
  tile(school, -88, -13, 0.086, 13.63, 196, 0xbeb4a9, FLAGS)
  for (let i = -9; i <= 9; i++) tile(school, i * 9.6, 34, 0.091, 0.194, 74, 0x6b6661, SETTS)
  factory(school, school.w, 62, 12.73, 27, 0x9e5641, true)
  factory(school.shift(39.9, -62.14), 80.61, 68, 12.21, 14, 0x99523e, true)
  const end = school.shift(-80.69, -31, pi / 2)
  end.box(0, 0.449, 4.82, 20.07, 0.43, 1.52, 0x293441)
  fascia(end, 'lyceeCail', 0, 0.682, 4.928, 19.47, 1.31)
  end.box(0, 1.66, 4.36, 19.56, 3.25, 0.51, iron)
  const hall = street(b, [2077, 1142], [2224, 1087]).shift(0, 0, pi)
  factory(hall, 157.2, 43.88, 12.79, 24, 0xbb7657)
  passage(new Frame(b, 2083, 1066.5, -0.371))
  const square = new Frame(b, 2098, 1099, -0.371)
  square.round(33, -8, 0.11, 4.33, 8.96, 0x788991, 4.33, 40, ZINC)
  for (let h = 1; h < 9; h += 1.52) square.round(33, -8, h, 4.39, 0.083, steel, 4.39, 40)
  for (let j = -3; j <= 3; j++) {
    const x = j * 11.82
    square.box(x, 16, 0.094, 7.38, 3.41, 0.471, 0x886458)
    tile(square, x, 16, 0.569, 7.07, 3.15, 0x707749, SOIL)
    tree(square, x, 16, 6.4 + 3.73 * random(), random)
    bench(square.shift(x, 13.75, pi))
    lamp(square, x + 4.41, 16, 0.09, 7.16)
    if (j < 2) {
      const g = square.shift(x, -6)
      g.round(0, 0, 0.087, 0.055, 3.41, iron)
      g.round(0, 0, 2.85, 2.77, 0.729, j % 2 ? 0xd8c7ae : enamel, 0.087, 8)
      for (const s of sides) {
        g.box(1.48 * s, 0, 0.14, 0.18, 0.18, 0.791, iron)
        g.box(1.48 * s, 0, 0.89, 1.71, 0.84, 0.104, buff)
        for (let t of sides) bench(g.shift(1.48 * s, t * 0.92, t > 0 ? pi : 0))
      }
    }
  }
  const sign = square.shift(-46, -2, pi / 2)
  sign.box(0, 0, 0.087, 8.76, 0.35, 1.83, enamel)
  fascia(sign, 'cail', 0, 0.196, 0.49, 8.52, 0.98)
  travellers(square.shift(-2, 4.8), 41, 74, 11, 171, 0.099, false)
  for (let j = 0; j < 7; j++) {
    if (j >= 2 && j <= 4) continue
    tree(end, 5.87 * j - 17.61, 6.59, 6 + 2.7 * random(), random)
    bench(end.shift(5.87 * j - 16.3, 6.66))
  }
}
