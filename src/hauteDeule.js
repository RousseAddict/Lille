import { Frame, beam, rng, WATER, SOIL, SETTS, FLAGS, ZINC } from './geometry.js'
import { arms } from './portMap.js'
import { plaza, path, tile } from './paving.js'
import { street } from './downtown.js'
import { bench, tree } from './promenades.js'
import { travellers } from './street.js'

const metal = 0x47585e,
  rail = 0xd2d3cc,
  stone = 0xafa897,
  sides = [-1, 1]
const bridges = [
  [[-1944, 50], [-1849, 88], 12.56, 5.93], // Pont Léon Jouhaux
  [[-1926, -306], [-1859, -286], 3.56, 5.44], // Edmond Ory
  [[-1780, -834], [-1732, -792], 3.19, 5.6], // République
  [[-1277, 0], [-1257, 67], 3.24, 3.31], // Vauban
  [[-1953, -207], [-1929, -144], 3.25, 4.1], // Soubise
]
function crossing(b, [a, c, w, h]) {
  const f = street(b, a, c),
    road = w > 7,
    n = Math.ceil(f.w / 2.91),
    step = f.w / n
  // Shallow camber above the fairway, with continuous sloping approaches.
  const height = (i) => h - (road ? 1.08 : 1.87) * Math.pow((2 * i) / n - 1, 2)
  const finish = road ? 0x646260 : 0xa18d74
  for (let i = 0; i < n; i++) {
    const x = i * step - f.w / 2,
      y = height(i),
      next = height(i + 1)
    const span = (z, level, d, t, col) => beam(f, [x, y + level, z], [x + step, next + level, z], t, col, d)
    span(0, -0.27, w, 0.54, finish)
    if (road && i % 2 === 0) span(0, 0.019, 0.125, 0.023, rail)
    for (let s of sides) {
      const edge = s * (w / 2 - 0.11)
      span(edge, -0.33, 0.312, 0.89, metal)
      if (road) span(edge - s * 0.77, 0.06, 1.53, 0.128, stone)
      f.box(x, edge, y, 0.098, 0.103, 1.29, metal)
      for (let j = 1; j <= 4; j++) span(edge, 0.31 * j, 0.073, 0.061, j === 4 ? rail : metal)
      if (!road && i % 2 === 0) beam(f, [x, y + 0.13, edge], [x + step, next + 1.14, edge], 0.061, rail)
    }
  }
  for (const s of sides) {
    const g = f.shift((s * f.w) / 2, 0, s < 0 ? Math.PI : 0)
    const high = height(0)
    g.box(0, 0, 0.02, 2.16, w + 0.51, high - 0.26, stone)
    const run = road ? 22 : 12
    beam(g, [0, high - 0.17, 0], [run, 0.063, 0], 0.29, finish, w)
    for (const k of sides) beam(g, [0, high + 1.23, k * w * 0.485], [run, 1.39, k * w * 0.485], 0.096, metal)
  }
  if (!road) travellers(f, 3, 6, 1.59, n, h, false)
}

function banks(b) {
  const r = rng(540)
  // Suppress shared edges at both junctions and the artificial clip lines.
  const seams = new Map(),
    code = (a, c) => [a.join(), c.join()].sort().join('/')
  for (const ring of arms)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        c = ring[(i + 1) % ring.length],
        k = code(a, c)
      seams.set(k, (seams.get(k) || 0) + 1)
    }
  for (const ring of arms) {
    plaza(b, ring, 0, 0.04, 0x386058, WATER)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        c = ring[(i + 1) % ring.length]
      if (
        seams.get(code(a, c)) > 1 ||
        (a[1] === c[1] && [-1210, -90].includes(a[1])) ||
        (a[0] > -1040 && c[0] > -1046)
      )
        continue
      const g = street(b, a, c)
      if (g.w < 0.3) continue
      g.box(0, 0.14, 0.014, g.w + 0.11, 0.48, 0.477, 0x736958)
      g.box(0, 0.18, 0.491, g.w + 0.12, 0.62, 0.096, stone)
      tile(g, 0, 1.67, 0.089, g.w + 0.33, 2.9, 0x728350, SOIL)
      for (let x = 6; x < g.w - 2; x += 12) {
        const u = x - g.w / 2
        g.round(u, -0.16, 0.038, 0.148, 0.77, metal, 0.128, 8)
        if (x % 5 === 1) g.round(u, -0.16, 0.682, 0.188, 0.08, rail, 0.188, 8)
      }
      if (g.w > 9 && r() < 0.49) g.round(0, 0.74, 0.16, 0.83, 0.38, 0x788541, 1.12, 8)
    }
  }
}

// The towpaths follow the park bank and continue to the Esplanade.
const walk = [
  [-1039, -54],
  [-1107, -35],
  [-1150, -20],
  [-1208, -5],
  [-1269, 11],
  [-1329, 29],
  [-1386, 31],
  [-1447, 20],
  [-1497, 3],
  [-1599, -53],
  [-1655, -90],
  [-1708, -130],
  [-1733, -166],
  [-1758, -214],
  [-1779, -246],
  [-1800, -257],
  [-1832, -259],
  [-1851, -267],
  [-1868, -282],
  [-1866, -410],
  [-1856, -513],
  [-1832, -611],
  [-1791, -701],
  [-1731, -791],
  [-1625, -886],
  [-1498, -983],
  [-1371, -1087],
]
export function hauteDeule(b) {
  banks(b)
  for (const bridge of bridges) crossing(b, bridge)
  const tow = path(b, walk),
    r = rng(356)
  tow.band(-2, 2, 0.147, 0xc7b499, SETTS)
  for (let s of sides) tow.band(s * 2, s * 2.29, 0.158, 0x948675, FLAGS)
  tow.along((g, d, i) => {
    if (d < 21) return
    if (i % 3 === 1) {
      bench(g.shift(8, 2.91, Math.PI))
      travellers(g.shift(13, 0), 3, 7, 2, 488 + i, 0.15, false)
    }
    for (let x = 10; x < d; x += 15) {
      const [a, , z] = g.p(x, 0, 6.3)
      if (
        !bridges.some(
          ([p, q]) => Math.min(Math.hypot(a - p[0], z - p[1]), Math.hypot(a - q[0], z - q[1])) < 12,
        )
      )
        tree(g, x, 6.3, 9 + r() * 7, r)
    }
  })
  for (const [x, z, a] of [
    [-1675, -76, 0.59],
    [-1563, -14, 0.5],
    [-1457, 39, 0.31],
    [-1371, 57, -0.13],
  ]) {
    const g = new Frame(b, x, z, a)
    g.box(0, 0, 0.046, 18.2, 4.24, 0.91, metal)
    g.box(0, 0, 0.94, 17.93, 4.18, 0.19, rail)
    g.box(0.4, 0, 1.13, 12.2, 3.76, 1.95, 0xe9e1ce)
    g.box(0.4, 0, 3.08, 12.62, 3.91, 0.168, metal, ZINC)
    for (let s of sides)
      for (let j = -3; j <= 3; j++) g.box(0.4 + j * 1.63, s * 1.91, 1.91, 1.34, 0.092, 0.89, 0x53696f)
  }
}
