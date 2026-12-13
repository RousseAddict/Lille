import { Frame, beam, rng, tint, FLAGS, PANEL, PANE, ZINC, SOIL } from './geometry.js'
import { plaza, tile } from './paving.js'
import { street } from './downtown.js'
import { lamp, travellers } from './street.js'
import { tree, bench } from './promenades.js'
import { fascia } from './signs.js'

const steel = 0x4c535b,
  silver = 0xb6bec2,
  concrete = 0xb1aba1,
  iron = 0x30343b
const pi = Math.PI
// All three halls share the same oval envelope. The local x axis points
// south-east along the rectilinear section facing Émile Dubuisson.
const arena = [
  [-17, -76],
  [-65, -69],
  [-80, -47],
  [-106, -45],
  [-124, -26],
  [-133, -17],
  [-139, -10],
  [-142, 3],
  [-138, 17],
  [-134, 25],
  [-127, 34],
  [-119, 41],
  [-108, 51],
  [-96, 58],
  [-82, 66],
  [-69, 71],
  [-64, 75],
  [-17, 75],
]
const halls = [
  [-17, 75],
  [31, 75],
  [64, 75],
  [80, 71],
  [94, 64],
  [104, 57],
  [122, 41],
  [129, 31],
  [134, 17],
  [134, -37],
  [127, -37],
  [105, -55],
  [80, -66],
  [62, -75],
  [40, -79],
  [0, -80],
  [-17, -76],
]

function plane(f, outline, y, col, mat) {
  const points = outline.map(([x, z]) => {
    const [u, , v] = f.p(x, 0, z)
    return [u, v]
  })
  plaza(f.b, points, f.a, y, col, mat)
}

function staircase(g, n, run, rise) {
  const h = rise / n
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? -1 : 1,
      y = 0.15 + h * i,
      z = i % 2 ? 1.24 : -1.24
    g.box(-s * (run / 2 + 1.23), 0, y - 0.226, 2.65, 5.2, 0.234, steel)
    g.box(-s * (run / 2 + 2.49), 0, y, 0.116, 5.14, 1.09, steel)
    g.box(-s * (run / 2 + 1.23), 2.52, y, 2.52, 0.113, 0.98, steel)
    const steps = Math.ceil(h / 0.174)
    for (let j = 0; j < steps; j++) {
      const x = s * run * ((j + 0.5) / steps - 0.5)
      g.box(x, z, y + (h * j) / steps, run / steps + 0.012, 2.34, 0.129, 0x757a7b)
      if (j % 3 === 0) g.box(x, z + 1.15, y + (h * j) / steps, 0.061, 0.061, 1.13, silver)
    }
    for (const t of [-1.16, 1.16]) {
      for (const level of [0.29, 0.71, 1.11])
        beam(g, [(-s * run) / 2, y + level, z + t], [(s * run) / 2, y + h + level, z + t], 0.056, silver)
      beam(g, [(-s * run) / 2, y - 0.11, z + t], [(s * run) / 2, y + h - 0.11, z + t], 0.31, steel, 0.182)
    }
  }
  for (const s of [-1, 1])
    for (const v of [-2.48, 2.48]) g.box(s * (run / 2 + 0.31), v, 0, 0.23, 0.23, rise + 1.36, steel)
  g.box((n % 2 ? 1 : -1) * (run / 2 + 1.23), 0, rise - 0.094, 2.67, 5.16, 0.26, steel)
}

// An actual void through both skins of the cantilever, with a rolled rim.
function oculus(f, x, z, y) {
  const point = (i, outer, v) => {
    const a = (i * pi) / 20,
      c = Math.cos(a),
      s = Math.sin(a),
      r = outer ? 4 / Math.max(Math.abs(c), Math.abs(s)) : 2.83
    return f.p(x + c * r, v, z + s * r)
  }
  for (let i = 0; i < 40; i++) {
    const ring = (k, v) => point(k, false, v),
      edge = (k, v) => point(k, true, v)
    f.b.quad(ring(i, y), ring(i + 1, y), edge(i + 1, y), edge(i, y), 0xb1b1ab)
    f.b.quad(ring(i + 1, y - 0.28), ring(i, y - 0.28), edge(i, y - 0.28), edge(i + 1, y - 0.28), steel)
    f.b.quad(ring(i, y), ring(i, y - 0.28), ring(i + 1, y - 0.28), ring(i + 1, y), silver)
  }
}

function congress(f) {
  f.box(7, 68, 0, 48, 10, 20.17, iron)
  f.box(7, 76, 6.2, 48.3, 7.7, 0.59, 0x858988)
  for (let i = 0; i < 30; i++) {
    const x = -16.2 + 1.6 * i
    f.face(x, 73.064, 0.17, 1.56, 5.99, 0x557382, PANE)
    f.box(x + 0.79, 73.16, 0.16, 0.098, 0.194, 6, silver)
    f.face(x, 73.21, 2.96, 1.58, 0.127, silver)
    for (let k = 0; k < 3; k++) {
      const y = 6.82 + 3.32 * k
      f.face(x, 79.75, y, 1.62, 3.32, tint(0x78a3b6, 0.88 + ((i + 3 * k) % 5) * 0.043), PANE)
      f.face(x, 79.78, y, 1.61, 0.64, 0x81939b, PANEL)
      f.box(x + 0.797, 79.844, y, 0.086, 0.224, 3.31, silver)
      if (i % 2 === 0) {
        const p = (a, h) => f.p(x + a, y + h, 80.02)
        f.b.quad(
          p(-0.73, 0.09),
          p(0.54, 0.09),
          p(0.77, 3.21),
          p(-0.46, 3.21),
          tint(0x99aebc, 0.88 + ((i + k * 3) % 8) * 0.02),
          PANEL,
        )
      }
    }
  }
  for (let k = 0; k <= 3; k++) f.box(7, 79.94, 6.79 + k * 3.32, 48.34, 0.34, 0.122, silver)
  for (let i = 0; i < 7; i++) {
    const x = -17 + i * 8
    f.box(x, 76, 16.77, 0.16, 8, 0.22, steel)
    f.box(x, 79.86, 16.77, 0.137, 0.187, 6.14, silver)
    if (i % 2 === 0) f.round(x, 76.85, 0, 0.77, 6.29, concrete, 0.82, 16)
    if (i < 3) oculus(f, x + 4, 76, 22.97)
    else if (i < 6) f.box(x + 4, 76, 22.69, 8, 8, 0.28, 0xa4a8a9)
    beam(f, [x, 22.64, 72], [x, 21, 76], 0.113, steel)
    beam(f, [x, 21, 76], [x, 22.64, 80], 0.113, steel)
  }
  for (const x of [-17, 31]) f.box(x, 76, 6.2, 0.33, 8.26, 16.8, silver)
  f.box(7, 75.66, 16.8, 2.72, 5.3, 8.48, concrete, PANEL)
  f.box(7, 79.95, 22.68, 48.38, 0.255, 0.336, silver)
  f.box(18, 79.77, 5.31, 20, 0.48, 1.49, iron)
  fascia(f, 'palaisLille', 18, 80.038, 5.4, 18.75, 1.33)
  f.box(-9, 78.87, 0.18, 3.48, 0.32, 5.64, 0x97a632)
  fascia(f, 'congres', -9, 79.059, 4.64, 3.31, 0.66)
  for (let i = 0; i < 5; i++) f.face(-9, 79.05, 3.68 - i * 0.48, 2.57, 0.106, 0xffffff)
}

function exhibition(f) {
  f.box(47.5, 68, 0, 33, 12, 20.17, 0x354f53)
  for (let i = 0; i < 66; i++) {
    const x = 31.25 + i * 0.5
    f.box(x, 74.088, 4.18, 0.46, 0.223, 15.68, tint(0x658482, 0.82 + (i % 4) * 0.092), PANEL)
    f.face(x, 74.06, 0.16, 0.473, 4, 0x526778, PANE)
  }
  f.box(47.5, 76.13, 20.14, 33.7, 10.31, 0.48, 0x838986, ZINC)
  for (let i = 0; i <= 5; i++) {
    const x = 31 + i * 6.6
    f.round(x, 80, 0, 0.147, 20.18, steel, 0.158, 10)
    beam(f, [x, 18.29, 74], [x, 20.12, 81], 0.127, silver)
    beam(f, [x, 20.12, 74], [x, 18.29, 78], 0.116, silver)
  }
  f.box(47.5, 77.11, 4.05, 32.67, 6.33, 0.37, silver)
  f.box(47.5, 80.11, 3.38, 14.4, 0.5, 1.18, 0x246357)
  fascia(f, 'expo', 47.5, 80.39, 3.47, 12, 0.974)
}

function envelope(f, outline, concert) {
  const y = concert ? 27.74 : 20.17,
    world = outline.map(([x, z]) => {
      const [u, , v] = f.p(x, 0, z)
      return [u, v]
    })
  plane(f, outline, y, concert ? 0x979591 : 0xb5b1a5, ZINC)
  for (let i = 0; i < world.length - 1; i++) {
    if (!concert && i < 2) continue
    const g = street(f.b, world[i], world[i + 1]),
      w = g.w,
      curved = concert && i >= 6 && i < 16,
      stair = concert && i === 16,
      base = curved ? 6.65 : 0,
      wood = !concert && i >= 5 && i <= 11,
      colour = curved ? 0x53545c : stair ? 0x9c9b97 : wood ? 0xb6865a : 0x979792
    g.face(0, 0, base, w, y - base, colour, PANEL, 0, 0, w / 2.2, (y - base) / 3.33)
    if (curved) {
      g.box(0, -3, 0, w + 1, 2.86, 6.69, iron)
      g.face(0, -1.55, 0.18, w, 6.24, 0x4f6571, PANE, 0, 0, Math.ceil(w / 1.81), 2)
      g.box(0, -0.45, base - 0.275, w + 0.21, 2.44, 0.34, steel)
      for (const s of [-1, 1]) g.round((s * w) / 4, 0.17, 0, 0.39, base, 0.69, 12, 0)
      for (let j = 0; j < 4; j++) {
        const x = w * ((j + 0.5) / 4 - 0.5)
        g.box(x, -1.42, 0.13, 0.105, 0.16, 6.25, silver)
        g.face(x, -1.41, 3.13, w / 4, 0.106, silver)
      }
      g.round(0, 2.91, 0.15, 0.123, y - 0.22, steel, 0.14, 10)
    }
    const n = Math.ceil(w / (curved ? 0.52 : wood ? 0.42 : 1.27))
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * w) / n - w / 2
      g.face(x, 0.026, base, (w / n) * 0.84, y - base, tint(colour, 0.89 + ((i + j * 13) % 7) * 0.033), PANEL)
      if (curved)
        for (let k = 0; k < 16; k++)
          g.face(x + (k % 2) * 0.14, 0.043, base + 0.49 + k * 1.2, 0.148, 0.19, 0x323335)
    }
    if (curved && i === 13) fascia(g, 'zenith', 0, 0.12, 9.39, 10.4, 2.54)
    if (!curved && !stair) {
      const doors = Math.max(1, Math.round(w / 11))
      for (let j = 0; j < doors; j++) {
        const x = w * ((j + 0.5) / doors - 0.5)
        g.face(x, 0.07, 0.16, 3.02, 4.18, iron)
        g.box(x, 0.21, 4.26, 3.45, 0.57, 0.16, steel)
        g.face(x, 0.091, 0.17, 0.076, 4, silver)
        for (let k = 0; k < 6; k++) g.face(x, 0.098, 1.29 + k * 0.45, 2.96, 0.038, steel)
      }
    }
    const span = curved ? 4.35 : 1.21
    g.box(0, 0.7, y - 0.41, w + 1.6, span * 1.81, 0.52, steel, 0, w + 1.6, span * 1.81, 0xa3a4a1)
    if (stair) {
      for (let k = 1; k <= 4; k++) {
        g.box(0, 0.047, k * 5.5, w, 0.121, 0.116, steel)
        g.box(8, 1.41, k * 5.5, 27, 2.88, 0.28, steel)
        g.box(8, 2.84, k * 5.5 + 1.24, 27, 0.119, 0.096, silver)
        for (let j = -5; j < 22; j += 1.93) g.box(j, 2.83, k * 5.5, 0.065, 0.071, 1.29, steel)
      }
      staircase(g.shift(-10.3, 2.79), 8, 5.5, 22)
      staircase(g.shift(10.3, 5.57), 6, 5.5, 16.5)
      g.box(14, 8.31, 6.15, 10, 0.46, 6.74, iron)
      fascia(g, 'zenith', 14, 8.56, 8.83, 8.31, 2.2)
      for (let k = 0; k < 4; k++) g.face(14, 8.56, 6.99 + k * 0.33, 7 - k * 0.63, 0.12, 0xd49232)
    }
  }
}

function roofscape(f) {
  f.shift(-17, 0.0, -pi / 2).face(0, 0.013, 20.1, 151, 7.64, 0x898e91, PANEL, 0, 0, 35, 2)
  f.box(-17.41, 0, 27.74, 1.56, 151, 0.19, steel)
  for (const [x, z, w, d, y] of [
    [-91, 4, 49, 56, 27.74],
    [-49, 27, 39, 58, 27.74],
    [-47, -37, 37, 46, 27.74],
    [12, -39, 46, 51, 20.17],
    [12, 29, 46, 58, 20.17],
    [82, -23, 58, 49, 20.17],
    [76, 32, 51, 38, 20.17],
  ]) {
    f.box(x, z, y, w, d, 0.19, 0x66696a, ZINC)
    const n = Math.floor(w / 2)
    for (let j = 0; j < n; j++) {
      const u = x + w * ((j + 0.5) / n - 0.5)
      f.box(u, z, y + 0.19, 0.077, d, 0.092, 0x95989b)
    }
    for (let k = -1; k <= 1; k++) {
      f.box(x, z + d * 0.31 * k, y + 0.19, w, 0.28, 0.154, silver)
      for (let i = -1; i <= 1; i++) {
        f.box(x + w * 0.29 * i, z + d * 0.31 * k, y + 0.34, 2.6, 1.69, 0.37, 0x7e8d95, 0, 2.3, 1.3, 0xc4d1d9)
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = -56 + i * 18
    f.box(48, z, 20.18, 7.39, 12, 0.69, 0xabb6c0, PANEL)
    for (const t of [-3, 0, 3]) f.round(48, z + t, 20.88, 1.36, 0.28, steel, 1.28, 16)
  }
}

export function congrexpo(b) {
  const f = new Frame(b, 1030, 495, 1.266),
    r = rng(1994)
  envelope(f, arena, true)
  envelope(f, halls, false)
  roofscape(f)
  congress(f)
  exhibition(f)
  plane(
    f,
    [
      [-138, 10],
      [-146, 21],
      [-135, 71],
      [-99, 86],
      [-55, 102],
      [114, 102],
      [147, 53],
      [143, -40],
      [118, -71],
      [77, -81],
      [53, 1],
    ],
    0.108,
    0xbeb6ac,
    FLAGS,
  )
  tile(f, 0, 76, 0.122, 171, 44, 0xc2bbb3, FLAGS)
  for (let i = -88; i < 80; i += 3.5) {
    if (Math.abs(i - 13) < 9) continue
    f.box(i, 90.4, 0.14, 0.53, 0.54, 0.92, 0x927465, 0, 0.48, 0.48)
  }
  for (let i = -78; i <= 61; i += 18) lamp(f, i, 88, 0.17, 8.8)
  for (const x of [-81, -60, -28, -9, 34, 59]) {
    const g = f.shift(x, 85)
    g.box(0, 0, 0.11, 6.8, 2.32, 0.58, 0x98968d)
    tile(g, 0, 0, 0.699, 6.53, 2, 0x605e44, SOIL)
    for (let j = -2; j <= 2; j++) tree(g, j * 1.13, 0, 1.65 + r(), r)
    bench(g.shift(0, 1.8))
  }
  travellers(f.shift(-50, 85.6), 55, 65, 4, 1994, 0.15, false)
  travellers(f.shift(12, 83.92), 47, 28, 9.2, 2016, 0.15, false)
  travellers(f.shift(-97, 69.1, -0.52), 21, 28, 4.35, 2000, 0.14, false)
}
