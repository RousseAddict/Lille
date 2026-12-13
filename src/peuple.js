import { Frame, beam, rng, BRICK, LIMESTONE, SETTS, FLAGS, SOIL, PANEL, ZINC, ROAD } from './geometry.js'
import { plaza, path, tile, lights } from './paving.js'
import { arch } from './auditoriums.js'
import { street, carriage } from './downtown.js'
import { tree, bench, terrace } from './promenades.js'
import { travellers } from './street.js'
import { marker } from './streetsWest.js'
const iron = 0x343734,
  cream = 0xe0d4be,
  stone = 0xad9e88,
  pi = Math.PI,
  sides = [-1, 1]

function warehouse(f, w, d, tall) {
  const h = tall ? 13.21 : 7.34
  f.box(0, -d / 2, 0, w, d, h, cream, BRICK)
  f.box(0, -d / 2, h, w + 0.55, d + 0.42, 0.41, 0x736b62)
  f.box(0, -d / 2, h + 0.41, w, d, 3.77, 0xa38d7e, ZINC, w - 3, 0.25)
  for (let [g, width] of [
    [f, w],
    [f.shift(0, -d, pi), w],
    [f.shift(-w / 2, -d / 2, pi / 2), d],
    [f.shift(w / 2, -d / 2, -pi / 2), d],
  ]) {
    const n = Math.round(width / 4.96),
      step = width / n
    g.box(0, 0.16, 0, width, 0.48, 1.12, 0xa79d90, LIMESTONE)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5 - n * 0.5) * step
      for (let k = 0; k < (tall ? 2 : 1); k++) {
        const y = k ? 6.88 : 0.42
        arch(g, x, 0.11, y, 1.44, k ? 3.44 : 3.56, 0.215, 0x743721)
        for (let u of [-0.69, 0.69]) g.box(x + u, 0.267, y, 0.064, 0.07, 4.79, iron)
        for (let v of [1.52, 2.86, 3.61]) g.box(x, 0.279, y + v, 2.84, 0.092, 0.092, iron)
        g.box(x, 0.22, y - 0.144, 3.32, 0.42, 0.157, stone)
        if (!k && j % 4 === 2) g.box(x, 0.34, 0.5, 2.62, 0.09, 2.61, 0x956048, PANEL)
      }
      g.box(x - step / 2, 0.16, 0, 0.62, 0.71, h, cream, BRICK)
      for (let k = 0; k < 4; k++) g.box(x - step / 2, 0.39, h - 0.46 - k * 0.117, 0.76, 0.26, 0.074, 0x91452c)
      if (j % 3 === 1) {
        g.box(x, 0.51, h - 0.25, 0.18, 0.34, 1.5, iron)
        beam(g, [x, h + 0.45, 0.55], [x, h + 1.88, 1.86], 0.134, iron)
        g.box(x, 1.07, h + 1.93, 1.14, 2.93, 0.36, iron, 0, 0.19, 2.93)
      }
    }
    if (tall) g.box(0, 0.11, 6.01, width, 0.46, 0.26, 0x884531)
    for (let k = 0; k < 3; k++)
      g.box(0, 0.18, h - 0.3 + k * 0.154, width + 0.26, 0.49 + k * 0.2, 0.122, cream)
  }
}
function sucres(b) {
  const g = new Frame(b, -190.4, -822, 1.061)
  tile(g, -1.3, 29.81, 0.094, 59, 108, 0xa39281, SETTS)
  warehouse(g.shift(0, 15.33), 46, 30.66, true)
  warehouse(g.shift(-11.7, 50), 22.2, 34.73, false)
  warehouse(g.shift(17.91, 79), 10.23, 63.95, false)
  const walk = g.shift(0, -19.16)
  travellers(walk, 12, 39, 3.08, 844, 0.18, false)
  for (let x of [-15.84, -5, 7, 17]) lights(walk, x, 0.38)
}
function courts(b) {
  const f = new Frame(b, -46, -535, -0.59)
  // Projecting curtain-wall fins continue around the narrow ends of the tower.
  for (let [x, z, w, d, y, h, step] of [
    [6.28, 7.65, 55.62, 78.46, 2.84, 11.65, 2.09],
    [6.49, 1.42, 39.87, 15.36, 14.49, 30.93, 1.35],
  ]) {
    const m = f.shift(x, z)
    m.box(0, 0, 0, w - 2.34, d - 2.22, y + h, 0xa4a2a3, PANEL)
    m.box(0, 0, y, w, d, h, 0x434e57, PANEL)
    m.box(0, 0, y + h, w + 0.65, d + 0.67, 0.46, 0xb4b1ac, ZINC)
    for (let s of sides)
      for (let [p, span] of [
        [m.shift(0, (s * d) / 2, s > 0 ? 0 : pi), w],
        [m.shift((s * w) / 2, 0, (-s * pi) / 2), d],
      ]) {
        const n = Math.round(span / step),
          dx = span / n
        for (let i = 0; i < n; i++) {
          const u = dx * (i + 0.5 - n / 2)
          if (y > 10) {
            p.box(u, 0.29, y, dx * 0.45, 1.24, h + 0.98, 0xc6c5c0, PANEL)
            p.face(u + dx * 0.43, 0.07, y + 0.43, dx * 0.49, h - 0.26, i % 3 === 0 ? 0x627387 : 0x485464)
          } else
            for (let j = 0; j < 3; j++) {
              const v = y + (j * h) / 3
              p.box(
                u,
                0.29,
                v,
                dx * 0.69,
                i % 3 ? 0.78 : 1.01,
                h / 3 - 0.11,
                (i + j) % 3 === 0 ? 0xaaa9ae : 0xd0cfcb,
                PANEL,
              )
              p.box(u, -0.97, 0, 0.29, 0.34, y, 0xb5b0a9)
            }
        }
        for (let k = 1; k < (y > 10 ? 9 : 3); k++)
          p.box(0, 0.18, y + (k * h) / (y > 10 ? 9 : 3), span, 0.47, 0.128, 0x928f88)
      }
  }
  for (let j = -2; j < 3; j++) f.box(j * 5.07 + 3, 1, 45.89, 4.72, 6, 1.63, 0x938f87, ZINC)
  const g = f.shift(34.6, 9, -pi / 2)
  tile(g, 0, 4, 0.089, 78, 12.67, 0xb7aea2, FLAGS)
  g.box(0, 3.24, 3.45, 17.16, 6.72, 0.386, 0xb4b2b0, PANEL)
  for (let j = -2; j <= 2; j++) g.box(j * 3.76, 5.74, 0.04, 0.51, 0.5, 3.46, 0xb5b2aa)
  travellers(g.shift(0, 6), 8, 20, 3.4, 492, 0.132, false)
}
function gardens(b) {
  const r = rng(419)
  plaza(
    b,
    [
      [58, -396],
      [91, -437],
      [41, -480],
      [22, -498],
      [-45, -467],
      [-46, -426],
    ],
    0.6,
    0.048,
    0x718a41,
    SOIL,
  )
  const links = [
    [
      [80, -438],
      [52, -463],
      [41, -479],
      [19, -517],
      [50, -537],
      [76, -502],
      [109, -476],
      [128, -460],
      [99, -430],
    ],
    [
      [23, -519],
      [-26, -592],
      [-55, -642],
      [-50, -660],
      [-37, -663],
      [2, -609],
      [48, -536],
    ],
    [
      [-50, -661],
      [-117, -739],
      [-83, -743],
      [-37, -664],
    ],
    [
      [-105, -750],
      [-158, -801],
      [-185, -854],
      [-143, -880],
      [-91, -861],
      [-79, -764],
    ],
    [
      [-141, -906],
      [-158, -998],
      [-174, -1071],
      [-195, -1146],
      [-191, -1184],
      [-142, -1175],
      [-135, -1083],
      [-121, -1015],
      [-96, -912],
    ],
  ]
  for (let [i, ring] of links.entries())
    plaza(b, ring, 0.98, 0.074, i > 2 ? 0x617b39 : 0xb5a690, i > 2 ? SOIL : SETTS)
  const walk = path(b, [
    [89, -441],
    [67, -465],
    [33, -527],
    [-18, -603],
    [-45, -649],
  ])
  walk.band(-10.1, 10.1, 0.088, 0x728944, SOIL)
  walk.band(-2.03, 2.03, 0.096, 0xc1ad93, SETTS)
  walk.along((f, d, i) => {
    for (let x = 5; x < d - 2; x += 9.28) {
      for (let s of sides) {
        if (i !== 0 || s === 1) tree(f, x, s * 8.82, 9 + r() * 5, r)
        if (x + 4 < d) bench(f.shift(x + 2, s * 2.59, s > 0 ? pi : 0))
      }
    }
    if (d > 12) travellers(f.shift(d / 2, 0), Math.round(d / 9), d - 4, 2.91, 65 + i, 0.128, false)
  })
  plaza(
    b,
    [
      [-135, -740],
      [-125, -758],
      [-83, -782],
      [-71, -753],
      [-109, -726],
    ],
    -0.596,
    0.107,
    0xb8ac99,
    FLAGS,
  )
  const boulevard = street(b, [-109, -743], [-57, -660])
  for (let j = -3; j <= 3; j++)
    for (let s of sides) {
      const x = j * 11.66
      if (s === 1) tree(boulevard, x, 5.7, 9 + r() * 4, r)
      else carriage(boulevard.shift(x, -5.5), j % 2 ? 0x33383c : 0xe4e5de, 0.124)
    }
  for (let a of [
    [-171, -1177, 23],
    [-51, -661, 6.9],
  ]) {
    const [x, z, radius] = a,
      g = new Frame(b, x, z)
    g.round(0, 0, 0, radius, 0.223, 0x666460, radius, 42, ROAD)
    g.round(0, 0, 0.223, radius - 4.21, 0.126, cream, radius - 4.21, 42, FLAGS)
    g.round(0, 0, 0.349, radius - 4.55, 0.035, 0x6f8647, radius - 4.55, 42, SOIL)
    for (let i = 0; i < (radius > 10 ? 8 : 1); i++)
      tree(g.shift(0, 0, (i * pi) / 4), 0, radius > 10 ? 11 : 0, 7 + r() * 6, r)
  }
  const park = path(b, [
    [-170, -1146],
    [-154, -1056],
    [-128, -945],
    [-117, -900],
    [-114, -826],
    [-102, -765],
  ])
  park.band(-2.1, 2.1, 0.102, 0xc5ae8c, SOIL)
  park.along((f, d, i) => {
    for (let x = 6; x < d; x += 11.67)
      for (let s of sides) {
        tree(f, x, s * (8.5 + 3 * r()), 10 + 7 * r(), r)
        if (i % 2) bench(f.shift(x, 3.62 * s, s > 0 ? pi : 0))
      }
  })
}
function squares(b) {
  const p = new Frame(b, -166, -584, -0.616)
  const ring = [
    [-151, -533],
    [-177, -561],
    [-209, -595],
    [-158, -631],
    [-143, -635],
    [-138, -623],
    [-139, -556],
    [-141, -546],
  ]
  plaza(b, ring, -0.616, 0.111, 0xa89680, SETTS)
  for (let j = -3; j <= 3; j++) {
    tile(p, j * 5, 1, 0.118, 0.161, 47, 0x766858, FLAGS)
    tile(p, 0, 6 * j, 0.121, 35, 0.151, 0x8a7967, FLAGS)
  }
  const r = rng(761)
  for (let j = -3; j < 3; j++) {
    tree(p, -17, j * 8, 8 + r() * 4, r)
    if (j <= 1) tree(p, j * 8, -21.4, 11 + r() * 3, r)
  }
  const statue = p.shift(0, 11.1)
  statue.box(0, 0, 0.132, 4, 4, 0.39, stone, LIMESTONE)
  statue.box(0, 0, 0.51, 2.24, 2.24, 2.06, cream, LIMESTONE, 1.84, 1.84)
  statue.box(0, 0, 2.55, 2.36, 2.36, 0.33, stone)
  statue.round(0, 0, 2.88, 0.84, 2.28, 0x405049, 0.41, 9)
  statue.round(0, 0, 5.16, 0.28, 0.56, 0x405049, 0.209, 8)
  for (let s of sides) beam(statue, [0, 4.69, 0], [s * 0.9, 4.1, 0.29], 0.256, 0x405049)
  travellers(p, 25, 26, 39, 126, 0.157, false)
  for (let x of [64, 72]) {
    const g = new Frame(b, x, -390 - (x - 64) * 1.42, 0.59)
    terrace(g, 4, 0x94372b)
  }
  plaza(
    b,
    [
      [44, -385],
      [60, -410],
      [83, -441],
      [112, -428],
      [87, -397],
      [74, -367],
    ],
    0.59,
    0.061,
    0xa6967f,
    SETTS,
  )
}
export function peuple(b) {
  sucres(b)
  courts(b)
  gardens(b)
  squares(b)
  marker(new Frame(b, -142, -784, 1.01), 'peuple', 0, -3.81)
  marker(new Frame(b, 12, -530, 1.04), 'peuple', 0, 4.51)
}
