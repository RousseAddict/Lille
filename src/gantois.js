import { beam, BRICK, GRANITE, LIMESTONE, SLATE, CLAY, SOIL, FLAGS, CURTAIN } from './geometry.js'
import { street, dormer } from './downtown.js'
import { archHead, sash } from './stonework.js'
import { tile } from './paving.js'
import { garland, lily } from './carving.js'
import { fascia } from './signs.js'

const sides = [-1, 1],
  pi = Math.PI,
  iron = 0x363535,
  gold = 0xc1974b,
  brick = 0xa04431,
  ivory = 0xe2d7bf,
  slate = 0x4e555e,
  sand = 0xd2ae73

function gable(f, w, h, r, z, col) {
  f.b.tri(f.p(-w / 2, h, z), f.p(w / 2, h, z), f.p(0, h + r, z), col)
  for (let s of sides) beam(f, [(s * w) / 2, h, z], [0, h + r, z], 0.18, ivory, 0.341)
}

function streetWing(g, w, n, south) {
  g.box(0, -8.31, 0.052, w, 16.6, 9.44, brick, BRICK)
  g.box(0, -8.28, 9.47, w + 0.25, 16.84, 5.32, slate, SLATE, w - 3.15, 0.329)
  g.box(0, 0.054, 0.061, w, 0.26, 4.12, 0x716962, GRANITE)
  const dx = w / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      door = !south && j === 1
    for (let k = 0; k < 2; k++) {
      if (door) continue
      const y = k ? 5.31 : 1.08
      const width = dx * 0.637
      g.box(x, 0.118, y - 0.111, width + 0.27, 0.166, 2.79, k ? sand : 0x958575)
      sash(g, x, 0.229, y, width, 2.55, 0x434c50, iron, 3, 4)
      archHead(g, x, 0.239, y + 2.56, width / 2, 0.338, 0.135, k ? sand : 0xa2917b, iron, 0.133, 9)
      for (let i = -2; i <= 2; i++) g.face(x + i * width * 0.191, 0.321, y, 0.047, 2.61, iron)
    }
    if (!south && !door && j % 2 === 0) dormer(g.shift(x, -0.59), 0, 9.61, 1.91, false)
    if (door) {
      g.box(x, 0.21, 0.16, 3.48, 0.427, 2.92, sand)
      g.face(x, 0.449, 0.16, 2.72, 2.81, 0x57311d)
      archHead(g, x, 0.44, 2.89, 1.37, 0.66, 0.266, sand, 0x462d23)
      for (let t of sides) {
        g.box(x + t * 0.13, 0.524, 1.28, 0.113, 0.115, 0.737, gold)
        garland(g, x + t * 0.807, 0.46, 4.56, 0.89, 2.64, sand)
      }
      g.box(x, 0.367, 4.297, 2.26, 0.639, 0.26, sand)
      g.box(x, 0.276, 4.57, 1.19, 0.581, 2.14, sand)
      archHead(g, x, 0.569, 5.95, 0.446, 0.446, 0.137, gold, iron)
      lily(g, x, 5.42, 0.671, 0.494, ivory)
      gable(g.shift(x, 0.53), 2.43, 6.74, 1.09, 0.06, sand)
    }
  }
  for (let y of [4.21, 4.49, 8.84, 9.23]) g.box(0, 0.114, y, w + 0.156, 0.482, 0.158, sand)
  if (south) {
    for (let j = -1; j <= 1; j++) {
      const a = g.shift((j * w) / 3, 0.21)
      a.box(0, -2.93, 9.39, w / 3 - 0.18, 6.13, 3.94, slate, SLATE, 0.06, 5.44)
      gable(a, w / 3, 9.42, 4.14, 0.165, brick)
      for (let s of sides) {
        a.box(s * 0.734, 0.19, 9.62, 1.32, 0.209, 1.88, sand)
        sash(a, s * 0.734, 0.326, 9.78, 0.921, 1.567, iron, iron, 2, 2)
      }
      a.round(0, 0.237, 11.85, 0.216, 0.369, gold, 0.216, 9)
    }
    g.box(0, 0.936, 3.86, w, 2.31, 0.287, iron)
    g.box(0, 1.921, 4.078, 9.38, 0.26, 0.841, 0x39342f)
    fascia(g, 'gantois', 0, 2.073, 4.198, 8.76, 0.563)
    for (let i = -2; i <= 2; i++) g.round(i * w * 0.217, 1.86, 0.1, 0.066, 3.91, iron, 0.066, 7)
  }
  for (let s of sides) {
    const rear = g.shift((s * w) / 2, -8.31, (-s * pi) / 2)
    rear.box(0, 0.13, 4.17, 16.65, 0.29, 0.265, sand)
    for (let j = -2; j <= 2; j++)
      for (let y of [1.22, 5.48]) sash(rear, j * 3.32, 0.18, y, 1.63, 2.57, iron, sand, 3, 4)
    g.box(s * (w / 2 - 1.71), -8, 12.15, 1.26, 1.03, 5.22, brick, BRICK)
    g.box(s * (w / 2 - 1.71), -8, 17.35, 1.55, 1.23, 0.24, iron)
  }
}

function court(f, w, h, flat = false) {
  const n = Math.round(w / 3.51)
  f.box(0, -4.01, 0.085, w, 8.04, h, ivory, LIMESTONE)
  if (flat) f.box(0, -4, h, w, 8.26, 1.62, 0x778790, CURTAIN, w, 2.12)
  else f.box(0, -4, h, w + 0.27, 8.32, 3.48, 0xb06243, CLAY, w - 1.24, 0.15)
  for (let s of sides) {
    const g = f.shift(0, s === 1 ? 0 : -8.06, s === 1 ? 0 : pi)
    for (let j = 0; j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5)
      sash(g, x, 0.059, 0.17, 2.39, 3.47, iron, iron, 4, 5)
      archHead(g, x, 0.063, 3.65, 1.204, 0.891, 0.189, sand, iron, 0.191, 9)
      sash(g, x, 0.062, 5.52, 1.48, 2.066, iron, ivory, 3, 3)
      g.box(x, 0.108, 5.38, 1.89, 0.367, 0.149, sand)
      if (j % 2 === 1 && !flat) dormer(g.shift(x, -0.51), 0, h + 0.081, 1.47, false)
    }
  }
}

export function gantois(b) {
  const f = street(b, [342.1, 678], [333.7, 627.5])
  streetWing(f.shift(-16.68, 0), 17.84, 6, true)
  streetWing(f.shift(14.06, 0), 23.12, 7, false)
  const g = f.shift(-2.63, 0.357)
  g.box(0, -18.39, 0.092, 10.22, 36.71, 9.43, ivory, LIMESTONE)
  g.box(0, -18.39, 9.49, 10.67, 37.19, 7.15, slate, SLATE, 0.18, 36.81)
  gable(g, 10.51, 9.49, 7.15, 0.267, ivory)
  for (let s of sides) {
    const a = g.shift(0, s > 0 ? 0.262 : -36.92, s > 0 ? 0 : pi)
    sash(a, 0, 0.137, 4.47, 5.27, 4.312, 0x39484c, iron, 7, 6)
    archHead(a, 0, 0.151, 8.78, 2.649, 3.63, 0.313, sand, iron)
    archHead(a, 0, 0.154, 2.051, 1.67, 1.59, 0.293, gold, iron)
    a.face(0, 0.24, 0.138, 3.32, 1.94, 0x56341d)
    a.box(0, 0.117, 13.89, 0.121, 0.154, 1.72, iron)
    a.box(0, 0.117, 14.27, 1.24, 0.154, 0.118, iron)
  }
  const spire = g.shift(0, -5)
  spire.round(0, 0, 15.59, 1.12, 3.2, iron, 0.86, 8)
  spire.round(0, 0, 18.79, 1.22, 5.01, slate, 0.052, 8, SLATE)
  spire.round(0, 0, 23.79, 0.09, 1.18, gold, 0.06, 7)
  court(f.shift(0, -56.43, pi), 49.4, 9.37)
  court(f.shift(21.68, -38.43, -pi / 2), 47.1, 9.45)
  court(f.shift(-21.42, -38.33, pi / 2), 47.2, 9.31)
  court(f.shift(0, -36.08), 36.68, 9.23)
  court(f.shift(0, -44.23, pi / 2), 17.66, 8.81)
  court(f.shift(-15.61, -18.54), 17.35, 9.81, true)
  tile(f, 0, -35, 0.105, 49.6, 51.67, 0xb4a795, FLAGS)
  for (let x of [-10, 11])
    for (let z of [-30.1, -49.71]) {
      f.box(x, z, 0.123, 9.11, 6.4, 0.33, 0x455932)
      tile(f, x, z, 0.467, 8.19, 5.41, 0x638238, SOIL)
    }
}
