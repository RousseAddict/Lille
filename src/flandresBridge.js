import { Frame, beam, PANE, PANEL, ROAD, FLAGS, SOIL, rng } from './geometry.js'
import { plaza, tile } from './paving.js'
import { street } from './downtown.js'
import { lamp, travellers } from './street.js'
import { bench, tree } from './promenades.js'
import { wing } from './concorde.js'
import { sidings } from './riverPort.js'
import { fascia } from './signs.js'
const steel = 0x545d66,
  stone = 0xafaca4,
  rail = 0x878d90

// Start each rail at the end of the matching platform in stations.js.
// The points reduce the fan to the four lines entering the Fives survey.
function approaches(b) {
  const f = new Frame(b, 486, 83, 0.378),
    lines = []
  const outlet = [
    [
      [1100, 357],
      [1163, 405],
      [1200.1, 436.7],
    ],
    [
      [1104, 352],
      [1169, 401],
      [1211.5, 434.9],
    ],
    [
      [1110, 345],
      [1178, 397],
      [1217.9, 423.4],
    ],
    [
      [1115, 328],
      [1167, 348],
      [1211.1, 353.1],
    ],
  ]
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 2; j++) {
      const t = 31 - 14 * i - j * 4.5,
        [x, , z] = f.p(390, 0, t),
        [u, , v] = f.p(431, 0, t),
        line = Math.floor(i / 2),
        z1 = 310 - line * 15 - (i % 2) * 6 - j * 3.7,
        z2 = 334 - line * 9
      lines.push([
        [x, z],
        [u, v],
        [1000, z1],
        [1066, z2],
      ])
    }
  for (let i = 0; i < 4; i++) lines.push([[1066, 334 - i * 9], ...outlet[i]])
  sidings(b, lines)
  plaza(
    b,
    [
      [823, 258],
      [865, 156],
      [1045, 228],
      [1188, 338],
      [1221, 425],
      [1175, 421],
      [1056, 363],
      [889, 284],
    ],
    0.378,
    0.057,
    0x807c74,
    SOIL,
  )
  for (const x of [361, 396, 503, 545]) {
    for (const z of [-77, 36]) {
      f.box(x, z, 0, 0.31, 0.37, 7.65, steel)
      f.box(x, z, 0, 0.82, 0.91, 0.83, stone)
    }
    for (const y of [6.55, 7.45]) f.box(x, -20.5, y, 0.19, 113, 0.17, steel)
    for (let i = 0; i < 56; i++)
      beam(f, [x, i % 2 ? 7.45 : 6.55, 2 * i - 77], [x, i % 2 ? 6.55 : 7.45, 2 * i - 75], 0.105, steel)
  }
}

function platformEnd(b) {
  // Keep the service rooms below the passenger platform edge and off the rails.
  for (const [x, z, w, d, a, h] of [
    [821, 260.6, 22, 5.4, 0.083, 12.7],
    [803.9, 254.6, 13.2, 4.4, 0.375, 6.8],
  ]) {
    const f = new Frame(b, x, z, a)
    wing(f, 0, 0, w, d, 0, h, 0x896858, (g) => {
      const n = Math.max(1, Math.round(g.w / 2.4))
      g.box(0, 0.13, h - 0.36, g.w + 0.33, 0.38, 0.38, rail)
      g.box(0, 0.09, 0, g.w, 0.24, 1.19, stone)
      for (let k = 0; k < n; k++) {
        const p = g.w * ((k + 0.5) / n - 0.5)
        g.face(p, 0.048, h - 3.1, g.w / n - 0.32, 1.99, 0x567280, PANE)
        g.box(p, 0.14, h - 3.18, g.w / n, 0.32, 0.15, stone)
        g.face(p, 0.06, h - 3.1, 0.063, 1.99, rail)
        if (k % 3 === 0) g.face(p, 0.24, 0.16, 1.68, 2.78, steel, PANEL)
      }
    })
    f.box(0, 0, h, w + 0.37, d + 0.46, 0.27, steel, PANEL)
  }
}

function deck(b) {
  const path = [
    [928, 129, 0.221],
    [925, 153, 3.2],
    [924, 177, 6.5],
    [923, 190, 8.21],
    [919, 222, 8.21],
    [912, 274, 8.21],
    [908, 311, 8.21],
    [904, 345, 7.39],
    [900, 380, 4.31],
    [898, 405, 2.13],
    [897.5, 430, 0.207],
  ]
  for (let i = 1; i < path.length; i++) {
    const [x, z, h] = path[i - 1],
      [u, v, k] = path[i],
      l = Math.hypot(u - x, v - z)
    // Sections use the same lateral coordinates at each join to avoid
    // pinholes in the surface and breaks in the painted lane dividers.
    const at = (t, d, y) => [x + (u - x) * t - d, h + (k - h) * t + y, z + (v - z) * t]
    const band = (a, c, off, col, mat, start = 0, end = 1) =>
      b.quad(
        at(start, a, off),
        at(end, a, off),
        at(end, c, off),
        at(start, c, off),
        col,
        mat,
        0,
        0,
        l,
        c - a,
      )
    const strut = (d, y, w, depth, col) =>
      beam(new Frame(b), [x - d, h + y, z], [u - d, k + y, v], w, col, depth)
    band(-10.8, 10.8, 0, 0x696867, ROAD)
    band(-0.68, 0.68, 0.113, stone, FLAGS)
    strut(0, -0.66, 1.21, 21.82, 0x717378)
    for (const s of [-1, 1]) {
      band(8.4 * s, 11.31 * s, 0.152, stone, FLAGS)
      band(8.08 * s, 8.21 * s, 0.033, 0xe0ddd1)
      strut(s * 10.88, -0.19, 0.6, 1.14, stone)
      strut(s * 11, 1.26, 0.11, 0.116, steel)
      strut(s * 11, 0.59, 0.09, 0.104, rail)
      for (let j = 0; j < l; j += 1.92) {
        const t = j / l
        new Frame(b).box(
          x + (u - x) * t - 11 * s,
          z + (v - z) * t,
          h + (k - h) * t,
          0.091,
          0.095,
          1.29,
          steel,
        )
      }
      for (let j = 1; j < l - 2.8; j += 6.2) {
        const d = 4.4 * s
        band(d - 0.0585, d + 0.0585, 0.035, 0xe2e0d3, 0, j / l, (j + 2.71) / l)
      }
      if (i > 1 && i % 2 === 0) lamp(new Frame(b), x - 9.49 * s, z, h + 0.16, 7.32)
      if ([3, 6, 8, 9].includes(i)) new Frame(b).round(x - s * 6.43, z, 0, 1.04, h - 1.11, stone, 1.51, 14)
    }
  }
}

export function flandresBridge(b) {
  approaches(b)
  platformEnd(b)
  deck(b)
  const world = new Frame(b),
    rand = rng(1988)
  const avenue = street(b, [900, 474], [954, 646])
  for (let i = -80; i < 86; i += 9.1) {
    tile(avenue, i, -6.1, 0.145, 8.99, 3.2, 0x788047, SOIL)
    if (Math.abs(i + 29) > 16) tree(avenue, i, -6.1, 7.8 + rand() * 3.3, rand)
    if (i < 72) tree(avenue, i + 3.7, 8.4, 8.4 + rand() * 3, rand)
  }
  for (const [a, c, side] of [
    [[566, 620], [715, 600], 1],
    [[715, 600], [841, 577], -1],
    [[621, 475], [764, 426], 1],
    [[804, 431], [841, 577], -1],
    [[640, 766], [752, 731], -1],
    [[870, 695], [957, 669], 1],
    [[631, 414], [744, 376], -1],
    [[519, 510], [566, 620], -1],
  ]) {
    const g = street(b, a, c)
    for (let j = 9; j < g.w - 7; j += 14) {
      tree(g, j - g.w / 2, side * 4.68, 5.93 + rand() * 2, rand)
      if (j + 6 < g.w - 6) lamp(g, j - g.w / 2 + 6, side * 4.15, 0.157, 6.63)
    }
    travellers(g.shift(0, -side * 4.33), 7, g.w * 0.76, 1.31, Math.floor(g.w), 0.17, false)
  }
  for (const [x, z, a, name] of [
    [722, 328, 0.62, 'tournai'],
    [869, 291, Math.PI + 0.11, 'javary'],
    [938, 538, 1.26, 'dubuisson'],
  ]) {
    const g = world.shift(x, z, a)
    g.box(0, 0, 0, 0.105, 0.101, 2.89, steel)
    g.box(0, 0, 2.35, 2.85, 0.125, 0.58, 0x1b3f5c)
    fascia(g, name, 0, 0.077, 2.38, 2.71, 0.5)
  }
  bench(world.shift(794, 438, -0.29))
  // Square Augustin Laurent. Keep the paths in the common street network.
  plaza(
    b,
    [
      [454, 600],
      [492, 584],
      [534, 552],
      [550, 585],
      [524, 605],
      [514, 657],
      [495, 652],
      [482, 617],
    ],
    -0.28,
    0.089,
    0x717d4a,
    SOIL,
  )
  for (const [x, z] of [
    [493, 604],
    [501, 598],
    [511, 594],
    [524, 576],
    [531, 589],
    [509, 618],
    [503, 631],
    [506, 644],
    [499, 619],
    [480, 603],
  ]) {
    tree(world, x, z, 6.7 + rand() * 5, rand)
  }
  for (const z of [620, 630, 640]) bench(world.shift(510, z, 1.67))
  travellers(world.shift(513, 629, 1.67), 11, 30, 1.61, 438, 0.18, false)
}
