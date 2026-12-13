import { Frame, BRICK, CURTAIN, FLAGS, PANEL, PANE, SOIL, ZINC, rng } from './geometry.js'
import { street } from './downtown.js'
import { plaza, tile } from './paving.js'
import { fascia } from './signs.js'
import { bench, tree } from './promenades.js'
import { travellers, lamp } from './street.js'

const ivory = 0xeee4cc,
  stone = 0xccc4b4,
  brick = 0x994c36,
  bronze = 0x3d4143
const glass = [0x677881, 0x445360, 0x83949a, 0x435462, 0x5a6d76]
const base = 4.3,
  pitch = 3.15,
  deck = base + 20 * pitch
const world = (f, x, z) => {
  const p = f.p(x, 0, z)
  return [p[0], p[2]]
}

// The perforated stair screens project in front of the darker stair landings.
function screen(g, x, w, top) {
  g.face(x, 0.05, 0, w, top, 0x4e4b43)
  for (let i = 0; i <= 6; i++) g.box(x + w * (i / 6 - 0.5), 0.24, 0, 0.146, 0.37, top, stone)
  for (let i = 0; i < top / 0.45; i++) g.face(x, 0.435, i * 0.45, w, i % 7 ? 0.122 : 0.24, ivory)
}
function bays(g, n, grilles = [], blind = false) {
  const w = g.w,
    dx = w / n
  g.face(0, 0.015, 0, w, deck, brick, BRICK, 0, 0, w / 5, deck / 5)
  for (let i = 0; i <= n; i++) {
    const x = dx * (i - n / 2)
    g.box(x, 0.227, 0, 0.47, 0.63, deck, ivory)
    if (i === n) continue
    const u = x + dx * 0.5
    if (grilles.includes(i)) {
      screen(g, u, dx - 0.4, deck)
      continue
    }
    if (blind) continue
    g.face(u, 0.071, 0.19, dx - 0.35, base - 0.45, 0x415559, CURTAIN, 0, 0, 3, 2)
    for (let k = 0; k < 20; k++) {
      const y = base + k * pitch + 1.14,
        gap = dx - 0.49
      g.face(u, 0.058, y - 0.095, gap, 1.84, stone)
      g.face(u, 0.096, y, gap - 0.13, 1.64, glass[(i * 11 + k * 7 + Math.floor((i * k) / 9)) % 5], PANE)
      for (let s of [-1, 1]) g.face(u + s * gap * 0.16, 0.138, y, 0.108, 1.64, ivory)
      g.box(u, 0.155, y - 0.18, gap + 0.07, 0.46, 0.16, ivory)
      if ((i * 23 + k * 3) % 17 === 2) g.face(u, 0.15, y + 0.89, gap - 0.15, 0.74, 0xb7b5a9)
    }
  }
  g.box(0, 0.405, base - 0.22, w, 0.54, 0.22, stone)
  g.box(0, 0.6, deck - 0.34, w + 0.65, 1.3, 0.34, ivory)
  if (blind) for (let k = 0; k < 19; k++) g.face(0, 0.09, base + k * pitch, w, 0.129, stone)
}

function crown(f) {
  f.box(-9, -9.8, deck, 18, 19.6, 6.95, brick, BRICK)
  for (let i = 0; i < 4; i++) {
    const g = f.shift(-9, -9.8, (i * Math.PI) / 2),
      w = i % 2 ? 19.6 : 18,
      d = i % 2 ? 9 : 9.8,
      n = 5
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5 - n / 2) * w) / n
      g.box(x - w / (2 * n), d + 0.18, deck, 0.43, 0.63, 6.96, ivory)
      g.face(x, d + 0.041, deck + 1.78, 0.95, 1, bronze)
      g.box(x, d + 0.12, deck + 1.68, 1.2, 0.27, 0.118, ivory)
      g.face(x, d + 0.045, deck + 4.88, w / n - 0.4, 1.74, 0x364956, CURTAIN, 0, 0, 3, 1)
    }
  }
  f.box(-9, -9.8, deck + 6.95, 21.2, 22.8, 0.45, stone, 0, 21.3, 22.9, 0x8e8981)
  f.box(-9, -9.8, deck + 7.4, 9.8, 7, 0.86, 0x85837f, ZINC)
  for (const [x, z, h] of [
    [-3, -5, 6.8],
    [-15, -15, 4.6],
    [-4, -17, 3.5],
  ]) {
    f.round(x, z, deck + 7.4, 0.086, h, bronze, 0.047, 8)
    f.round(x, z, deck + 7.4, 0.33, 0.58, bronze, 0.21, 8)
  }
}

// Two different curved volumes. The inner quadrant is set away from
// both wings. The small south vestibule meets the projecting entrance.
function rotundas(f) {
  const arc = (x, z, r, start, span, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = start + (span * i) / n
      return world(f, x + r * Math.cos(a), z + r * Math.sin(a))
    })
  const arcWall = (points, h, front) => {
    plaza(f.b, points, f.a, h, 0x918c81, ZINC)
    for (let i = 0; i < points.length; i++) {
      const g = street(f.b, points[(i + 1) % points.length], points[i]),
        w = g.w
      g.face(0, 0, 0, w, h, front ? brick : stone, front ? BRICK : PANEL, 0, 0, w / 5, h / 5)
      for (const y of [0.24, 5.48]) {
        g.face(
          0,
          0.057,
          y,
          w,
          3.85,
          front ? 0x536466 : 0x73868a,
          CURTAIN,
          0,
          0,
          Math.max(1, Math.round(w / 1.15)),
          3,
        )
        g.box(0, 0.115, y + 3.86, w + 0.06, 0.41, 0.23, stone)
      }
      g.box(w / 2, 0.122, 0, 0.245, 0.31, h, ivory)
      g.box(0, 0.197, h - 0.25, w + 0.13, 0.66, 0.38, ivory)
    }
  }
  arcWall([...arc(-19.8, -21.6, 39, Math.PI, Math.PI / 2, 24), world(f, -19.8, -21.6)], 11.2, false)
  f.box(-20, -20, 0, 9, 11, 11.26, stone, PANEL)
  f.round(-34, -36, 11.21, 6.62, 0.38, bronze, 6.62, 36)
  f.round(-34, -36, 11.58, 6.57, 0.97, 0x8dabb4, 2.4, 36, CURTAIN)
  arcWall(
    [...arc(-10.3, 9.37, 7.43, 0, Math.PI, 18), world(f, -17.73, -1.5), world(f, -2.87, -1.5)],
    10.2,
    true,
  )
  f.round(-10.3, 9.35, 4.4, 8.58, 0.38, ivory, 8.58, 48)
  f.box(-10.3, 16.8, 4.83, 11.4, 0.61, 1.32, bronze)
  fascia(f, 'oldCite', -10.3, 17.134, 5, 11.07, 0.99)
  for (let x of [-16, -4.6]) f.round(x, 14.31, 0, 0.225, 4.4, stone, 0.225, 12)
  for (let j = 0; j < 3; j++) f.box(-10.3, 16, 0.069 + 0.082 * j, 12 - j, 7.1 - j, 0.09, stone)
}

export function citeAdministrative(b) {
  const f = new Frame(b, 867.1, 371.7, -0.324),
    r = rng(1958)
  f.box(-6.23, -32.2, 0, 12.46, 64.4, deck, stone)
  f.box(-12.46, -0.75, 0, 0.48, 1.5, deck, stone)
  f.box(-38.73, -7.75, 0, 52.54, 12.5, deck, stone)
  f.box(-17.69, -17.95, 0, 10.6, 15, deck, stone)
  const wing = (x, z, u, v, ...args) => bays(street(b, world(f, x, z), world(f, u, v)), ...args)
  wing(0, 0, 0, -64.4, 18, [1, 2, 3, 17])
  wing(-65, -1.5, -12.46, -1.5, 15, [0])
  wing(-12.46, 0, 0, 0, 4, [3])
  wing(-12.46, -64.4, -12.46, -25.45, 11, [0])
  wing(-23, -14, -65, -14, 12, [11])
  wing(-23, -25.45, -23, -14, 3, [0, 1, 2])
  wing(-12.46, -25.45, -23, -25.45, 3, [0, 1, 2])
  wing(0, -64.4, -12.46, -64.4, 3, [1], true)
  wing(-65, -14, -65, -1.5, 3, [1], true)
  f.box(-6.2, -32.2, deck, 15.3, 67.1, 0.36, ivory, 0, 15.3, 67.1, 0x999993)
  f.box(-39.6, -7.76, deck, 53.84, 15.4, 0.36, ivory, 0, 53.84, 15.4, 0x999993)
  crown(f)
  rotundas(f)
  plaza(
    b,
    [
      [777, 380],
      [796, 343],
      [833, 300],
      [868, 303],
      [878, 364],
      [870, 415],
      [795, 405],
    ],
    0,
    0.085,
    0x848746,
    SOIL,
  )
  plaza(
    b,
    [
      [803, 389],
      [845, 365],
      [876, 369],
      [869, 415],
      [827, 411],
    ],
    f.a,
    0.109,
    0xc0b7a5,
    FLAGS,
  )
  tile(f, -30, 4, 0.117, 50, 4, 0xd8cebb, FLAGS)
  for (let j = 0; j < 8; j++) {
    const x = -60 + j * 5.1
    f.box(x, 8, 0.12, 4.87, 1.4, 1.04, 0x657037, SOIL)
    if (j % 2 === 0) tree(f, x, 10, 7 + r() * 3, r)
  }
  for (const [x, z] of [
    [793, 368],
    [790, 382],
    [799, 346],
    [810, 326],
    [826, 313],
    [850, 308],
    [864, 325],
    [872, 351],
  ])
    tree(new Frame(b), x, z, 8 + r() * 5, r)
  for (let j = 0; j < 2; j++) {
    lamp(f, -19 + j * 17, 20, 0.12, 5.62)
    bench(f.shift(-20 + j * 19, 17))
  }
  travellers(f.shift(-10, 22), 9, 12, 6, 1955, 0.12, false)
}
