import {
  Frame,
  beam,
  rng,
  tint,
  FLAGS,
  SETTS,
  SOIL,
  ROAD,
  ZINC,
  BALLAST,
  MEADOW,
  SIDINGS,
} from './geometry.js'
import { cap } from './pavilions.js'
import { parkOutline, saintSoLine } from './saintSoMap.js'
import { path, tile } from './paving.js'
import { nearbyAxes, distanceToAxis } from './perimeterStreets.js'
import { bench } from './promenades.js'
import { lamp, travellers } from './street.js'
import { fascia } from './signs.js'

const wood = 0x96623b,
  rail = 0x544940,
  rope = 0x392f27,
  light = 0xd2c3a9,
  red = 0xb14427
const sides = [-1, 1],
  pi = Math.PI
// Intersections are explicit so the linking paths meet both long promenades.
export const walks = [
  [
    [920, 1098],
    [941, 1145],
    [972, 1225],
    [986, 1273],
    [1010, 1351],
    [1026, 1406],
    [1040, 1459],
  ],
  [
    [887, 1156],
    [919, 1153],
    [941, 1145],
    [988, 1139],
  ],
  [
    [941, 1145],
    [905, 1184],
    [909, 1225],
    [926, 1289],
    [948, 1368],
    [959, 1398],
    [985, 1424],
    [995, 1462],
  ],
  [
    [826, 1227],
    [909, 1225],
    [972, 1225],
    [1049, 1232],
    [1142, 1241],
  ],
  [
    [916, 1292],
    [926, 1289],
    [986, 1273],
    [1042, 1259],
    [1142, 1241],
  ],
  [
    [941, 1145],
    [977, 1151],
    [1016, 1161],
    [1064, 1203],
    [1100, 1226],
    [1142, 1241],
  ],
  [
    [1064, 1203],
    [1049, 1232],
    [1042, 1259],
    [1027, 1310],
    [1010, 1351],
    [956, 1394],
  ],
  [
    [1026, 1406],
    [1003, 1409],
    [988, 1403],
    [985, 1424],
  ],
  [
    [907, 1201],
    [864, 1192],
    [791, 1193],
    [769, 1185],
  ],
]
// Keep tree trunks away from the footpaths, cycle loop and viaduct.
function clear(paths, x, z, r) {
  for (const pts of paths)
    for (let i = 1; i < pts.length; i++) {
      const [u, v] = pts[i - 1],
        dx = pts[i][0] - u,
        dz = pts[i][1] - v
      const t = Math.min(1, Math.max(0, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)))
      if (Math.hypot(x - u - t * dx, z - v - t * dz) < r) return false
    }
  return true
}
function play(b) {
  const f = new Frame(b, 945, 1253, -0.28)
  f.round(0, 0, 0.078, 20.23, 0.047, 0xc8a87c, 20.23, 42, SOIL)
  // Climbing pyramid with concentric rope rings and diagonal stays.
  const g = f.shift(-6, 1)
  g.round(0, 0, 0.13, 0.192, 8.38, wood, 0.125, 12)
  const pt = (k, j) => [
    8.35 * (1 - j / 10) * Math.cos((k * pi) / 6),
    0.24 + 0.77 * j,
    8.35 * (1 - j / 10) * Math.sin((k * pi) / 6),
  ]
  for (let k = 0; k < 12; k++) {
    beam(g, pt(k, 0), pt(k, 10), 0.077, red)
    for (let j = 1; j <= 9; j++) {
      beam(g, pt(k, j), pt(k + 1, j), 0.047, rope)
      beam(g, pt(k, j), pt(k + 1, j - 1), 0.041, rope)
    }
  }
  for (let i of [-1, 1]) {
    const t = f.shift(7, 9 * i)
    for (let s of sides) beam(t, [s * 2.2, 0.12, 0], [s * 0.68, 4.69, 0], 0.29, wood)
    t.box(0, 0, 4.16, 3.92, 0.33, 0.29, wood)
    t.box(0, 0, 0.115, 3.31, 3.01, 0.7, wood)
    t.box(0, 0, 0.815, 3.42, 3.22, 0.107, light)
  }
  beam(f, [7, 4.27, -9], [7, 4.27, 9], 0.063, rail)
  beam(f, [7, 4.26, -4], [7, 1.17, -4], 0.073, rope)
  f.round(7, -4, 0.99, 0.37, 0.19, rail, 0.37, 12)
  for (let k = 0; k < 3; k++) {
    const t = new Frame(b, 938 + 8 * k, 1216, 0.12)
    t.box(0, 0, 0.85, 2.75, 1.54, 0.096, 0x35686d)
    t.box(0, 0, 0.947, 0.04, 1.67, 0.177, light)
    for (let s of sides) t.box(s * 0.91, 0, 0.117, 0.114, 1.02, 0.76, rail)
  }
  for (let i = 0; i < 4; i++) {
    const t = new Frame(b, 1020 + i * 2.71, 1365 + i * 9, -0.25)
    t.round(0, 0, 0.072, 4.1, 0.049, 0x5c7763, 4.1, 20, SOIL)
    for (let s of sides) t.round(1.35 * s, 0, 0.12, 0.097, 2.32, red, 0.097, 8)
    beam(t, [-1.42, 2.42, 0], [1.42, 2.42, 0], 0.096, rail)
  }
  travellers(f.shift(1, -17), 8, 14, 3, 93, 0.14, false)
}
function cycle(b) {
  const cycleLane = path(b, circuit)
  cycleLane.band(-1.5, 1.5, 0.135, 0xa77550, ROAD)
  for (const s of sides) cycleLane.band(s * 1.35, s * 1.41, 0.147, light)
  cycleLane.along((f, d) => {
    for (let i = 1; i < d - 0.6; i += 3.21) tile(f, i, 0, 0.158, 1.25, 0.084, 0xe4d8b7)
  })
}
const circuit = [
  [958, 1290],
  [980, 1360],
  [989, 1389],
  [997, 1396],
  [1007, 1394],
  [1012, 1389],
  [1010, 1375],
  [1003, 1372],
  [993, 1377],
  [986, 1374],
  [980, 1360],
  [957, 1290],
  [952, 1288],
  [950, 1292],
  [951, 1300],
  [973, 1376],
  [978, 1387],
  [989, 1389],
]
export function park(b) {
  cap(b, [parkOutline], 0.066, 0x8b9f59, MEADOW)
  for (let i = 0; i < walks.length; i++) {
    const w = i === 0 || i === 4 ? 3.68 : 2.43,
      y = 0.087 + i * 0.002
    const trail = path(b, walks[i])
    trail.band(-w, w, y, 0xc9b796, SOIL)
    for (let s of sides) trail.band(s * w, s * (w + 0.19), y + 0.0008, 0xb29c7f)
  }
  const f = new Frame(b)
  play(b)
  cycle(b)
  const rand = rng(628),
    canopy = []
  for (const [x, z, w, d, n] of [
    [998, 1184, 95, 59, 72],
    [1069, 1193, 83, 40, 35],
    [921, 1202, 43, 35, 15],
    [1055, 1244, 105, 34, 34],
    [1005, 1304, 48, 62, 14],
    [941, 1351, 34, 101, 15],
    [991, 1437, 53, 38, 17],
    [1094, 1355, 93, 159, 120],
    [1131, 1417, 64, 62, 41],
  ]) {
    for (let i = 0; i < n; i++) {
      const u = x + (rand() - 0.5) * w,
        v = z + (rand() - 0.5) * d
      if (
        v < 1119 + 0.47 * (u - 950) ||
        !clear([...walks, circuit], u, v, 6.2) ||
        !clear([saintSoLine], u, v, 8.9)
      )
        continue
      if (u > 946 + 0.29 * (v - 1280) && u < 967 + 0.29 * (v - 1280) && v > 1280 && v < 1408) continue
      if (nearbyAxes(u, v).some((line) => distanceToAxis(u, v, line) < line.radius + 3)) continue
      if (canopy.some(([a, c]) => Math.hypot(u - a, v - c) < 3.2)) continue
      canopy.push([u, v])
      f.round(u, v, 0.071, 2.71, 0.076, tint(0x747a45, 0.86 + rand() * 0.36), 2.24, 8, SOIL)
      b.tree(u, v, 4.72 + rand() * 8.61, rand)
    }
  }
  for (let [x, z, a] of [
    [927, 1114, 1.15],
    [895, 1226, 0],
    [994, 1447, -1.85],
  ]) {
    const gate = new Frame(b, x, z, a)
    for (let s of sides) gate.box(0, s * 4.6, 0.14, 0.216, 0.209, 2.11, red)
    const g = gate.shift(0, -6.75, pi / 2)
    g.box(0, 0, 0.08, 3.72, 0.209, 1.71, 0x943928)
    fascia(g, 'parcStSo', 0, 0.13, 0.861, 3.36, 0.41)
  }
  const walk = path(b, walks[0])
  walk.along((g, d, i) => {
    for (let x = 8; x < d; x += 18.39) {
      bench(g.shift(x, -4.21))
      lamp(g, x + 2, -4.31, 0.1, 4.1)
    }
    travellers(g.shift(d * 0.5, 0), Math.floor(d / 10), d - 5, 3.4, 731 + i, 0.12, false)
  })
}

export function yard(b) {
  const f = new Frame(b, 0, 0),
    rand = rng(711)
  const rim = [
    [441, 1194],
    [493, 1196],
    [857, 1198],
    [911, 1212],
    [981, 1451],
    [550, 1419],
    [443, 1298],
  ]
  cap(b, [rim], 0.041, 0x808843, SIDINGS)
  // The western sidings remain open, with ballast, rail ends and scrub.
  for (let [i, z] of [1244, 1261, 1280, 1297, 1316, 1332, 1353, 1370].entries()) {
    const x = 492 + Math.max(0, z - 1280) * 0.83,
      len = 314 + (i % 3) * 30 - (x - 492)
    const g = new Frame(b, x, z, 0.011)
    tile(g, len * 0.5, 0, 0.049 + i * 0.001, len, 10.3, tint(0x88874b, 0.84 + 0.24 * rand()), SIDINGS)
    if (i % 3 !== 2) {
      const run = len * (0.56 + 0.37 * rand())
      g.slab(run / 2, 0, 0.093, run, 2.91, 0x80796e, BALLAST)
      for (let a = 0.59; a < run; a += 1.72) tile(g, a, 0, 0.123, 0.226, 2.26, 0x685747)
      for (let s of sides) g.box(run / 2, s * 0.716, 0.136, run, 0.108, 0.126, rail)
      for (let end of [0, run]) {
        g.box(end, 0, 0.18, 0.18, 1.88, 0.68, rail)
        g.box(end, 0, 0.86, 0.33, 2.07, 0.266, 0x983e31)
      }
    }
    if (i === 0 || i === 5 || i === 7)
      for (let k = 0; k < 35; k++) {
        const [u, , v] = g.p(4 + rand() * (len - 4), 0, i ? 8.9 : 6.84)
        if (v > 1378 && u < 612) continue
        b.tree(u, v, 2.32 + rand() * 7.12, rand)
      }
  }
  for (const [z, a] of [
    [1413, 0.079],
    [1362, 0.017],
  ]) {
    const p = path(b, [
      [617, z],
      [755, z + 138 * a],
      [853, z + 236 * a],
      [939, z + 322 * a],
    ])
    p.band(-2.75, 2.75, 0.126, 0xbea984, SOIL)
  }
  wildEdges(b)
  // Local community gardens between the covered halls and the sidings.
  tile(f, 759, 1215, 0.109, 145, 42, 0x967859, SOIL)
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 4; k++) {
      const g = f.shift(698 + j * 15.37, 1200 + k * 9.86)
      g.box(0, 0, 0.119, 12.99, 7.12, 0.33, wood)
      g.box(0, 0, 0.45, 12.73, 6.84, 0.061, 0x584735)
      for (let i = 0; i < 5; i++)
        g.box(
          0,
          (i - 2) * 1.31,
          0.51,
          12.42,
          1.05,
          0.15 + rand() * 0.58,
          tint(0x638035, 0.66 + 0.65 * rand()),
          0,
          12.18,
          0.694,
        )
    }
  for (const x of [507, 529, 551]) {
    const g = f.shift(x, 1226)
    g.box(0, 0, 0.14, 17.75, 6.88, 2.36, 0x997453)
    for (let k = -2; k <= 2; k++) g.face(k * 3.39, 3.47, 0.31, 3, 1.78, 0x546961)
    g.box(0, 0, 2.5, 18.09, 7.26, 1.4, 0x8ea0a4, ZINC, 18.09, 0.08)
  }
  tile(f, 830, 1109, 0.068, 136, 34.5, 0xc4baba, SETTS)
  for (let x = 765; x < 882; x += 12.84) {
    b.tree(x, 1118, 5.41 + rand() * 3.23, rand)
    if (x < 860) bench(f.shift(x + 2.5, 1114))
  }
  for (const s of [516, 573]) tile(f, s, 1106, 0.069, 12, 19, 0xb1a49b, FLAGS)
}

// Shrub belts follow the old railway boundaries. Low, broken embankments
// separate the strips of ballast from the paths and the Cambrai frontage.
function wildEdges(b) {
  const r = rng(1994)
  for (const [x, z, w, d, a, n] of [
    [463, 1250, 34, 97, 0, 45],
    [508, 1342, 98, 29, 0.83, 32],
    [683, 1272, 328, 10, 0.009, 95],
    [677, 1307, 287, 12, 0.012, 82],
    [632, 1345, 170, 8, 0.015, 45],
    [703, 1387, 182, 14, 0.015, 67],
    [727, 1432, 232, 9, 0.081, 42],
    [738, 1398, 227, 12, 0.07, 53],
    [894, 1405, 85, 57, -0.28, 66],
    [862, 1322, 66, 64, -0.27, 27],
    [851, 1261, 9, 49, -0.26, 10],
    [1090, 1300, 70, 48, -0.42, 36],
    [1116, 1393, 85, 103, -0.18, 98],
    [897, 1187, 10, 12, 0, 5],
    [917, 1261, 8, 48, -0.26, 9],
    [992, 1286, 9, 53, -0.282, 7],
    [947, 1378, 16, 63, -0.29, 11],
    [969, 1157, 54, 31, 0.57, 11],
  ]) {
    const g = new Frame(b, x, z, a)
    for (let i = 0; i < n; i++) {
      const u = (r() - 0.5) * w,
        v = (r() - 0.5) * d
      const [wx, , wz] = g.p(u, 0, v)
      if (nearbyAxes(wx, wz).some((l) => distanceToAxis(wx, wz, l) < l.radius + 3.8)) continue
      if (!clear([...walks, circuit], wx, wz, 5.3) || !clear([saintSoLine], wx, wz, 7.7)) continue
      if (wx > 931 && wx < 965 && wz > 1230 && wz < 1274) continue
      const h = 1.3 + r() * r() * 13.1
      b.tree(wx, wz, h, r)
      if (i % 3 === 0)
        for (let k = 0; k < 5; k++) b.tree(wx + r() * 5 - 2.5, wz + r() * 4 - 2, 1.03 + r() * 2.56, r)
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = 830 + j * 14,
      z = 1302 + j * 18
    const g = new Frame(b, x, z, -0.07)
    for (let i = 0; i < 8; i++) {
      const u = i * 5,
        v = r() * 6 - 3
      g.round(u, v, 0.046, 5 + r() * 3, 0.5 + r() * 1.15, tint(0x82744f, 0.86 + 0.22 * r()), 2.75, 9, SOIL)
      for (let k = 0; k < 5; k++)
        g.box(
          u + r() * 4 - 2,
          v + r() * 4 - 2,
          1,
          1.52,
          1.48,
          r() * 0.61,
          tint(0x8d805f, 0.73 + r() * 0.55),
          SOIL,
          0.43,
          0.59,
        )
    }
  }
  // Boundary mesh along Maubeuge and Cambrai, leaving the gate clear.
  const fence = path(b, [
    [444, 1213],
    [446, 1298],
    [545, 1418],
    [602, 1423],
    [763, 1437],
    [929, 1450],
    [966, 1452],
  ])
  fence.along((g, d) => {
    const n = Math.ceil(d / 2.91)
    for (let j = 0; j < n; j++) {
      const x = (j * d) / n
      g.box(x, 0, 0.09, 0.092, 0.093, 1.87, rail)
      if (j % 4 === 0) {
        const [a, , c] = g.p(x, 0, -2.39)
        b.tree(a, c, 1.14 + r() * 1.46, r)
      }
      for (let k = 1; k < 8; k++) g.face(x + (k * d) / n / 8, 0, 0.114, 0.035, 1.711, 0x4f594d)
    }
    for (let y of [0.258, 1.702]) g.box(d * 0.5, 0, y, d, 0.072, 0.086, rail)
  })
  for (let pts of [
    [
      [602, 1423],
      [610, 1398],
      [610, 1362],
      [631, 1360],
    ],
    [
      [825, 1194],
      [843, 1211],
      [855, 1240],
      [902, 1254],
      [926, 1289],
    ],
    [
      [916, 1292],
      [898, 1317],
      [898, 1344],
      [929, 1363],
      [948, 1368],
    ],
    [
      [976, 1458],
      [982, 1443],
      [985, 1424],
    ],
    [
      [616, 1413],
      [602, 1423],
      [563, 1418],
      [522, 1371],
      [473, 1315],
      [474, 1263],
      [480, 1191],
    ],
  ])
    path(b, pts).band(-1.68, 1.68, 0.147, 0xbfa886, SOIL)
}
