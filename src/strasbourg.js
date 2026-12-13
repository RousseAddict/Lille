import { Frame, BRICK, PANE, ZINC, FLAGS, SOIL, rng } from './geometry.js'
import { wing } from './concorde.js'
import { street } from './downtown.js'
import { tile } from './paving.js'
import { tree, bench } from './promenades.js'
import { travellers, lamp } from './street.js'
import { fascia } from './signs.js'
import { plaque } from './streetsWest.js'
import { sash } from './stonework.js'

const white = 0xe7e8e4,
  silver = 0xadbac2,
  charcoal = 0x323b43,
  glass = 0x557384,
  bronze = 0xa78259
function curtain(f, y, h) {
  const w = f.w,
    n = Math.ceil(w / 1.53)
  sash(f, 0, 0.043, y, w, h, glass, charcoal, n, 2)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    f.box(x - w / n / 2, 0.116, y, 0.071, 0.156, h, 0x515d64)
    if (i % 5 === 3) f.face(x, 0.079, y + h * 0.67, w / n - 0.12, 0.24 * h, silver)
  }
  f.box(0, 0.09, y + h - 0.27, w + 0.19, 0.35, 0.29, charcoal)
}

function offices(f, y, h) {
  const w = f.w,
    floors = Math.round(h / 3.58),
    dy = h / floors,
    n = Math.max(2, Math.round(w / 2.86))
  for (let j = 0; j < floors; j++) {
    const start = y + j * dy
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      const shade = (j * 7 + i * 3) % 19
      f.face(x, 0.068, start + 0.18, w / n - 0.06, dy - 0.36, shade < 5 ? 0x425564 : glass, PANE)
      if (shade < 6)
        f.face(
          x,
          0.079,
          start + dy * (0.44 + shade * 0.06),
          w / n - 0.4,
          dy * (0.48 - shade * 0.06),
          0x87969e,
        )
      f.face(x + 0.34, 0.092, start + 0.18, 0.07, dy - 0.35, charcoal)
      f.face(x, 0.104, start + dy - 0.87, w / n - 0.14, 0.067, charcoal)
    }
    f.box(0, 0.07, start, w + 0.38, 0.56, 0.201, white)
  }
  for (let i = 0; i <= n; i++) f.box(w * (i / n - 0.5), 0.15, y, 0.439, 0.52, h, white)
  f.box(0, 0.13, y + h - 0.117, w + 0.52, 0.65, 0.32, white)
}

function canopy(f, w, d, y) {
  for (let s of [-1, 1]) {
    for (let k = -2; k <= 2; k++) f.box((k * w) / 5, s * d * 0.41, y, 0.124, 0.124, 2.01, silver)
    f.box(0, s * d * 0.41, y + 1.87, w + 2.2, 0.16, 0.21, white)
  }
  const panels = Math.ceil(w / 1.7)
  for (let j = 0; j < 4; j++) {
    const z = ((j - 1.5) * (d + 2.42)) / 4
    f.box(0, z, y + 2, w + 3.12, 0.152, 0.192, silver)
    for (let i = 0; i < panels; i++)
      f.box(
        (w + 2.61) * ((i + 0.5) / panels - 0.5),
        z,
        y + 2.185,
        (w + 2.61) / panels - 0.069,
        (d + 2.42) / 4 - 0.05,
        0.089,
        0x354962,
      )
  }
}

function pavilion(f, x, z, w, d, floors) {
  const h = 3.58 * floors,
    top = 4.26 + h
  const g = wing(f, x, z, w, d, 0, 4.26, charcoal, curtain)
  wing(g, 0, 0, w + 0.38, d + 0.38, 4.26, h, white, offices)
  wing(g, 0, 0.8, w - 2.55, d - 3.2, top, 3.54, charcoal, curtain)
  g.box(0, 0.81, top + 3.51, w - 1.31, d - 2.07, 0.29, silver, ZINC)
  g.box(0, 0.94, top + 3.79, w * 0.56, d * 0.51, 1.51, 0x939996, ZINC)
  canopy(g, w - 2.1, d - 2, top + 3.8)
}

export function marianne(b) {
  // Five groups of paired wings. The lower galleries enclose alternating
  // courtyards, leaving the boulevard frontage and the roof line open.
  const f = new Frame(b, -840, 2135, 0.091),
    r = rng(721)
  tile(f, 158, 15, 0.126, 393, 53, 0xb6b4a7, FLAGS)
  const west = street(b, [-876, 2152], [-840, 2135])
  pavilion(west, 0, 8.69, west.w, 17.4, 5)
  pavilion(f, -13.2, 33.96, 43.5, 15.6, 5)
  wing(f, 11, 10.6, 23.3, 21.2, 0, 5.2, charcoal, curtain)
  f.box(11, -1, 4.45, 24.8, 3.2, 0.68, charcoal)
  const gate = f.shift(11, -2.63, Math.PI)
  fascia(gate, 'citeMarianne', 0, 0.06, 4.55, 16, 0.48)
  for (let k = -2; k <= 2; k++) gate.round(k * 5.83, -0.64, 0.106, 0.123, 4.39, white, 0.123, 10)
  for (const [a, c, z, levels] of [
    [23, 84, 0, 5],
    [109, 170, 1.1, 5],
    [190, 259, 8.9, 4],
    [271, 351, 9.3, 4],
  ]) {
    const width = 21,
      depth = 35 - z
    for (const x of [a + width / 2, c - width / 2]) pavilion(f, x, z + depth / 2, width, depth, levels)
    const x = (a + c) / 2,
      w = c - a - 2 * width
    wing(f, x, z + 5, w, 10, 0, levels === 5 ? 17.97 : 9.76, white, offices)
    wing(f, x, 33, w, 4, 0, 4.29, charcoal, curtain)
    tile(f, x, (z + 41) / 2, 0.161, w - 0.85, 19 - z, 0x758e50, SOIL)
    for (let i = 0; i < 6; i++) tree(f, x + (r() - 0.5) * (w - 4), z + 11.9 + r() * (16 - z), 5 + r() * 4, r)
  }
  for (const [x, w] of [
    [16, 14],
    [96.5, 25],
    [180, 20],
    [265, 12],
  ]) {
    wing(f, x, 20.6, w, 7.1, 0, 4.15, charcoal, curtain)
    tile(f, x, 7, 0.147, w - 0.66, 17.9, 0x71834a, SOIL)
    for (let k = -1; k <= 1; k++) tree(f, x + k * w * 0.24, 7 + r() * 5, 5 + r() * 3, r)
  }
  for (let x = 34; x < 345; x += 19.8) {
    const z = x < 178 ? -6.9 : -4.61
    if (x < 90 || x > 171) tree(f, x, z, 5.1 + r() * 2.66, r)
    if (x % 40 > 20) lamp(f, x + 6, z, 0.15, 6.4)
  }
  for (let i = 0; i < 3; i++) {
    const x = -6 - i * 6
    f.round(x, -4, 0.12, 0.1, 10.14, silver, 0.081, 9)
    for (let j = 0; j < 3; j++)
      f.face(x + 0.37 + j * 0.74, -4, 8.43, 0.743, 1.58, [0x173358, 0xf5f0de, 0xbe3430][j])
    bench(f.shift(x, -5.3, Math.PI))
  }
  travellers(f.shift(11, -6.85), 16, 21, 6, 346, 0.152, false)
}

function nursingHome(f, y, h) {
  const w = f.w,
    n = Math.max(2, Math.round(w / 3.07)),
    floors = Math.round(h / 3.24),
    dx = w / n,
    dy = h / floors
  f.box(0, 0.031, y, w, 0.168, h, h > 19 ? 0xe3dfd3 : 0xb37556, h > 19 ? 0 : BRICK)
  for (let k = 0; k < floors; k++) {
    const base = y + dy * k
    for (let i = 0; i < n; i++) {
      const x = dx * (i + 0.5) - w / 2
      const balcony = h > 19 || k === 0 || i % 6 === 3
      const width = balcony ? dx * 0.81 : dx * 0.52
      const bottom = base + (balcony ? 0.25 : 0.83)
      f.face(x, 0.125, bottom - 0.092, width + 0.23, base + dy - 0.16 - bottom, charcoal)
      sash(
        f,
        x,
        0.16,
        bottom,
        width,
        base + dy - 0.34 - bottom,
        (k + i) % 4 === 0 ? 0x798687 : 0x59707b,
        white,
        2,
        1,
      )
      if (!balcony) f.box(x, 0.204, bottom - 0.14, width + 0.24, 0.38, 0.135, white)
      else if (k > 0) {
        f.face(x, 0.55, base + 0.29, width + 0.22, 0.837, 0x718284, PANE)
        f.box(x, 0.554, base + 1.12, width + 0.31, 0.089, 0.068, silver)
      }
    }
    f.box(0, 0.229, base, w + 0.095, h > 19 ? 1.31 : 0.83, 0.223, h > 19 && k % 2 ? bronze : white)
  }
  f.box(0, 0.11, y + h - 0.29, w + 0.21, 0.71, 0.46, charcoal, ZINC)
}

export function saintAntoine(b) {
  // The two north-side plots include open gardens and an internal street.
  const f = new Frame(b, -838, 2096, 0.091),
    r = rng(511)
  tile(f, 82, -48, 0.072, 166, 99, 0xb5ab9f, FLAGS)
  const ranges = [
    [42, -7.51, 84, 13.17, 16.5],
    [17, -35, 13.5, 41.75, 16.45],
    [49, -57.61, 54, 12.78, 16.54],
    [81, -42.7, 10, 57.5, 16.4],
    [84, -85.5, 16, 28, 16.41],
    [102, -42, 32, 22, 12.76],
    [150.6, -41.62, 40.6, 21.32, 23.6],
    [158.2, -65.5, 14.6, 26.5, 20.48],
    [131.4, -85.5, 78.8, 14.3, 20.51],
    [122.7, -101.4, 16, 17, 23.6],
    [160, -110.3, 18.7, 35, 20.37],
    [149.7, -136.2, 40, 16.75, 23.5],
  ]
  for (const [x, z, w, d, h] of ranges) {
    const g = wing(f, x, z, w, d, 0, h, white, nursingHome)
    g.box(0, 0, h, w * 0.46, d * 0.53, 0.75, 0x929490, ZINC)
    for (let i = 0; i < 3; i++) g.box((i - 1) * w * 0.107, 0, h + 0.73, 1.23, 2.15, 0.79, white)
  }
  const historic = street(b, [-839.4, 2049.5], [-809.9, 2034])
  wing(historic, 0, 6.53, historic.w, 13.06, 0, 16.51, 0xa26346, nursingHome)
  const door = f.shift(23, -0.91)
  door.box(0, 0.83, 3.13, 10.5, 2.22, 0.72, charcoal)
  fascia(door, 'antoine', 0, 1.97, 3.21, 8.96, 0.53)
  plaque(door, 'strasbourgSud', -20, 0.31, 2.96, 2.12)
  for (const [x, z, w, d] of [
    [48, -32, 43, 31],
    [106, -16, 30, 24],
    [120, -62, 53, 15],
  ]) {
    tile(f, x, z, 0.099, w, d, 0x708947, SOIL)
    tile(f, x, z, 0.108, w, 1.9, 0xb4a78b, FLAGS)
    tile(f, x, z, 0.11, 2.45, d, 0xb4a78b, FLAGS)
    for (const s of [-1, 1])
      for (let i = -1; i <= 1; i++)
        tree(f, x + i * w * 0.33 + s * 2.75, z + s * d * 0.268, 4.6 + 3.13 * r(), r)
    bench(f.shift(x + 3, z - 1.45))
  }
  travellers(f.shift(32, 1.63), 9, 36, 1.55, 145, 0.153, false)
}
