import { beam, CURTAIN, FLAGS, PANEL, ROAD, ZINC, rng } from './geometry.js'
import { street } from './downtown.js'
import { tile } from './paving.js'
import { parked } from './streetsWest.js'
import { lamp, travellers } from './street.js'
import { tree } from './promenades.js'
import { archHead } from './stonework.js'
import { fascia } from './signs.js'

const iron = 0x668480,
  mint = 0xcedecc,
  glass = 0x364347,
  zinc = 0xa4b1b5
const sides = [-1, 1]

// The nave, side aisles and lanterns continue through the full depth of the market.
function nave(f, x, w, h, main) {
  const d = 48.5,
    rise = main ? 2.4 : 1.6
  f.box(x, -d / 2, 0, w, d, h, 0xcac6b5, PANEL)
  f.box(x, -d / 2, h, w + 0.16, d + 0.62, rise, zinc, ZINC, 0.04, d + 0.62)
  if (!main) {
    f.box(x, -24, h + 0.95, 3.45, 40, 1.31, 0x526064, CURTAIN)
    f.box(x, -24, h + 2.26, 4.38, 40.5, 0.58, zinc, ZINC, 0.06, 40.5)
  }
  for (let j = 0; j <= 16; j++)
    for (let s of sides)
      beam(f, [x, h + rise + 0.054, -j * 3], [x + w * 0.5 * s, h + 0.06, -j * 3], 0.073, iron)
  const n = main ? 1 : 2
  for (let j = 0; j < n; j++) {
    const bay = w / n,
      u = x + bay * (j + 0.5 - n / 2),
      y = main ? 8.05 : 6.98
    f.face(u, 0.04, 0.12, bay, h - 0.12, glass)
    f.face(
      u,
      0.087,
      0.16,
      bay - 0.2,
      main ? 3.2 : 3.6,
      main ? 0x597383 : 0xdad1b5,
      main ? CURTAIN : PANEL,
      0,
      0,
      6,
      2,
    )
    f.face(u, 0.122, 3.78, bay - 0.2, y - 3.78, 0x2e3736, CURTAIN, 0, 0, 6, 2)
    archHead(f, u, 0.153, y, bay / 2 - 0.2, main ? 3.65 : 1.32, 0.136, mint, 0x283334, 0.19)
    for (let s of sides) {
      const col = u + s * (bay / 2 - 0.087)
      f.box(col, 0.19, 0.13, 0.194, 0.43, h - 0.12, mint)
      for (let height of [3.46, y - 0.14, h - 0.1]) f.box(col, 0.22, height, 0.35, 0.53, 0.14, iron)
      if (!main)
        for (let t = 0; t < 2; t++)
          beam(f, [col, 3.8 + t * 0.2, 0.187], [u, 5.23 + t * 0.2, 0.187], 0.065, mint)
    }
    if (!main) {
      f.box(u, 0.32, 3.52, bay, 0.68, 0.22, mint)
      for (let s of sides) {
        f.box(u + s * bay * 0.37, 0.34, 0.24, 0.16, 0.34, 3.16, iron)
        beam(f, [u + s * (bay / 2 - 0.11), 6.75, 0.28], [u + s * 1.36, 8.03, 0.28], 0.092, mint)
      }
      f.face(u, 0.18, 1.45, bay * 0.64, 1.36, 0x6c7976, CURTAIN, 0, 0, 4, 1)
      f.box(u, 0.28, 2.81, bay * 0.69, 0.51, 0.083, mint)
      f.box(u, 0.13, 0.12, bay - 0.16, 0.16, 0.35, 0x756f65)
    } else {
      for (let i = -6; i <= 6; i++) {
        const xx = i * 0.6
        f.box(
          xx,
          0.4,
          11.32 - xx * xx * 0.15,
          0.07,
          0.15,
          Math.max(0.2, h + rise - 11.32 - Math.abs(xx) * 0.6 + xx * xx * 0.15),
          mint,
        )
      }
      f.box(0, 0.25, 4.27, 7.6, 0.24, 1.92, 0x244d3c)
      fascia(f, 'match', 0, 0.385, 4.34, 6.6, 1.71)
      f.box(0, 0.61, 3.34, 7.9, 1.55, 0.21, iron)
      f.box(0, 0.3, 7.11, 7.42, 0.25, 0.66, iron)
      fascia(f, 'hallesCentrales', 0, 0.44, 7.2, 7.02, 0.46)
    }
  }
  for (let s of sides) beam(f, [x, h + rise, 0.36], [x + w * 0.5 * s, h, 0.36], 0.22, mint)
  f.box(x, 0.225, h - 0.16, w, 0.47, 0.17, mint)
}

function parking(f) {
  // Keep the 5 m frontage lane and its pavements continuous past the entrance.
  tile(f, 0, 5, 0.093, 58, 11, 0xbfae93, FLAGS)
  tile(f, 0, 22, 0.137, 60, 26, 0x605c56, ROAD)
  tile(f, -9, 40, 0.138, 40, 10.4, 0x655f58, ROAD)
  const random = rng(34396451),
    paint = 0xe6ddcc
  const cars = [0x494949, 0xbcb7ae, 0xb9c1cb, 0xb63c30, 0x233857, 0xe2ded2, 0x363735, 0x72787e]
  for (let [z, first, last] of [
    [16, -11, 10],
    [21, -10, 10],
    [32, -10, 9],
    [41, -10, 3],
  ]) {
    const dx = 2.58
    for (let j = first; j <= last; j++) {
      const x = j * dx
      tile(f, x, z, 0.156, 0.085, 4.85, paint, 0)
      if (j === last || j === -1 || j === 0 || random() < 0.38) continue
      parked(
        f.shift(x + dx / 2, z, Math.PI * (random() > 0.5 ? 0.5 : -0.5) + 0.06 * (random() - 0.5)),
        cars[Math.floor(random() * cars.length)],
        0.158,
      )
    }
    tile(
      f,
      ((first + last) * dx) / 2,
      z + (z === 16 || z === 32 ? 1 : -1) * 2.48,
      0.158,
      (last - first) * dx,
      0.082,
      paint,
      0,
    )
  }
  for (let j = 0; j <= 25; j++) tile(f, 0, 9.66 + j * 0.94, 0.167, 3.52, 0.42, paint, 0)
  for (let x of [-28.9, -12.9, 12.9, 28.9]) {
    lamp(f, x, 18.5, 0.14, 6.5)
    f.box(x, 18.5, 0.14, 0.58, 0.48, 0.27, 0x948c7f)
  }
  for (let j = -2; j <= 2; j++) tree(f, 14 + j * 5.2, 37.7, 8 + (j % 2), random)
  for (let s of sides)
    for (let j = 1; j <= 8; j++) f.round(s * j * 2.94, 2.08, 0.12, 0.096, 0.83, iron, 0.083, 7)
  travellers(f.shift(0, 1.22), 13, 17, 1.49, 928, 0.135, false)
}

export function hallesCentrales(b) {
  const f = street(b, [-679.8, 589.6], [-643.1, 545.3])
  const w = (f.w - 8) / 4
  // Four lower pavilions around the high central arch.
  for (let s of sides) {
    for (let j = 0; j < 2; j++) nave(f, s * (4 + w * (j + 0.5)), w, 8.54, false)
    const g = f.shift((s * f.w) / 2, -24.25, (-s * Math.PI) / 2)
    g.face(0, 0.057, 3.82, 48.4, 3.87, 0x55686e, CURTAIN, 0, 0, 34, 3)
    for (let j = -5; j <= 5; j++) {
      g.box(j * 4.38, 0.082, 0.16, 0.21, 0.46, 8.46, mint)
      g.face(j * 4.38, 0.087, 0.14, 4.11, 3.45, 0xa2aaa2, PANEL)
    }
    for (let y of [3.72, 7.73, 8.49]) g.box(0, 0.12, y, 48.6, 0.52, 0.21, iron)
  }
  nave(f, 0, 8, 11.04, true)
  parking(f)
}
