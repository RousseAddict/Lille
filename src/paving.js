import { deckProfile } from './dunkerqueMap.js'
import { ShapeUtils, Vector2 } from 'three'
import { Batch, Frame, ARCS, SETTS, FLAGS, ROAD, CLAY, SOIL, LIMESTONE, rng, beam } from './geometry.js'
import { routes, nearbyAxes, distanceToAxis } from './perimeterStreets.js'
import { neighbourhood } from './southernStreets.js'
import { parkCorridors } from './parkStreets.js'
import { oldStreets } from './oldStreets.js'
import { waterfront, canal, approach } from './waterfront.js'
import { south, extension, boulevards, lanes, solferino } from './routes.js'
import { travellers } from './street.js'
import { boisClearance } from './boisBlancsMap.js'

const sides = [-1, 1],
  pi = Math.PI
const sandstone = 0xb2a696,
  granite = 0x898581,
  pearly = 0xb7b3aa,
  basalt = 0x615f5c,
  brick = 0x9c6e58,
  iron = 0x3c4042
export { routes }
const historic = Object.fromEntries(
  [...oldStreets, ...neighbourhood].map(({ points }, i) => ['historic' + i, points]),
)
const corridors = {
  ...historic,
  ...parkCorridors,
  ...waterfront,
  canal,
  approach,
  ...south,
  ...extension,
  ...boulevards,
  ...routes,
  ...lanes,
  west: solferino[0],
  east: solferino[1],
}
const openings = [
  // Clear between the rear pavilions and the mirror wing, and on the Rue du Nord bend.
  [31.4, -521.9, 8.12],
  [25.1, -521.4, 6.12],
  [-25.2, 803.8, 10.7],
  [-13.6, 791.2, 12.6],
  [-2.7, 778.4, 12.3],
  [9, 765.5, 11.06],
  [14.8, 758.1, 9],
  [-606.4, -1115.4, 6.08],
  [-609, -1127, 7.1],
  [-627.4, -1069, 5.28],
  [726, 1131, 7],
  [725.3, 1122, 7],
  [921, 1276, 8],
  [914, 1285, 8],
  [-2056, 3026, 9],
  [-2258, 3573, 8],
  [-2266, 3604, 8],
  [-4.9, 25.2, 24], // Orbit the Déesse without lifting above the surrounding roofs.
  [328, -1134, 9],
  [278, -1154, 19],
  [294, -1156, 15],
  [245, -1149, 14],
  [270, -1124, 10],
  [210, -1192, 10],
  [192, -1237, 14],
  [249, -1080, 12],
  [306, -1085, 13],
  [915, 535, 21],
  [900, 543, 11],
  [936, 581, 10],
  [928, 565, 15],
  [900, 465, 23],
  [900, 423, 17],
  [931, 489, 15],
  [914, 502, 19],
  [931, 526, 15],
  [905, 448, 18],
  [844, -286, 10],
  [861, -268, 10],
  [848, -296, 8],
  [894, 209, 19],
  [918, 257, 14],
  [887, 273, 12],
  [348, 1931, 11],
  [-834, 2115, 6],
  [-863, 2112, 6],
  [-1414, 904, 5.7],
  [-133, 18, 5],
  [-847, 2128, 9],
  [351, 1941, 14],
  [363, 1933, 9],
  [-2469, 1556, 36],
  [-2213, 1090, 6],
  [-2219, 1096, 7],
  [-182, 273, 5],
  [-1028, 252, 7],
  [-1040, 240, 6],
  [559, -128, 12],
  [554, -117, 8],
  [618, -90, 7],
  [-1028, 259, 9],
  [-1013, 271, 15],
  [-973, 334, 6],
  [-913, 338, 10],
  [-2196, 1072, 11],
  [-2202, 1088, 11],
  [-519, 103, 7],
  [-552, 75, 9],
  [-415, 207, 7],
  [-553, 72, 8],
  [-464, 158, 8],
  [-423, 198, 10],
  [-160, 292, 6],
  [1657, 54, 16],
  [1738, 359, 9],
  [1871, 439, 5.7],
  [1865, 482, 16],
  [1674, 58, 12],
  [1875, 452, 12],
  [1879, 465, 15],
  [2089, 1098, 19],
  [2125, 1117, 7],
  [2164, 1035, 6],
  [2036, 1084, 11],
  [2050, 1079, 10],
  [2066, 1073, 9],
  [2083, 1066, 9],
  [2100, 1060, 9],
  [2117, 1053, 9],
  [2135, 1046, 12],

  [240, 1231, 6],
  [-1131, 1385, 7],
  [-1083, 1382, 7],
  [-1089, 1366, 7],
  [-1108, 1388, 8],
  [-1130, 1362, 9],
  [614, 2086, 22],
  [-88, 2160, 6],
  [68, -12, 8],
  [85, 6, 19],
  [91, -13, 14],
  [103, 7, 10],
  [78, -28, 13],
  [81, 17, 10],
  [73, 28, 10],
  [65, 36, 8],
  [39, -493, 27],
  [-14, -606, 22],
  [-43, -654, 13],
  [-155, -811, 19],
  [-119, -937, 21],
  [-171, -1172, 26],
  [318, -743, 15],
  [332, -755, 12],
  [-805, -636, 13],
  [-640, -848, 9],
  [-168, -810, 16],
  [-159, -800, 16],
  [-145, -789, 16],
  [-163, -577, 33],
  [-149, -552, 15],
  [-333, -994, 8],
  [-510, -556, 10],
  [-181, -580, 26],
  [-440, -262, 23],
  [85, -409, 15],
  [301, -720, 13],
  [-630, -832, 13],
  [-635, -841, 12],
  [-624, -817, 11],
  [94, -406, 13],
  [100, -420, 12],
  [-475, -221, 13],

  [-656, -42, 40],
  [-685, -61, 24],
  [-626, -21, 22],
  [-770, -441, 57],
  [-780, -624, 44],
  [-762, -318, 32],
  [456, 1179, 27],
  [463, 1205, 26],
  [421, 1152, 9],
  [434, 1152, 11],
  [473, 1135, 6],
  [530, 1111, 21],
  [-1120, -355, 18],
  [-1350, -429, 55],
  [-1255, -398, 11],
  [-1279, -402, 12],

  [395, 1418, 25],
  [394, 1434, 10],
  [-975, 1236, 37],
  [-920, 1231, 17],
  [-954, 2094, 56],
  [355, 1408, 19],
  [-1009, 1125, 23],
  [546, -45, 19],
  [548, -58, 15],
  [570, -55, 13],
  [536, -35, 11],
  [511, -19, 12],
  [521, -24, 11],
  [461, 11, 12],
  [527, -86, 7],
  [539, -67, 10],
  [-1416, 905, 17],
  [-1466, 961, 26],
  [-1508, 1010, 23],
  [-1645, 1218, 29],
  [-2019, 1435, 10],
  [-2074, 1353, 10],
  [-1851, 1537, 10],

  [919, 140, 21],
  [931, 153, 12],
  [915, 165, 11],
  [899, 131, 13],
  [900, 155, 12],
  [892, 149, 10],
  [963, -26, 14],
  [883, 119, 16],
  [884, 137, 12],
  [967, -12, 21],
  [1111, 55, 37],
  [875, 113, 14],
  [956, 5, 17],
  [981, -17, 28],
  [1041, 62, 42],
  [1090, 126, 35],
  [1116, 102, 39],
  [232, 170, 10],
  [219, 146, 9],
  [-1192, 482, 14],
  [-1208, 471, 17],
  [-1220, 463, 12],
  [-1185, 485, 12],
  [-1163, 500, 8],
  [-1196, 466, 8],
  [536, -48, 17],
  [609, 4, 11],
  [637, 14, 12],
  [601, 13, 11],
  [431, 61, 22],
  [445, 36, 16],
  [430, 103, 19],
  [470, 18, 19],
  [489, 8, 19],
  [511, -8, 24],
  [525, 9, 22],
  [550, -17, 29],
  [564, -36, 19],
  [580, -22, 18],
  [580, 1, 18],
  [572, 12, 12],
  [556, 6, 17],
  [587, 12, 9],
  [594, -3, 11],
  [395, 53, 14],
  ...Array.from({ length: 23 }, (_, j) => [110 + j * 13, 3 + j * 2.35, 10.6]),
  ...Array.from({ length: 18 }, (_, j) => [595 + j * 10.14, 7 + j * 4.02, 14]),
  [73, -341, 12],
  [72, -354, 8],
  [72, -333, 6],
  [386, 988, 17],
  [2, -367, 8],
  [-26, -386, 7],
  [-141, -420, 8],
  [-143, -413, 5],
  [-42, -426, 6],
  [-359, 854, 9],
  [-351, 847, 7],
  [-149, -280, 7],
  [-117, -304, 18],
  [-163, -290, 20],
  [-151, 1041, 35],
  [-390, 854, 19],
  [-354, 880, 16],
  [-421, 843, 17],
  [-186, 36, 23],
  [-178, 0, 14],
  [-148, 648, 49],
  [-199, 601, 42],
  [-125, 682, 40],
  ...Array.from({ length: 12 }, (_, i) => [391, 1011 + 33 * i, 32]),
  [-16, 1, 19],
  [19, 59, 14],
  [3, 13, 6],
  [-1, -1, 7],
  [-5, -9, 9],
  [-8, -18, 7],
  [-60, -19, 7],
  [-74, -46, 6],
  [-317, -185, 6],
  [-52, 2, 8],
  [-13, -18, 13],
  [-37, -14, 11],
  [-40, 8, 9],
  [21, 53, 18],
  [42, 53, 7],
  [-74, 178, 15],
  [-47, 166, 11],
  [-55, 206, 13],
  [-38, 145, 10],
  [-339, -198, 6],
  [-170, 640, 52],
  [-208, 605, 46],
  [-125, 677, 47],
  [-98, 701, 24],
  [-800, 504, 14],
  [-825, 517, 6.85],
  [-819, 519, 5.2],
  [401, 771, 31],
  [433, 790, 24],
  [427, 752, 21],
  [406, 722, 20],
  [386, 866, 17],
  [362, 800, 14],
  [351, 838, 11],
  [400, 835, 11],
  [420, 738, 14],
  [420, 726, 12],
  [561, 834, 14],
  [556, 826, 11],
  [361, 786, 14],
  [392, 884, 11],
  [355, 652, 9],
  [597, 639, 12],
  [139, -2, 8],
  [393.5, 852, 8],
  [359, 814, 9],
  [328, 616, 6],
  [308, 408, 7],
  [312, 541, 8],
  [278, 291, 8],
  [344, 638, 7],
]
const smooth = (a, b, x) => {
  const v = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return v * v * (3 - 2 * v)
}
// Lower the orbit floor where there is clearance on the squares and pedestrian lanes.
export function orbitFloor(x, z) {
  if (x > 4096 || x < -4608 || z > 4060 || z < -1810) return 31
  const deck = deckProfile(x, z)
  let clearance = boisClearance(x, z)
  if (deck) clearance = Math.max(clearance, deck.edge + 1.8 - deck.distance)
  if (Math.hypot(x, z) > 470 || z > 24)
    for (const seg of nearbyAxes(x, z)) clearance = Math.max(clearance, 4.73 - distanceToAxis(x, z, seg))
  if (x < -2535 && x > -3240 && z > 1090 && z < 1600) clearance = Math.max(clearance, 4)
  for (const [cx, cz, r] of openings) clearance = Math.max(clearance, r - Math.hypot(x - cx, z - cz))
  for (const [name, path] of Object.entries(corridors)) {
    if (
      !(name in historic) &&
      !(name in parkCorridors) &&
      !(name in waterfront) &&
      name !== 'canal' &&
      name !== 'approach' &&
      !(name in south) &&
      !(name in extension) &&
      !(name in boulevards) &&
      !(name in lanes) &&
      !['west', 'east', 'nationale', 'esquermoise', 'royale', 'bethune', 'solferino', 'rihour'].includes(name)
    )
      continue
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        dx = path[i][0] - a,
        dz = path[i][1] - b
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
      const d = Math.hypot(x - a - t * dx, z - b - t * dz)
      clearance = Math.max(
        clearance,
        (name in historic
          ? 5.23
          : name in parkCorridors
            ? 5.85
            : name === 'canal'
              ? 32
              : name === 'approach'
                ? 7
                : name in waterfront
                  ? name === 'facade'
                    ? 16
                    : 6
                  : name in south
                    ? ['montebello', 'victor'].includes(name)
                      ? 14
                      : 6.5
                    : name in extension
                      ? [
                          'bonte',
                          'desmoulins',
                          'bonteCour',
                          'vergniaud',
                          'jardin',
                          'leclerc',
                          'cormontaigne',
                        ].includes(name)
                        ? 5.9
                        : 9.2
                      : ['liberte', 'vauban', 'east', 'west', 'nationale', 'solferino'].includes(name)
                        ? 9.5
                        : name === 'bethune'
                          ? 4.07
                          : name === 'rihour'
                            ? 4.9
                            : 3.6) - d,
      )
    }
  }
  const fountain = Math.hypot(x + 4.9, z - 25.2)
  const column = 17 - 13.6 * smooth(2.7, 6, fountain)
  // The belfry sits directly on the footpath. Use the actual square section
  // to keep the camera outside it without obscuring the two relief figures.
  const dx = x - 444.43,
    dz = z - 725.39
  const edge = Math.max(Math.abs(0.689 * dx + 0.725 * dz), Math.abs(0.725 * dx - 0.689 * dz))
  const tower = 109 - 16 * Math.max(0, edge - 9.26)
  // Preserve the normal eye height above the sloping deck during an orbit.
  const bridge = deck ? (deck.height + 3.4) * (1 - smooth(deck.edge, deck.edge + 2, deck.distance)) : 0
  return Math.max(tower, column, bridge, 31 - 27.6 * smooth(0.54, 3.03, clearance))
}

function plaza(b, points, angle, y, col, mat) {
  const path = points.map(([x, z]) => new Vector2(x, z))
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const xyz = points.map(([x, z]) => [x, y, z])
  const uv = points.map(([x, z]) => [x * c + z * s, z * c - x * s])
  for (const [i, j, k] of ShapeUtils.triangulateShape(path, []))
    b.tri(xyz[i], xyz[j], xyz[k], col, mat, uv[i], uv[j], uv[k])
}
function tile(f, x, z, y, w, d, col, mat) {
  f.b.quad(
    f.p(x - w / 2, y, z - d / 2),
    f.p(x + w / 2, y, z - d / 2),
    f.p(x + w / 2, y, z + d / 2),
    f.p(x - w / 2, y, z + d / 2),
    col,
    mat,
    x - w / 2,
    z - d / 2,
    w,
    d,
  )
}

function grate(f, x, z, y) {
  f.box(x, z, y, 0.626, 0.394, 0.012, 0x232729)
  for (let i = -4; i <= 4; i++) f.box(x + i * 0.061, z, y + 0.012, 0.034, 0.382, 0.015, 0x626365)
}
function cover(f, x, z, y) {
  for (const [r, d, c] of [
    [0.407, 0.0, iron],
    [0.361, 0.007, 0x79746e],
    [0.341, 0.014, 0x4c4c49],
  ])
    f.round(x, z, y + d, r, 0.008, c, r, 20)
  for (let i = -3; i <= 3; i++)
    f.box(x + i * 0.084, z, y + 0.021, 0.019, Math.sqrt(0.368 - 0.0285 * i * i), 0.006, 0x756e65)
}
function posts(f, x, z, h = 1.04) {
  f.round(x, z, 0.06, 0.104, h, iron, 0.066, 7)
  f.round(x, z, h, 0.081, 0.08, 0xb9b2a1, 0.081, 7)
  f.round(x, z, h + 0.08, 0.097, 0.078, iron, 0.016, 7)
}
function lights(f, x, z) {
  f.round(x, z, 0.016, 0.138, 5.344, iron, 0.073, 9)
  f.round(x, z, 5.36, 0.122, 0.388, 0xffedc9, 0.33, 8)
  f.round(x, z, 5.748, 0.437, 0.34, iron, 0.098, 8)
  f.round(x, z, 6.088, 0.066, 0.19, iron, 0.023, 6)
}
function path(b, points, levels) {
  // Mitered joins preserve the kerb width through changes of direction.
  const axis = points.slice(1).map(([x, z], i) => {
    const [u, v] = points[i],
      d = Math.hypot(x - u, z - v)
    return { nx: -(z - v) / d, nz: (x - u) / d, d }
  })
  const normals = points.map(([x, z], i) => {
    const p = axis[i - 1] || axis[0],
      q = axis[i] || p
    const scale = 1 / (1 + p.nx * q.nx + p.nz * q.nz)
    return [(p.nx + q.nx) * scale, (p.nz + q.nz) * scale]
  })
  const pt = (i, w, y) => [
    points[i][0] + w * normals[i][0],
    y + (levels?.[i] ?? 0),
    points[i][1] + w * normals[i][1],
  ]
  const band = (a, c, y, col, mat = 0, h = y) => {
    let u = 0
    axis.forEach(({ d }, i) => {
      b.quad(pt(i, a, y), pt(i + 1, a, y), pt(i + 1, c, h), pt(i, c, h), col, mat, u, a, d, c - a)
      u += d
    })
  }
  return {
    band,
    pt,
    along(fn) {
      axis.forEach(({ d, nx, nz }, i) => fn(new Frame(b, ...points[i], Math.atan2(-nx, nz)), d, i))
    },
  }
}

function boulevard(b) {
  // The carriageway widens into Place de Strasbourg between these two segments.
  for (const [points, start] of [
    [routes.nationale.slice(0, 10), 0],
    [routes.nationale.slice(10), 10],
  ]) {
    carriageway(b, points, start)
  }
}
function carriageway(b, points, start) {
  const { band, along } = path(b, points)
  band(-4.34, 4.34, 0.043, 0x665553, ROAD)
  for (const s of sides) {
    band(s * 4.28, s * 13.83, 0.139, 0xbcb5ab, FLAGS)
    band(s * 4.19, s * 4.41, 0.048, basalt, SETTS)
    band(s * 4.37, s * 4.37, 0.045, 0x8f8274, 0, 0.16)
    band(s * 4.37, s * 4.69, 0.16, 0xccc3b4, FLAGS)
    band(s * 5.12, s * 6.74, 0.147, 0x9a7c6f, CLAY)
    band(s * 7.2, s * 7.4, 0.151, basalt, SETTS)
    band(s * 3.71, s * 3.79, 0.054, 0xb2a992)
  }
  along((f, d, i) => {
    i += start
    if (!i || [2, 5, 7].includes(i)) {
      for (let j = -5; j <= 5; j++) tile(f, 6, j * 0.694, 0.066, 3.318, 0.368, 0xe0d9c8, FLAGS)
    }
    for (let x = 12; x < d - 2; x += 6.4) tile(f, x, 0, 0.06, 2.861, 0.114, 0xd9cfc0, FLAGS)
    for (const s of sides) {
      for (let x = i === 13 || i === 7 ? 19 : 3.7; x < d - (i === 12 || i === 6 ? 19 : 1); x += 3.34)
        posts(f, x, s * 4.897, 0.832)
      for (let x = 2.33; x < d; x += 14.3) grate(f, x, s * 4.082, 0.056)
      for (let x = i === 7 ? 21 : 11.93; x < d - (i === 6 ? 18 : 2); x += 26.2) lights(f, x, s * 7.03)
      travellers(
        f.shift(d * 0.49 + (i === 6 ? -9 : i === 7 ? 9 : 0), s * 8.04),
        Math.ceil(d * (i > 6 ? 0.22 : 0.56)),
        d - (i === 6 || i === 7 ? 20 : 1),
        2.92,
        1987 + i * 21 + s,
        0.14,
        false,
      )
    }
    cover(f, d * 0.39, 1.09, 0.054)
    if (i > 0) {
      const g = f.shift(d * 0.68, i % 2 ? 1.86 : -1.86, i % 2 ? 0 : pi)
      const paint = [0x58595b, 0xcfcfcc, 0xa64e48, 0x304450][i % 4]
      g.box(0, 0, 0.242, 4.133, 1.747, 0.579, paint)
      g.box(-0.147, 0, 0.821, 3.12, 1.681, 0.677, 0x334351, 0, 1.95, 1.49)
      g.box(-0.147, 0, 1.493, 2.02, 1.53, 0.087, paint)
      for (const s of sides) {
        g.box(2.08, 0.557 * s, 0.501, 0.07, 0.486, 0.168, 0xeee7ca)
        g.box(-2.079, 0.577 * s, 0.474, 0.09, 0.397, 0.226, 0x912527)
        for (const t of sides) g.box(s * 1.318, t * 0.838, 0.059, 0.636, 0.226, 0.522, 0x282934)
      }
    }
  })
}
function lane(b, name, r, level, width, mat = SETTS) {
  const { band, along } = path(b, routes[name])
  band(-r, r, level, mat === CLAY ? 0x89604d : 0x858381, mat)
  for (const s of sides) {
    band(s * r, s * width, level + 0.059, 0xada394, FLAGS)
    band(s * r, s * r, level, basalt, 0, level + 0.074)
    band(s * r, s * (r + 0.237), level + 0.074, pearly, FLAGS)
    band(s * (r - 0.261), s * r, level + 0.014, 0x5e5b57, SETTS)
  }
  along((f, d, i) => {
    if (d > 20) cover(f, d * 0.57, 0.72, level + 0.008)
    for (const s of sides) {
      for (let x = 3.12; x < d; x += 13.67) grate(f, x, s * (r - 0.225), level + 0.016)
      if (name !== 'debris') for (let x = 2; x < d - 1; x += 4.17) posts(f, x, s * (r + 0.46), 0.842)
    }
  })
}
function garden(b, x, z, r) {
  const f = new Frame(b, x, z, 0.36)
  tile(f, 0, 0, 0.143, 2 * r, 2 * r, 0x695746, SOIL)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * pi) / 2)
    g.box(0, r, 0.096, 2 * r + 0.15, 0.17, 0.135, granite, LIMESTONE)
  }
  const rand = rng(7919 + x)
  for (let j = 0; j < 36; j++) {
    const u = (rand() - 0.5) * r * 1.8,
      v = (rand() - 0.5) * r * 1.8
    for (const s of sides)
      beam(
        f,
        [u, 0.148, v],
        [u + 0.119 * s, 0.214 + 0.27 * rand(), v + 0.124 * s],
        0.031,
        rand() > 0.5 ? 0x586434 : 0x86914a,
        0.068,
      )
  }
}
function squares(b) {
  plaza(
    b,
    [
      [-65, -30],
      [-47, -66],
      [-22, -57],
      [15, -59],
      [41, 4],
      [96, -14],
      [120, 26],
      [61, 61],
      [21, 109],
      [-9, 98],
      [-67, 11],
    ],
    -0.59,
    0.017,
    0x91908c,
    SETTS,
  )
  const grand = new Frame(b, -4.9, 25.2, -0.591)
  for (let i = -4; i <= 4; i++) {
    for (const s of sides) {
      tile(grand, 0, i * 10.6 + s * 0.185, 0.036, 96, 0.216, brick, CLAY)
      tile(grand, i * 9.66 + s * 0.185, 0, 0.041, 0.203, 98, brick, CLAY)
    }
  }
  for (const r of [9.224, 9.697, 11.83]) {
    for (let j = 0; j < 128; j++) {
      const at = (i, w) =>
        grand.p(Math.cos((i * pi) / 64) * (r + w), 0.068, Math.sin((i * pi) / 64) * (r + w))
      b.quad(
        at(j, 0),
        at(j + 1, 0),
        at(j + 1, 0.244),
        at(j, 0.244),
        r > 10 ? brick : sandstone,
        SETTS,
        j * 0.46,
        0,
        0.46,
        0.25,
      )
    }
  }
  const outlet = path(b, [
    [-54, -23],
    [-43, -3],
    [-26, 26],
    [-7, 61],
    [5, 87],
  ])
  for (const w of [-1, 1]) outlet.band(2.621 * w, 2.91 * w, 0.053, 0x685953, CLAY)
  for (const [x, z] of [
    [-30, 15],
    [-21, -24],
    [27, 31],
    [48, 42],
    [7, 76],
    [-15, 49],
  ])
    cover(grand, x, z, 0.061)
  // The square widens into two paved courts flanking the métro skylight.
  plaza(
    b,
    [
      [-22, 81],
      [7, 92],
      [13, 105],
      [-15, 135],
      [2, 182],
      [10, 201],
      [-45, 252],
      [-102, 260],
      [-129, 223],
      [-137, 159],
      [-83, 124],
      [-47, 116],
    ],
    -0.701,
    0.062,
    0xada49a,
    FLAGS,
  )
  const market = new Frame(b, -40.32, 183.59, 0.361)
  tile(market, 0, 0, 0.082, 48.9, 48.6, 0x936e5b, CLAY)
  for (const s of sides) {
    const g = market.shift(0, 0, s > 0 ? 0 : pi / 2)
    for (const w of [5.49, 18.85, 23.54]) {
      tile(g, 0, w, 0.099, 48.9, 0.84, sandstone, FLAGS)
      tile(g, 0, -w, 0.099, 48.9, 0.84, sandstone, FLAGS)
    }
  }
  const r = path(b, routes.rihour)
  r.band(-2.3, 2.3, 0.111, 0x928983, SETTS)
  for (const s of sides) r.band(s * 2.25, s * 2.59, 0.129, basalt, CLAY)
  const c = path(b, [
    [-70, 243],
    [-95, 207],
    [-118, 176],
    [-129, 164],
  ])
  c.band(-3.66, 3.66, 0.093, 0x736d68, ROAD)
  for (const s of sides) c.band(s * 3.39, s * 3.72, 0.117, pearly, FLAGS)
  for (const [x, z] of [
    [-81, 198],
    [-88, 202],
    [-120, 173],
    [-113, 166],
    [-104, 164],
    [-20, 201],
    [-28, 207],
    [-17, 206],
    [-75, 219],
    [-73, 229],
    [-35, 155],
  ])
    garden(b, x, z, 1.48)
  for (const [x, z] of [
    [-3, 103],
    [-48, 141],
    [-66, 185],
    [-59, 204],
    [-37, 212],
    [-77, 164],
    [-106, 167],
    [-16, 172],
    [-86, 211],
  ])
    lights(new Frame(b), x, z)
  const paving = path(b, [
    [-141, 238],
    [-106, 216],
    [-68, 190],
    [-34, 155],
    [-16, 144],
  ])
  for (const s of sides) paving.band(4.56 * s, 4.89 * s, 0.141, basalt, SETTS)
  const step = path(b, [
    [-2, -17],
    [29, -39],
    [45, -51],
  ])
  step.band(-6, 6, 0.026, granite, SETTS)
}

// White arcs of small stone setts laid across the pedestrian street.
function bethune(b) {
  const { band, along } = path(b, routes.bethune)
  band(-8.1, 8.1, 0.105, 0x977061, ARCS)
  for (const s of sides) {
    band(s * 2.42, s * 2.57, 0.117, basalt, SETTS)
    band(s * 2.59, s * 2.74, 0.121, granite, FLAGS)
  }
  const r = rng(1425)
  along((f, len, i) => {
    travellers(f.shift(len / 2, 0), Math.round(len * 0.53), len - 2, 5.87, 127 + i, 0.116, false)
    for (let x = 6; x < len - 3; x += 18.7) {
      cover(f, x, 2.13, 0.113)
      let z = (r() > 0.5 ? 1 : -1) * 2.97
      grate(f, x, -z * 0.84, 0.126)
      lights(f, x, z)
      f.round(x, z, 2.67, 0.21, 0.53, iron, 0.65, 9)
      for (let k = 0; k < 19; k++) {
        let t = f.shift(x, z, k * 2.4)
        let d = r() * 0.54 + 0.16,
          y = 3.08 + 0.54 * r() - 0.49 * d
        t.round(d, 0, y - 0.36, 0.24, 0.58, 0x425326, 0.15, 6)
        t.round(d + 0.14, 0, y + 0.091, 0.16, 0.19, k % 2 ? 0xb73048 : 0xeb5572, 0.075, 5)
      }
    }
    if (len < 26) return
    for (let x = 13; x < len; x += 31) {
      for (let j = -7; j < 7; j++) {
        const point = (k) => [x, 6.11 + 0.035 * k * k, k * 0.78]
        beam(f, point(j), point(j + 1), 0.022, iron)
        f.round(x, j * 0.78, point(j)[1] - 0.087, 0.055, 0.085, 0xffecb6, 0.037, 5)
      }
    }
  })
}
function crossroads(b) {
  const { band, along } = path(b, routes.solferino)
  band(-5, 5, 0.173, 0x565353, ROAD)
  for (const s of sides) {
    band(s * 5, s * 12.6, 0.257, 0xb3a99d, FLAGS)
    band(s * 5, s * 5, 0.168, granite, 0, 0.27)
    band(s * 5, s * 5.26, 0.272, granite, SETTS)
  }
  const f = new Frame(b, -802, 504, -0.588)
  tile(f, 0, 0, 0.286, 46, 9.92, 0x625a59, ROAD)
  along((road, d, i) => {
    const k = i ? 1 : -1,
      junction = i ? 0 : d
    for (let j = -5; j <= 5; j++) tile(road, junction + 14 * k, j * 0.761, 0.297, 3.9, 0.398, pearly, FLAGS)
    for (const side of sides) {
      for (let x = 18; x < d - 3; x += 5) posts(road, junction + k * x, side * 5.94, 0.96)
      lights(road, junction + k * 16, side * 6)
    }
  })
  for (const s of sides) {
    for (let j = -5; j <= 5; j++) tile(f, s * 16, j * 0.804, 0.301, 3.8, 0.366, pearly, FLAGS)
    for (const t of sides) {
      let g = f.shift(s * 19, 5.91 * t, (-s * pi) / 2)
      g.round(0, 0, 0.05, 0.13, 3.86, iron, 0.09, 9)
      g.box(0, 0, 3.24, 0.46, 0.37, 1.23, iron)
      for (let k = 0; k < 3; k++)
        g.face(0, 0.198, 3.36 + 0.37 * k, 0.207, 0.207, k === 0 ? 0x29a279 : 0x502e23)
    }
  }
}

// The six approaches to Place de Strasbourg, beyond the Square Foch gardens.
function westernSquares(b) {
  const f = new Frame(b, -590, 363)
  const random = rng(2109)
  f.round(0, 0, 0.044, 37.22, 0.042, 0xafa599, 37.22, 8)
  const outline = [],
    points = [
      [-612, 345],
      [-589, 338],
      [-571, 346],
      [-565, 353],
      [-568, 381],
      [-593, 392],
      [-612, 383],
      [-616, 375],
    ]
  for (let i = 0; i < points.length; i++) {
    let [x, z] = points[i]
    outline.push([x, z])
    const [u, v] = points[(i + 1) % points.length]
    const g = new Frame(b, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
    const length = Math.hypot(u - x, v - z)
    tile(g, 0, -4.8, 0.089, length + 4, 9.6, 0xaba293, FLAGS)
    if (length > 13) lights(g, -length * 0.27, 1.71)
  }
  plaza(b, outline, -0.586, 0.107, 0x5e5c59, ROAD)
  for (const [x, z, u, v] of [
    [-590, 363, -586, 311],
    [-590, 363, -511, 428],
    [-590, 363, -688, 284],
  ]) {
    const r = path(b, [
      [x, z],
      [u, v],
    ])
    r.band(-3.04, 3.04, 0.105, 0x615c57, ROAD)
    r.along((g, d) => {
      for (let j = -3; j <= 3; j++) tile(g, 30, j * 0.749, 0.13, 2.75, 0.411, 0xd3cbc3, FLAGS)
      for (let j = 35; j < d; j += 7) tile(g, j, 0, 0.124, 2.54, 0.12, pearly, FLAGS)
    })
  }
  // Keep the turning lane open, with a break in the planting at each approach.
  for (let t = 0; t < 6; t++) {
    const g = f.shift(0, 0, 0.47 + (t * pi) / 3)
    g.round(0, -21, 0.095, 6.56, 0.14, granite, 6.56, 19)
    g.round(0, -21, 0.235, 6.04, 0.021, 0x636443, 6.04, 19)
    for (let x of [-3, 3]) {
      const [a, , c] = g.p(x, 0, -21)
      b.tree(a, c, 10.5 + random() * 4.2, random)
    }
  }
  const axial = f.shift(0, 0, -0.586)
  for (let s of sides) {
    for (let i = -4; i <= 4; i++) tile(axial, s * 30, i * 0.854, 0.171, 3.36, 0.41, pearly, FLAGS)
    for (let j = -3; j <= 3; j++) tile(axial, s * 4, 1.451 * j, 0.136, 1.91, 0.163, pearly, FLAGS)
  }
}

export { tile, lights, path, plaza }
export function paving() {
  const b = new Batch()
  squares(b)
  boulevard(b)
  bethune(b)
  crossroads(b)
  westernSquares(b)
  lane(b, 'esquermoise', 2.49, 0.083, 9.7)
  lane(b, 'royale', 2.74, 0.105, 8.41, CLAY)
  lane(b, 'debris', 2.16, 0.071, 6.4)
  lane(b, 'thiers', 3.86, 0.055, 9.78)
  lane(b, 'station', 2.75, 0.071, 8.27, CLAY)
  return b.finish()
}

// Evaluate stone faces in metres, tapering joints as they approach pixel size.
// Block-by-block wear changes the colour and normals without repeating a photo.
export const pavementShader = `
 if((k>=26&&k<=30)||k==33){
    vec2 uv=coord;
    vec3 grain=pattern(surfaces,uv/3.6,vec2(.503,.003),vec2(.494));
    vec3 flecks=pattern(surfaces,mat2(.52,.854,-.854,.52)*p*.134,vec2(.003,.003),vec2(.494));
    float grit=noise(floor(p*127.));
    float shade=.624+.36*grain.r+.25*flecks.r+.086*grit;
    float weather=roomHash(floor(p*23.))-.5;
    shade+=weather*.081*(1.-smoothstep(44.,133.,dist));
    if(k==28){
      float tyre=abs(mod(uv.y,3.94)-1.97);
      float worn=smoothstep(.03,.59,abs(tyre-.82));
      albedo=tint*(shade-.092*worn+.078*noise(floor(p*27.)));
      gloss=.094;
    }else if(k==30){
      float fine=mix(noise(floor(p*41.)),.5,smoothstep(12.,54.,dist));
      float coarse=mix(noise(floor(p*7.)),.5,smoothstep(80.,199.,dist));
      albedo=tint*(shade*.53+.49*fine+.23*coarse);
    }else{
      bool tile=k==27;
      vec3 stoneColor=tint;
      if(k==33){
        vec2 q=uv/2.82;
        float row=floor(q.x);
        vec2 a=vec2(fract(q.x),fract(q.y+row*.5)-.5);
        float arc=min(abs(length(a)-.65),abs(length(vec2(a.x-1.,abs(a.y)-.5))-.65));
        float band=1.-smoothstep(.016,.024+min(.065,fwidth(uv.x)*.2),arc);
        stoneColor=mix(tint,vec3(.815,.804,.763),band);
      }
      vec2 size=tile?vec2(.754,.448):k==33?vec2(.147,.121):k==26?vec2(.247,.176):vec2(.244,.117);
      vec2 grid=uv/size;
      vec2 footprint=clamp(fwidth(grid),.001,3.);
      float line=floor(grid.y);
      grid.x+=.5*mod(line,2.)+(k==26?.23*roomHash(vec2(line,.31)):0.);
      vec2 id=floor(grid);
      float seed=roomHash(id+33.);
      vec2 q=fract(grid)-.5;
      vec2 bevel=abs(q)*size-size*.5+vec2(.019);
      float joint=length(max(bevel,0.))+min(max(bevel.x,bevel.y),0.)-.019;
      float aa=max(footprint.x*size.x,footprint.y*size.y)*.47;
      float cut=smoothstep(-.006-aa,-.006+aa,joint+weather*.0085);
      float detail=1.-smoothstep(.16,1.21,max(footprint.x,footprint.y));
      vec2 dir=sign(q)*smoothstep(.347,.483,abs(q));
      vec3 tu=normalize(dFdx(world)*dFdy(uv.y)-dFdy(world)*dFdx(uv.y));
      vec3 tv=normalize(dFdy(world)*dFdx(uv.x)-dFdx(world)*dFdy(uv.x));
      float orientation=sign(dot(cross(tu,tv),normal));
      normal=normalize(normal+orientation*detail*(dir.x*tu+dir.y*tv)*(tile?.108:.221));
      float variation=(seed-.5)*(tile?.128:.287)*(1.-smoothstep(.9,2.16,footprint.y));
      albedo=stoneColor*(shade+variation+vec3(.056,.012,-.043)*(roomHash(id+1.4)-.5)*detail);
      albedo*=1.-mix(tile?.029:.068,.459*cut,detail);
      gloss=(.033+.122*seed)*(1.-cut)*detail+.046;
    }
 }
`
