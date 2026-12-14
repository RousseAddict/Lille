import { Frame, beam, FLAGS, SETTS, SOIL, CLAY, ROAD, rng } from './geometry.js'
import { plaza, path, tile } from './paving.js'
import { crosswalk } from './junctions.js'
import { waterfront } from './waterfront.js'
import { south, extension } from './routes.js'
import { bench, tree } from './promenades.js'
import { street, carriage } from './downtown.js'
import { lamp, travellers } from './street.js'
import { fascia } from './signs.js'

const ink = 0x5c5957,
  stone = 0xc6bcac,
  white = 0xede8da,
  iron = 0x414445
const cars = [0xeae7dd, 0x383d44, 0x7a828b, 0x2c343d, 0x8c3230, 0xb2b5b5, 0x4c5967, 0x293f53]
const sides = [-1, 1]

export function plaque(f, name, x, z, y, w = 1.68) {
  f.box(x, z, y, w, 0.063, 0.53, white)
  f.box(x, z + 0.038, y + 0.024, w - 0.047, 0.019, 0.482, 0x183855)
  fascia(f, name, x, z + 0.054, y + 0.071, w - 0.16, 0.382)
}
export function marker(f, name, x, z) {
  const g = f.shift(x, z, z < 0 ? 0 : Math.PI)
  g.round(0, 0, 0.07, 0.06, 3.07, iron, 0.044, 7)
  plaque(g, name, 0, 0.062, 2.57)
}
export function stripes(f, x, r, y) {
  crosswalk(f, x, r, y, 2.96)
}
export function junction(b, pt, angle, w, d, y = 0.248) {
  const f = new Frame(b, ...pt, angle)
  tile(f, 0, 0, y, w, d, ink, ROAD)
  for (let s of sides) stripes(f, s * (w / 2 - 1.88), Math.min(d / 2, 4.69), y + 0.009)
}
export function road(
  b,
  key,
  r,
  walk,
  { cycle = false, park = false, trees = false, y = 0.059, sign = true, quiet = false } = {},
) {
  const points =
      key === 'canonniers'
        ? [[542.8, -64.2], ...extension[key].slice(2)]
        : (extension[key] ?? south[key] ?? waterfront[key]),
    { band, along } = path(b, points)
  if (b.roads) b.roads.push({ name: key, points, radii: [r, walk, ROAD] })
  const random = rng(5664 + Math.round(Math.abs(points[0][0]) * 31))
  band(-r, r, y, key === 'ouest' ? 0x665553 : ink, ROAD)
  const edge = y + 0.107
  for (let s of sides) {
    band(s * r, s * walk, edge - 0.012, 0xbfb7ac, FLAGS)
    band(s * (r - 0.21), s * r, y + 0.009, 0x776f69, SETTS)
    band(s * r, s * r, y, 0x968f86, 0, edge)
    band(s * r, s * (r + 0.25), edge, stone, FLAGS)
    if (cycle) {
      band(s * (r + 0.59), s * (r + 2.17), edge + 0.005, 0x9c796d, CLAY)
      band(s * (r + 2.22), s * (r + 2.32), edge + 0.011, stone, SETTS)
    }
    if (park) band(s * (r - 1.94), s * (r - 0.21), y + 0.011, 0x696360, ROAD)
  }
  const bays = key === 'postes' || key === 'postesNord'
  const verge = r + (cycle ? 2.82 : bays ? 2.48 : 0.96)
  along((f, d, i) => {
    if (d < 14) return
    if (key in south && d > 25) {
      const s = i % 2 ? -1 : 1
      const pavement = r + (bays ? 3.14 : 1.476)
      travellers(f.shift(d * 0.5, s * pavement), Math.floor(d / 11), d - 9, 1.567, i * 9 + d, 0.184, false)
      if (d > 44 && i % 2 === 0) carriage(f.shift(d * 0.574, s * (r - 1.214)), cars[i % cars.length], y)
    }
    if (!quiet && r >= 3.7)
      for (let x = 3.8; x < d - 1; x += 7.1) tile(f, x, 0, y + 0.017, 2.26, 0.102, white, FLAGS)
    if (d > 46 && i > 0 && i % 2 === 1) stripes(f, 4.21, r - (park ? 1.9 : 0), y + 0.024)
    for (let s of sides) {
      for (let x = 10 + (s + 1) * 3.5; x < d - 6; x += 24.2) {
        if (
          (key === 'bonte' && i === 3 && x < 20) ||
          (key === 'bassee' && points[i + 1][0] === -2073 && d - x < 16)
        )
          continue
        lamp(f, x, verge * s, edge, quiet ? 5.4 : 7.42)
        if (!quiet || random() < 0.43)
          travellers(
            f.shift(x + 2.21, s * (verge + 0.96)),
            quiet ? 1 : 2,
            2,
            0.59,
            Math.floor(random() * 14696),
            edge,
            false,
          )
      }
      if (trees)
        for (let x = 10.37; x < d - 9; x += key === 'ouest' ? 16.23 : 10.76) {
          tile(f, x, s * (verge + 0.49), edge + 0.012, 1.7, 1.66, 0x695e4e, SOIL)
          tree(f, x, s * (verge + 0.49), 7.8 + random() * 3.94, random)
        }
      if (park) {
        for (let x = 9.47; x < d - 7; x += 5.95) {
          for (let t of [-1, 1]) tile(f, x - 2.78, s * (r - 1.01 + t * 0.58), y + 0.022, 0.108, 0.63, white)
          if (random() < 0.51)
            parked(
              f.shift(x, s * (r - 1.08), s < 0 ? Math.PI : 0),
              cars[Math.floor(random() * cars.length)],
              y + 0.017,
            )
        }
      } else if (!quiet && d > 49 && random() < 0.61) {
        carriage(
          f.shift(14 + random() * (d - 29), s * r * 0.46, s < 0 ? Math.PI : 0),
          cars[Math.floor(random() * cars.length)],
          y,
        )
      }
    }
    if (sign && (i === 1 || d > 68 || i === points.length - 2))
      marker(f, key, Math.min(d - 2, 8.4), verge * (i % 2 ? 1 : -1))
  })
}
export function canonniers(b) {
  road(b, 'canonniers', 4.46, 12.36, { cycle: true, y: 0.071 })
  road(b, 'roubaix', 3.26, 7.8, { quiet: true, y: 0.064 })
  road(b, 'urbanistes', 4.04, 9.1, { park: true, y: 0.069 })
  for (const [p, w, d] of [
    [5, 21.3, 14.1],
    [7, 25.8, 18.4],
    [9, 12.2, 10.23],
  ]) {
    junction(b, extension.canonniers[p], -2.04, w, d)
  }
  for (let [pt, a, w, d] of [
    [[468, -211], -0.59, 28, 6.52],
    [[417, -313], -0.414, 29, 6.78],
    [[356, -427], 0.082, 27, 8.09],
  ]) {
    tile(new Frame(b, ...pt, a), 0, 0, 0.254, w, d, ink, ROAD)
  }
  const f = new Frame(b, 548, -55, -2.047)
  // The station apron turns slightly before the Canonniers kerbs begin.
  tile(f, 12.5, 0, 0.195, 3.25, 8.92, ink, ROAD)
  marker(f, 'canonniers', 10.5, 5.79)
}
function jardin(b) {
  const f = street(b, [-1440, 900], [-1528, 1027]),
    r = rng(941)
  tile(f, 0, 0, 0.048, 149, 48.2, 0xb4a995, SETTS)
  tile(f, 0, 0, 0.189, 136.45, 37.2, 0x63763d, SOIL)
  for (let z of [-13, 0, 13]) tile(f, 0, z, 0.198, 146, 4.54, 0xbba993, CLAY)
  for (let x of [-65, 0, 65]) tile(f, x, 0, 0.207, 4.2, 41.24, 0xc1b098, CLAY)
  for (let s of sides) {
    for (let x = -60; x < 61; x += 8) {
      if (x === -4 || x === 4) continue
      for (let z of [4.3, 17.15]) tree(f, x, z * s, 10.2 + r() * 2.14, r)
    }
    for (let x = -52; x <= 52; x += 26) {
      bench(f.shift(x, s * 10.41, s === 1 ? 0 : Math.PI))
      lamp(f, x, s * 2.87, 0.2, 5.42)
    }
    travellers(f.shift(0, 13 * s), 18, 121, 2.91, 116 + s, 0.201, false)
  }
  travellers(f, 12, 135, 3, 146, 0.201, false)
}
export function nationaleWest(b) {
  for (let [i, p] of [
    [1, [-955, 681]],
    [1, [-1025, 586]],
    [2, [-1034, 728]],
    [3, [-1159, 680]],
    [3, [-1097, 767]],
    [6, [-1244, 857]],
    [6, [-1300, 775]],
    [8, [-1376, 948]],
  ])
    sideStreet(b, extension.ouest[i], p, 4.52)
  cormontaigne(b)
  const link = street(b, [-1428, 890], [-1410, 910])
  tile(link, 0, 0, 0.379, link.w + 2, 9.38, ink, ROAD)
  const crossing = street(b, [-1555, 1007], [-1529, 1040])
  tile(crossing, 0, 0, 0.232, crossing.w, 8.66, ink, ROAD)

  road(b, 'ouest', 4.34, 13.83, { cycle: true, y: 0.043, trees: true })
  road(b, 'leclerc', 4.61, 9.41, { park: true, y: 0.076 })
  road(b, 'jardin', 4.28, 9.51, { park: true, y: 0.079, sign: false })
  road(b, 'bigo', 5.08, 12.46, { cycle: true, trees: true, y: 0.072 })
  road(b, 'cormontaigne', 3.88, 9.58, { quiet: true, y: 0.071 })
  jardin(b)
  for (let [pt, a, w, d, y] of [
    [[-1428, 890], 2.17, 20, 16, 0.384],
    [[-1410, 910], 2.56, 23, 14, 0.25],
    [[-1529, 1040], 2.15, 22, 15, 0.264],
    [[-1614, 1174], 2.16, 23, 15, 0.258],
    [[-1669, 1259], 2.16, 22, 16, 0.266],
  ])
    junction(b, pt, a, w, d, y)
}
export function esquermes(b) {
  tacq(b)
  for (let [i, p] of [
    [2, [-1765, 1306]],
    [2, [-1682, 1368]],
    [3, [-1808, 1360]],
    [3, [-1717, 1425]],
    [4, [-1796, 1489]],
    [5, [-1817, 1590]],
    [6, [-1955, 1630]],
    [7, [-1934, 1720]],
  ])
    sideStreet(b, extension.isly[i], p, 4.67)
  for (let [i, p] of [
    [4, [-2096, 1272]],
    [5, [-2091, 1233]],
  ])
    sideStreet(b, extension.bonte[i], p, 4.02, 3.88)

  road(b, 'isly', 4.61, 9.6, { park: true, y: 0.073 })
  road(b, 'desmoulins', 3.86, 7.89, { park: true, quiet: true, y: 0.068 })
  road(b, 'vergniaud', 3.72, 7.32, { park: true, quiet: true, y: 0.062 })
  road(b, 'bonte', 3.98, 8.06, { park: true, quiet: true, y: 0.063 })
  road(b, 'musset', 3.05, 6.2, { park: true, quiet: true, y: 0.054, sign: false })
  road(b, 'delavigne', 2.89, 5.94, { park: true, quiet: true, y: 0.054, sign: false })
  road(b, 'bassee', 3.84, 7.56, { park: true, y: 0.054 })
  road(b, 'moselle', 4.51, 9.92, { trees: true, y: 0.057, sign: false })
  road(b, 'brasserie', 2.76, 5.91, { quiet: true, y: 0.052, sign: false })
  road(b, 'bonteCour', 2.51, 5.49, { quiet: true, y: 0.058, sign: false })
  for (let [pt, a, w, d] of [
    [[-2073, 1353], -0.587, 19.3, 7.72],
    [[-1851, 1537], 0.55, 19.7, 7.71],
    [[-2167, 1214], -0.1, 17, 5.02],
  ]) {
    tile(new Frame(b, ...pt, a), 0, 0, 0.254, w, d, ink, ROAD)
  }
  for (let [pt, a, w, d] of [
    [[-2073, 1353], 0.981, 18.42, 12.7],
    [[-2210, 1151], 0.98, 12, 9.21],
    [[-2240, 1113], 2.19, 15.4, 11.41],
    [[-1851, 1537], 2.14, 21, 14],
    [[-2018, 1435], 1.2, 17, 11],
    [[-2167, 1214], 0.98, 16, 9.12],
  ]) {
    junction(b, pt, a, w, d)
  }
}

// Stop the side-street kerbs short of the through lanes. The top course of asphalt
// extends over the footway to keep the junction open between painted crossings.
export function sideStreet(b, p, q, clearance, width = 5) {
  const f = street(b, p, q),
    half = f.w / 2,
    r = width / 2
  b.roads?.push({ name: 'branch' + p.join(','), points: [p, q], radii: [r, r + 3, ROAD] })
  tile(f, 0, 0, 0.047, f.w, width, ink, ROAD)
  tile(f, Math.min(f.w, clearance + 12) / 2 - half, 0, 0.221, Math.min(f.w, clearance + 12), width, ink, ROAD)
  if (f.w > clearance + 7.4)
    for (let s of sides) {
      tile(f, clearance / 2 + 3.7, s * (r + 1.484), 0.149, f.w - clearance - 7.4, 3, stone, FLAGS)
      tile(f, clearance / 2 + 3.7, s * (r + 0.11), 0.16, f.w - clearance - 7.4, 0.25, 0xddd3c6, FLAGS)
    }
  if (f.w > clearance + 4) stripes(f, clearance + 2.47 - half, r, 0.234)
}
function cormontaigne(b) {
  const f = new Frame(b, -1648, 1217),
    r = rng(13586)
  tile(f, 0, 0, 0.036, 73, 91, 0xae9f8b, SETTS)
  for (let [x, z, w, d] of [
    [-3, -30, 28, 8],
    [-20, 0, 7, 16],
    [16, 23, 8, 9],
  ]) {
    tile(f, x, z, 0.061, w, d, 0x576733, SOIL)
    for (let s of sides) tree(f, x + s * w * 0.314, z, 6.55 + r() * 2, r)
  }
  for (let s of sides) {
    for (let j = -1; j <= 1; j++) tree(f, 18 * j, s * 34, 8.22 + r() * 2, r)
    lamp(f, 19 * s, -18 * s, 0.15, 6.23)
  }
  for (let [p, q] of [
    [
      [-1679, 1174],
      [-1645, 1220],
    ],
    [
      [-1645, 1220],
      [-1619, 1257],
    ],
  ]) {
    const g = street(b, p, q)
    b.roads?.push({ name: 'cormontaigneDiagonal', points: [p, q], radii: [4.06, 4.06, ROAD] })
    tile(g, 0, 0, 0.225, g.w, 8.12, ink, ROAD)
    for (let s of sides) stripes(g, s * (g.w / 2 - 9.86), 4, 0.237)
  }
  junction(b, [-1645, 1220], 2.159, 21, 12.1, 0.246)
  // The opposite approach now belongs to the continuous Rue de Turenne.
  sideStreet(b, [-1619, 1257], [-1598, 1286], 3.71, 7.4)
  const stop = f.shift(-18, -4, Math.PI / 2)
  tile(stop, 0, 0, 0.228, 9.88, 3.302, 0x484748, SETTS)
  for (let s of sides) {
    for (let i = 0; i < 8; i++) stop.box(i - 3.5, s * 1.56, 0.232, 0.063, 0.077, 1.17, iron)
    stop.box(0, s * 1.56, 1.377, 7.89, 0.096, 0.106, iron)
  }
  marker(stop, 'cormontaigne', -4.06, -1.68)
}

// Parked hatchbacks and estates share an eight-point section. Keep the bonnet,
// tailgate and glass at different slopes in the close street views.
export function parked(f, c, y) {
  const estate = c % 3 === 0,
    long = estate ? 2.247 : 2.041
  function ring(x, a, b, h) {
    return [
      [-a + 0.19, b],
      [a - 0.19, b],
      [a, b - 0.172],
      [a, -b + 0.172],
      [a - 0.19, -b],
      [-a + 0.19, -b],
      [-a, -b + 0.172],
      [-a, b - 0.172],
    ].map(([u, v]) => f.p(x + u, y + h, v))
  }
  const rings = [
    ring(0, long - 0.13, 0.807, 0.158),
    ring(0, long, 0.889, 0.389),
    ring(0, long - 0.04, 0.904, 0.693),
    ring(0, long - 0.188, 0.843, 0.832),
    ring(-0.252, long - 0.492, 0.829, 0.862),
    ring(-0.417, estate ? 1.302 : 1.049, 0.702, estate ? 1.506 : 1.424),
    ring(-0.429, estate ? 1.177 : 0.91, 0.624, estate ? 1.566 : 1.494),
  ]
  for (let j = 1; j < rings.length; j++) {
    let a = rings[j - 1],
      b = rings[j]
    for (let i = 0; i < 8; i++) {
      let t = (i + 1) % 8
      f.b.quad(a[i], a[t], b[t], b[i], j === 1 ? 0x34373c : j === 5 ? 0x405363 : c)
    }
  }
  for (let i = 1; i < 7; i++) f.b.tri(rings[6][0], rings[6][i], rings[6][i + 1], c)
  for (let s of sides) {
    const g = f.shift(s * (long - 0.024), 0, (-s * Math.PI) / 2)
    g.face(0, 0.037, y + 0.394, 0.487, 0.116, white)
    g.face(-0.21, 0.042, y + 0.395, 0.044, 0.114, 0x465c9c)
    for (let t of sides) {
      g.face(t * 0.549, 0.011, y + 0.539, 0.314, 0.129, s < 0 ? 0xc2271f : 0xf1eadf)
      const cx = long * 0.631 * t
      for (let j = 0; j < 10; j++) {
        const p = (i, r) =>
          f.p(cx + r * Math.cos(i * 0.2 * Math.PI), y + 0.322 + r * Math.sin(i * 0.2 * Math.PI), s * 0.914)
        f.b.quad(p(j, 0.32), p(j + 1, 0.32), p(j + 1, 0.18), p(j, 0.18), 0x242428)
        f.b.tri(p(j, 0.18), p(j + 1, 0.18), p(j, 0), 0xa8a8a6)
      }
    }
    beam(f, [-0.21, y + 0.84, 0.828 * s], [-0.32, y + (estate ? 1.52 : 1.421), 0.703 * s], 0.086, 0x22262b)
    f.box(0.736, s * 0.883, y + 0.943, 0.226, 0.264, 0.134, c)
  }
}

// At Place Antoine-Tacq the street splits around three planted traffic islands.
function tacq(b) {
  const f = new Frame(b, -2027, 1798, 0.461)
  tile(f, 0, 0, 0.038, 65, 42, 0xb6ad9f, FLAGS)
  const r = rng(4845)
  for (const [i, line] of [
    [
      [-2038, 1807],
      [-2019, 1817],
    ],
    [
      [-2008, 1780],
      [-2013, 1783],
      [-2029, 1794],
      [-2038, 1807],
    ],
    [
      [-2008, 1780],
      [-2010, 1785],
      [-2017, 1807],
      [-2019, 1817],
      [-2030, 1845],
    ],
    [
      [-2025, 1748],
      [-2026, 1780],
      [-2029, 1794],
    ],
    [
      [-2017, 1811],
      [-2001, 1797],
      [-1972, 1784],
    ],
  ].entries()) {
    const { band } = path(b, line),
      half = [4.56, 4.02, 3.67, 3.38, 2.69][i]
    b.roads?.push({ name: 'tacq' + i, points: line, radii: [half, half, ROAD], kerb: 0.214 })
    band(-half, half, 0.194 + i * 0.005, ink, ROAD)
  }
  const islands = [
    [
      [-2048, 1796],
      [-2034, 1786],
      [-2036, 1796],
      [-2040, 1801],
    ],
    [
      [-2030, 1805],
      [-2017, 1793],
      [-2022, 1809],
    ],
    [
      [-2020, 1777],
      [-2018, 1772],
      [-2013, 1776],
    ],
    [
      [-2011, 1815],
      [-2002, 1805],
      [-2005, 1818],
    ],
  ]
  for (const island of islands) plaza(b, island, 0, 0.226, 0x67753a, SOIL)
  for (let [x, z] of [
    [-2047, 1809],
    [-2005, 1812],
    [-2021, 1799],
    [-2038, 1787],
    [-2011, 1827],
  ])
    tree(new Frame(b, x, z), 0, 0, 5.35 + r() * 3.26, r)
  stripes(new Frame(b, -2008, 1780, 2.147), -4.66, 4.13, 0.227)
  marker(f, 'isly', -8, -6.72)
}

// Connect the industrial estate's smaller circle to the two mouths on
// the west side of the long wooded island at the end of Rue de la Bassée.
export function portAccess(b) {
  const r = rng(717)
  const loop = [
    [-2479, 1493],
    [-2492, 1497],
    [-2501, 1504],
    [-2510, 1518],
    [-2517, 1544],
    [-2518, 1565],
    [-2516, 1582],
    [-2511, 1603],
    [-2498, 1617],
    [-2478, 1624],
    [-2460, 1621],
    [-2441, 1602],
    [-2432, 1578],
    [-2428, 1551],
    [-2433, 1515],
    [-2446, 1500],
    [-2465, 1492],
    [-2479, 1493],
  ]
  const edge = path(b, loop)
  edge.band(-5.9, -4.78, 0.21, 0x968e7f, SETTS)
  edge.band(-6.27, -5.9, 0.27, stone, FLAGS)
  const f = new Frame(b, -2473, 1556)
  for (let j = -2; j <= 2; j++)
    for (let i = -3; i <= 3; i++) {
      if (Math.hypot(i * 0.35, j * 0.39) > 1) continue
      const x = i * 9 + r() * 4,
        z = j * 18 + r() * 7
      f.round(x, z, 0.087, 6.3, 0.12, 0x637544, 6, 11)
      tree(f, x, z, 10 + r() * 9, r)
    }
  const hub = new Frame(b, -2570, 1498)
  hub.round(0, 0, 0.085, 17.74, 0.143, stone, 17.74, 54)
  hub.round(0, 0, 0.225, 17.25, 0.064, 0x77864b, 17.25, 54)
  for (let i = -2; i <= 2; i++) tree(hub, -9, i * 5, 4.53 + r() * 3.8, r)
  for (let [x, z, a, key] of [
    [-2392, 1560, -0.59, 'portSortie'],
    [-2455, 1588, 2.48, 'versBassee'],
    [-2536, 1536, -2.61, 'portSortie'],
    [-1015, 2077, 0.18, 'versMetz'],
    [-2409, 1610, 0.19, 'versMetz'],
  ]) {
    const g = new Frame(b, x, z, a - Math.PI / 2)
    for (let s of sides) g.round(s * 1.21, 0, 0.06, 0.061, 3.03, 0x777775, 0.06, 8)
    g.box(0, 0, 2.27, 3.5, 0.11, 0.87, white)
    g.face(0, 0.079, 2.32, 3.4, 0.77, 0x285754)
    fascia(g, key, -0.26, 0.103, 2.41, 2.66, 0.55)
    for (let s of sides) beam(g, [1.22, 2.52 + s * 0.17, 0.133], [1.45, 2.52, 0.133], 0.054, white)
  }
  for (const [x, z, a] of [
    [-2490, 1504, -0.4],
    [-2509, 1571, 1.52],
    [-2440, 1573, -1.32],
    [-2442, 1526, 1.31],
    [-2564, 1509, 0.52],
  ]) {
    const g = new Frame(b, x, z, a)
    lamp(g, 0, 0, 0.097, 8.3)
  }
}
