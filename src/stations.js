import { tripostal, flandresEntrance, avenue, buisses } from './brandt.js'
import { travellers, lamp } from './street.js'
import { ShapeUtils, Vector2 } from 'three'
import {
  Batch,
  beam,
  Frame,
  tint,
  rng,
  CURTAIN,
  PANEL,
  LIMESTONE,
  PERFORATED,
  ROOFLIGHT,
  BALLAST,
  ZINC,
  ALUMINIUM,
} from './geometry.js'
import { sign } from './signs.js'

const pi = Math.PI
const sides = [-1, 1]
const iron = 0x394149,
  stone = 0xdbcdb6,
  cream = 0xf4ead6,
  cap = 0xa79887,
  silver = 0xbcc1c1,
  alloy = 0xe1e3df
const glass = 0xc3dfee,
  dark = 0x668191

function pediment(f, x, z, y, w, h) {
  const a = f.p(x - w / 2, y, z),
    b = f.p(x + w / 2, y, z),
    c = f.p(x, y + h, z)
  f.b.tri(a, b, c, stone, LIMESTONE, [0, 0], [w / 5, 0], [w / 10, h / 5])
  for (const s of sides) {
    beam(f, [x + (s * w) / 2, y, z + 0.04], [x, y + h, z + 0.04], 0.38, cream, 0.67)
    beam(f, [x + s * (w / 2 - 0.3), y - 0.11, z + 0.14], [x, y + h - 0.28, z + 0.14], 0.12, cap, 0.28)
  }
  f.box(x, z, y - 0.2, w + 0.3, 0.97, 0.27, cream)
}
function rosette(f, x, z, y, r, col) {
  const pos = (a, t) => f.p(x + t * Math.cos(a), y + t * Math.sin(a), z)
  for (let i = 0; i < 20; i++) {
    const a = (pi * i) / 10,
      b = a + pi / 10
    f.b.tri(pos(a, r), pos(b, r), pos(a, 0), col)
    f.b.quad(pos(a, r), pos(b, r), pos(b, r * 1.28), pos(a, r * 1.28), i < 10 ? cream : cap)
  }
}

function balustrade(f, z, y, w) {
  f.box(0, z, y, w, 0.45, 0.15, cap)
  f.box(0, z, y + 0.92, w + 0.18, 0.5, 0.15, stone)
  for (let x = -w / 2; x <= w / 2; x += 0.317) {
    f.box(x, z, y + 0.15, 0.094, 0.146, 0.77, iron)
    f.box(x, z, y + 0.17, 0.182, 0.192, 0.38, cap, 0, 0.11, 0.12)
  }
}

function arch(f, x, z, y, r, h, upper = false) {
  const glassColor = upper ? 0xc5e1f6 : 0x648195
  // Deep reveals and individual voussoirs around a semicircular fanlight.
  const pos = (angle, radius, depth) =>
    f.p(x + Math.cos(angle) * radius, y + h + Math.sin(angle) * radius, z + depth)
  f.face(x, z + 0.02, y, r * 2, h, glassColor, CURTAIN, 0, 0, upper ? 4 : 8, upper ? 3 : 6)
  for (let i = 0; i < 20; i++) {
    const a = (pi * i) / 20,
      b = a + pi / 20
    const pt = (t) => [Math.cos(t) * 2 + 2, Math.sin(t) * 2]
    f.b.tri(pos(a, r, 0.02), pos(b, r, 0.02), pos(0, 0, 0.02), glassColor, CURTAIN, pt(a), pt(b), [2, 0])
    f.b.quad(pos(a, r, 0.02), pos(b, r, 0.02), pos(b, r, 0.37), pos(a, r, 0.37), cap)
    f.b.quad(
      pos(a, r, 0.37),
      pos(b, r, 0.37),
      pos(b, r + 0.36, 0.37),
      pos(a, r + 0.36, 0.37),
      tint(stone, 1.03 - (i % 3) * 0.044),
    )
    f.b.quad(
      pos(a, r + 0.36, 0.4),
      pos(b, r + 0.36, 0.4),
      pos(b, r + 0.48, 0.4),
      pos(a, r + 0.48, 0.4),
      cream,
    )
  }
  for (const s of sides) {
    f.box(x + s * (r + 0.15), z + 0.18, y, 0.3, 0.39, h, stone, LIMESTONE)
    f.box(x + s * (r + 0.15), z + 0.2, y + h - 0.14, 0.61, 0.65, 0.22, cream)
  }
  f.box(x, z + 0.34, y + h + r - 0.16, 0.27, 0.4, 0.66, stone, 0, 0.46, 0.48)
  if (!upper) {
    f.box(x, z + 0.11, y + 3.03, 2 * r, 0.19, 0.33, 0x9a917f)
    for (let i = -2; i <= 2; i++) f.box(x + i * r * 0.46, z + 0.11, y, 0.087, 0.17, 3.05, 0xaca48f)
    f.face(x, z + 0.04, y, r * 1.92, 2.98, 0x485564, CURTAIN, 0, 0, 4, 1)
  }
}

function flandresFront(b) {
  const f = new Frame(b, 449.5, 65, 1.75)
  f.box(0, -7.5, 0, 61, 15, 9.35, stone, LIMESTONE)
  f.box(0, -7.5, 9.35, 61, 15, 0.62, 0x898785, ZINC)
  for (const i of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) {
    const x = Math.abs(i) === 4 ? Math.sign(i) * 24.84 : i * 5.62
    const z = Math.abs(i) === 4 ? 0.9 : 0
    if (z) f.box(x, 0.4, 0, 10.97, 1, 9.8, stone, LIMESTONE)
    arch(f, x, z, 0.04, 1.91, 5.28)
    for (const s of sides) {
      const t = x + s * 2.62
      f.box(t, z + 0.23, 0, 0.72, 0.63, 8.13, stone, LIMESTONE)
      f.box(t, z + 0.36, 0, 0.91, 0.68, 1.06, cap)
      for (const y of [1.06, 2.88, 3.1, 7.89]) f.box(t, z + 0.31, y, 0.93, 0.86, 0.18, cream)
    }
    if (z) {
      pediment(f, x, 1.21, 9.73, 11, 3.02)
      rosette(f, x, 1.29, 11.03, 0.56, 0x534c40)
      for (const s of sides) {
        rosette(f, x + s * 3.87, 1.01, 7, 0.47, cap)
        f.round(x + s * 2.58, 1.43, 3.16, 0.3, 4.72, cream, 0.235, 10)
      }
    }
  }
  for (const i of [-1.5, 1.5]) {
    for (const s of sides) {
      const start = [i * 5.62, 4.83, 0.7],
        tip = [i * 5.62 + s * 0.64, 6.47, 1.91]
      beam(f, start, tip, 0.047, iron)
      for (const [j, col] of [0x213a69, 0xfcf8f4, 0xc62e37].entries()) {
        const pt = (t, h) => f.p(tip[0] + s * (t * 0.31), tip[1] - h - t * 0.09, tip[2] + t * 0.07)
        b.quad(pt(j, 0), pt(j + 1, 0), pt(j + 1, 1.19), pt(j, 1.19), col)
      }
    }
  }
  for (const [y, w, d, c] of [
    [8.1, 61, 17.9, cap],
    [8.38, 61.5, 18, cream],
    [9.28, 61.5, 18, cap],
    [9.55, 61.68, 18.3, cream],
  ])
    f.box(0, -7.34, y, w, d, 0.23, c)
  f.box(0, -6.43, 9.77, 28.56, 13.55, 9.24, stone, LIMESTONE)
  for (let i = -2; i <= 2; i++) {
    const x = i * 5.62
    arch(f, x, 0.345, 10.3, 1.84, 4.41, true)
    if (Math.abs(i) === 2) {
      f.box(x, 0.56, 10.37, 3.64, 0.39, 5.62, stone, LIMESTONE)
      f.face(x, 0.77, 10.4, 1.99, 3.56, glass, CURTAIN, 0, 0, 2, 2)
      pediment(f, x, 0.93, 14.66, 3.52, 0.9)
    }
    for (const s of sides) rosette(f, x + s * 1.87, 0.79, 16.79, 0.231, cap)
  }
  for (let i = -2.5; i <= 2.5; i++) {
    const x = i * 5.62
    f.box(x, 0.63, 9.73, 0.78, 0.68, 7.65, stone, LIMESTONE)
    for (const y of [10.64, 12.32, 12.48, 17.19]) f.box(x, 0.71, y, 1.12, 0.96, 0.15, cream)
  }
  balustrade(f, 0.94, 9.77, 38.3)
  for (const y of [17.45, 18.44, 18.79, 19.01])
    f.box(0, -6.16, y, 29.41, 14.85, 0.18, y === 18.44 ? cap : cream)
  f.box(0, -6.5, 19.15, 28.45, 13.77, 2.73, 0xe8eced, ZINC, 20, 3.2)
  balustrade(f, 0.62, 19.12, 28.65)
  f.face(0, 0.48, 17.68, 17, 0.595, iron)
  sign(f, 0, 0, 0.51, 17.51, 12, 0.93)
  f.box(0, 0.87, 8.56, 12, 0.89, 0.72, 0x6b5f55)
  sign(f, 1, 0, 1.35, 8.31, 11.8, 1.21)
  // Clock pavilion
  f.box(0, -0.33, 19.1, 5.48, 3.6, 5.8, stone, LIMESTONE)
  for (const s of sides) {
    f.box(s * 2.33, 1.48, 19.1, 0.6, 0.62, 5.72, cream, LIMESTONE)
    for (const y of [19.97, 20.31, 24.3]) f.box(s * 2.33, 1.58, y, 0.9, 0.87, 0.17, stone)
  }
  f.box(0, 1.44, 20.19, 5.94, 0.91, 0.18, cream)
  rosette(f, 0, 1.53, 22.3, 1.52, cap)
  sign(f, 'clock', 0, 1.57, 20.94, 2.79, 2.79)
  pediment(f, 0, 1.46, 24.83, 6.05, 1.63)
  f.round(0, 1.53, 26.12, 0.37, 0.81, cap, 0.19, 9)
  // Side pavilions lead into the concourse.
  for (const s of sides) {
    const g = f.shift(30.5 * s, -9.6, (-s * pi) / 2)
    g.box(0, -4.5, 0, 19.2, 9, 13.2, stone, LIMESTONE)
    for (let x = -7.6; x <= 8; x += 3.8) {
      g.face(x, 0.03, 0.6, 2.32, 10.95, dark, CURTAIN, 0, 0, 3, 6)
      for (const y of [3.44, 7.38, 11.48]) g.box(x, 0.12, y, 2.9, 0.45, 0.56, cream)
    }
    g.box(0, -4.5, 12.79, 19.88, 9.9, 0.5, cream)
    g.box(0, -4.5, 13.29, 19.27, 9.4, 1.7, alloy, ZINC, 17, 4.4)
  }
  f.box(0, -24.5, 0, 52, 22.2, 10, 0x868383, PANEL)
  f.box(0, -24.5, 10, 21, 20, 3.7, 0x59606a, PANEL, 21, 0.3)
  for (let i = -2; i <= 2; i++) f.box(i * 4.1, -24.5, 13.69, 0.32, 0.8, 0.26, iron)

  for (let i = -8; i <= 8; i++) f.round(3.4 * i, 19, 0, 0.108, 0.79, iron, 0.11, 6)
  for (const s of sides) lamp(f, s * 19, 15, 0, 14)
  travellers(f.shift(0, 8), 116, 55, 12, 333)
  // Small yellow sculpture on the forecourt.
  const y = 0xffba0a
  f.round(-5.55, 7.2, 0, 1, 0.93, y, 1.19, 16)
  f.round(-5.55, 7.2, 0.93, 1.19, 1.38, y, 0.65, 16)
  f.round(-5.55, 7.2, 2.31, 0.64, 0.63, y, 0.83, 16)
  f.round(-5.55, 7.2, 2.94, 0.83, 0.66, y, 0.31, 16)
  for (const s of sides) beam(f, [-5.55 + s * 0.72, 2.12, 7.24], [-5.55 + s * 1.27, 0.54, 7.61], 0.55, y)
}

function train(f, x, z, n, band) {
  for (let i = 0; i < n; i++) {
    const u = x + i * 23.4
    f.box(u, z, 0.27, 22.4, 2.6, 0.77, iron)
    f.box(u, z, 0.94, 23, 2.92, 2.78, 0xd2d5d7)
    f.box(u, z, 3.72, 23, 2.92, 0.48, 0xb1b7bc, 0, 22.8, 1.91)
    f.box(u, z, 4.21, 5.34, 1.45, 0.25, 0x858889, PANEL)
    for (const s of sides) {
      f.face(u, z + s * 1.48, 1.83, 22, 1.34, 0x3d5065, CURTAIN, 0, 0, 12, 1)
      f.face(u, z + s * 1.48, 1.47, 22, 0.36, band)
      for (const t of sides) f.face(u + t * 9.34, z + s * 1.51, 1, 1.26, 2.48, band)
    }
  }
  const end = x + (n - 1) * 23.4 + 11.5
  f.box(end + 1.5, z, 1, 3, 2.89, 2.95, band, 0, 3, 2.2)
  f.box(end + 2.9, z, 1.6, 1.47, 2.72, 2.2, iron, 0, 0.42, 1.95)
  f.box(end + 3.3, z, 0.68, 2.8, 2.5, 1.64, band, 0, 2, 2.29)
}

function rails(f) {
  for (let i = 0; i < 8; i++) {
    const z = 31 - i * 14
    for (const side of [0, -4.5]) {
      const track = z + side,
        start = i >= 5 ? 84 : 36
      f.slab((start + 390) / 2, track, 0.071, 390 - start, 4.43, iron, BALLAST)
      for (const s of sides)
        f.box((start + 390) / 2, track + s * 0.73, 0.08, 390 - start, 0.113, 0.14, 0x96938e)
    }
    const length = 329 - (i % 3) * 21
    f.box(37 + length / 2, z - 9.25, 0, length, 4.86, 0.84, 0x888687)
    for (const s of sides) f.slab(37 + length / 2, z - 9.25 + s * 2.09, 0.88, length, 0.28, cream)
    if (i % 2) train(f, 112 + i * 7, z, 7, i === 1 ? 0xa93238 : 0x1d5287)
    if (i < 5) train(f, 100 + i * 8, z - 4.5, 6, 0x41648c)
  }
  for (let x = 182; x < 380; x += 39) {
    for (const z of [-73, -19, 32]) f.box(x, z, 0, 0.33, 0.38, 8.8, iron)
    for (const y of [8, 8.8]) f.box(x, -20.5, y, 0.21, 106, 0.18, iron)
    for (let j = 0; j < 35; j++) beam(f, [x, 8, -73 + j * 3], [x, 8.85, -71.5 + j * 3], 0.095, iron)
  }
  // Covered passage aligned to the Rue de Tournai approach.
  for (const side of sides) {
    const wall = f.shift(227 + side * 2.09, -20.4, (-side * pi) / 2)
    for (let j = 0; j < 39; j++) {
      const x = 3 * j - 57
      wall.face(x, 0, 9.28, 2.92, 2.57, 0x628192, CURTAIN, 0, 0, 2, 2)
      wall.box(x + 1.5, 0.066, 8.99, 0.123, 0.166, 3.31, iron)
      beam(wall, [x - 1.43, 9.07, 0.092], [x + 1.43, 12.22, 0.092], 0.094, silver)
    }
    for (const y of [9.09, 12.09]) wall.box(0, 0.13, y, 117, 0.21, 0.18, iron)
  }
  f.box(227, -20.4, 8.9, 4.15, 117, 3.36, silver, CURTAIN)
  f.box(227, -20.4, 12.23, 4.7, 118, 0.55, alloy, PANEL)
  for (let j = 0; j < 8; j++) f.box(227, 21.75 - j * 14, 0, 5, 3.86, 9, silver, PANEL)
}

function arcade(f, n) {
  const w = n * 4.12
  f.box(0, -4, 0, w, 8, 11.66, stone, LIMESTONE)
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) / 2) * 4.12
    arch(f, x, 0, 0, 1.41, 4.4)
    f.face(x, 0.02, 7.24, 2.62, 3.47, dark, CURTAIN, 0, 0, 3, 3)
    f.box(x - 1.95, 0.09, 6.88, 0.54, 0.51, 4.3, cream)
  }
  for (const y of [6.62, 10.98, 11.46]) f.box(0, -4, y, w + 0.32, 9.23, 0.32, cream)
  f.slab(0, -4, 11.8, w, 8, 0xa4a19d, ZINC)
}

function shed(b) {
  const f = new Frame(b, 486, 83, 0.378)
  rails(f)
  const height = (z) => 27.8 - Math.abs(z) * 0.25
  for (const s of sides) {
    const side = f.shift(84, s * 33.36, s > 0 ? 0 : pi)
    side.face(0, 0, 0, 168, 19.47, dark, CURTAIN, 0, 0, 85, 14)
    for (let j = -84; j <= 84; j += 5.25) side.box(j, 0.09, 0, 0.31, 0.49, 19.52, silver)
    for (const y of [8, 13, 18.93]) side.box(0, 0.15, y, 168, 0.55, 0.45, iron)
    const roof = (x, w, z, d, rise, color, kind) => {
      const point = (u, v) => f.p(u, height(v) + rise, v * s)
      b.quad(
        point(x, z),
        point(x + w, z),
        point(x + w, z + d),
        point(x, z + d),
        color,
        kind,
        0,
        0,
        w / (kind === ROOFLIGHT ? 0.69 : 5),
        d / (kind === ROOFLIGHT ? 2.15 : 5),
      )
    }
    roof(0, 168, 0, 33.85, 0, silver, PANEL)
    for (let j = 0; j < 15; j++) {
      const x = 10 + j * 9.96
      roof(x, 8.6, 3.41, 26.5, 0.18, 0x98a8b1, ROOFLIGHT)
      for (let k = 1; k <= 3; k++) roof(x, 8.6, 3.41 + k * 6.6, 0.098, 0.23, iron, 0)
      for (const u of [x - 0.05, x + 8.65])
        beam(f, [u, height(3.35) + 0.27, 3.35 * s], [u, height(30) + 0.27, 30 * s], 0.2, silver)
    }
    for (let j = 0; j <= 15; j++) {
      const x = 9.34 + j * 9.96
      beam(f, [x, 28.12, 0], [x, 19.68, 33.66 * s], 0.19, alloy)
    }
    f.box(84, s * 33.65, 19.21, 168.4, 0.64, 0.47, iron)
  }
  f.box(84, 0, 27.77, 168, 4.45, 0.55, silver, PANEL)
  for (const end of [0, 168]) {
    const g = f.shift(end, 0, end ? -pi / 2 : pi / 2)
    const sill = end ? 9 : 8
    if (!end) g.box(0, -0.9, 0, 66, 1.78, 9, iron)
    for (let i = -16; i < 16; i++) {
      const x = i * 2.08,
        u = x + 2.08
      const p = (x, y) => g.p(x, y, 0)
      b.quad(p(x, sill), p(u, sill), p(u, height(u)), p(x, height(x)), 0x9eb5c6, CURTAIN, i * 2, 0, 2, 10)
      g.box(x, 0.17, sill, 0.138, 0.41, height(x) - sill, alloy)
      if (end && i % 7 === 0) g.box(x, 0, 0, 0.49, 0.59, sill, iron)
    }
    for (const y of [sill, sill + 0.54, 14, 19.38]) g.box(0, 0.12, y, 67, 0.59, 0.19, silver)
    for (const s of sides) {
      beam(g, [0, 27.87, 0.23], [s * 33.6, 19.5, 0.23], 0.54, silver)
      for (let j = 0; j < 8; j++) {
        const x = j * 4.16
        beam(g, [s * x, 19.57, 0.26], [s * (x + 2.08), height(x + 2), 0.26], 0.17, alloy)
      }
    }
  }
  arcade(new Frame(b, 521, 52, 0.378 + pi), 13)
  arcade(new Frame(b, 554, 36, 1.949), 12)
  arcade(new Frame(b, 486, 136, 0.58), 12)
  arcade(new Frame(b, 543, 156, 0.378), 16)
  f.box(69, -54, 0, 13.5, 38, 10, alloy, ROOFLIGHT)
}

function waveHall(b) {
  const f = new Frame(b, 783, -339, 1.021)
  const roof = (z) => 14.8 + 4.8 * Math.cos((z * pi) / 52) ** 2
  for (const [start, end] of [
    [0, 89],
    [118, 294],
  ]) {
    const len = end - start,
      mid = (start + end) / 2
    for (const s of sides) {
      const g = f.shift(mid, 22.6 * s, s === 1 ? 0 : pi)
      g.face(0, 0, 0, len, 14.7, 0x80b3c0, CURTAIN, 0, 0, Math.round(len / 1.68), 8)
      for (let i = 0; i <= len; i += 5.5) {
        g.box(i - len / 2, 0.18, 0, 0.17, 0.35, 14.67, silver)
        beam(g, [i - len / 2, 0.1, 0.36], [i - len / 2, 14.4, 0.36], 0.088, iron)
      }
      for (const y of [1.17, 4.92, 8.67, 12.4, 14.6]) g.box(0, 0.2, y, len, 0.51, 0.16, alloy)
      g.box(0, 1, 14.27, len + 2, 4, 0.42, silver, PANEL)
      for (let i = 0; i < len; i += 11) {
        beam(g, [i - len / 2, 12.8, 0.27], [i - len / 2, 14.3, 2.5], 0.14, iron)
      }
    }
    for (let i = -13; i < 13; i++) {
      const z = i * 2,
        p = (x, v) => f.p(x, roof(v), v)
      b.quad(p(start, z), p(end, z), p(end, z + 2), p(start, z + 2), silver, PANEL, 0, z / 5, len / 5, 0.4)
      for (let j = 0; j <= Math.floor(len / 1.5); j++) {
        const x = start + j * 1.5
        b.quad(p(x, z), p(x, z + 2), f.p(x, roof(z + 2) + 0.155, z + 2), f.p(x, roof(z) + 0.155, z), alloy)
      }
    }
    for (const s of sides) {
      const g = f.shift(s === 1 ? end : start, 0, (-s * pi) / 2)
      for (let i = -13; i < 13; i++) {
        const z = i * 2,
          p = (x, y) => g.p(x, y, 0)
        if (i >= -11 && i < 11) {
          b.quad(
            p(z, 0),
            p(z + 2, 0),
            p(z + 2, roof(z + 2)),
            p(z, roof(z)),
            0x899eac,
            CURTAIN,
            i + 11,
            0,
            1,
            6,
          )
          g.box(z, 0.23, 0, 0.15, 0.61, roof(z), iron)
        }
        beam(g, [z, roof(z), 1], [z + 2, roof(z + 2), 1], 0.52, alloy, 3)
      }
      g.box(0, 0.44, 7.9, 27, 0.34, 2.49, 0x192337)
      sign(g, 2, -1.8, 0.72, 7.55, 21, 3.1)
      g.box(11, 0.68, 8.09, 3.13, 0.16, 2.07, 0xac1f63)
      sign(g, 6, 11, 0.81, 7.81, 3, 2.62)
      g.box(0, 1.23, 6.9, 33, 3, 0.38, silver, PANEL)
      for (let i = -3; i <= 3; i++) g.box(i * 3.25, 1.3, 0, 3.1, 2, 5.17, glass, CURTAIN)
    }
  }
  const g = f.shift(149, 23)
  g.box(0, 0.36, 8.82, 31, 0.61, 2.76, 0x183353)
  sign(g, 2, 0, 0.7, 8.5, 28, 3.42)
  g.box(0, 2, 7.95, 37, 4, 0.43, alloy, PANEL)
  for (let i = -4; i <= 4; i++) g.box(i * 3.61, 1.16, 0, 3.35, 2, 5.33, glass, CURTAIN)
  travellers(g.shift(0, 8), 64, 52, 12, 4921)
}

function plant(f, x, z, y, w, d, seed) {
  const r = rng(seed)
  f.box(x, z, y, w, d, 0.49, 0x686665, PANEL)
  for (const side of sides) {
    f.box(x + (side * w) / 2, z, y, 0.34, d, 1.37, silver)
    f.box(x, z + (side * d) / 2, y, w, 0.36, 1.42, silver)
  }
  for (let j = 0; j < Math.floor(w / 4); j++) {
    const u = x - w / 2 + 2.2 + j * 4
    f.box(u, z, y + 0.5, 2.88, d * 0.61, 1 + r() * 1.87, tint(silver, 0.76 + 0.26 * r()), PANEL)
  }
  f.box(x, z + d * 0.31, y + 1.33, w - 1, 0.68, 0.51, alloy)
}

// The asymmetric bridge volume and the upright have different plan sections.
function tourLille(b) {
  const f = new Frame(b, 866, -175, -0.55)
  f.box(-31, 0, 0, 8, 17, 24, 0x878786, PANEL)
  f.box(30, 0, 0, 11, 32, 24, 0x778086, PANEL)
  f.box(-33, 0, 0, 8.7, 14.4, 22.3, 0xbdd0d8, CURTAIN)
  f.box(1, 0, 21.62, 67, 15, 3.72, iron)
  f.slab(1, 0, 21.58, 67, 15, 0x242935)
  f.box(0, 0, 24.2, 73, 18, 1.5, silver, PANEL)
  const boot = [
    [-35, -9],
    [36, -16],
    [36, 16],
    [-35, 9],
  ]
  const shin = [
    [14, -14],
    [36, -16],
    [36, 16],
    [14, 14],
  ]
  const crown = [
    [19, -17],
    [36, -17],
    [36, 17],
    [19, 17],
  ]
  function level(base, top, y, h, floors) {
    const p = ([x, z], elev) => f.p(x, elev, z)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      const side = i % 2
      const cols = Math.floor(Math.hypot(base[i][0] - base[j][0], base[i][1] - base[j][1]) / 1.44)
      const mirrored = side && floors > 6
      b.quad(
        p(base[i], y),
        p(base[j], y),
        p(top[j], y + h),
        p(top[i], y + h),
        mirrored ? 0x9cd7d6 : 0xb1bec7,
        mirrored ? CURTAIN : PERFORATED,
        0,
        0,
        cols,
        floors,
      )
      beam(f, [base[i][0], y, base[i][1]], [top[i][0], y + h, top[i][1]], 0.28, silver)
    }
    b.quad(...top.map((a) => p(a, y + h)), 0xc1caca, PANEL, 0, 0, 9, 5)
    b.quad(...base.map((a) => p(a, y)), iron)
  }
  level(boot, boot, 25.6, 21.3, 5)
  level(shin, crown, 46.91, 54.2, 15)
  for (let i = 0; i <= 22; i++) {
    const offset = i / 22
    beam(f, [13.88, 46.94, -14 + offset * 28], [18.88, 101.1, -17 + offset * 34], 0.114, alloy)
  }
  for (let i = 0; i <= 15; i++) {
    const q = i / 15
    f.box(13.9 + 5 * q, 0, 46.94 + q * 54.2, 0.26, 28 + 6 * q, 0.146, silver)
  }
  plant(f, 27.5, 0, 101.11, 15, 31, 28)
  for (const z of [-4.3, 4.3]) f.box(-11, z, 46.93, 43, 0.27, 0.31, silver)
}

function lilleurope(b) {
  const f = new Frame(b, 932, -94, -0.55)
  for (const s of sides) {
    f.box(s * 27, 0, 0, 8, 20, 26, 0x94928e, PANEL)
    f.box(s * 28, 0, 1, 6.6, 20.5, 22, 0x5d829d, CURTAIN)
    const g = f.shift(0, 10 * s, s === 1 ? 0 : pi)
    for (let i = -15; i < 15; i++) {
      const x = i * 2,
        curve = (t) => 24.07 - 7.71 * (t / 30) ** 2
      const pt = (x, y) => g.p(x, y, 0)
      b.quad(pt(x, curve(x)), pt(x + 2, curve(x + 2)), pt(x + 2, 27), pt(x, 27), iron)
    }
  }
  f.box(0, 0, 24, 62, 20, 3.8, iron)
  f.slab(0, 0, 24, 62, 20, 0x272a36)
  for (const [y, floors, offset] of [
    [27, 10, 0],
    [65.46, 11, 1.3],
  ]) {
    const h = floors * 3.51
    f.box(offset, 0, y, 60, 19.9, h, 0x4a5461, PANEL)
    for (const s of sides) {
      const g = f.shift(offset, s * 10, s === 1 ? 0 : pi)
      g.face(0, 0, y, 60, h, 0xb5d6f6, CURTAIN, 0, 0, 40, floors)
      for (let i = 0; i <= floors; i++) {
        const v = y + 3.51 * i
        g.box(0, 0.46, v, 60.6, 1, 0.24, iron)
        g.box(0, 0.99, v + 0.08, 60.4, 0.23, 0.13, alloy)
        for (let j = 0; j <= 10; j++) g.box(j * 6 - 30, 0.64, v - 0.23, 0.12, 1.26, 0.42, silver)
      }
      for (let i = -5; i <= 5; i++) g.box(i * 6, 0.37, y, 0.16, 0.76, h, silver)
      const side = f.shift(offset + s * 30.12, 0, (-s * pi) / 2)
      side.face(0, 0, y, 19.9, h, glass, CURTAIN, 0, 0, 9, floors)
      for (const edge of sides) side.box(edge * 7.61, 0.04, y, 4.11, 1, h, 0xd9d0bb, PANEL)
    }
  }
  f.box(0, 0, 62, 57, 15.77, 3.52, 0x28323f)
  plant(f, 1.3, 0, 104.1, 56, 16, 872)
  for (let i = 0; i <= 10; i++) f.box(i * 6 - 28.7, 0, 104.16, 0.32, 21, 2.12, iron)
}

// Cut the roof along each change in slope so all the panel seams stay aligned.
function sheet(f, outline, elevation, col, kind, scale = 5) {
  const ring = outline.map(([x, z]) => new Vector2(x, z))
  const triangles = ShapeUtils.triangulateShape(ring, [])
  const pos = (i) => f.p(outline[i][0], elevation(...outline[i]), outline[i][1])
  const uv = (i) => outline[i].map((e) => e / scale)
  for (const [a, b, c] of triangles) f.b.tri(pos(a), pos(b), pos(c), col, kind, uv(a), uv(b), uv(c))
}
function wall(f, a, b, ya, yb, color, kind, spacing = 1.6) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const p = (v, y) => f.p(v[0], y, v[1])
  f.b.quad(p(a, 0), p(b, 0), p(b, yb), p(a, ya), color, kind, 0, 0, len / spacing, (ya + yb) / (spacing * 3))
}

function entrance(g, w) {
  g.box(0, 0.42, 0, w + 2, 1, 11.7, 0x202a32)
  g.face(0, 1, 0, w, 11.6, 0x788b93, CURTAIN, 0, 0, 16, 6)
  g.box(0, 1.92, 4.62, w + 1.5, 2.39, 0.62, alloy)
  for (const s of sides) g.box(s * (w / 2 + 0.2), 1.94, 0, 0.91, 2.4, 4.64, alloy)
  for (let i = -3; i <= 3; i++) g.box((i * w) / 7, 1.12, 0, 0.16, 0.52, 4.71, silver)
  sign(g, 3, 0, 1.34, 7.32, 17.8, 4.99)
  sign(g, 4, 0, 1.35, 5, 13, 3.16)
  travellers(g.shift(0, 7), 52, w * 1.57, 7.55, 76)
}

function shoppingCentre(b) {
  const f = new Frame(b, 613, -6, 0.376)
  const towers = [28, 89, 150, 211, 271]
  const edges = [
    [-48, -15],
    [-12, -71],
    [56, -170],
    [68, -164],
    [81, -181],
    [222, -181],
    [256, -155],
    [268, -173],
    [302, -147],
    [302, 0],
  ]
  const roof = (x, z) => (z < -153 ? 24 + (z + 153) * 0.393 : 24 - z * 0.005)
  const front = [[302, 0]]
  for (const x of [...towers].reverse()) {
    front.push(
      [x + 16, 0],
      [x + 16, -43],
      [x + 14, -48],
      [x + 9, -50],
      [x - 9, -50],
      [x - 14, -48],
      [x - 16, -43],
      [x - 16, 0],
    )
  }
  front.push([0, 0], [-23, -4], [-48, -15])
  for (const outline of [edges, front]) {
    for (let i = 1; i < outline.length; i++) {
      const p = outline[i - 1],
        q = outline[i]
      if ((outline === edges && i === 1) || (outline === front && i === front.length - 1)) continue
      wall(f, p, q, roof(...p), roof(...q), 0x728191, CURTAIN)
      beam(f, [p[0], roof(...p), p[1]], [q[0], roof(...q), q[1]], 0.8, silver)
      for (const y of [4.65, 9.31, 11.89]) beam(f, [p[0], y, p[1]], [q[0], y, q[1]], 0.22, iron)
    }
  }
  const joint = [44.33, -153],
    east = [291.07, -153]
  sheet(
    f,
    [edges[0], edges[1], joint, east, ...edges.slice(8, 9), ...front.slice(0, -1)],
    roof,
    0x989fa4,
    ALUMINIUM,
    8,
  )
  sheet(f, [joint, ...edges.slice(2, 8), east], roof, 0xb6bdc2, ALUMINIUM, 5)
  for (let i = 0; i < towers.length; i++) {
    const g = f.shift(towers[i], -20.6)
    const h = [51.7, 52.1, 51.2, 52.33, 52][i]
    g.box(0, 0, 0.1, 31.96, 41.1, 12.06, 0x475057, CURTAIN)
    g.box(0, 0, 12, 31.82, 41.36, 0.67, iron)
    for (const s of sides) {
      const face = g.shift(0, 20.7 * s, s > 0 ? 0 : pi)
      face.face(0, 0, 0, 25.6, h, 0x9fb3c7, CURTAIN, 0, 0, 16, 15)
      const flank = g.shift(12.8 * s, 0, (-s * pi) / 2)
      flank.face(0, 0, 0, 41.4, h, 0x627d92, CURTAIN, 0, 0, 23, 15)
      for (let j = -4; j <= 4; j++) face.box(j * 3.15, 0.25, 12.5, 0.19, 0.48, h - 12, silver)
      for (let j = -5; j <= 5; j++) flank.box(j * 4, 0.04, 12.5, 0.29, 0.51, h - 12, iron)
      for (let j = 1; j < 15; j++)
        face.box(0, 0.08, (h * j) / 15, 25.59, 0.62, 0.51, j % 3 ? 0x7e8b96 : 0xa5acb1)
      // Translucent-looking louvred screens round the rooftop plant.
      for (const [side, w] of [
        [face, 26],
        [flank, 41],
      ]) {
        for (let j = -w / 2; j <= w / 2; j += 2.05) side.box(j, 0, h, 0.16, 0.22, 5.93, iron)
        for (let j = 0; j < 14; j++) side.box(0, 0, h + 0.45 * j, w, 0.22, 0.17, 0x737879)
      }
    }
    plant(g, 0, 0, h, 25.65, 41, i + 8)
    g.box(0, 0, h + 0.74, 6.22, 22, 3.2, 0x5e6265, PANEL)
  }
  // Long glazed slab above the Corbusier frontage.
  const block = new Frame(b, 679.8, -101, -0.593)
  block.box(0, 0, 1, 112, 13.6, 40.4, 0x9bafbf, CURTAIN)
  plant(block, 0, 0, 41.41, 111.88, 13.51, 391)
  const random = rng(724)
  const palette = [0x9ebfbb, 0xbd824a, 0x838b4e, 0x416c85, 0x9c4847, 0xe0ba64]
  for (const s of sides) {
    const g = block.shift(0, s * 6.95, s < 0 ? pi : 0)
    g.face(0, 0, 0, 112, 41.4, 0x91b6c7, CURTAIN, 0, 0, 63, 12)
    for (let i = 0; i <= 12; i++) {
      g.box(0, 0.11, i * 3.45, 112.51, 0.41, 0.22, 0x8c999e)
      if (i === 12) continue
      for (let j = 0; j < 38; j++) {
        if (random() < 0.31)
          g.face(-54.5 + j * 2.947, 0.073, i * 3.45 + 0.35, 2.84, 1.45, palette[Math.floor(random() * 6)])
      }
    }
    for (let j = -4; j <= 4; j++) g.box(j * 13.82, 0.21, 0, 0.57, 0.57, 41.45, j % 2 ? 0x8e3e3d : silver)
  }
  const plaza = f.shift(151, -181, pi)
  plaza.box(0, 1.62, 12.29, 142, 3.77, 0.55, alloy)
  plaza.box(0, 3.54, 12.35, 142, 0.16, 0.23, 0xc64439)
  for (let j = -17; j <= 17; j++) {
    plaza.box(j * 4, 0.27, 0, 0.135, 0.45, 12.45, iron)
    beam(plaza, [j * 4, 10.2, 0.18], [j * 4, 12.5, 3.62], 0.13, iron)
  }
  entrance(plaza.shift(27, 0), 23)
  flandresEntrance(b, f)
  // Folded glass and metal return at the east end.
  const rim = [
    [222, -181],
    [256, -155],
    [268, -173],
    [302, -147],
    [302, -84],
    [222, -84],
  ]
  const slope = (x, z) => 30 - (z + 147) * 0.078
  sheet(f, rim, slope, 0xa4b0b9, ALUMINIUM)
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      c = rim[(i + 1) % rim.length]
    wall(f, a, c, slope(...a), slope(...c), 0x92a4af, CURTAIN)
  }
}

function bridge(b) {
  const f = new Frame(b, 560, -59, -0.608)
  const paint = [0xb7443b, 0xe1e1de, 0x434a5a, 0x2e3441, 0xbbbcbe, 0x475366]
  const height = (x) => Math.min(0.163 + x * 0.0598, 8.47, (380 - x) * 0.122)
  const points = [0, 139, 310, 380]
  for (let i = 0; i < 3; i++) {
    const a = points[i],
      c = points[i + 1],
      p = (x, z, h) => f.p(x, h + height(x), z)
    b.quad(p(a, 10, 0), p(c, 10, 0), p(c, -10, 0), p(a, -10, 0), 0x464751)
    for (const s of sides) {
      for (const [z, w, col] of [
        [8.21, 3.58, 0x908f8b],
        [6.34, 0.23, alloy],
        [0.1, 0.116, cream],
      ]) {
        b.quad(
          p(a, s * (z - w / 2), 0.05),
          p(c, s * (z - w / 2), 0.05),
          p(c, s * (z + w / 2), 0.05),
          p(a, s * (z + w / 2), 0.05),
          col,
        )
      }
      for (const h of [-0.58, 0.55, 1.08])
        beam(
          f,
          [a, height(a) + h, s * 9.95],
          [c, height(c) + h, s * 9.95],
          h < 0 ? 1.22 : 0.088,
          h < 0 ? 0x606772 : silver,
          0.3,
        )
    }
  }
  const random = rng(433)
  for (let x = 1; x < 378; x += 3.4) {
    for (const s of sides) {
      f.box(x, 9.92 * s, height(x), 0.14, 0.15, 1.11, silver)
      if (random() > 0.946 && x < 370) {
        const car = f.shift(x, s * (random() > 0.62 ? 4.8 : 1.61))
        const y = height(x),
          col = paint[Math.floor(random() * 6)]
        car.box(0, 0, y + 0.14, 4.26, 1.91, 0.89, col, 0, 4.48, 1.84)
        car.box(0, 0, y + 1.03, 3.29, 1.76, 0.57, iron, 0, 2.1, 1.49)
        car.box(0, 0, y + 1.6, 2.12, 1.5, 0.086, col)
      }
    }
  }
  for (let x = 9; x <= 370; x += 9) {
    for (const s of sides)
      beam(f, [x, height(x) + 0.07, s * 3.36], [x + 3, height(x + 3) + 0.07, s * 3.36], 0.05, cream, 0.154)
  }
  for (let x = 45; x <= 350; x += 27) {
    for (const s of sides) f.round(x, s * 6.79, 0, 0.75, height(x) - 0.34, cap, 1.5, 9)
    lamp(f, x, 7.04, height(x), 6.5)
  }
  const plaza = new Frame(b, 780, -175, 0.383)
  for (const [x, z] of [
    [3, -23],
    [26, -16],
    [46, -12],
    [57, -14],
    [-8, -3],
  ]) {
    const [u, , v] = plaza.p(x, 0, z)
    b.tree(u, v, 8 + random() * 3, random)
  }
  travellers(plaza, 68, 52, 17, 123)
  for (let i = 0; i < 4; i++) plaza.box(4, -8 + i * 0.59, 0, 28, 0.62, (4 - i) * 0.174, cap)
  for (let j = 0; j < 4; j++) {
    const g = plaza.shift(j * 2 - 6, -6, 0.9 * j)
    const h = [3.8, 5.72, 3.12, 4.21][j],
      col = [0xfdc13a, 0xe23839, 0xd94a74, 0xeaa636][j]
    g.round(0, 0, 0, 0.26, h, 0x509442, 0.155, 10)
    for (const s of sides) beam(g, [0, 0.57, 0], [1.12 * s, h * 0.66, 0.16], 0.33, 0x458d3b)
    g.round(0, 0, h - 0.14, 0.34, 1.42, col, 1.15, 12)
    g.round(0, 0, h + 1.28, 1.15, 0.53, col, 1.16, 12)
    for (let i = 0; i < 8; i++) {
      const a = g.shift(0, 0, (i * pi) / 4)
      a.round(0, 1, h + 1.82, 0.23, 0.44, col, 0.06, 6)
      a.face(0, 1.17, h + 1.45, 0.25, 0.26, cream)
    }
  }
}
// Infill between the angled train shed and the two perpendicular station wings.
function concourse(b) {
  const f = new Frame(b)
  const fillers = [
    [
      [459, 99],
      [469, 89],
      [479, 92],
      [475, 115],
      [502, 126],
      [500, 138],
      [452, 123],
    ],
    [
      [470, 38],
      [492, 41],
      [500, 50],
      [513, 49],
      [506, 58],
      [494, 57],
      [487, 81],
      [468, 74],
    ],
    [
      [496, 123],
      [571, 151],
      [565, 164],
      [537, 151],
      [506, 140],
      [502, 147],
    ],
  ]
  for (const outline of fillers) {
    for (let j = 0; j < outline.length; j++) {
      const a = outline[j],
        c = outline[(j + 1) % outline.length]
      wall(f, a, c, 10.91, 10.91, stone, LIMESTONE, 5)
      beam(f, [a[0], 10.6, a[1]], [c[0], 10.6, c[1]], 0.42, cream, 0.46)
    }
    sheet(f, outline, () => 10.91, 0xb0afae, ZINC)
  }
  for (const [x, z, a, n] of [
    [455.2, 112, 1.855, 5],
    [481, 39.46, 3.277, 4],
  ]) {
    const g = new Frame(b, x, z, a)
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * 4.1
      g.face(u, 0.45, 0.02, 3.05, 8.9, dark, CURTAIN, 0, 0, 4, 7)
      g.box(u + 1.95, 0.46, 0, 0.79, 0.77, 10.66, stone, LIMESTONE)
      for (const y of [5.1, 9.02]) g.box(u, 0.46, y, 4.1, 0.8, 0.42, cream)
    }
  }
  const flank = new Frame(b, 465, 131, 0.561)
  for (let i = -2; i <= 2; i++) {
    flank.face(1.46 * i, 0.7, 1.16, 1.21, 8.99, dark, CURTAIN, 0, 0, 2, 6)
    for (const y of [4.93, 9.99]) flank.box(1.46 * i, 0.69, y, 1.46, 0.56, 0.27, cream)
  }
  travellers(new Frame(b, 494, 13, 1.75), 78, 34, 26, 747)
  for (const [x, z] of [
    [463, 10],
    [494, 31],
    [513, 27],
    [535, 18],
    [534, -26],
    [568, -26],
  ])
    lamp(f, x, z)
}

function districtDetails(b) {
  const f = new Frame(b, 613, -6, 0.376)
  const r = rng(4274)
  // Metal rhythm on the station-facing edge, recessed storefronts, roof servicing.
  for (const x of [28, 89, 150, 211, 271]) {
    const g = f.shift(x, -20.6)
    for (let i = -3; i <= 3; i++) {
      for (const s of sides) {
        const v = i * 5.16
        g.box(7.58 * s, v, 54, 3.68, 4.18, 1.4, tint(silver, 0.57 + r() * 0.42), PANEL)
        for (const z of [-0.91, 0.91]) g.round(7.58 * s, v + z, 55.4, 0.79, 0.16, iron, 0.78, 10)
      }
    }
    for (const s of sides) g.box(5.03 * s, 0, 55, 1.08, 39, 0.72, 0x8a8784, PANEL)
  }
  for (let i = 0; i < 4; i++) {
    const g = f.shift(58.5 + 61 * i, 0)
    g.box(0, 0.29, 7.4, 29, 0.8, 11.88, 0x598098)
    g.face(0, 0.72, 7.4, 28.86, 11.8, 0x7096b0, CURTAIN, 0, 0, 17, 5)
    for (let j = 0; j <= 15; j++) g.box((j - 7.5) * 1.86, 0.81, 7.4, 0.08, 0.23, 11.92, silver)
    for (const y of [5, 7.31, 19.21]) g.box(0, 0.37, y, 29, 1.42, 0.47, silver)
    g.box(0, 0.32, 20.02, 29, 0.67, 3.72, 0x9ea7ab, PANEL)
    for (const s of sides) {
      g.box(s * 13.2, 0.72, 0, 0.77, 1.26, 6.88, alloy)
      g.box(s * 7.1, 1.43, 4.33, 14.2, 2.53, 0.34, i % 2 ? 0x98473d : cream)
    }
  }
  for (const z of [-148, -121, -94, -67]) {
    const x = -53 - z * 0.69
    f.box((x + 219) * 0.5, z, 23.97 - z * 0.005, 219 - x, 0.305, 0.3, 0x777c81)
  }
  for (let i = 0; i < 9; i++) {
    const x = 102 + i * 12
    f.box(x, -58, 24.31, 4.78, 1.26, 0.47, 0x838887, PANEL)
    f.box(x, -58, 24.78, 4.38, 1, 0.18, 0x3c4651)
  }
  // Transparent-looking staircase towers on the long glazed hotel block.
  const hotel = new Frame(b, 679.8, -101, -0.593)
  for (const s of sides) {
    const side = hotel.shift(s * 56.16, 0, (-s * pi) / 2)
    for (let j = 0; j < 7; j++) side.box(0, 0.2, 22.4 + j * 3.04, 13.8, 1.18, 0.44, alloy)
    side.box(0, 0.23, 40.11, 13.85, 1.34, 1.25, 0x9c372b)
  }
}

export function district() {
  return [
    flandresFront,
    shed,
    tripostal,
    avenue,
    buisses,
    concourse,
    waveHall,
    tourLille,
    lilleurope,
    shoppingCentre,
    bridge,
    districtDetails,
  ].map((draw) => {
    const batch = new Batch()
    draw(batch)
    const mesh = batch.finish()
    // The Corbusier bridge spans several detail cells in the station view.
    if (draw === bridge) mesh.preserveFaces = true
    return mesh
  })
}
