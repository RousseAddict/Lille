import { Frame, beam, FLAGS, CLAY, SETTS, ROAD, LIMESTONE, SLATE, SOIL, rng } from './geometry.js'
import { extension } from './routes.js'
import { street, balcony, rails, carriage } from './downtown.js'
import { tree, bench } from './promenades.js'
import { travellers, lamp } from './street.js'
import { plaza, path, tile } from './paving.js'
import { plaque, marker, stripes } from './streetsWest.js'
import { fascia } from './signs.js'
import { archHead, sash, segmentalCornice } from './stonework.js'

const cream = 0xe3d9c2,
  stone = 0xc6bba8,
  lead = 0x394044,
  red = 0x902527,
  glass = 0x414c51,
  iron = 0x323738,
  road = 0x615e5c,
  walk = 0xb6afa0,
  white = 0xe2dfd2,
  sides = [-1, 1]

// Dressed limestone corner at the fork with Rue de la Clef.
function cafe(b) {
  const ring = [
    [103.81, -128.6],
    [106.2, -122.04],
    [107.19, -120.64],
    [108.55, -120.04],
    [109.74, -120.28],
    [110.62, -121.56],
    [113.17, -126.58],
  ]
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      c = ring[(i + 1) % ring.length],
      f = street(b, a, c),
      w = f.w
    f.box(0, -0.41, 0, w + 0.025, 0.82, 22.12, cream, LIMESTONE)
    const crown = [108.25, 25.43, -125.74]
    const roof = ([x, z], t, y) => [x + t * (crown[0] - x), y, z + t * (crown[2] - z)]
    const topA = roof(a, 0.168, 25.16),
      topC = roof(c, 0.168, 25.16)
    b.quad(roof(a, 0, 22.08), roof(c, 0, 22.08), topC, topA, 0x969da8, SLATE, 0, 0, w / 5, 0.64)
    b.tri(topA, topC, crown, 0x828686)
    b.quad(roof(a, 0.155, 25.05), roof(c, 0.155, 25.05), roof(c, 0.155, 25.28), roof(a, 0.155, 25.28), lead)
    for (const [y, d] of [
      [7.08, 0.47],
      [21.84, 0.63],
      [22.02, 0.57],
    ])
      f.box(0, d * 0.33, y, w + 0.32, d, 0.173, stone)
    if (w > 4 && i !== ring.length - 1) {
      const x = i ? -0.61 : 0.61
      f.box(x, -0.33, 22.04, 1.936, 1.411, 1.97, cream)
      sash(f, x, 0.399, 22.31, 1.651, 1.54, glass, cream, 3, 2)
      segmentalCornice(f, x, 0.424, 23.96, 0.361, 2.26, 0.189, cream, 0.466, stone)
      for (let j = -11; j <= 11; j++) f.box((j * w) / 24, 0.31, 21.46, 0.146, 0.314, 0.259, stone)
    }
    for (const y of [0.4, 3.91, 6.73, 7.26, 20.37, 21.61]) f.box(0, 0.109, y, w + 0.2, 0.52, 0.214, cream)
    if (i === ring.length - 1) continue
    for (let j = 0; j < 8; j++) f.face(0, 0.04, 3.69 + j * 0.378, w, 0.024, 0x968775)
    if (w > 4) {
      for (const s of sides) {
        f.box(s * 1.71, 0.111, 7.22, 0.39, 0.254, 14.46, stone, LIMESTONE)
        for (let j = 0; j < 29; j++)
          f.box(s * 1.71, 0.263, 7.85 + j * 0.45, 0.19, 0.167, 0.156, cream, 0, 0.11, 0.081)
        f.box(s * 1.71, 0.308, 20.79, 0.488, 0.411, 0.411, stone, 0, 0.698, 0.52)
      }
      segmentalCornice(f, 0, 0.446, 21.55, 0.71, 4.61, 0.229, cream, 0.83, stone)
      segmentalCornice(f, 0, 0.397, 21.24, 0.71, 4.61, 0.101, stone, 0.767)
    }
    f.face(0, 0.075, 0.29, w - 0.05, 3.27, 0x292f2a)
    f.box(0, 0.36, 3.12, w + 0.19, 1.14, 0.517, red)
    if (w >= 2 || i === 2) {
      const x = 0
      const span = w < 2 ? 1.39 : 2.49
      for (let j = 0; j < 4; j++) {
        const y = j ? 7.92 + 4.25 * (j - 1) : 4.39,
          h = j ? 2.94 : 1.58
        sash(f, x, 0.12, y, span, h, glass, cream, w < 2 ? 2 : 3, j ? 3 : 2)
        for (const s of sides) f.box(x + s * (span / 2 + 0.12), 0.217, y, 0.219, 0.322, h, stone)
        if (j > 0) {
          balcony(f, x, y + 0.04, span + 0.176, 0.61)
          for (let k = -2; k <= 2; k++) {
            const u = x + (k * span) / 5
            for (const s of sides)
              beam(f, [u, y + 0.133, 0.652], [u + s * 0.118, y + 0.434, 0.652], 0.028, iron)
          }
        }
        archHead(f, x, 0.125, y + h, span / 2, 0.543, 0.205, cream, glass)
        if (j === 3) {
          segmentalCornice(f, x, 0.26, 20.19, 0.6, span + 0.91, 0.19, cream, 0.529)
          f.box(x, 0.561, 20.348, 0.347, 0.438, 0.68, stone, 0, 0.599, 0.487)
        }
      }
    }
    if (w > 4) fascia(f, 'clef', 0, 0.942, 3.166, w - 0.71, 0.36)
    rails(f, 0, 0.417, 6.91, w, 0.48, stone)
  }
}

function lantern(f, x, z) {
  const g = f.shift(x, z)
  g.round(0, 0, 0.07, 0.34, 0.58, iron, 0.272, 10)
  g.round(0, 0, 0.64, 0.211, 4.82, iron, 0.096, 12)
  for (const y of [1.24, 1.49, 4.25, 4.76, 5.33]) g.round(0, 0, y, 0.204, 0.125, iron, 0.197, 12)
  for (let j = 0; j < 5; j++) {
    const l = g.shift(0, 0, (j * Math.PI) / 2)
    const d = j === 4 ? 0 : 0.866,
      y = d ? 4.96 : 5.61
    beam(l, [0, 4.37, 0], [d, y, 0], 0.087, iron)
    l.round(d, 0, y, 0.152, 0.589, 0xf3deb3, 0.291, 6)
    l.round(d, 0, y + 0.59, 0.34, 0.317, iron, 0.061, 6)
    l.round(d, 0, y + 0.907, 0.069, 0.134, iron, 0.036, 7)
  }
}

function forecourt(b) {
  const g = new Frame(b, 109.52, -28.41, 0.496)
  plaza(
    b,
    [
      [116, -16],
      [148, -38],
      [164, -23],
      [148, -1],
      [132, 1.5],
    ],
    0.496,
    0.084,
    walk,
    FLAGS,
  )
  plaza(
    b,
    [
      [120, -113],
      [136, -122],
      [169, -104],
      [149, -90],
    ],
    0.496,
    0.081,
    walk,
    FLAGS,
  )
  plaza(
    b,
    [
      [149, -98],
      [168, -115],
      [183, -128],
      [194, -133],
      [168, -82],
    ],
    0.496,
    0.121,
    walk,
    FLAGS,
  )
  plaza(
    b,
    [
      [146, -100],
      [166, -118],
      [174, -120],
      [155, -95],
    ],
    0.496,
    0.151,
    0x617246,
    SOIL,
  )
  const grove = new Frame(b, 157, -104, 0.496),
    random = rng(164)
  for (let x of [-4, 1, 6, 11]) tree(grove, x, -Math.abs(x) * 0.63, 8.77 + random() * 2.3, random)
  for (const z of [-5, 1.71]) bench(grove.shift(1, z))
  // Finish the short visible return of the Chamber of Commerce.
  const wall = street(b, [96.04, -95], [95.11, -130.91])
  for (let j = -3; j <= 3; j++) {
    const x = j * 4.86
    for (let i = 0; i < 4; i++) {
      const y = 1.65 + i * 5.67
      wall.face(x, 0.67, y, 2.67, 4.27, cream)
      sash(wall, x, 0.705, y + 0.17, 2.26, 3.88, glass, stone, 4, 6)
      wall.box(x, 0.655, y - 0.21, 2.97, 0.529, 0.257, cream)
    }
    wall.box(x + 2.16, 0.55, 0.15, 0.42, 0.716, 23.82, cream)
  }
  for (const y of [1, 6.49, 17.95, 23.66]) wall.box(0, 0.49, y, 35.7, 1.13, 0.389, stone)
  plaza(
    b,
    [
      [63, -48],
      [86, -56],
      [128, -20],
      [147, -9],
      [143, 17],
      [119, 24],
      [95, 29],
      [71, 17],
      [64, -5],
      [40, -33],
    ],
    0.496,
    0.064,
    0x99958b,
    SETTS,
  )
  tile(g, 0, 11.28, 0.067, 42, 22.56, 0xaaa59a, FLAGS)
  for (const s of sides) {
    for (let i = 0; i < 5; i++) tile(g, s * (2.8 + i * 4.4), 11.24, 0.091, 0.204, 22.48, 0x83817c, SETTS)
    for (const z of [6.48, 16.34]) lantern(g, s * 16.52, z)
    for (let i = 0; i < 5; i++) g.round(s * (5.4 + i * 2.26), 5.14, 0.084, 0.121, 0.827, iron, 0.106, 8)
  }
  for (const z of [4.91, 10.78, 16.26, 22.44]) tile(g, 0, z, 0.096, 42, 0.204, 0x827e72, SETTS)
  travellers(g.shift(1, 7.9), 12, 29, 5.71, 89, 0.1, false)
}

function trulin(b, r) {
  const points = extension.trulin
  const { band, along } = path(b, points)
  band(-7.18, 7.18, 0.098, walk, FLAGS)
  band(-3.08, 3.08, 0.134, road, ROAD)
  for (const s of sides) {
    band(s * 3.08, s * 3.31, 0.155, cream, FLAGS)
    band(s * 2.88, s * 3.08, 0.139, 0x75716b, SETTS)
  }
  plaza(
    b,
    [
      [144, -36],
      [168, -81],
      [201, -46],
      [193, -38],
      [163, -24],
      [154, -27],
    ],
    -0.15,
    0.111,
    walk,
    FLAGS,
  )
  const paths = [
    [
      [143, -35],
      [154, -30],
      [158, -30],
      [189, -35],
      [254, -48],
      [268, -52],
    ],
    [
      [120, -116],
      [125, -104],
      [168, -81],
    ],
    [
      // Rue des Arts follows the surveyed curve from Carnot to here.
      [193, -151],
      [200, -140],
      [234, -93],
      [268, -52],
    ],
  ]
  for (const [i, p] of paths.entries()) {
    if (i === 0)
      plaza(
        b,
        [
          [153, -27],
          [190, -48],
          [245, -57],
          [253, -42],
          [204, -24],
          [164, -20],
        ],
        -0.18,
        0.074,
        walk,
        FLAGS,
      )
    const route = path(b, p)
    route.band(-5.73, 5.73, 0.094, walk, FLAGS)
    route.band(-2.73, 2.73, 0.14, road, ROAD)
    for (const s of sides) route.band(2.76 * s, 2.91 * s, 0.149, cream, FLAGS)
    route.along((f, d) => {
      if (d > 23) lamp(f, d / 2, 3.71, 0.153, 6.24)
    })
    b.roads?.push({ name: 'theatre' + i, points: p, radii: [2.73, 5.73, ROAD] })
  }
  b.roads?.push({ name: 'trulin', points, radii: [3.08, 7.18, ROAD] })
  along((f, d, i) => {
    for (let x = 8; x < d - 6; x += 4.19)
      for (const s of sides) f.round(x, s * 3.58, 0.111, 0.067, 0.904, iron, 0.062, 7)
    for (let x = 11; x < d - 5; x += 22) lamp(f, x, -4.24, 0.124, 6.04)
    if (d > 30) {
      travellers(f.shift(d / 2, -4.93), 6, d - 16, 1.69, i + 37, 0.13, false)
      stripes(f, d - 9, 3.01, 0.294)
    }
    if (i === 1) {
      marker(f, 'trulin', 12.5, -4.26)
      carriage(f.shift(32, 1.41), 0x2e3e49, 0.134)
      for (const x of [10, 21, 32, 43]) {
        const z = x > 32 ? 6.14 : 8.22
        tile(f, x, z, 0.163, 2.19, 2.19, 0x725b43, SOIL)
        tree(f, x, z, 9 + r() * 2, r)
        if (x < 32) bench(f.shift(x + 3, z, Math.PI))
      }
    }
  })
  for (const x of [6.56, 17.31, 28.92]) tree(new Frame(b, 155, -32, -0.163), x, -5.73, 7.23 + 2 * r(), r)
}

function court(g) {
  tile(g, 0, 0, 0.088, 47, 30, 0x827669, ROAD)
  tile(g, 0, 0, 0.12, 42, 26, 0x857663, CLAY)
  for (const s of sides) {
    tile(g, 0, 12.16 * s, 0.134, 40, 0.103, white)
    tile(g, 19.97 * s, 0, 0.134, 0.103, 24.4, white)
    tile(g, s * 17, 0, 0.136, 5.93, 5.37, 0x6c7e7b, ROAD)
    for (const z of [-2.71, 2.71]) tile(g, s * 17, z, 0.147, 6, 0.101, white)
  }
  tile(g, 0, 0, 0.149, 0.119, 24.36, white)
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18
    tile(g.shift(3.34 * Math.cos(a), 3.34 * Math.sin(a), a), 0, 0, 0.155, 0.091, 0.598, white)
  }
  for (const s of sides) rails(g, 0, s * 14.23, 0.133, 46, 2.21, 0x4e5a55)
}

export function theatre(b) {
  const r = rng(2931)
  cafe(b)
  forecourt(b)
  trulin(b, r)
  const p = extension.carnot
  const start = path(b, p.slice(0, 4))
  start.band(-7.84, 7.84, 0.106, 0x918a80, SETTS)
  start.band(-3.69, 3.69, 0.113, 0x79716b, SETTS)
  // Rounded transition to the cobbles where Rue de la Clef opens onto the square.
  const mouth = street(b, p[2], p[3])
  tile(mouth, mouth.w / 2 - 3.21, 0, 0.202, 8.37, 6.77, 0x74716e, SETTS)
  const { band, along } = path(b, p.slice(3))
  band(-14.7, 14.7, 0.128, walk, FLAGS)
  band(-3.39, 3.39, 0.215, road, ROAD)
  band(-9.37, -5.79, 0.186, 0xa25949, CLAY)
  for (const s of sides) {
    band(s * 3.39, s * 3.67, 0.229, cream, FLAGS)
    band(s * 3.67, s * 5.59, 0.182, 0x697043, SOIL)
    band(s * 5.59, s * 5.78, 0.198, stone, FLAGS)
  }
  band(-9.56, -9.37, 0.192, cream, FLAGS)
  b.roads?.push({ name: 'carnot', points: p.slice(3), radii: [3.39, 14.7, ROAD], kerb: 0.229 })
  along((f, d, i) => {
    const gap = i === 6 || i === 7 ? 15 : 9
    for (let x = gap; x < d - gap + 2; x += 11.76) {
      if (i === 2 && d - x < 16) continue
      for (const s of sides) {
        if (i > 1 || s === 1) tree(f, x, s * 4.66, 7.4 + r() * 2.4, r)
        if (x + 4.6 < d - gap) lamp(f, x + 4.6, s < 0 ? -10.01 : 6.38, 0.16, 6.72)
      }
      for (let j = 0; j < 4; j++) tile(f, x + j * 2.94, -7.58, 0.205, 0.91, 0.088, white, FLAGS)
    }
    if (d > 33) {
      marker(f, 'carnot', gap + 2.7, 6.18)
      travellers(f.shift(d / 2, 7.11), 6, d - 14, 1.2, i + 268, 0.141, false)
      if (i < 11) carriage(f.shift(d * 0.59, 1.54), i % 2 ? 0x435669 : 0xbcb5af, 0.214)
    }
    if (i === 6) {
      court(f.shift(39, -32.75))
      for (let j = 0; j < 6; j++) tree(f, 5.59 + j * 9.3, -13.94, 8.29 + 3 * r(), r)
    }
  })
  // Planting strip and two-way cycle lane terminate at a common line.
  tile(street(b, p[3], p[4]), -6.83, -7.55, 0.201, 7.76, 3.57, 0xa25949, CLAY)
  for (const [x, z, a] of [
    [120, -116, -1.12],
    [165, -197, -0.987],
    [315, -271, -0.393],
    [417, -313, -0.409],
  ]) {
    const g = new Frame(b, x, z, a)
    for (const s of sides) stripes(g, s * (x === 417 ? 14.6 : 8.44), 3.29, 0.306)
  }
  plaque(new Frame(b, 134.66, -111.93, 1.61), 'carnot', 0, 0.54, 3.69, 2.19)
}
