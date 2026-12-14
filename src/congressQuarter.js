import { Frame, CURTAIN, FLAGS, PANE, SOIL, TREE, rng, tint } from './geometry.js'
import { street } from './downtown.js'
import { fascia } from './signs.js'
import { tree, bench } from './promenades.js'
import { travellers, lamp } from './street.js'
import { tile } from './paving.js'
import { parked } from './streetsWest.js'
import { sauveurChurch } from './sauveurChurch.js'
import { congressPlots } from './congressPlots.js'
import { cap, pavilion } from './pavilions.js'

const white = 0xe3e4de,
  dark = 0x333e44
export function congressQuarter(b) {
  for (const lot of congressPlots) {
    if (lot[2] === 'saintSauveur') sauveurChurch(b, lot)
    else pavilion(b, lot)
  }
  const f = new Frame(b, 858, 506, -0.306)
  for (let s of [-1, 1]) {
    f.box(0, s * 25, 24.3, 11.3, 9.1, 2.46, 0x848989)
    f.box(0, s * 25, 26.76, 12.4, 10.2, 0.25, white)
    for (let i = 0; i < 3; i++) f.box(3.1 * (i - 1), s * 25, 27.01, 2.2, 3.8, 0.76, dark)
  }
  tile(f, 0, 0, 0.084, 58, 108, 0xb4b2a5, FLAGS)
  tile(f, 16, 0, 0.102, 18, 34, 0xbab4ab, FLAGS)
  const r = rng(1981)
  for (const side of [-1, 1]) {
    const parking = f.shift(0, side * 40.6)
    tile(parking, 0, 0, 0.098, 53, 14, 0x82817f, FLAGS)
    for (let k = 0; k < 6; k++) {
      const x = side * (10.9 + 2.65 * k)
      tile(parking, x - 1.31, side * 3, 0.123, 0.11, 5.2, white)
      if (k !== 3)
        parked(
          parking.shift(x, side * 3, Math.PI / 2),
          [0xd4d7d8, 0x576571, 0x434852, 0x913c32][k % 4],
          0.128,
        )
    }
    for (let i = 0; i < 4; i++) tree(parking, -side * (11 + 4 * i), 0, r() * 3 + 6, r)
  }
  tile(f, 25, 0, 0.121, 6, 29, 0x747e4d, SOIL)
  for (let i = -2; i <= 2; i++) tree(f, 25, i * 6, 6 + r() * 2, r)
  const g = f.shift(7.8, 0, -Math.PI / 2)
  g.box(0, 2, 3.64, 10.66, 5.5, 0.35, dark)
  for (const x of [-4.8, 4.8]) g.round(x, 4, 0, 0.17, 3.64, white, 0.17, 12)
  travellers(g.shift(0, 6.2), 8, 13, 4, 224, 0.09, false)
  const region = new Frame(b, 1005.1, 669.8, -0.303).shift(47, 90, Math.PI)
  region.box(0, 0.57, 5.66, 21, 0.39, 1.81, 0x126391)
  fascia(region, 'region', 0, 0.78, 5.84, 19, 1.38)
  for (let i = 0; i < 8; i++) {
    const x = 5 * i - 17.5
    region.round(x, 7, 0, 0.074, 10, white, 0.074, 8)
    region.face(x + 1.21, 7, 8, 2.42, 1.54, i % 3 === 1 ? 0x1d5294 : 0xe5e3d4)
  }
}

const plan = [
  [0, 0],
  [0, 53.6],
  [21, 53.6],
  [21, 29],
  [22, 26.5],
  [24, 24.5],
  [27, 23.5],
  [42, 23.5],
  [45, 25],
  [72.1, 53.1],
  [121, 53.1],
  [121, 0],
]
function gardenPlant(f, x, z, y, h, r) {
  const width = 0.46 * h,
    u = Math.floor(4 * r()),
    col = tint(0xcada97, 0.68 + 0.39 * r())
  for (const a of [0, Math.PI / 2]) {
    const g = f.shift(x, z, a)
    g.face(0, 0, y, width * 2, h, col, TREE, (u % 2) * 0.5, Math.floor(u / 2) * 0.5, 0.5, 0.5)
  }
}

// The garden steps down into the court. The outer screen continues past
// the planted decks while the inside edge has projecting balconies.
export function biotope(b) {
  const f = new Frame(b, 1005.1, 669.8, -0.303),
    r = rng(2020)
  const pts = plan.map(([x, z]) => {
    const [u, , v] = f.p(x, 0, z)
    return [u, v]
  })
  const h = 29.8
  cap(b, [pts], h, 0x849348, SOIL)
  for (let i = 0; i < pts.length; i++) {
    const g = street(b, pts[i], pts[(i + 1) % pts.length]),
      w = g.w,
      inner = i >= 2 && i < 9
    const n = Math.max(1, Math.round(w / 1.62))
    g.face(0, 0, 0, w, h, 0x456472, CURTAIN, 0, 0, n, 8)
    for (let j = 0; j < 8; j++) {
      const y = (h * (j + 1)) / 8
      g.box(0, inner ? 0.64 : 0.23, y - 0.33, w + 0.13, inner ? 2.02 : 0.84, 0.34, white)
      if (inner) {
        g.face(0, 1.6, y, w, 0.97, 0x7b959a, PANE)
        g.box(0, 1.6, y + 0.97, w, 0.08, 0.08, dark)
        for (let k = 0; k < n; k++)
          if (r() < 0.56) gardenPlant(g, w * ((k + 0.5) / n - 0.5), 1, y, 0.95 + r(), r)
      } else {
        for (let k = 0; k < n; k++)
          if ((k + 2 * j) % 4 < 2)
            g.face(
              w * ((k + 0.5) / n - 0.5),
              0.11,
              y - 3.73,
              (w / n) * 0.78,
              3.38,
              r() < 0.3 ? 0x97aeb1 : 0x708892,
              PANE,
            )
      }
    }
    for (let k = 0; k <= n; k++) {
      const x = w * (k / n - 0.5)
      if (!inner) g.box(x, 0.54, 0, 0.12, 0.55, h + 1.53, white)
      else g.box(x, 0.08, 0, 0.111, 0.16, h, dark)
    }
    if (!inner) {
      g.box(0, -0.75, h, w, 1.58, 0.47, white)
      g.face(0, 0.25, h, w, 1.38, 0x9cadab, PANE)
      g.box(0, 0.3, h + 1.38, w, 0.15, 0.12, white)
    }
  }
  tile(f, 62, 13, h + 0.09, 104, 3.34, 0xd5d2bb, FLAGS)
  tile(f, 10.2, 30, h + 0.096, 3, 35, 0xd5d2bb, FLAGS)
  tile(f, 94, 29, h + 0.098, 3, 35, 0xd5d2bb, FLAGS)
  for (const [x, z, w, d] of [
    [35, 7, 27, 6],
    [105, 36, 14, 18],
    [70, 18, 28, 5],
  ]) {
    f.box(x, z, h, w, d, 2.83, 0x718590, CURTAIN)
    f.box(x, z, h + 2.8, w + 1, d + 1, 0.3, white)
  }
  for (let i = 0; i < 255; i++) {
    const x = 3 + r() * 115,
      z = 3 + r() * 47
    if (
      (z > 19 && x > 17 && x < z + 26) ||
      Math.abs(z - 13) < 2.1 ||
      Math.abs(x - 94) < 2 ||
      Math.abs(x - 10) < 2
    )
      continue
    gardenPlant(f, x, z, h, 2.22 + 4.3 * r(), r)
  }
  const court = f.shift(36, 23.5)
  tile(court, 16, 24, 0.085, 64, 42, 0xb9beac, FLAGS)
  court.box(0, 2.05, 4.04, 14, 4.76, 0.31, white)
  court.box(0, 4.21, 4.35, 14, 0.32, 1.09, dark)
  fascia(court, 'biotope', 0, 4.39, 4.49, 13.1, 0.87)
  for (const x of [-6, 6]) court.round(x, 3.4, 0, 0.19, 4, white, 0.19, 12)
  tile(f, 58, 71, 0.1, 132, 35, 0xc9c4b7, FLAGS)
  for (let i = 0; i < 12; i++) {
    const x = i * 10 + 2
    bench(f.shift(x, 64))
    tree(f, x, 61, 7 + r() * 3, r)
    if (i % 2 === 0) lamp(f, x, 77, 0.1, 7.3)
  }
  travellers(court.shift(0, 13), 14, 19, 18, 362, 0.1, false)
  travellers(f.shift(51, 68), 24, 98, 10, 862, 0.12, false)
}
