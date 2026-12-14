import { Frame, ROAD, FLAGS, SOIL, SETTS, rng } from './geometry.js'
import { path, plaza, tile } from './paving.js'
import { street } from './downtown.js'
import { bus, shelter } from './brandt.js'
import { postesDeck, faubourgPostes } from './chuAxes.js'
import { oldPaving } from './crossings.js'
import { approachDeck } from './lambret.js'
import { lamp, travellers } from './street.js'
import { parking } from './northQuarter.js'
import { tree } from './promenades.js'

const asphalt = 0x5e5c5a,
  stone = 0xb4ada0,
  cream = 0xddd6c7,
  iron = 0x393e40,
  red = 0xae3731
const centre = [-953.5, 2094],
  outer = 45.86,
  grade = 0.331,
  tau = Math.PI * 2
const sides = [-1, 1]
const radial = (a, r) => [centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a)]
const point = (f, x, z) => {
  const [a, , c] = f.p(x, 0, z)
  return [a, c]
}

// One surface around the six light wells. Follow the inner lane of each
// boulevard to its first vertex outside the ring. The second pair of numbers
// sets the width of the mouth and the approach, in metres from the centreline.
export const mouths = [
  [[-975, 2062], [-996, 2036.69], 8.77, 7.132, 4.22, 'both'],
  [[-935, 2059], [-923.8, 2038.1], 4.84, 3.188, 3.43, 'both'],
  [[-917, 2079], [-891, 2066.42], 8.72, 6.961, 3.5, 'both'],
  [[-915, 2100], [-889, 2103.46], 5.58, 3.41, 3.69, 'both'],
  [[-928, 2124], [-922.8, 2150], 3.94, 3.05, 4.24, 'entry'],
  [[-968, 2129], [-991.1, 2155.4], 5.37, 4.34, 3.23, 'entry'],
  [[-985, 2118], [-998.5, 2147.25], 4.03, 3.15, 1.98, 'exit'],
  [[-992, 2105], [-1002, 2131.2], 3.45, 3.05, 1.188, 'exit'],
  [[-993, 2099], [-1017, 2094.43], 4.36, 2.86, 2.08, 'entry'],
  [[-992, 2084], [-1015, 2082.4], 4.58, 2.79, 2.15, 'exit'],
]
function crossing(f, t, w) {
  const n = Math.floor((2 * w - 0.33) / 0.88)
  for (let i = 0; i < n; i++)
    tile(f, t, (i - (n - 1) * 0.5) * 0.88, grade + 0.024, 3.36, 0.429, 0xe8e4d9, FLAGS)
}
function yieldSign(f, x, z) {
  const g = f.shift(x, z, Math.PI * 0.5)
  g.round(0, 0, 0.11, 0.041, 2.821, iron, 0.041, 7)
  const tri = (s, d, col) =>
    g.b.tri(g.p(-s, 2.69 + s * 0.54, d), g.p(s, 2.69 + s * 0.54, d), g.p(0, 2.69 - s * 1.188, d), col)
  tri(0.489, -0.048, red)
  tri(0.342, -0.066, 0xf3eddb)
}
function kerb(b, points) {
  const road = path(b, points)
  road.band(0, 0, grade - 0.135, 0x938976, 0, grade + 0.098)
  road.band(-0.157, 0.157, grade + 0.098, stone, FLAGS)
  road.band(-0.033, 0.033, grade + 0.102, cream, FLAGS)
}

function mouth(b, [[x, z], end, w, r, splay, mode]) {
  // Frame at the foot of the perpendicular from Dorez to this approach.
  const arm = street(b, [x, z], end),
    a = arm.a
  const offset = (z - centre[1]) * arm.c - (x - centre[0]) * arm.s
  const at = (x - centre[0]) * arm.c + (z - centre[1]) * arm.s
  const f = new Frame(b, ...centre, a).shift(0, offset)
  const endX = at + arm.w
  const cut = Math.sqrt(outer ** 2 - offset ** 2)
  const bounds = sides.map((s) => {
    const theta = Math.asin((offset + s * w) / outer)
    const arc = a + theta + (s * splay) / outer
    // The control point is on the tangent to the ring. At the other
    // end it lines up with the tapered carriageway.
    const tangent = outer * Math.cos(theta) - s * Math.tan(theta) * splay * 0.48
    const start = radial(arc, outer),
      control = point(f, tangent, w * s)
    const u = cut + 4.47
    const top = point(f, u, s * (w + ((r - w) * (u - tangent)) / (endX - tangent)))
    const curve = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12
      return start.map((p, k) => p * (1 - t) ** 2 + 2 * control[k] * t * (1 - t) + top[k] * t * t)
    })
    curve.push(point(f, endX, s * r))
    kerb(b, curve)
    return { arc, curve }
  })
  const [lo, hi] = bounds
  const edge = [...lo.curve, ...hi.curve.slice().reverse()]
  // A short inset joins the approach to the annulus without a radial crack.
  plaza(b, [...edge, point(f, cut - 4, 0)], a, grade, asphalt, ROAD)
  const stripe = cut + (mode === 'exit' ? 7.92 : 8.6)
  const walkR = w + (r - w) * ((stripe - cut) / (endX - cut))
  crossing(f, stripe, walkR)
  if (mode !== 'exit') {
    const min = mode === 'entry' ? -w + 0.41 : 0.31
    for (let v = min + 0.25; v < w - 0.08; v += 0.738) {
      const cx = Math.sqrt(outer ** 2 - (v + offset) ** 2) + 0.73
      b.tri(
        f.p(cx, grade + 0.025, v - 0.251),
        f.p(cx, grade + 0.025, v + 0.251),
        f.p(cx + 0.75, grade + 0.025, v),
        cream,
      )
    }
    yieldSign(f, cut + 4.7, walkR + 0.94)
  }
  // Refuge islands and white hatch marks stop before the zebra stripes.
  if (mode === 'both') {
    const width = r > 5 ? 0.83 : 0.39
    const len = endX - cut - 11.91
    if (len > 0) tile(f, endX - len / 2, 0, grade + 0.018, len, 0.118, cream, SETTS)
    const nose = f.shift(cut + 4.22, 0)
    nose.round(-1.59, 0, grade, width, 0.106, stone, width, 14)
    nose.box(0, 0, grade, 3.18, 2 * width, 0.106, stone)
    nose.round(1.59, 0, grade, width, 0.106, stone, width, 14)
    nose.round(-0.929, 0, grade + 0.105, 0.083, 0.91, iron, 0.072, 7)
    nose.box(-0.929, 0, grade + 0.693, 0.144, 0.303, 0.236, cream)
  }
  return { lo: lo.arc, hi: hi.arc }
}

function carriageway(b) {
  const blocks = mouths
    .map((p) => mouth(b, p))
    .map(({ lo, hi }) => (lo < 0 ? { lo: lo + tau, hi: hi + tau } : { lo, hi }))
    .sort((a, c) => a.lo - c.lo)
  for (let j = 0; j < blocks.length; j++) {
    const a = blocks[j].hi,
      c = blocks[(j + 1) % blocks.length].lo + (j === blocks.length - 1 ? tau : 0)
    if (c <= a) throw Error('Dorez overlap at ' + a)
    const n = Math.ceil(((c - a) * outer) / 0.78)
    kerb(
      b,
      Array.from({ length: n + 1 }, (_, i) => radial(a + ((c - a) * i) / n, outer)),
    )
    if ((c - a) * outer > 7) {
      const [x, z] = radial((a + c) / 2, outer + 1.482)
      lamp(new Frame(b, x, z), 0, 0, 0.19, 9.18)
    }
  }
  const ring = path(
    b,
    Array.from({ length: 241 }, (_, i) => radial((tau * i) / 240, 38.7)),
  )
  ring.band(-7.185, 8.37, grade - 0.009, asphalt, ROAD)
  ring.band(7.45, 7.72, grade + 0.018, 0x93887c, SETTS)
  ring.band(7.232, 7.376, grade + 0.023, cream, FLAGS)
  for (let i = 0; i < 61; i++) {
    const a = (tau * i) / 61
    const f = new Frame(b, ...radial(a, 38.48), a + Math.PI * 0.5)
    tile(f, 0, 0, grade + 0.012, 1.79, 0.124, cream, FLAGS)
  }
}

const metz = [
  [-993, 2099],
  [-999, 2098],
  [-1003, 2097],
  [-1005, 2097],
  [-1039, 2090],
  [-1058, 2086],
  [-1122, 2072],
  [-1165, 2064],
  [-1179, 2061],
]

function approaches(b) {
  b.roads?.push({ name: 'Metz', points: metz, radii: [2.79, 5.5, ROAD] })
  const road = path(b, metz)
  road.band(-5.5, 5.5, 0.162, stone, FLAGS)
  road.band(-2.79, 2.79, 0.18, asphalt, ROAD)
  // Two arms at Dorez converge on a single deck over the A25, the
  // entrance ramp and the railway, then descend parallel to Lillenium.
  for (const [points, width] of [
    [
      [
        [-968, 2129],
        [-991.1, 2155.4],
        [-1004, 2167],
        [-1009, 2168],
      ],
      4.34,
    ],
    [
      [
        [-985, 2118],
        [-998.5, 2147.25],
        [-1005, 2156],
        [-1011, 2159],
      ],
      3.15,
    ],
  ]) {
    const line = path(b, points)
    line.band(-width - 1.25, width + 1.25, 0.146, stone, FLAGS)
    line.band(-width, width, 0.184, asphalt, ROAD)
    line.band(-0.063, 0.063, 0.196, cream, FLAGS)
  }
  plaza(
    b,
    [
      [-1008, 2153],
      [-999, 2152],
      [-990, 2159],
      [-1007, 2171],
      [-1016, 2165],
    ],
    -0.757,
    0.209,
    asphalt,
    ROAD,
  )
  approachDeck(
    b,
    postesDeck,
    6.84,
    1.396,
    (run, end) => 0.184 + 5.94 * Math.min(1, run / 64, end / 71),
    4,
    751,
    true,
  )
  oldPaving(
    b,
    [
      { name: 'Rue du Faubourg des Postes', points: faubourgPostes, radii: [4.15, 7.672, ROAD] },
      {
        name: 'Rue Geneviève Anthonioz-De Gaulle',
        points: [
          [-1069, 2438],
          [-1107, 2432],
          [-1160, 2425],
        ],
        radii: [3.28, 6.61, ROAD],
      },
      {
        name: 'Rue de Marquillies',
        points: [
          [-1033, 2443],
          [-1044, 2442],
          [-1069, 2438],
        ],
        radii: [3.08, 5.837, ROAD],
      },
    ],
    true,
  )
  const landing = new Frame(b, -1072, 2371, 1.517)
  tile(landing, 0, 0, 0.217, 11.4, 10.44, asphalt, ROAD)
  const median = [
    [-982, 2138],
    [-988, 2146],
    [-998, 2156],
    [-990, 2142],
  ]
  plaza(b, median, 0.75, 0.242, stone, SETTS)
}

function pavement(b) {
  const g = new Frame(b, ...centre)
  tile(g, 0, -20, 0.045, 172, 108, stone, FLAGS)
  plaza(
    b,
    [
      [-1047, 2120],
      [-957, 2124],
      [-888, 2127],
      [-877, 2140],
      [-877, 2198],
      [-1075, 2209],
    ],
    0,
    0.047,
    0x667547,
    SOIL,
  )
  tile(g, 85, 13, 0.078, 95, 58, 0xbab5ac, FLAGS)
  // The walks and cycle route wrap around the south side of the interchange.
  const curb = path(
    b,
    Array.from({ length: 169 }, (_, i) => radial((tau * i) / 168, outer)),
  )
  curb.band(-6.15, 0.8, 0.095, 0xb6ada1, FLAGS)
  curb.band(-5.74, -4.14, 0.113, 0x996358, ROAD)
  for (const d of [4.045, 5.788]) curb.band(-d, -d - 0.103, 0.122, cream, FLAGS)
  const walk = path(b, [
    [-846, 2121],
    [-876, 2119],
    [-899, 2116],
    [-909, 2119],
    [-912.4, 2124.5],
  ])
  walk.band(-5.71, 5.71, 0.093, 0xbab9ae, FLAGS)
  walk.band(-0.88, 0.88, 0.119, 0x955f54, ROAD)
  // Recessed bus bays keep the platforms outside the circulating lanes.
  for (const [x, z, a] of [
    [-955, 2047.4, 0.097],
    [-1000.7, 2070.7, 1.49 - Math.PI],
  ]) {
    const stop = new Frame(b, x, z, a)
    const bay = [
      [-14, 2.2],
      [-8, -2.16],
      [8, -2.16],
      [14, 2.2],
    ]
    plaza(
      b,
      bay.map(([u, v]) => point(stop, u, v)),
      a,
      0.283,
      asphalt,
      ROAD,
    )
    tile(stop, 0, -2.07, 0.298, 16, 0.157, cream, FLAGS)
    for (let j = -3; j <= 3; j++) tile(stop, j * 2.087, 1.65, 0.342, 1.039, 0.139, cream)
    bus(stop, 'dorez')
    travellers(stop.shift(0, -3.03), 6, 11.91, 1.08, 246, 0.175, false)
  }
  shelter(new Frame(b, -1006.9, 2070.5, 1.49 - Math.PI), 6.62, 'dorez')
  bus(new Frame(b, -977, 2153.72, -0.818), 'dorez')
  const layby = street(b, [-966, 2142], [-992, 2170])
  tile(layby, 0, 0, 0.073, layby.w, 7.17, 0xb7ada0, FLAGS)
  tile(layby, 0, 1.06, 0.093, layby.w, 4.96, asphalt, ROAD)
  for (const side of sides) tile(layby, side * 10.7, 1.06, 0.107, 0.11, 3.54, cream)
  shelter(layby.shift(0.76, -2.81), 7.62, 'dorez')
  const r = rng(1703)
  // The triangular park-and-ride is bounded by the motorway and the two ramps.
  plaza(
    b,
    [
      [-1010, 2199],
      [-986, 2178],
      [-966, 2171],
      [-943, 2169],
      [-938, 2198],
    ],
    0,
    0.061,
    0x746e68,
    ROAD,
  )
  parking(b, [-1001, 2195], [-944, 2193], r)
  parking(b, [-986, 2183], [-945, 2180], r)
  parking(b, [-967, 2175], [-946, 2174], r)
  path(b, [
    [-984, 2148],
    [-973, 2159],
    [-964, 2176],
    [-963, 2188],
  ]).band(-2.24, 2.24, 0.078, asphalt, ROAD)
  for (const [x, z] of [
    [-994, 2171],
    [-1007, 2182],
    [-970, 2168],
    [-957, 2165],
    [-947, 2164],
    [-941, 2167],
    [-937, 2187],
    [-935, 2173],
    [-935, 2152],
    [-911, 2164],
    [-910, 2149],
    [-908, 2137],
    [-902, 2143],
    [-896, 2140],
    [-1021, 2107],
    [-1017, 2120],
    [-1011, 2113],
    [-957, 2159],
    [-948, 2157],
    [-935, 2167],
    [-1015, 2050],
    [-1007, 2058],
    [-899, 2031],
    [-904, 2037],
  ]) {
    tree(new Frame(b, x, z), 0, 0, 6.98 + 3.15 * r(), r)
  }
  travellers(g.shift(4, -56), 13, 21, 4.86, 59, 0.124, false)
  travellers(g.shift(68, 21), 8, 29, 2.91, 189, 0.128, false)
}

export function dorez(b) {
  pavement(b)
  approaches(b)
  carriageway(b)
}
