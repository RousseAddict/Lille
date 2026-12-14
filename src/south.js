import {
  Frame,
  beam,
  rng,
  BRICK,
  CURTAIN,
  LIMESTONE,
  ROAD,
  SETTS,
  FLAGS,
  SOIL,
  SLATE,
  PANE,
  tint,
} from './geometry.js'
import { path, tile } from './paving.js'
import { south } from './routes.js'
import { bench, tree } from './promenades.js'
import { road, junction, sideStreet, marker, stripes, parked } from './streetsWest.js'
import { arch } from './auditoriums.js'
import { lamp, travellers } from './street.js'
import { carriage, dormer, street } from './downtown.js'
import { fascia } from './signs.js'
const ink = 0x5f5d5a,
  iron = 0x343b3e,
  stone = 0xb9afa0,
  pale = 0xe2d7bf,
  pi = Math.PI,
  sides = [-1, 1]

function metro(g, label) {
  tile(g, 0, 0, 0.239, 7.32, 3.51, iron, SETTS)
  for (let j = 0; j < 11; j++)
    tile(g, 3.325 - j * 0.405, 0, 0.262, 0.372, 3.216, 0x999489 - 0x080706 * j, FLAGS)
  for (let s of sides) {
    g.box(0, s * 1.786, 0.173, 7.54, 0.246, 0.48, 0x95877b)
    g.box(0, s * 1.786, 0.653, 7.53, 0.157, 0.666, 0x6b8783, CURTAIN)
    g.box(0, s * 1.786, 1.301, 7.62, 0.167, 0.101, iron)
    for (let i = -3; i <= 3; i++) g.box(i, s * 1.786, 0.696, 0.071, 0.218, 0.648, iron)
  }
  g.box(-3.635, 0, 0.217, 0.267, 3.843, 1.136, stone)
  const sign = g.shift(3.26, -1.996)
  sign.box(0, 0, 0.16, 0.226, 0.271, 4.92, iron)
  sign.box(0, 0, 4.384, 1.206, 0.311, 1.155, 0xc13228)
  sign.box(0, 0, 3.368, 3.16, 0.214, 0.761, iron)
  for (let a of [0, pi]) {
    const t = sign.shift(0, 0, a)
    fascia(t, 'metro', 0, 0.174, 4.413, 0.917, 1.058)
    fascia(t, label, 0, 0.124, 3.417, 2.91, 0.655)
  }
}
export function quartier(b) {
  parvisDeCroix(b)
  for (let [key, r, w] of [
    ['gambetta', 3.313, 8.04],
    ['aventure', 3.732, 7.211],
    ['marche', 3.609, 7.52],
    ['guesde', 3.013, 6.713],
    ['sarrazins', 2.432, 6.32],
    ['arcole', 2.712, 6.39],
    ['postes', 3.188, 7.431],
    ['postesNord', 3.188, 7.431],
    ['wazemmes', 2.816, 6.69],
  ]) {
    road(b, key, r, w, { quiet: true, y: 0.061 + 0.0013 * r, sign: key !== 'aventure' && key !== 'postesNord' })
  }
  for (let [p, q] of [
    [
      [-1257, 1704],
      [-1293, 1726],
    ],
    [
      [-1031, 1202],
      [-960, 1171],
    ],
  ]) {
    const g = street(b, p, q)
    b.roads?.push({ name: 'side' + p.join(','), points: [p, q], radii: [2.575, 5.71, ROAD] })
    tile(g, 0, 0, 0.085, g.w, 5.15, ink, ROAD)
    for (let s of sides) tile(g, 0, s * 4.166, 0.175, g.w, 3.087, stone, FLAGS)
  }
  for (let [p, a] of [
    [[-1058, 1139], -0.589],
    [[-990, 1094], -0.589],
    [[-1031, 1202], 1.18],
    [[-960, 1171], 1.177],
    [[-989, 1300], -0.419],
    [[-918, 1274], -0.386],
    [[-934, 1486], 1.289],
    [[-911, 1567], 1.309],
    [[-821, 1836], 2.041],
  ]) {
    junction(b, p, a, 16.97, 9.81, 0.229)
  }
  metro(new Frame(b, -906, 1555, 1.282), 'mWaz')
  for (let [x, z, a] of [
    [-1103, 1324, -0.398],
    [-781, 938, -0.59],
    [-921, 1234, 1.18],
  ])
    travellers(new Frame(b, x, z, a), 10, 21.26, 2.38, 272, 0.115, false)
}
function boulevard(b, key, branches) {
  const monte = key === 'montebello',
    points = south[key],
    random = rng(monte ? 35 : 464)
  const { band, along } = path(b, points),
    edge = monte ? 7.132 : 6.961
  b.roads?.push({ name: key, points, radii: [edge, 16.21, ROAD], kerb: 0.22 })
  band(-edge, edge, 0.111, ink, ROAD)
  for (let s of sides) {
    band(s * edge, s * 16.21, 0.204, stone, FLAGS)
    band(s * edge, s * edge, 0.108, stone, FLAGS, 0.221)
    band(s * edge, s * (edge + 0.229), 0.22, pale, FLAGS)
    band(s * (edge + 2.55), s * (edge + 4.557), 0.216, 0x726c64, ROAD)
    band(s * 3.842, s * 3.948, 0.129, 0xddd6c8, FLAGS)
  }
  along((f, d, i) => {
    if (d < 12) return
    const section = d - 13.81
    if (section > 2) {
      tile(f, d * 0.5, 0, 0.133, section, 1.764, 0xac9d88, SETTS)
      tile(f, d * 0.5, 0, 0.149, section - 0.429, 1.386, monte ? 0x996252 : 0x69743b, monte ? ROAD : SOIL)
    }
    for (const s of sides) {
      const verge = s * (edge + 1.316)
      for (let x = 9.29; x < d - 8.471; x += 10.285) {
        tile(f, x, verge, 0.226, 2.03, 2.05, 0x604e39, SOIL)
        if (monte && i === 12 && s > 0 && Math.abs(x - 70) < 9) continue
        if (i === 10 && monte && s > 0 && x < 28) continue
        const h = (monte ? 8.71 : 10.87) + 3.418 * random()
        tree(f, x, verge, h, random)
      }
      for (let x = 11.5; x < d - 8; x += 28.31) {
        if (monte && s > 0 && ((i === 12 && Math.abs(x - 70) < 9) || (i === 10 && x < 25))) continue
        lamp(f, x, verge, 0.22, 8.404)
        travellers(f.shift(x, s * 12.604), 2, 4.679, 0.926, Math.round(random() * 12876), 0.211, false)
      }
      for (let x = 10; x < d - 9; x += 6.08) {
        if (monte && s > 0 && ((i === 10 && x < 26) || (i === 12 && Math.abs(x - 70) < 7))) continue
        if (random() < 0.389)
          parked(
            f.shift(x, (edge + 3.55) * s, s < 0 ? pi : 0),
            [0xbfc3c1, 0x3c454b, 0x454755, 0x7c2e2c, 0x777370][Math.floor(random() * 5)],
            0.217,
          )
        tile(f, x, s * 5.192, 0.125, 2.076, 0.099, pale, FLAGS)
      }
      if (d > 55 && random() < 0.75)
        carriage(f.shift(d * 0.43 + s * 7.52, s * 2.273, s < 0 ? pi : 0), s > 0 ? 0x395568 : 0xadada7, 0.123)
      if (d > 69 && s > 0) marker(f, key, 8.47, 11.829)
    }
    if (i > 0 && d > 28) stripes(f, 4.018, edge, 0.166)
  })
  for (let [i, q] of branches) sideStreet(b, points[i], q, edge, 5.53)
}
export function montebello(b) {
  // Rue Moillet meets the boulevard on its surveyed axis.
  boulevard(b, 'montebello', [])
  metro(new Frame(b, -1255, 1724, 0.906 + pi), 'mMonte')
  lycee(b)
}
export function victor(b) {
  // IGN supplies the full side streets, including the bends beyond the kerbs.
  boulevard(b, 'victor', [[18, [221, 1504]]])
  const g = new Frame(b, 391, 1413, -0.023)
  tile(g, 0, 0, 0.071, 109, 29, stone, FLAGS)
  for (let s of sides) {
    for (let x of [11, 20, 29]) tree(g, x * s, -10, 8.251, rng(239 + x))
    bench(g.shift(6.4 * s, -10.09))
  }
  travellers(g.shift(0, -10.28), 18, 24.32, 4.922, 886, 0.171, false)
}
function lycee(b) {
  const f = new Frame(b, -1155, 1834, 0.91).shift(70, 14.169, pi)
  const trim = 0xd8c6a5
  for (let s of sides) {
    const g = f.shift(s * 16.1, -1.418)
    g.box(0, -2.11, 0.1, 18.22, 4.163, 13, 0xca9272, BRICK)
    for (let i = -2; i <= 2; i++) {
      const x = i * 3.438
      for (let k = 0; k < 2; k++) {
        const y = k ? 7.17 : 1.383
        arch(g, x, 0.17, y, 1.068, 3.153, 0.219, trim)
        g.box(x, 0.186, y - 0.133, 2.843, 0.459, 0.266, trim)
        for (let t of [-1, 1]) g.box(x + t * 1.382, 0.129, y, 0.309, 0.391, 4.142, trim)
      }
    }
    for (let y of [0.386, 6.32, 12.205, 12.85]) g.box(0, 0.232, y, 18.729, 0.756, 0.394, trim)
    for (let i = 0; i < 16; i++) g.box(0, 0.077, i * 0.389, 18.32, 0.239, 0.155, trim)
    g.box(0, -5.47, 13, 18.51, 12.477, 4.603, 0x898b95, SLATE, 18.007, 0.178)
    for (let i of [-1, 0, 1]) dormer(g.shift(0, -0.607), 5 * i, 13, 2.027)
  }
  f.box(0, -1.017, 0, 14.24, 2.03, 15.611, trim, LIMESTONE)
  arch(f, 0, 0.213, 0.159, 4.59, 7.297, 0.864, pale)
  f.box(0, -6.75, 15.61, 14.89, 14.722, 4.489, 0x9399a5, SLATE, 11.26, 0.71)
  for (let s of sides) {
    for (let k = 0; k < 29; k++) f.box(5.95 * s, 0.304, k * 0.498, 2.279, 0.556, 0.424, pale)
    f.box(3.443 * s, 0.361, 0.13, 1.824, 0.597, 7.86, trim, LIMESTONE)
  }
  for (let j = -12; j <= 12; j++) f.box(j * 0.226, 0.344, 0.21, 0.064, 0.14, 6.34, iron)
  f.box(0, 0.628, 13.138, 13.583, 0.347, 1.26, iron)
  for (let j = -15; j <= 15; j++) {
    const a = ((j + 15) * pi) / 30
    beam(
      f,
      [Math.cos(a) * 4.68, 7.297 + Math.sin(a) * 4.68, 0.58],
      [Math.cos(a) * 5.792, 7.297 + Math.sin(a) * 5.792, 0.58],
      0.234,
      pale,
      0.63,
    )
  }
  f.box(0, 0.31, 6.173, 7.731, 0.664, 1.416, trim, LIMESTONE)
  for (let s of sides) f.box(s * 2.471, 0.264, 7.677, 1.07, 0.514, 2.04, trim, LIMESTONE)
  f.box(0, 0.22, 7.538, 1.886, 0.336, 3.019, 0x656467, CURTAIN)
  for (let i of [-1, 1]) f.box(i * 2.49, 0.543, 0.19, 0.562, 0.69, 6.081, pale)
  f.box(0, 0.645, 6.017, 4.63, 0.254, 0.512, stone)
  fascia(f, 'lycee', 0, 0.829, 13.25, 12.52, 1.037)
  f.box(0, 0.338, 15.024, 15.212, 1.21, 0.551, pale)
}
function skylight(f, length) {
  const n = 14,
    r = 1.825
  for (let j = 0; j < n; j++) {
    const p = (x, k, d) => [x, 0.593 + d * Math.sin((k * pi) / n), d * Math.cos((k * pi) / n)]
    const world = (...args) => f.p(...p(...args))
    const dx = length * 0.5
    f.b.quad(
      world(-dx, j, r),
      world(dx, j, r),
      world(dx, j + 1, r),
      world(-dx, j + 1, r),
      0x75828a,
      PANE,
      0,
      0,
      length / 5,
      0.084,
    )
    for (let s of sides) f.b.tri(world(s * dx, 0, 0), world(s * dx, j, r), world(s * dx, j + 1, r), 0x5d5c59)
    for (let x = -dx; x <= dx + 0.001; x += length / 8)
      beam(f, p(x, j, r + 0.019), p(x, j + 1, r + 0.019), 0.081, 0xc4b8a5)
    if (j % 2 === 0) beam(f, p(-dx, j, r + 0.019), p(dx, j, r + 0.019), 0.058, iron)
    if (j === 0) for (let s of sides) f.box(0, s * (r + 0.067), 0.393, length + 0.18, 0.183, 0.314, pale)
  }
  f.box(0, 0, 0.137, length + 0.179, 3.864, 0.463, 0x777367)
}
export function porte(b) {
  streetsAroundDorez(b)
  const f = new Frame(b, -953.5, 2094, 0.47),
    r = rng(813)
  tile(f, 0, 0, 0.053, 103, 103, 0xb5aca1, FLAGS)
  const ring = (a, c, y, mat, col, skip = []) => {
    const point = (k, radius) => f.p(Math.cos((k * pi) / 96) * radius, y, Math.sin((k * pi) / 96) * radius)
    for (let j = 0; j < 192; j++) {
      const angle = (j * pi) / 96 + 0.47
      if (skip.some((t) => Math.abs(Math.atan2(Math.sin(t - angle), Math.cos(t - angle))) < 0.202)) continue
      f.b.quad(
        point(j, a),
        point(j + 1, a),
        point(j + 1, c),
        point(j, c),
        col,
        mat,
        (j * pi * a) / 96,
        a,
        (pi * a) / 96,
        c - a,
      )
    }
  }
  ring(30.1, 45.32, 0.255, ROAD, ink)
  ring(30.9, 31.21, 0.273, SETTS, 0x887e70)
  ring(31.21, 31.36, 0.279, FLAGS, pale)
  ring(44.9, 45.32, 0.28, FLAGS, stone, [-2.274, -1.159, -0.51, 0.121, 1.59, 2.263, 3.09, 3.397])
  // Yield triangles face traffic entering from the divided boulevards.
  for (const [x, z, a] of [
    [-1000, 2098, -0.14],
    [-907, 2100, Math.PI + 0.074],
    [-984, 2059, 0.846],
    [-930, 2054, 2.11],
  ]) {
    const lane = new Frame(b, x, z, a)
    for (let i = -3; i <= 3; i++) {
      const v = i * 0.705
      b.tri(lane.p(-0.14, 0.287, v - 0.24), lane.p(-0.14, 0.287, v + 0.24), lane.p(-0.82, 0.287, v), pale)
    }
  }
  ring(38.04, 38.61, 0.261, ROAD, 0x66615d)

  f.round(0, 0, 0.26, 30.94, 0.157, pale, 30.94, 96)
  f.round(0, 0, 0.42, 30.36, 0.063, 0x66763f, 30.36, 96, SOIL)
  tile(f, 4, -1, 0.491, 5.974, 55.78, stone, SETTS)
  ring(27.63, 30.16, 0.488, SOIL, 0x627446)
  for (let j = 0; j < 132; j++) {
    const a = (j * 2 * pi) / 132
    const shrub = f.shift(28.68 * Math.cos(a), 28.68 * Math.sin(a))
    if (Math.cos(a) > 0.04 && Math.cos(a) < 0.24) continue
    shrub.round(
      0,
      0,
      0.47,
      0.56 + r() * 0.641,
      0.14 + r() * 0.389,
      tint(0x627341, 0.68 + 0.727 * r()),
      0.6,
      7,
    )
  }
  for (let j = 0; j < 720; j++) {
    const x = r() * 52 - 26,
      z = r() * 51 - 26
    if (
      x * x + z * z > 26 * 26 ||
      Math.abs(z) < 6.4 ||
      Math.abs(x - 4) < 3.52 ||
      (Math.abs(x - 4) < 10.52 && z < 0)
    )
      continue
    const c = tint(0x708047, 0.61 + 0.57 * r())
    f.round(x, z, 0.47, 0.46 + r() * 0.49, 0.085 + r() * 0.28, c, 0.2 + r() * 0.27, 5)
  }
  for (const z of [-6.3, 6.3]) tile(f, 0, z, 0.502, 43.3, 0.219, pale, FLAGS)
  for (const x of [1, 7]) tile(f, x, 17.69, 0.504, 0.19, 22.4, pale, FLAGS)
  for (const x of [-18.3, 18.6])
    for (const z of [-5.42, 5.47]) f.box(x, z, 0.483, 0.46, 0.48, 0.779, 0x70766b)

  tile(f, 0, 0, 0.494, 43.33, 12.323, stone, SETTS)
  tile(f, 4, -18, 0.49, 19.95, 15.998, stone, SETTS)
  for (let j = 0; j < 48; j++) {
    const t = f.shift(0, 0, (2 * pi * j) / 48)
    tile(t, 0, 39.29, 0.27, 2.61, 0.144, pale, FLAGS)
    if (j % 4 === 0) {
      const x = t.p(0, 0, 46.98),
        angle = Math.atan2(x[2] - 2094, x[0] + 953.5)
      if (![-2.27, -1.16, -0.51, 0.12, 1.59, 2.26, 3.1, -2.97].some((a) => Math.cos(a - angle) > 0.975))
        lamp(t, 0, 46.98, 0.117, 9.45)
    }
  }
  for (let [x, z, w] of [
    [-7.6, -2.9, 10.12],
    [-5.8, 2.9, 13.518],
    [14.8, 3.7, 13.518],
    [17, -3, 10.12],
    [4.4, -14.6, 13.79],
    [4.3, -21.3, 13.66],
  ])
    skylight(f.shift(x, z), w)

  b.roads?.push({ name: 'faubourg', points: south.faubourg, radii: [6.45, 6.45, ROAD], kerb: 0.213 })
  const road = path(b, south.faubourg)
  road.band(-6.45, 6.45, 0.213, ink, ROAD)
  const metroEast = new Frame(b, -880.8, 2084.54, 0.071)
  metroEast.box(0, 0, 0.092, 20.825, 6.823, 4.793, 0x6a8790, CURTAIN)
  metroEast.box(0, 0, 4.881, 21.512, 7.325, 0.398, stone)
  for (let j = -5; j <= 5; j++) metroEast.box(j * 2, 0, 0.164, 0.241, 7.194, 4.772, iron)
  metroEast.box(0, 3.676, 3.286, 19.901, 0.19, 1.348, iron)
  fascia(metroEast, 'dorez', 0, 3.805, 3.428, 12.897, 1.017)
  // The métro pavilion opens onto the broad strip along Boulevard de Strasbourg.
  for (let j = -3; j <= 3; j++) {
    tile(metroEast, j * 5, 7.83, 0.113, 0.237, 7.64, 0x83796a, SETTS)
    metroEast.round(j * 3.35, 10.39, 0.12, 0.087, 1.03, iron, 0.078, 9)
  }
  for (let side of sides) {
    const end = metroEast.shift(side * 10.612, 0, (-side * pi) / 2)
    end.box(0, 0.236, 3.637, 7.412, 1.44, 0.304, iron)
    for (let j of [-1, 1]) end.box(j * 2.68, 0.574, 0.129, 0.193, 0.182, 3.588, iron)
    end.box(0, 0.018, 0.17, 4.13, 0.119, 3.27, 0x444c54, CURTAIN)
    end.box(0, 0.092, 4.08, 1.326, 0.193, 1.148, 0xb32c2a)
    fascia(end, 'metro', 0, 0.218, 4.096, 1.02, 1.077)
    bench(metroEast.shift(side * 7.127, 5.38))
    lamp(metroEast, side * 12.377, 8.33, 0.109, 7.45)
  }
  travellers(metroEast.shift(0, 7.561), 16, 23, 3.11, 227, 0.114, false)
  for (let i = 0; i < 7; i++) {
    const g = metroEast.shift(2.42 + i * 7.61, 33.1)
    tile(g, 0, 0, 0.13, 7.42, 5.738, 0x647043, SOIL)
    tree(g, 0, 0, 6.34 + r() * 2.91, r)
  }
  for (let theta of [-0.72, -0.4, 0.1, 0.92, 1.76, 2.36, 3.57, 4.22, 5.08]) {
    const g = f.shift(0, 0, theta).shift(0, 30.66, pi)
    g.round(0, 0, 0.176, 0.069, 1.755, iron, 0.068, 7)
    g.box(0, 0, 1.398, 1.141, 0.124, 0.671, 0x32558b)
    beam(g, [-0.43, 1.733, 0.084], [0.39, 1.733, 0.084], 0.088, pale)
    for (let s of sides) beam(g, [0.36, 1.733, 0.089], [0.1, 1.733 + s * 0.212, 0.089], 0.093, pale)
  }
  metro(new Frame(b, -1008, 2062, 0.878), 'dorez')
  metro(new Frame(b, -935, 2042, -1.042), 'dorez')
  for (let [x, z] of [
    [-1010, 2104],
    [-1011, 2067],
    [-896, 2114],
    [-912, 2134],
    [-915, 2042],
  ]) {
    const g = new Frame(b, x, z)
    tree(g, 0, 0, 8.046, r)
    travellers(g, 5, 10.3, 5.167, 112 + x, 0.147, false)
  }
  for (let j of [0.983, 2.046, 2.643, 4.295, 5.472, 5.868])
    carriage(f.shift(0, 0, j).shift(0, 36.342), j > 3 ? 0x404650 : 0xebe2d3, 0.261)
}

function streetsAroundDorez(b) {
  const g = new Frame(b, -953.5, 2094)
  tile(g, 0, -20, 0.042, 169, 108, stone, FLAGS)
  tile(g, -7, 60, 0.041, 197, 96, 0x68714b, SOIL)
  const southBelt = rng(425)
  for (let i = 0; i < 35; i++) {
    const x = 7.9 + i * 2.29,
      z = 47.2 + southBelt() * 31
    if (x < z * 0.61 - 16) continue
    tree(g, x, z, 6.9 + 3.11 * southBelt(), southBelt)
  }
  tile(g, 85, 13, 0.078, 95, 58, 0xbab5ac, FLAGS)
  for (let [line, half] of [
    [
      [
        [-993, 2099],
        [-999, 2098],
        [-1003, 2097],
        [-1005, 2097],
        [-1039, 2090],
        [-1058, 2086],
        [-1122, 2072],
        [-1165, 2064],
        [-1179, 2061],
      ],
      2.79,
    ],
    [
      [
        [-950, 2132],
        [-951, 2146],
        [-948, 2160],
        [-941, 2173],
        [-930, 2187],
        [-916, 2202],
        [-895, 2221],
      ],
      3.21,
    ],
    [
      [
        [-992, 2105],
        [-997, 2122],
        [-1020, 2154],
        [-1058, 2185],
        [-1093, 2205],
        [-1139, 2221],
      ],
      3.39,
    ],
    [
      [
        [-1119, 2193],
        [-960, 2186],
        [-829, 2205],
        [-683, 2217],
      ],
      11.83,
    ],
  ]) {
    const { band, along } = path(b, line)
    const ring = half > 10
    // Leave the grade-separated southern ring below the three local roads.
    if (!ring)
      b.roads?.push({ name: 'dorez' + line[0].join(','), points: line, radii: [half, half + 2.71, ROAD] })
    band(-half, half, ring ? 0.093 : 0.18, ink, ROAD)
    for (let s of sides) band(s * half, s * (half + (ring ? 1.65 : 2.71)), ring ? 0.114 : 0.162, stone, FLAGS)
    if (ring) band(-0.85, 0.85, 0.12, 0x828077, SETTS)
    along((f, d) => {
      for (let x = 5; x < d - 3.5; x += 6.478) {
        if (ring) for (let z of [-8, -4, 4, 8]) tile(f, x, z, 0.122, 2.71, 0.14, pale)
        else tile(f, x, 0, 0.187, 2.53, 0.112, pale)
      }
    })
  }
  for (let [x, z, a] of [
    [-989, 2048, 0.904],
    [-930, 2051, -1.097],
    [-910, 2075, -0.568],
    [-904, 2102, 0.092],
    [-1002, 2084, 0.133],
    [-1003, 2097, 0.148],
  ]) {
    stripes(new Frame(b, x, z, a), 0, 4.289, 0.283)
  }
  const r = rng(1721)
  for (let i = 0; i < 17; i++) {
    const t = g.shift(0, 0, (pi * i) / 14 + 0.31)
    if (i < 4 || i > 12) tree(t, 0, 56 + r() * 4, 7.362 + r() * 3, r)
  }
  travellers(g.shift(7, -56), 17, 28, 7, 59, 0.123, false)
}
function parvisDeCroix(b) {
  const f = new Frame(b, -894, 1224, -0.392),
    random = rng(323)
  tile(f, 0, -7, 0.064, 72, 95.035, 0xb2a89b, SETTS)
  tile(f, -26, 0.5, 0.079, 12.1, 61.2, 0x788052, SOIL)
  for (let [u, v] of [
    [
      [-956, 1181],
      [-918, 1168],
    ],
    [
      [-918, 1168],
      [-902, 1167],
    ],
    [
      [-956, 1072],
      [-918, 1168],
    ],
    [
      [-917, 1046],
      [-874, 1147],
    ],
    [
      [-874, 1147],
      [-848, 1212],
    ],
    [
      [-902, 1167],
      [-859, 1256],
    ],
    [
      [-910, 1271],
      [-880, 1372],
    ],
  ]) {
    const g = street(b, u, v)
    tile(g, 0, 0, 0.103, g.w, 4.43, ink, ROAD)
    for (let s of sides) tile(g, 0, s * 3.79, 0.111, g.w, 3.178, stone, FLAGS)
  }
  for (let z of [-29, -19, -9, 17, 27]) {
    tree(f, -25.8, z, 8.324 + random() * 2.13, random)
    bench(f.shift(-29, z, -pi / 2))
    lamp(f, 21, z, 0.114, 6.916)
  }
  tile(f, -0.479, -41.151, 0.134, 15.14, 4.734, pale, FLAGS)
  for (let j = 0; j < 4; j++) f.box(-0.479, -39.14 - j * 0.475, 0.137, 12.6, 0.529, 0.179 * (4 - j), stone)
  travellers(f.shift(-1.307, -44.21), 13, 21, 3.64, 128, 0.149, false)
}
