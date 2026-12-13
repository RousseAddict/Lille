import { Frame, beam, rng, tint, ROAD, SOIL, FLAGS, SETTS, ARCS, ZINC, CURTAIN } from './geometry.js'
import { crosswalk } from './junctions.js'
import { tile, path, lights } from './paving.js'
import { travellers } from './street.js'
import { fascia } from './signs.js'
import { lanes, solferino } from './routes.js'

const sides = [-1, 1],
  pi = Math.PI,
  iron = 0x343434,
  ash = 0x968c83,
  red = 0xbf211c,
  beige = 0xdccdbb

export function bench(f) {
  for (let i = -2; i <= 2; i++) f.box(0, i * 0.108, 0.523, 2.12, 0.089, 0.061, 0x99613a)
  for (let s of sides) {
    f.box(s * 0.77, 0, 0.07, 0.081, 0.443, 0.45, iron)
    f.box(s * 0.77, -0.217, 0.51, 0.062, 0.086, 0.54, iron)
  }
  for (let y of [0.74, 0.9]) f.box(0, -0.218, y, 2.12, 0.079, 0.129, 0xa66a3b)
}
export function tree(f, x, z, h, r) {
  const [u, , v] = f.p(x, 0, z)
  f.b.tree(u, v, h, r)
}
function railing(f, length) {
  const n = Math.round(length / 0.156)
  for (let i = 0; i <= n; i++) {
    const x = (length * i) / n
    f.face(x, 0, 0.24, 0.041, 2.31, red)
    if (i % 16 === 0) f.box(x, 0, 0, 0.094, 0.13, 2.64, 0xab1d16)
  }
  for (let y of [0.16, 0.68, 1.86, 2.49]) f.box(length / 2, 0, y, length, 0.106, 0.093, red)
}
export function lebas(b) {
  const f = new Frame(b, 391, 1190, -0.022),
    random = rng(879)
  tile(f, 0, 10, 0.014, 106, 420, 0xb9ada0, SETTS)
  tile(f, 0, 10, 0.043, 68, 392, 0x708240, SOIL)
  for (let s of sides) {
    for (let x of [16, 30.4]) tile(f, s * x, 10, 0.059, 4.5, 391, 0xc5a882, SOIL)
    for (const z of [-186, 206]) {
      const g = f.shift(3.45 * s, z, s === -1 ? pi : 0)
      railing(g, 30.55)
      f.box(3.48 * s, z, 0.06, 0.45, 0.43, 3.11, red)
      if (z < 0 && s === -1) {
        f.box(-8, z - 0.12, 0.88, 7.44, 0.13, 1.27, red)
        fascia(f.shift(-8, z - 0.215, pi), 'parc', 0, 0, 1, 6.93, 1.01)
      }
    }
    for (let z = -186; z < 206; z += 49) {
      railing(f.shift(34 * s, z + 0.2, pi * 0.5), 43.38)
      for (let j = 0; j < 21; j++)
        f.box(
          33.17 * s,
          z + 1 + j * 2,
          0.064,
          1.34,
          2.14,
          0.79 + random() * 0.21,
          tint(0x465d24, 0.8 + 0.42 * random()),
          0,
          1.18,
          1.99,
        )
      for (let i = 0; i < 4; i++) {
        const a = z + 4 + i * 10.8
        for (let x of [9.47, 21, 26.15]) {
          if (s > 0 && a > 38 && a < 98 && x > 18) continue
          tree(f, s * x, a + random() * 1.2, 10 + random() * 8, random)
        }
        if (i % 2 === 0) {
          bench(f.shift(s * 4.01, a, (s * pi) / 2))
          const g = f.shift(s * 3.51, a + 4.9)
          g.box(0, 0, 0.06, 0.085, 0.098, 5.14, red)
          g.box(-0.36 * s, 0, 5.12, 0.87, 0.13, 0.11, red)
          g.box(-0.67 * s, 0, 5, 0.49, 0.26, 0.124, 0xf1e6c9)
        }
      }
      if (s < 0 || Math.abs(z + 14 + 38) > 15) tree(f, 37 * s, z + 14, 8 + random() * 5, random)
    }
  }
  tile(f, 0, 10, 0.092, 6.52, 406, 0xc0ae95, SETTS)
  for (let z = -140; z < 206; z += 49) {
    tile(f, 0, z, 0.085, 72, 4.46, 0xcdad89, SOIL)
    travellers(f.shift(0, z + 11), 4, 5, 17, 319 + z, 0.1, false)
  }
  for (let s of sides) tile(f, 3.25 * s, 10, 0.103, 0.22, 406, 0xd4cdbc, FLAGS)
  const g = f.shift(21, 77)
  tile(g, 0, 0, 0.106, 12.67, 26, 0xb7754f, SOIL)
  for (let j = -1; j <= 1; j++) {
    const tower = g.shift(j * 2.7, 6.1 * j)
    for (let x of sides) for (let z of sides) tower.box(x, z, 0, 0.13, 0.13, 3.45, red)
    tower.box(0, 0, 1.83, 2.31, 2.31, 0.16, 0xb07747)
    tower.box(0, 0, 3.45, 2.62, 2.62, 0.93, red, 0, 0.22, 0.22)
    beam(tower, [0, 1.96, 1], [0, 0.21, 4.14], 0.12, 0xb8bdbb, 1.23)
    for (let k = 1; k <= 9; k++) tower.box(0, -0.96, k * 0.202, 1.97, 0.078, 0.077, red)
  }
}
export function boulevard(b) {
  const random = rng(1314)
  for (let axis of solferino) {
    const { band, along } = path(b, axis)
    band(-3.43, 3.43, 0.18, 0x575355, ROAD)
    for (let s of sides) {
      band(s * 3.43, s * 12.24, 0.239, 0xbcb8ad, FLAGS)
      band(s * 3.43, s * 3.43, 0.18, ash, 0, 0.245)
      band(s * 3.43, s * 3.66, 0.25, beige, FLAGS)
      band(s * 5.29, s * 7.57, 0.258, 0x904d40, ROAD)
      band(s * 7.51, s * 7.84, 0.265, 0xd4d1c6, SETTS)
    }
    along((f, d, i) => {
      for (let x = 6; x < d - 6; x += 5.61) tile(f, x, 0, 0.198, 2.43, 0.114, 0xbfb8aa, FLAGS)
      if (d > 52) for (let j = -4; j <= 4; j++) tile(f, 8, j * 0.747, 0.204, 3.88, 0.354, 0xe3dbc5, FLAGS)
      for (let x = 17; x < d - 6; x += 14.35)
        for (const s of sides) {
          const [u, , v] = f.p(x, 0, s * 4.45)
          if (Math.hypot(u + 1046, v - 300) < 17) continue
          tile(f, x, s * 4.45, 0.259, 7.5, 1.56, 0x655039, SOIL)
          tree(f, x, s * 4.45, 4.73 + random() * 3.1, random)
          for (let k = -4; k <= 4; k++) {
            const h = 0.17 + random() * 0.317
            f.box(
              x + k * 0.77,
              s * 4.39,
              0.26,
              0.79,
              1.14,
              h,
              tint(0x5e702e, 0.73 + 0.52 * random()),
              0,
              0.54,
              0.74,
            )
          }
          if (random() < 0.44) lights(f, x + 5.1, s * 4.41)
        }
      if (d > 58) travellers(f.shift(d * 0.52, (i % 2 ? 1 : -1) * 8.79), 3, 14, 1.13, 518 + i, 0.25, false)
    })
  }
}
export function republicEdges(b) {
  const f = new Frame(b, -168.3, 640.5, -0.854),
    rnd = rng(334)
  tile(f, 0, 4, 0.004, 218, 337, 0xb1a28e, SETTS)
  for (const s of sides) {
    if (s < 0) {
      tile(f, 49 * s, -124, 0.043, 9, 95, 0x686465, ROAD)
      tile(f, 49 * s, 138, 0.044, 9, 64, 0x686465, ROAD)
      tile(f, 65 * s, -30, 0.033, 22, 243, 0xbeb198, FLAGS)
      for (let x of [44.5, 53.61]) tile(f, x * s, 5, 0.082, 0.354, 189, beige, FLAGS)
      for (let z = -77; z <= 103; z += 6) tile(f, 49 * s, z, 0.079, 0.119, 2.6, 0xd0c8b3, FLAGS)
      for (let z of [-70, 89])
        for (let j = -5; j <= 5; j++) tile(f, 49 * s + j * 0.74, z, 0.095, 0.369, 3.79, 0xddd6c6, FLAGS)
    }
    for (let z of [-61, -41, -22, 41, 59, 77]) {
      if (s < 0) tree(f, s * 56, z, 8.1 + rnd() * 4, rnd)
      bench(f.shift(s * 42, z, pi * 0.5 * s))
    }
    for (let j = 0; j < 17; j++) tile(f, s * 14, 5 + j * 9.5 - 77, 0.049, 15, 0.233, 0xd6c7ad, FLAGS)
  }
  // Place Richebé and Rue Gombert now use their surveyed perimeter segments.
  for (const [x, z, a, l] of [
    [-106, -4, 0, 111],
    [-106, 108, -0.7, 135],
    [145, 114, 0.956, 91],
  ]) {
    const g = f.shift(x, z, a)
    const points = [-l / 2, l / 2].map((t) => [g.x + t * g.c, g.z + t * g.s])
    b.roads?.push({ name: 'republique' + x + ',' + z, points, radii: [4.625, 4.89, ROAD], kerb: 0.081 })
    tile(g, 0, 0, 0.071, l, 9.25, 0x736f6b, ROAD)
    for (let s of sides) tile(g, 0, s * 4.75, 0.081, l, 0.279, beige, SETTS)
    for (let j = 4; j < l - 4; j += 6) tile(g, j - l * 0.5, 0, 0.084, 2.64, 0.14, beige, FLAGS)
  }
  // Carry both pedestrian paths over the southern access lane.
  tile(f, 0, 101, 0.108, 19, 10.6, 0x706c66, ROAD)
  for (const s of sides) crosswalk(f.shift(0, 101), s * 5.6, 5.3, 0.132, 3.66)
  const m = f.shift(0, -28)
  for (let i = 0; i < 40; i++) {
    const g = m.shift(0, 0, (i * pi) / 20)
    tile(g, 0, 22.89, 0.149, 0.12, 3.94, beige, FLAGS)
    if (i < 13 || i > 27) {
      g.box(0, -21.04, 2.23, 0.088, 0.084, 0.98, iron)
      if (i !== 12) for (let h of [2.62, 3.19]) beam(g, [0, h, -21.04], [3.292, h, -20.781], 0.061, iron)
    }
  }
  for (let i = 0; i < 48; i++) {
    const g = m.shift(0, 0, (i * pi) / 24)
    tile(g, 0, 6.21, 0.181, 0.051, 5.39, 0x998e7c, FLAGS)
    if (i % 3 === 0) tile(g, 0, 2.34, 0.185, 0.081, 2.31, 0x766b60, FLAGS)
  }
  terrace(f.shift(-62, 54, -pi / 2), 7, 0x8c2a22)
  terrace(f.shift(-62, -41, -pi / 2), 6, beige)
  const roof = f.shift(-83, 25)
  roof.box(0, 0, 19.5, 36, 27, 2.83, 0xb8b5b0, CURTAIN)
  roof.box(0, 0, 22.33, 37, 28, 0.43, 0xb7b7b3, ZINC)
  for (let i = -2; i <= 2; i++) {
    roof.box(i * 5, 2, 22.76, 3.57, 7, 1.04, 0x8d8983, ZINC)
    for (let j of [-1, 1]) roof.round(i * 5, 2 + 1.71 * j, 23.8, 1.31, 0.18, iron, 1.22, 12)
  }
}

export function terrace(f, n, shade) {
  for (let i = 0; i < n; i++) {
    const g = f.shift((i + 0.5 - n / 2) * 1.85, 0)
    g.round(0, 0, 0.081, 0.098, 0.72, iron, 0.063, 6)
    g.round(0, 0, 0.8, 0.419, 0.047, beige, 0.43, 12)
    for (let s of sides) {
      g.box(0, s * 0.621, 0.448, 0.407, 0.39, 0.057, 0x976441)
      for (let u of sides)
        for (let v of sides) g.box(u * 0.167, s * 0.621 + v * 0.164, 0.095, 0.042, 0.042, 0.36, iron)
      for (let k of [-1, 1]) {
        g.box(k * 0.177, s * 0.809, 0.488, 0.039, 0.041, 0.421, iron)
        g.box(0, s * 0.809, 0.776 + 0.067 * k, 0.41, 0.042, 0.101, shade)
      }
    }
    if (i % 3 === 1) {
      g.round(0, 0, 0.1, 0.046, 2.67, iron, 0.035, 6)
      g.round(0, 0, 2.49, 1.84, 0.49, shade, 0.13, 10)
      g.round(0, 0, 2.36, 1.84, 0.135, shade, 1.84, 10)
      for (let j = 0; j < 10; j++)
        beam(
          g,
          [0, 2.98, 0],
          [1.84 * Math.cos((j * pi) / 5), 2.49, 1.84 * Math.sin((j * pi) / 5)],
          0.024,
          0xa69881,
        )
    }
  }
}
function tub(f, rng) {
  f.round(0, 0, 0.06, 0.42, 0.57, 0x69442c, 0.53, 9)
  f.round(0, 0, 0.63, 0.53, 0.06, 0x322d26, 0.53, 9)
  for (let j = 0; j < 14; j++) {
    const x = (rng() - 0.5) * 0.79,
      z = (rng() - 0.5) * 0.79,
      h = 0.17 + rng() * 0.36
    f.box(x, z, 0.68, 0.28, 0.3, h, tint(0x475621, 0.7 + 0.7 * rng()), 0, 0.11, 0.13)
    f.box(x, z, 0.68 + h, 0.11, 0.09, 0.084, [0xa92031, 0xffdb8f, 0x982c6d][j % 3])
  }
}
export function oldTown(b) {
  const random = rng(613)
  const cathedral = new Frame(b, -53, -347, -0.606)
  tile(cathedral, 0, 2, 0.011, 172, 93, 0xa49786, SETTS)
  tile(cathedral, -66, 1, 0.03, 43, 51, 0xc1b29f, FLAGS)
  tile(cathedral, 9, 34, 0.049, 97, 19, 0x698141, SOIL)
  for (let s of sides) {
    for (let j = -6; j <= 6; j++) tile(cathedral, -66, 4 * j, 0.043, 37, 0.32, 0x8a8279, SETTS)
    terrace(cathedral.shift(-65, s * 20), 6, s === 1 ? 0xa43624 : beige)
    lights(cathedral, -56, s * 16)
  }
  for (let j = 0; j < 7; j++) {
    tree(cathedral, j * 12 - 35, 40, 8 + random() * 4, random)
    bench(cathedral.shift(j * 12 - 35, 23, pi))
  }
  for (let j = 0; j < 5; j++)
    cathedral.box(-53 + j * 0.46, 0, 0.05 + 0.138 * j, 5.8 - j * 0.92, 28 - j * 0.59, 0.138, 0xcabdac)
  travellers(cathedral.shift(-62, 0), 12, 10, 26, 301, 0.08, false)
  bettignies(b)
  for (let i = 0; i < 6; i++) {
    const g = new Frame(b, -24 + i * 4.12, -393 + i * 2.57)
    tub(g, random)
    if (i % 2 === 0) tree(g, 0, 0, 3.16 + random() * 1.5, random)
  }
  const square = new Frame(b, -141, -420, -0.71)
  tile(square, 0, 0, 0.139, 22, 18, 0xb3a28f, ARCS)
  for (const [name, points] of Object.entries(lanes)) {
    const wide = ['gand', 'chaussee', 'monnaie', 'angleterre'].includes(name),
      w = wide ? 2.24 : 1.41
    const { band, along } = path(b, points)
    const y = 0.074 + Object.keys(lanes).indexOf(name) * 0.006
    band(-w, w, y, wide ? 0x95887b : 0xb6a592, name === 'oignons' ? ARCS : SETTS)
    for (let s of sides) {
      band(s * w, s * (wide ? 7.29 : 4.93), y, 0xcabca9, wide ? FLAGS : SETTS)
      band(s * w, s * (w + 0.204), y + 0.008, 0x736961, SETTS)
    }
    along((f, d, i) => {
      if (wide)
        for (let x = 4; x < d - 2; x += 4.55)
          for (let s of sides) {
            f.round(x, s * (w + 0.39), y, 0.074, 0.91, iron, 0.064, 6)
            f.round(x, s * (w + 0.39), y + 0.9, 0.083, 0.083, 0xdeccb4, 0.063, 6)
          }
      if (d > 16) {
        const s = i % 2 ? 1 : -1
        lights(f, 6, s * (w + 0.79))
        if (name === 'gand' || name === 'chaussee') {
          terrace(f.shift(d * 0.6, -s * (w + 1.56)), 3, i % 3 ? 0x8b2d27 : beige)
          tub(f.shift(9, s * 3.43), random)
        }
        if (i % 2 === 0) travellers(f.shift(d / 2, 0), 2, d * 0.41, w, 891 + i, 0.12, false)
      }
    })
  }
  terrace(square.shift(1, 5.7), 4, 0x872d21)
  terrace(square.shift(4.82, -1, pi / 2), 3, beige)
  for (let [x, z] of [
    [-3.5, -2.77],
    [-4.41, 4.85],
    [4.5, 4.81],
    [5.31, -4.55],
    [-6.07, 1],
  ])
    tub(square.shift(x, z), random)
  travellers(square.shift(-1, 0), 5, 5.2, 4.33, 723, 0.14, false)
}

function bettignies(b) {
  const f = new Frame(b, 78, -355, 0.41)
  tile(f, 0, -3, 0.041, 52, 75, 0xb0a290, SETTS)
  tile(f, 0, 6, 0.052, 29, 26, 0xc2b5a7, ARCS)
  for (let i = -3; i <= 3; i++) {
    tile(f, i * 4, 2, 0.066, 0.19, 33, 0x827467, FLAGS)
    tile(f, 1, i * 5, 0.068, 28, 0.22, 0x827467, FLAGS)
  }
  const g = new Frame(b, 80, -351, 0.46)
  terrace(g, 5, 0x8d2e25)
  terrace(g.shift(0, 3.25), 5, beige)
  for (let s of sides) {
    lights(g, 5.24 * s, 1)
    bench(g.shift(s * 8.84, 6))
  }
  travellers(g.shift(1, 7), 7, 14, 3.38, 432, 0.1, false)
}
