import {
  Frame,
  beam,
  BRICK,
  SLATE,
  ZINC,
  LIMESTONE,
  PANEL,
  PANE,
  ROOFLIGHT,
  SETTS,
  FLAGS,
  tint,
} from './geometry.js'
import { street } from './downtown.js'
import { sash, archHead } from './stonework.js'
import { cap } from './pavilions.js'
import { tile, plaza } from './paving.js'
import { travellers } from './street.js'

const cream = 0xe0d9c8,
  white = 0xf4ebd8,
  brick = 0xbb7049,
  slate = 0x414755,
  metal = 0x424448,
  joint = 0x736f6b,
  lead = 0x75787d,
  sides = [-1, 1]
const windows = [0x425365, 0x374656, 0x44515a, 0x637684, 0x39495b]
const wall = (f, w, h, col = brick, mat = BRICK) =>
  f.face(0, 0, -0.09, w, h + 0.09, col, mat, 0, 0, w / 5, h / 5)
function band(f, y, w, d, h, col = cream) {
  f.box(0, d * 0.32, y, w, d, h, col)
}
function glass(f, x, z, y, w, h, cols, rows, seed) {
  sash(f, x, z, y, w, h, windows[seed % 5], cream, cols, rows)
  for (let i of sides) f.box(x + i * w * 0.5, z + 0.03, y, 0.075, 0.118, h, white)
  for (let i of [0, 1]) f.box(x, z + 0.038, y + i * h - 0.044, w + 0.084, 0.137, 0.085, cream)
}

// The entrance is on the clipped corner facing Place du Concert. The upper
// curtain wall projects into the square while the doors sit behind the arch.
function bow(f) {
  const w = f.w
  const top = 19.1
  f.b.tri(
    f.p(-w / 2, 14.02, 0),
    f.p(w / 2, 14.02, 0),
    f.p(0, top, 0),
    brick,
    BRICK,
    [0, 0],
    [w / 5, 0],
    [w / 10, 1],
  )
  for (let s of sides) {
    beam(f, [(s * w) / 2, 14.04, 0.017], [0, top, 0.017], 0.115, slate, 0.165)
    f.box(s * 2.76, 0.18, 3.31, 1.12, 0.463, 10.89, brick, BRICK)
    f.box(s * 2.047, 0.178, 3.19, 0.51, 0.65, 0.97, cream)
    f.box(s * 1.666, 0.212, 0.054, 0.147, 0.392, 3.76, cream)
    f.box(s * 0.086, 0.117, 1.186, 0.043, 0.122, 0.549, lead)
  }
  glass(f, 0, 0.066, 0.172, 3.22, 3.54, 4, 1, 0)
  f.box(0, 0.136, 2.71, 3.32, 0.101, 0.132, metal)
  f.box(0, 0.117, 0.143, 3.74, 1.31, 0.135, lead)
  f.box(0, 0.358, 3.79, 4.61, 1.38, 0.217, cream)
  const arc = (i) => {
    const a = (i - 4) * 0.21
    return [Math.sin(a) * 3.17, Math.cos(a) * 3.17 - 1.94]
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = arc(i),
      [u, v] = arc(i + 1)
    const g = f.shift((x + u) * 0.5, (z + v) * 0.5, Math.atan2(v - z, u - x)),
      d = Math.hypot(u - x, v - z)
    const top = 14.79 + Math.sin((Math.PI * (i + 0.5)) / 8) * 0.89
    glass(g, 0, 0, 3.97, d, 8.24, 1, 9, i)
    glass(g, 0, 0.021, 12.78, d, top - 12.78, 1, 3, i)
    g.box(0, 0, 12.23, d + 0.06, 0.172, 0.55, cream)
    for (const y of [3.89, 12.19, top]) band(g, y, d + 0.074, 0.29, 0.126, white)
  }
}

function officeSide(f, index, count) {
  const pitch = f.w / count
  const arcade = index === 0 || index === 2 || index === 5
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5 - count / 2) * pitch
    const g = f.shift(x, 0)
    // Paired openings on Rue de la Monnaie, gridded sheets on the other streets.
    const width = pitch * (arcade ? 0.755 : 0.668)
    for (let s of sides) g.box(s * (pitch * 0.5 - 0.2), 0.108, 3.23, 0.404, 0.31, 10.77, brick, BRICK)
    if (arcade) {
      glass(g, 0, 0.073, 4.18, width, 8.57, 3, 9, j)
      for (const y of [4.02, 12.8]) band(g, y, width + 0.43, 0.464, 0.215, white)
      for (let s of sides) {
        g.box(s * width * 0.5, 0.168, 3.42, 0.363, 0.53, 0.69, cream)
        g.box(s * (width * 0.5 - 0.147), 0.213, 12.78, 0.208, 0.247, 1.23, white)
      }
    } else {
      for (let level = 0; level < 3; level++) {
        const y = 4.23 + level * 3.115
        glass(g, 0, 0.067, y, width, 2.223, 2, 3, j + level)
        g.box(0, 0.136, y - 0.173, width + 0.241, 0.316, 0.17, level === 2 ? cream : joint)
        for (let s of sides)
          g.box(s * (width * 0.5 + 0.078), 0.129, y - 0.09, 0.153, 0.311, 2.556, brick, BRICK)
      }
    }
    const width0 = Math.min(2.74, pitch * 0.71)
    glass(g, 0, 0.038, 0.206, width0, 2.856, 2, 1, j + 3)
    archHead(g, 0, 0.091, 3.061, width0 / 2, 0.297, 0.147, brick, windows[(j + 3) % 5], 0.186, 9)
    g.box(0, 0.126, 2.769, width0, 0.09, 0.087, cream)
    for (let s of sides) g.box(s * (width0 * 0.5 + 0.14), 0.097, 0.056, 0.274, 0.294, 3.081, brick, BRICK)
    if (j === 0 || j === count - 1 || j % 3 === 0) {
      g.box(-pitch / 2 + 0.12, 0.184, 13.22, 0.37, 0.56, 0.94, cream)
      g.round(-pitch / 2 + 0.109, 0.277, 0.135, 0.073, 13.41, metal, 0.073, 8)
    }
  }
  band(f, 13.32, f.w + 0.04, 0.39, 0.161)
  band(f, 13.53, f.w + 0.16, 0.578, 0.274, white)
  band(f, 13.894, f.w + 0.24, 0.71, 0.132, lead)
  band(f, 0.06, f.w, 0.173, 0.185, metal)
}

// BD TOPO 34404908. Each outer edge has a matching ridge and courtyard
// edge so that the two roof slopes meet above the irregular perimeter.
export function lloyd(b) {
  const outside = [
    [-126.4, -514.2],
    [-106, -492.8],
    [-74.7, -512.4],
    [-72.8, -521.1],
    [-88.7, -541.2],
    [-93.9, -541.6],
    [-125.1, -522.9],
  ]
  const ridge = [
    [-120.6, -514.4],
    [-105.2, -500.2],
    [-80, -515.1],
    [-79.2, -519.3],
    [-90.5, -535.9],
    [-93.5, -536.1],
    [-118.9, -520.5],
  ]
  const court = [
    [-110.3, -514.5],
    [-103.8, -507.8],
    [-87.7, -517.9],
    [-86.8, -518.6],
    [-92.2, -527.4],
    [-93, -528.6],
    [-109.9, -518.4],
  ]
  // Continue the paving between the cut corner and the three approaches.
  plaza(b,[[-145,-521],[-136,-530],[-93,-554],[-58,-510],[-105,-481]],-.56,.073,0xc6b9a5,FLAGS)
  const n = outside.length,
    h = 14.02
  cap(b, [court], 0.154, 0xb3a99d, SETTS)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      f = street(b, outside[i], outside[j]),
      g = street(b, court[j], court[i])
    wall(f, f.w, h)
    wall(g, g.w, h, tint(brick, 0.91))
    if (i === 6) bow(f)
    else officeSide(f, i, [10, 8, 2, 6, 1, 7][i])
    for (let k = 0; k < Math.floor(g.w / 2.4); k++) {
      const x = ((k + 0.5) / Math.floor(g.w / 2.4) - 0.5) * g.w
      for (let level = 0; level < 4; level++)
        glass(g, x, 0.068, 0.713 + level * 3.221, 1.753, 2.266, 2, 3, level + k)
    }
    band(g, h - 0.12, g.w + 0.08, 0.38, 0.12)
    const p = (a, i, t) => [a[i][0], t, a[i][1]]
    beam(new Frame(b), p(outside, i, h), p(ridge, i, 18.32), 0.119, lead)
    for (let [ring, y, other, top] of [
      [outside, h, ridge, 18.32],
      [ridge, 18.32, court, h],
    ]) {
      b.quad(
        p(ring, i, y),
        p(ring, j, y),
        p(other, j, top),
        p(other, i, top),
        slate,
        SLATE,
        0,
        0,
        f.w / 5,
        1.63,
      )
    }
    const r = street(b, ridge[i], ridge[j])
    band(r, 18.298, r.w + 0.12, 0.226, 0.13, lead)
    if (i === 6) {
      const top = f.p(0, 19.1, 0)
      for (let [k, s] of [
        [i, -1],
        [j, 1],
      ])
        b.tri(f.p((s * f.w) / 2, h, 0), top, p(ridge, k, 18.4), slate, SLATE, [0, 0], [1, 1], [1, 0])
    }
    if (f.w < 12) continue
    for (let k = 0; k < Math.floor(f.w / 4.6); k++) {
      const a = (k + 0.54) / Math.floor(f.w / 4.6) - 0.5
      const pos = (s, k) => f.p(a * f.w + s * 0.701, 14.69 + k * 1.27, -0.735 - 1.49 * k)
      b.quad(pos(-1, 0), pos(1, 0), pos(1, 1), pos(-1, 1), 0x91a3ad, ROOFLIGHT)
      for (let s of sides) beam(new Frame(b), pos(s, 0), pos(s, 1), 0.071, lead)
    }
  }
  const g = street(b, outside[6], outside[0])
  tile(g, 0, 1.87, 0.147, g.w + 0.7, 4.72, 0xc6b9a5, SETTS)
  for (let s of sides)
    for (let i = 0; i < 3; i++) tile(g, s * (2.03 + i * 0.347), 1.81, 0.15, 0.058, 3.8, cream, FLAGS)
}

// The podium occupies a trapezoid. The low band of clerestory windows on
// Rue du Palais de Justice steps up to a glazed public hall on the avenue.
function podium(f, side) {
  const w = f.w,
    front = side === 2,
    base = front ? 3.49 : 2.86
  const n = [22, 15, 23, 15][side],
    dx = w / n
  f.face(0, 0, -0.04, w, 14.2, 0x373d42, PANEL, 0, 0, w / 5, 4)
  const concrete = [0xc6c2b9, 0xbfbbae, 0xcfcbbf, 0xc7c5be, 0xcec9bc]
  for (let k = 0; k < n; k++) {
    const x = (k + 0.5 - n / 2) * dx
    const g = f.shift(x, 0)
    if (front) {
      glass(g, 0, 0.073, 0.19, dx - 0.03, 3.07, 3, 2, k)
      g.box(-dx / 2, 0.418, 0.139, 0.382, 1.08, 3.431, concrete[k % 5], PANEL)
    } else {
      const y = base - 0.846
      g.box(0, 0.094, 0.056, dx - 0.018, 0.186, y, 0xbcb8ae, PANEL)
      g.box(0, 0.122, 0.179, dx - 0.021, 0.202, 0.233, joint)
      glass(g, 0, 0.033, y + 0.11, dx - 0.44, 0.611, 3, 1, k + 1)
      g.box(-dx * 0.5, 0.14, y, 0.379, 0.31, 0.928, cream)
      if ((k === 4 || k === 5) && side === 0) {
        g.face(0, 0.206, 0.19, dx - 0.047, 2.372, metal, PANEL)
        for (let j = 0; j < 13; j++) g.face(0, 0.222, 0.39 + j * 0.161, dx - 0.146, 0.039, joint)
      }
    }
    const gy = (13.71 - base) / 3
    for (let j = 0; j < 3; j++) {
      const y = base + j * gy
      const u = (j % 2 ? -0.12 : 0.12) * dx
      g.face(u, 0.071, y + 0.1, 0.331 * dx, gy - 0.23, windows[(k + 2 * j) % 5], PANE)
      g.box(u, 0.153, y + 0.026, 0.056, 0.22, gy - 0.061, metal)
      // Offset the openings in alternate courses, with deep concrete returns.
      for (let s of sides) {
        const gap = dx * 0.5 - s * u - dx * 0.156
        const cx = (s * (dx - gap)) / 2
        const colour = concrete[(k * 3 + j + side) % 5]
        g.box(cx, 0.293, y + 0.046, gap - 0.013, 0.581, gy - 0.117, colour, PANEL)
        g.face(cx - s * gap * 0.29, 0.589, y + 0.104, 0.019, gy - 0.208, 0xa4a099)
        g.box(cx - s * (gap * 0.5 - 0.035), 0.315, y + 0.081, 0.078, 0.692, gy - 0.191, 0xd5d0c5)
      }
      g.box(u, 0.205, y + 0.028, dx * 0.332, 0.417, 0.097, lead)
    }
  }
  band(f, base - 0.113, w + 0.61, 0.786, 0.221, 0xb1b0a9)
  band(f, 13.661, w + 0.74, 0.891, 0.768, 0xbcb8b1)
  band(f, 14.421, w + 0.91, 1.012, 0.117, 0x787875)
  for (let s of sides) f.box((s * w) / 2, 0.108, base, 0.39, 0.837, 13.82 - base, 0xd1cec5, PANEL)
  if (front) {
    tile(f, 0, 4.15, 0.092, w + 3.2, 10.47, 0xb8b1a9, FLAGS)
    const entry = f.shift(1.36, 0)
    for (let j = 0; j < 3; j++)
      tile(entry, 0, 5.01 - j * 0.354, 0.13 + j * 0.083, 17.61 - j * 0.337, 1.34, 0xaba7a2, FLAGS)
    entry.box(0, 2.8, 3.207, 17.54, 5.76, 0.348, 0xbebfbb, PANEL)
    entry.box(0, 5.649, 3.089, 17.581, 0.161, 0.337, 0x8a8986)
    for (let j = -2; j <= 2; j++) {
      entry.box(j * 3.92, 5.034, 0.178, 0.354, 0.453, 3.13, 0xe6dfd2)
      entry.box(j * 3.92, 3.1, 3.034, 0.167, 4.88, 0.224, lead)
    }
    for (let j = -1; j <= 1; j++) glass(entry, j * 2.34, 0.79, 0.176, 2.231, 2.83, 2, 1, j + 2)
    travellers(entry.shift(0, 5.7), 11, 23, 2.17, 492, 0.158, false)
  }
}
function fins(f, n, w) {
  const dx = w / n
  f.face(0, 0, 14, w, 31.19, metal, PANEL)
  for (let j = 0; j < 9; j++) {
    const y = 14.18 + j * 3.42
    for (let k = 0; k < n; k++) {
      const x = dx * (k + 0.5 - n / 2)
      f.face(x, 0.052, y + 0.122, dx - 0.05, 3.201, windows[(3 * k + 2 * j) % 5], PANE)
      f.face(x, 0.065, y + 2.62, dx, 0.05, lead)
      f.box(x + 0.03, 0.065, y + 0.097, 0.077, 0.147, 3.21, 0xb6b4ae)
    }
    band(f, y, w + 0.145, 0.848, 0.137, 0xb9b8b4)
  }
  for (let i = 0; i <= n; i++) {
    const x = dx * (i - n / 2)
    f.box(x, 0.223, 13.67, dx * 0.291, 0.934, 32.19, 0xb7b7b3, PANEL, dx * 0.192, 0.969)
    f.face(x - 0.045, 0.715, 13.81, 0.098, 31.89, 0xd9d7ca)
    for (let j = 0; j < 9; j++) f.face(x, 0.719, 14.22 + 3.42 * j, dx * 0.219, 0.044, joint)
  }
  band(f, 44.898, w + 0.19, 0.86, 0.274, 0xb9b7b4)
}

// The oval service housing and the sunken court are visible from above.
function lantern(b, tower) {
  const oval = (i, rad, len) => {
    const a = (i * Math.PI) / 16
    return tower.p(rad * Math.cos(a) + (i <= 8 || i > 24 ? len : -len), 0, rad * Math.sin(a))
  }
  const outline = (radius, len) =>
    Array.from({ length: 32 }, (_, i) => {
      const [x, , z] = oval(i, radius, len)
      return [x, z]
    })
  const outer = outline(5.98, 5.94),
    inner = outline(3.424, 4.34)
  for (let [ring, h] of [
    [outer, 48.79],
    [inner, 48.79],
  ]) {
    for (let i = 0; i < ring.length; i++) {
      const f = street(b, ring[i], ring[(i + 1) % ring.length])
      const n = Math.ceil(f.w / 0.92)
      f.face(0, 0, 45.04, f.w, h - 45.04, 0xaaa59a, PANEL)
      for (let k = 0; k < n; k++) {
        const x = ((k + 0.5 - n / 2) * f.w) / n
        f.face(x, -0.022, 45.821, (f.w / n) * 0.77, 1.961, metal)
        for (let j = 0; j < 5; j++) f.face(x, -0.04, 46.1 + j * 0.344, (f.w / n) * 0.77, 0.079, lead)
      }
      band(f, h - 0.083, f.w + 0.177, 0.377, 0.214, cream)
    }
  }
  cap(b, [outer, inner], 48.79, 0x95928c)
  cap(b, [inner], 47.152, 0x4e5259)
  tower.box(0, 0, 47.17, 10.312, 3.55, 1.12, 0xc2bfb7, ZINC)
  tower.box(0, 0, 48.29, 10.46, 3.623, 0.214, 0x979b9b)
  for (let j = -4; j <= 4; j++) tower.box(j * 1.09, 0, 48.491, 0.054, 3.59, 0.061, 0x757677)
}
export function courts(b) {
  const boundary = [
    [-81.1, -549.4],
    [-41.3, -487],
    [11.8, -507.7],
    [-33.2, -579],
  ]
  const atrium = [
    [-48.2, -522],
    [-22.4, -536.5],
    [-6.6, -511.6],
    [-34.5, -500.5],
  ]
  cap(b, [boundary, atrium], 13.925, 0x858282, ZINC)
  for (let i = 0; i < 4; i++) {
    podium(street(b, boundary[i], boundary[(i + 1) % 4]), i)
    const g = street(b, atrium[i], atrium[(i + 1) % 4])
    wall(g, g.w, 14.16, 0xa6a6a1, PANEL)
    for (let j = 0; j < 3; j++) {
      const y = 3.36 + j * 3.47
      glass(g, 0, 0.051, y + 0.39, g.w - 0.168, 2.72, Math.round(g.w / 1.54), 1, j)
      band(g, y, g.w + 0.13, 0.54, 0.419)
    }
    band(g, 14.01, g.w + 0.363, 0.384, 0.27)
  }
  cap(b, [atrium], 2.06, 0x7a8057, SETTS)
  const garden = new Frame(b, -29, -518, -0.571)
  garden.box(0, 0, 2.05, 16.21, 16.48, 1.98, 0x9f5740, BRICK)
  for (let j = 0; j < 4; j++) {
    const p = garden.shift(0, 0, (j * Math.PI) / 2)
    b.quad(
      p.p(-8.22, 4.03, 8.22),
      p.p(8.22, 4.03, 8.22),
      p.p(2.24, 8.04, 2.24),
      p.p(-2.24, 8.04, 2.24),
      j % 2 ? 0xb26147 : 0x6b5355,
      ZINC,
      0,
      0,
      3,
      1.34,
    )
    b.tri(p.p(-2.3, 8.04, 2.3), p.p(2.3, 8.04, 2.3), p.p(0, 10.14, 0), j % 2 ? 0xf4e1b6 : 0xbfb199)
  }
  const tower = new Frame(b, -39.63, -537.46, -0.568)
  for (let s of sides) {
    fins(tower.shift(0, s * 8.07, s > 0 ? 0 : Math.PI), 29, 40.74)
    fins(tower.shift(s * 20.37, 0, (-s * Math.PI) / 2), 12, 16.14)
  }
  tower.box(0, 0, 44.88, 40.96, 16.54, 0.359, 0x999898, ZINC)
  lantern(b, tower)
  for (let j = -1; j <= 1; j++) {
    const g = tower.shift(j * 13.58, -16.433)
    g.box(0, 0, 13.93, 8.41, 3.63, 0.519, 0x888380, PANEL)
    tile(g, 0, 0, 14.46, 8.32, 3.526, 0x858f9b, ROOFLIGHT)
    for (let i = -4; i <= 4; i++) g.box(i * 0.901, 0, 14.45, 0.079, 3.62, 0.086, cream)
  }
}
