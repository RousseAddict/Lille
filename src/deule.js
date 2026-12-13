import {
  Frame,
  beam,
  rng,
  tint,
  BRICK,
  SLATE,
  LIMESTONE,
  FLAGS,
  SETTS,
  ROAD,
  SOIL,
  WATER,
} from './geometry.js'
import { street, dormer, rails, carriage } from './downtown.js'
import { arch } from './auditoriums.js'
import { path, plaza, tile, lights } from './paving.js'
import { travellers } from './street.js'
import { bench, tree } from './promenades.js'
import { road } from './streetsWest.js'
import { waterfront, canal, port } from './waterfront.js'

const iron = 0x263635,
  cream = 0xeadcc4,
  stone = 0xb4a797,
  slate = 0x80848a,
  pi = Math.PI,
  sides = [-1, 1]
function minimes(b) {
  const f = street(b, [-738, -125], [-686, -90])
  const w = f.w
  f.box(0, -6.6, 0, w, 13.2, 11.78, cream, BRICK)
  f.box(0, -6.6, 11.77, w + 0.76, 14, 7.97, slate, SLATE, w - 9, 0.09)
  for (let [g, n] of [
    [f, 19],
    [f.shift(0, -13.2, pi), 19],
    [f.shift(-w / 2, -6.6, pi / 2), 4],
    [f.shift(w / 2, -6.6, -pi / 2), 4],
  ]) {
    const span = n === 19 ? w : 13.2
    for (let y of [0, 5.67, 11.44]) {
      g.box(0, 0.08, y, span + 0.36, 0.57, 0.33, cream)
      if (y > 10) continue
      for (let i = 0; i < n; i++) {
        let x = ((i + 0.5) / n - 0.5) * span
        arch(g, x, 0.08, y + 1, 0.928, 2.77, 0.199, cream)
        g.box(x, 0.16, y + 0.92, 2.54, 0.56, 0.17, cream)
        if (y === 0) g.face(x, 0.234, 1.066, 1.77, 2.48, 0x41503d)
        if (y && i > 0 && i < n - 1 && n === 19 && i % 2 === 1)
          dormer(g.shift(0, -0.43), x, 12.1, 1.54, false)
      }
    }
  }
  const g = f.shift(w * 0.302, 0)
  g.box(0, 0.08, 0, 5.61, 0.96, 12.71, cream, LIMESTONE)
  arch(g, 0, 0.63, 1.02, 1.94, 8.79, 0.31, cream)
  for (let i = 2; i < 10; i++) g.box(0, 0.79, i, 3.9, 0.11, 0.068, 0x888987)
  for (let s of sides) {
    beam(g, [0, 14.49, 0.84], [3.42 * s, 12.11, 0.84], 0.37, cream)
    for (let i = 0; i < 7; i++) g.box(s * 2.45, 0.59, 0.5 + i * 1.82, 0.66, 0.29, 0.21, cream)
  }
  g.b.tri(g.p(-3.39, 12.1, 0.5), g.p(3.39, 12.1, 0.5), g.p(0, 14.48, 0.5), cream)
  g.box(0, 0.88, 4.8, 5.26, 1.34, 0.29, cream)
  rails(g, 0, 1.51, 5.09, 5.17)
  for (let i = -5; i <= 5; i++)
    if (i !== 3) {
      f.box(i * 5, 1.91, 0.18, 4.93, 1.82, 2.02, 0x415826)
      for (let k = -1; k <= 1; k++)
        f.box(i * 5 + k * 1.59, 1.91, 2.17, 1.59, 1.71, 0.23, 0x527134, 0, 1.4, 1.36)
    }
}
function quay(b, points) {
  const r = rng(812),
    edge = path(b, points)
  edge.band(-3.22, 0, 0.193, 0xb1a596, SETTS)
  edge.band(-0.53, 0, 0.275, 0xd1c4ac, FLAGS)
  edge.band(0, 0, 0.038, 0x726b55, 0, 0.279)
  edge.along((f, d) => {
    for (let x = 2; x < d - 1; x += 2.42) f.box(x, -0.252, 0.27, 0.037, 0.47, 0.01, 0x847462)
    for (let x = 3; x < d - 2; x += 10.48) {
      f.round(x, -0.44, 0.237, 0.182, 0.371, iron, 0.127, 9)
      f.round(x, -0.44, 0.596, 0.22, 0.082, iron, 0.22, 10)
      if (r() < 0.56) bench(f.shift(x + 1.66, -1.728))
      else lights(f, x, -1.55)
    }
    if (d > 11)
      travellers(f.shift(d / 2, -1.44), Math.floor(d / 12), d - 5, 1.44, Math.round(d * 22), 0.206, false)
  })
}
export function wault(b) {
  const r = rng(568)
  minimes(b)
  plaza(
    b,
    [
      [-766, -127],
      [-679, -140],
      [-648, -94],
      [-627, -94],
      [-573, -9],
      [-638, 17],
      [-685, -13],
      [-783, -89],
    ],
    0.59,
    0.027,
    0xb6a79a,
    SETTS,
  )
  road(b, 'barre', 2.63, 5.93, { quiet: true, sign: false })
  road(b, 'wault', 2.28, 5.76, { quiet: true })
  road(b, 'bassin', 2.15, 5.32, { quiet: true, sign: false })
  plaza(b, port, 0, 0.04, 0x436659, WATER)
  quay(b, [...port, port[0]])
  const g = street(b, [-658, 0], [-607, 3])
  tile(g, 3, 4, 0.177, 47, 11.8, 0x6c8546, SOIL)
  for (let j = -3; j <= 3; j++) {
    tree(g, 6.53 * j, 4.5, 9 + r() * 5, r)
    bench(g.shift(j * 6.53, 0.59, pi))
  }
  // Stone return and drum at the former canal entrance.
  const k = street(b, [-749, -107], [-764, -117])
  for (let s of sides) {
    k.round(0, s * 4.6, 0, 1.19, 1.46, stone, 1.19, 12, LIMESTONE)
    k.round(0, s * 4.6, 1.45, 1.3, 0.17, cream, 1.32, 12)
  }
  const points = [
    [-758, -138],
    [-762, -116],
    [-804, -54],
    [-835, -17],
  ]
  b.roads?.push({ name: 'adolpheMax', points, radii: [4.74, 8, ROAD] })
  const link = path(b, points)
  link.band(-8, 8, 0.131, stone, FLAGS)
  link.band(-4.74, 4.74, 0.207, 0x686360, ROAD)
  link.along((f, d) => {
    for (let x = 2; x < d; x += 6) tile(f, x, 0, 0.22, 2.79, 0.12, cream, FLAGS)
  })
}
function barge(f, length, hull) {
  const w = 4.89
  f.box(0, 0, 0, length - 1.66, w - 0.74, 1.06, hull, 0, length, w)
  f.box(0, 0, 1.06, length + 0.11, w + 0.06, 0.165, 0x292d2d)
  f.box(0, 0, 1.22, length - 0.34, w - 0.23, 0.158, 0xc8bbaa)
  const cabin = length * 0.62
  f.box(0, 0, 1.28, cabin, w - 0.94, 1.48, 0xe1dacf)
  f.box(0, 0, 2.74, cabin + 0.23, w - 0.54, 0.17, slate)
  f.box(-length * 0.344, 0, 1.41, 3.49, 3.51, 2.36, cream)
  f.box(-length * 0.344, 0, 2.72, 3.55, 3.59, 0.97, 0x364852)
  f.box(-length * 0.344, 0, 3.69, 3.95, 3.92, 0.18, iron)
  for (let s of sides) {
    const g = f.shift(0, s * (w - 0.91) * 0.5, s < 0 ? pi : 0)
    for (let x = -cabin / 2 + 1.5; x < cabin / 2 - 1; x += 1.9) {
      g.face(x, 0, 1.75, 1.49, 0.69, 0x384952)
      g.face(x, 0.03, 1.75, 0.07, 0.72, cream)
    }
    for (let x = -length / 2 + 1; x < length / 2; x += 3.61) {
      g.box(x, 0.421, 1.28, 0.053, 0.055, 0.68, cream)
      g.box(x, 0.521, 0.54, 0.344, 0.211, 0.597, iron)
    }
    g.box(0, 0.424, 1.918, length - 0.89, 0.076, 0.071, cream)
  }
  f.round(length * 0.41, 0, 1.33, 0.072, 3.26, cream, 0.045, 7)
  f.box(length * 0.41, 0.36, 4.18, 0.049, 0.71, 0.421, 0x9e2a21)
}
function napoleon(b) {
  const f = new Frame(b, -780.67, -634.2, -0.352)
  const half = 12.54
  for (let s of sides) {
    const g = f.shift(half * s, 0, s < 0 ? pi : 0)
    g.box(4.77, 0, 0, 12.66, 6.39, 1.39, stone, LIMESTONE)
    for (let j = 0; j < 24; j++) {
      const h = 5.35 - j * 0.212
      g.box(0.206 + j * 0.354, 0, 0.16, 0.358, 4.82, h, cream)
    }
    for (let t of sides) {
      g.box(4.46, 2.44 * t, 1.32, 9.47, 0.52, 1.01, stone, LIMESTONE)
      for (let j = 0; j < 12; j++) {
        const x = j * 0.707 + 0.25,
          h = 5.4 - j * 0.412
        g.box(x, 2.42 * t, 1.34, 0.716, 0.54, h - 0.53, stone, LIMESTONE)
      }
      beam(g, [0, 6.52, 2.42 * t], [8.65, 1.46, 2.42 * t], 0.255, cream, 0.72)
      g.box(9, 2.42 * t, 0, 1.27, 1.27, 2.12, stone, LIMESTONE)
      g.box(9, 2.42 * t, 2.11, 1.53, 1.53, 0.27, cream)
    }
    g.box(0, 0, 5.42, 1.19, 5.06, 0.12, cream)
  }
  f.box(0, 0, 5.12, half * 2, 4.82, 0.38, iron)
  f.box(0, 0, 5.46, half * 2, 4.53, 0.11, stone)
  for (let s of sides) {
    const g = f.shift(0, 2.23 * s, s < 0 ? pi : 0)
    rails(g, 0, 0, 5.55, half * 2, 1.23, iron)
    for (let j = 0; j <= 6; j++) {
      const x = (j / 3 - 1) * half
      g.box(x, 0, 5.43, 0.44, 0.46, 1.33, iron)
      g.round(x, 0, 6.71, 0.151, 3.39, iron, 0.122, 9)
      g.round(x, 0, 9.72, 0.186, 0.32, 0x6e756a, 0.343, 8)
      for (let t of sides) beam(g, [x, 9.04, 0], [x + 0.94 * t, 10.12, 0], 0.115, iron)
    }
    g.box(0, 0, 10.02, 26.7, 0.49, 0.39, iron)
    const p = (x, y, z) => g.p(x, y, z)
    for (let i = -32; i < 32; i++) {
      const x = (i * half) / 32,
        u = ((i + 1) * half) / 32,
        h = (x) => 4.78 - 4.77 * (x / half) ** 2
      g.b.quad(p(x, h(x), 0), p(u, h(u), 0), p(u, 5.12, 0), p(x, 5.12, 0), iron)
      for (let z of [-0.12, 0.12]) beam(g, [x, h(x), z], [u, h(u), z], 0.167, 0x596660)
    }
    for (let t of sides)
      for (let [a, r] of [
        [4.4, 0.23],
        [5.86, 0.39],
        [7.31, 0.566],
        [9.04, 0.806],
        [11.24, 1.185],
      ]) {
        const pos = (j) => [
          t * a + r * Math.cos((j * pi) / 10),
          4.83 - r + r * Math.sin((j * pi) / 10),
          0.102,
        ]
        for (let j = 0; j < 20; j++) beam(g, pos(j), pos(j + 1), 0.098, 0xa4afa0)
      }
    f.b.quad(
      f.p(-13.71, 10.28, 3.03 * s),
      f.p(13.71, 10.28, 3.03 * s),
      f.p(13.71, 11.54, 0),
      f.p(-13.71, 11.54, 0),
      slate,
      SLATE,
      0,
      0,
      5,
      1,
    )
    f.box(0, 3 * s, 10.18, 27.5, 0.192, 0.21, iron)
  }
  travellers(f, 7, 21, 3, 793, 5.56, false)
}
// The IGN side streets stop at the service lane. Continue them to the
// corresponding carriageway and reserve the corner for pedestrians.
const approaches = [
  [-871, -871, 2.74],
  [-792, -770, 2.04],
  [-730, -685, 2.74],
  [-703, -545, 2.04],
  [-697, -445, 2.04],
  [-688, -300, 3.58],
  [-733, -168, 2.04],
]
function esplanadeJoins(b, axis) {
  const mouths = approaches.map(([x, z, r]) => ({ x, z, r, distance: Infinity }))
  axis.along((f, d) => {
    for (const mouth of mouths) {
      const dx = mouth.x - f.x,
        dz = mouth.z - f.z,
        t = Math.min(d, Math.max(0, f.c * dx + f.s * dz))
      const distance = Math.hypot(dx - t * f.c, dz - t * f.s)
      if (distance < mouth.distance) Object.assign(mouth, { distance, g: f.shift(t, 0) })
    }
  })
  for (const { g, r, distance, x, z } of mouths) {
    // An apron and quarter-round returns avoid a squared-off end across
    // the cycle lane. The through lane and inlet use one continuous finish.
    const road = 0x625d59
    tile(g, 0, 0, 0.226, 14.87, 8.04, road, ROAD)
    const lateral = street(b, [g.x, g.z], [x, z])
    tile(lateral, 0.63, 0, 0.224, distance + 1.28, 2 * r, road, ROAD)
    if (z === -300) tile(g, 0, 6, 0.233, 7.32, 27.5, road, ROAD)
    for (let s of sides) {
      const p = (i) =>
        g.p(s * (r + 1.61 - 1.61 * Math.cos((i * pi) / 16)), 0.236, -5.61 + 1.61 * Math.sin((i * pi) / 16))
      for (let j = 0; j < 8; j++) b.tri(g.p(s * (r - 0.24), 0.236, -3.79), p(j), p(j + 1), road, ROAD)
      for (let j = 0; j < 9; j++) tile(g, s * (r + 3.29), 0.881 * (j - 4), 0.244, 2.59, 0.437, cream, FLAGS)
    }
  }
  const bridge = street(b, [-922, -867], [-892, -888])
  tile(bridge, 0, 0, 0.217, bridge.w, 7.3, 0x625d59, ROAD)
  const corner = street(b, [-749, -154], [-762, -130])
  tile(corner, 0, 0, 0.234, corner.w + 1.26, 8.3, 0x625d59, ROAD)
  return (f, x) => {
    const [a, , c] = f.p(x, 0, 0)
    return mouths.some(({ g }) => Math.hypot(a - g.x, c - g.z) < 9.42) || Math.hypot(a + 897, c + 885) < 10
  }
}
export function esplanade(b) {
  const water = path(b, canal),
    r = rng(4612)
  water.band(-13.52, 13.52, 0.04, 0x3f655c, WATER)
  for (let s of sides) {
    water.band(s * 13.52, s * 14, 0.04, 0x806e57, 0, 0.72)
    water.band(s * 14, s * 18, 0.72, 0xc3b59e, SETTS)
    water.band(s * 17.8, s * 19.6, 0.72, 0x7b844d, SOIL, 0.021)
  }
  water.along((f, d, i) => {
    for (let s of sides)
      for (let x = 5; x < d; x += 9.64) {
        const [a, , z] = f.p(x, 0, s * 20)
        if (Math.abs(z + 296) < 6 || Math.abs(z + 635) < 10 || Math.abs(z + 850) < 8) continue
        if (i < 14 || i > 16) tree(f, x, s * 20, 12 + 6 * r(), r)
        if (s < 0 && i < 12) tree(f, x, -32, 14 + 6 * r(), r)
        if (i < 14 && x % 3 < 1) lights(f, x, s * 17.4)
      }
  })
  // Split carriageways and the lime-tree walk follow the long bend of the canal.
  b.roads?.push({ name: 'facade', points: waterfront.facade, radii: [4, 6, ROAD], kerb: 0.163 })
  const axis = path(b, waterfront.facade)
  // Continuous inner promenade and service lanes alongside the trees.
  axis.band(-18, -10, 0.065, 0xb0a396, SETTS)
  axis.band(15.5, 26, 0.063, 0xb0a391, SETTS)
  axis.band(18.3, 23, 0.076, 0x778548, SOIL)
  axis.band(-12, 16, 0.074, 0xc1b39f, FLAGS)
  axis.band(-4, 4, 0.103, 0x625d59, ROAD)
  axis.band(-10, -6.9, 0.093, 0x83796e, SETTS)
  axis.band(4, 6, 0.114, 0x927565, ROAD)
  axis.band(6.15, 9.25, 0.16, 0x759247, SOIL)
  axis.band(9.25, 15.5, 0.117, 0x5c5959, ROAD)
  for (let a of [-4.1, 4.1, 9.17, 15.52]) axis.band(a - 0.13, a + 0.13, 0.163, cream, FLAGS)
  const atJunction = esplanadeJoins(b, axis)
  axis.along((f, d, i) => {
    for (let x = 2; x < d; x += 6.5) if (!atJunction(f, x)) tile(f, x, 0, 0.128, 2.89, 0.105, cream, FLAGS)
    for (let x = 7; x < d - 3; x += 12.28) {
      if (atJunction(f, x)) continue
      tree(f, x, 7.59, 8 + r() * 5, r)
      if (i < 11 && r() < 0.48) tree(f, x, -5.65, 7 + 5 * r(), r)
      if (x % 3 < 1.36) carriage(f.shift(x, 13.8), [0x58413b, 0xd7dad5, 0x404450][i % 3], 0.123)
      if (r() < 0.48) lights(f, x, -4.74)
      travellers(f.shift(x, -9), 2, 4, 2.41, 833 + x, 0.17, false)
    }
  })
  for (let [p, q] of [
    [
      [-787, -293],
      [-732, -296],
    ],
    [
      [-964, -838],
      [-921, -868],
    ],
    [
      [-900, -131],
      [-882, -83],
    ],
  ]) {
    const g = street(b, p, q)
    g.box(0, 0, 0, g.w, 12, 1.34, stone, LIMESTONE)
    tile(g, 0, 0, 1.35, g.w, 7.3, 0x575757, ROAD)
    for (let s of sides) {
      for (let i = 0; i < 3; i++) g.box(0, 5.73 * s, 1.45 + i * 0.39, g.w, 0.102, 0.085, iron)
      for (let x = 1; x < g.w; x += 2.8) g.box(x - g.w / 2, s * 5.73, 1.34, 0.092, 0.094, 1, iron)
      const ramp = g.shift((g.w * s) / 2, 0, s < 0 ? pi : 0)
      for (let j of [-1, 1])
        g.b.quad(
          ramp.p(0, 1.354, 0),
          ramp.p(0, 1.354, j * 3.65),
          ramp.p(11, 0.137, j * 3.65),
          ramp.p(11, 0.137, 0),
          0x5b5858,
          ROAD,
        )
    }
  }
  napoleon(b)
  for (let [x, z, a, len, col] of [
    [-771, -514, 1.52, 35, 0x242829],
    [-769, -465, 1.53, 36, 0x47564d],
    [-756, -393, 1.521, 28, 0x753c31],
    [-773, -337, 1.535, 30, 0x343633],
    [-783, -206, 2.09, 23, 0x31353b],
    [-824, -170, 2.55, 32, 0x5a4538],
    [-851, -148, 2.63, 23, 0x2f4245],
  ])
    barge(new Frame(b, x, z, a), len, col)
}

// Open fairground between the two car parks on the west bank.
export function champ(b) {
  const random = rng(114)
  const bank = [
    [-967, -835],
    [-845, -680],
    [-815, -647],
    [-800, -615],
    [-792, -539],
    [-781, -296],
    [-790, -247],
    [-808, -211],
    [-845, -168],
    [-900, -126],
  ]
  plaza(
    b,
    [
      ...bank,
      [-1007, -229],
      [-1006, -283],
      [-916, -299],
      [-966, -370],
      [-945, -421],
      [-968, -448],
      [-904, -540],
      [-901, -598],
      [-932, -652],
      [-1098, -686],
      [-1108, -725],
      [-1077, -760],
    ],
    0.013,
    0.018,
    0xb7aa92,
    SOIL,
  )
  const promenade = path(b, bank)
  promenade.band(0, 15, 0.081, 0xcac0ac, SETTS)
  promenade.band(6.21, 9.51, 0.103, 0xa2917f, FLAGS)
  promenade.band(14.47, 14.97, 0.113, 0x978579, SETTS)
  promenade.along((f, d, i) => {
    for (let x = 10; x < d; x += 21.27) {
      if (Math.abs(f.p(x, 0, 4)[2] + 634) < 5) continue
      lights(f, x, 3.85)
      bench(f.shift(x + 1.67, 4.52))
      travellers(f.shift(x, 9.53), 3, 8.41, 3.3, 552 + i + x, 0.135, false)
    }
  })
  // Radial paths at the bridge landings.
  for (let pts of [
    [
      [-780, -293],
      [-902, -292],
      [-1009, -289],
      [-1042, -308],
      [-1110, -314],
    ],
    [
      [-786, -634],
      [-842, -623],
      [-888, -637],
      [-968, -658],
    ],
    [
      [-901, -127],
      [-935, -168],
      [-997, -234],
      [-1026, -292],
    ],
  ]) {
    const trail = path(b, pts)
    trail.band(-4, 4, 0.143, 0xc0ac90, SETTS)
    trail.band(-0.91, 0.91, 0.151, 0xab9b84, FLAGS)
  }
  const cars = [0xe0ded9, 0x2e353d, 0x5e707b, 0x847f7a, 0x24272c, 0x872f24, 0x969998, 0xede7df]
  function parking(f, rows) {
    for (let i = 0; i < rows.length; i++) {
      const n = rows[i],
        g = f.shift(i * 15.75, 0, pi / 2)
      tile(g, n * 1.28, 0, 0.039, n * 2.56, 15.61, 0x777573, ROAD)
      for (let k = 0; k < n; k++)
        for (let s of sides) {
          const x = k * 2.56
          tile(g, x, s * 5.22, 0.061, 0.086, 4.57, cream, FLAGS)
          if (random() < 0.39) {
            const h = g.shift(x + 1.28, 5.17 * s, pi / 2),
              c = cars[Math.floor(random() * 8)]
            h.box(0, 0, 0.12, 4.27, 1.8, 0.73, c, 0, 4.17, 1.84)
            h.box(0, 0, 0.85, 3.42, 1.81, 0.64, 0x3c464f, 0, 2.16, 1.57, c)
            h.box(0, 0, 1.49, 2.21, 1.59, 0.068, c)
          }
        }
    }
  }
  parking(new Frame(b, -988, -278, -0.059), [16, 21, 28, 36, 44, 39, 28, 18])
  parking(new Frame(b, -1082, -741, -0.68), [16, 19, 24, 29, 41, 51, 41, 27])
  for (let j = 0; j < 8; j++) {
    const f = new Frame(b, -853, -365 - j * 32, -0.048)
    tile(f, 0, 0, 0.037, 70, 0.329, 0xd1c5ae, SETTS)
    for (let s of sides) f.box(s * 26, 0, 0.05, 1.16, 1.16, 0.67, stone, LIMESTONE)
  }
}
