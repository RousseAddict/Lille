import { Frame, FLAGS, ROAD, SETTS, SOIL, POLISHED_STEEL, rng, tint } from './geometry.js'
import { postesPlots } from './postesPlots.js'
import { coveredLane } from './coveredLanes.js'
import { postesFront } from './postesHouses.js'
import { surveyedBuilding } from './salengroBuildings.js'
import { street } from './downtown.js'
import { plaza, tile } from './paving.js'
import { marker, parked } from './streetsWest.js'
import { bench } from './promenades.js'
import { travellers } from './street.js'
import { south } from './routes.js'
import { fascia } from './signs.js'
export { labre } from './labre.js'

// The lots are ordered from Porte des Postes to Sébastopol. Small groups
// let the renderer cull entire rows as the camera moves up the street.
export const postesBlocks = []
for (let i = 0; i < postesPlots.length; i += 36) {
  const group = postesPlots.slice(i, i + 36)
  postesBlocks.push((b) => {
    for (const row of group) surveyedBuilding(b, row, postesFront, coveredLane(b, row))
  })
}
const tau = Math.PI * 2,
  paving = 0xbdb1a0,
  iron = 0x414447
function serpent(f) {
  // Two undulations in plan, with a half turn of the brushed steel section.
  // Opposite edges meet at t=0 and t=2π.
  const n = 168
  const at = (i, u, v) => {
    const t = (i * tau) / n,
      a = t * 0.5 + 0.54 * Math.sin(2 * t),
      r = u * Math.cos(a) - v * Math.sin(a),
      y = u * Math.sin(a) + v * Math.cos(a)
    return f.p((4.12 + r) * Math.cos(t), 4.01 + 2.218 * Math.sin(2 * t) + y, (3.391 + r) * Math.sin(t))
  }
  for (let i = 0; i < n; i++) {
    for (const s of [-1, 1]) {
      for (let j = -3; j < 3; j++) {
        const p = (k, j) => at(k, 0.491 * j, s * 0.129)
        f.b.quad(
          p(i, j),
          p(i + 1, j),
          p(i + 1, j + 1),
          p(i, j + 1),
          0xf0f5fb,
          POLISHED_STEEL,
          i,
          (j + 3) * 2.5,
          1,
          2.5,
        )
      }
      const q = (k, v) => at(k, s * 1.473, v)
      f.b.quad(q(i, -0.129), q(i + 1, -0.129), q(i + 1, 0.129), q(i, 0.129), 0x878990)
    }
  }
  for (const s of [-1, 1]) {
    f.box(s * 2.914, -s * 2.398, 0.492, 2.82, 1.65, 1.342, 0x77777a, 0, 1.73, 1.19)
  }
}

export function solidarite(b) {
  const f = new Frame(b, -680.5, 1565.5),
    random = rng(1715)
  f.round(0, 0, 0.012, 26.7, 0.032, paving, 26.7, 100, FLAGS)
  // Join the six mouths above the tessellated kerbs of the IGN arcs.
  f.round(0, 0, 0.203, 19.72, 0.087, 0x605d5b, 19.72, 112, ROAD)
  f.round(0, 0, 0.29, 12.97, 0.015, 0x887f75, 12.97, 96, SETTS)
  f.round(0, 0, 0.302, 12.42, 0.145, 0xccc5b7, 12.42, 96)
  f.round(0, 0, 0.447, 12.13, 0.011, 0xbaac96, 12.13, 96, FLAGS)
  f.round(0, 0, 0.455, 10.04, 0.055, 0x87786b, 10.04, 96)
  f.round(0, 0, 0.511, 9.786, 0.034, 0x697043, 9.786, 96, SOIL)
  for (let i = 0; i < 285; i++) {
    const a = random() * tau,
      r = 5.51 + random() * 3.98,
      g = f.shift(r * Math.cos(a), r * Math.sin(a))
    const h = 0.123 + random() * 0.408
    g.round(
      0,
      0,
      0.511,
      0.258 + random() * 0.419,
      h,
      tint(i % 3 ? 0x708049 : 0x9a9452, 0.69 + 0.55 * random()),
      0.169,
      6,
    )
    if (i % 4 === 0) g.round(0, 0, 0.49 + h, 0.184, 0.16, i % 8 === 0 ? 0xb98169 : 0xb8a4b9, 0.135, 6)
  }
  serpent(f.shift(0, 0, 0.455))
  for (const [x, z, h] of [
    [-685, 1538, 7.27],
    [-690, 1537, 8.3],
    [-661, 1554, 6.98],
    [-704, 1569, 7.3],
    [-702, 1579, 8.35],
    [-686, 1594, 6.54],
    [-679, 1598, 6.28],
  ]) {
    const t = new Frame(b, x, z)
    tile(t, 0, 0, 0.199, 2.1, 2.1, 0x64513c, SOIL)
    b.tree(x, z, h, random)
  }
  marker(f, 'solidarite', -2.3, 25.1)
}

// Zone 30 on the first block north of the métro. Use the same outline for
// the plate and the foreshortened roundels painted in opposite directions.
function speedLimit(b) {
  const streetAxis = street(b, [-920, 2031], [-909, 2008])
  const paint = 0xe2dfd3
  function roundel(p, colour, ring) {
    function arc(x, y, r, a, s, t, col) {
      const at = (i, d) => p(x + (r + d) * Math.cos(i), y + (r + d) * Math.sin(i))
      for (let i = 0; i < 36; i++) {
        const start = a + (s * i) / 36,
          end = a + (s * (i + 1)) / 36
        b.quad(at(start, 0), at(start, t), at(end, t), at(end, 0), col)
      }
    }
    arc(0, 0, 0.863, 0, tau, 0.091, ring)
    arc(-0.275, 0.245, 0.201, -1.59, 4.04, 0.082, colour)
    arc(-0.275, -0.245, 0.201, -2.45, 4.04, 0.082, colour)
    arc(0.296, 0.235, 0.211, 0, Math.PI, 0.078, colour)
    arc(0.296, -0.235, 0.211, Math.PI, Math.PI, 0.078, colour)
    for (const s of [-1, 1]) {
      const x = 0.296 + s * 0.211,
        u = 0.296 + s * 0.289
      b.quad(p(x, -0.236), p(u, -0.236), p(u, 0.236), p(x, 0.236), colour)
    }
  }
  for (const s of [-1, 1]) {
    const g = streetAxis.shift(-1, s * 1.548, s === 1 ? 0 : Math.PI)
    roundel((x, y) => g.p(y * 1.718, 0.206, x), paint, paint)
  }
  for (let i = -2; i <= 2; i++) tile(streetAxis, 4.18 * i, 0, 0.204, 2.31, 0.113, paint, FLAGS)
  const sign = streetAxis.shift(-4.16, 3.76, Math.PI / 2)
  sign.round(0, 0, 0.152, 0.05, 2.99, 0x788086, 0.05, 9)
  sign.box(0, 0, 2.187, 0.868, 0.072, 1.054, iron)
  sign.face(0, 0.044, 2.213, 0.817, 0.997, 0xf6f4ec)
  roundel((x, y) => sign.p(x * 0.369, 2.643 + y * 0.369, 0.061), iron, 0xb22c26)
}

function furnishings(b) {
  // Parking is broken at the crossing streets and the courtyard entrances.
  const random = rng(187)
  for (const road of [south.postes, south.postesNord]) {
    for (let i = 1; i < road.length; i++) {
      const f = street(b, road[i - 1], road[i])
      if (f.w < 28) continue
      const n = Math.floor((f.w - 17) / 6.21)
      const side = i % 2 === 0 ? 1 : -1
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 6.21
        const g = f.shift(x, 4.36 * side, side === 1 ? 0 : Math.PI)
        tile(g, 0, 0, 0.178, 6.2, 2.124, 0x746f69, ROAD)
        tile(g, 0, 1.141, 0.186, 6.2, 0.16, paving, FLAGS)
        for (let h of [-1, 1]) tile(g, 3.015, h * 0.814, 0.191, 0.094, 0.375, 0xded5bd, FLAGS)
        if (random() < 0.586)
          parked(g, [0xd0cdc3, 0x373b40, 0x723831, 0x4f6474, 0x45464a][Math.floor(random() * 5)], 0.179)
      }
    }
  }
}

export function postesParvis(b) {
  furnishings(b)
  speedLimit(b)
  plaza(
    b,
    [
      [-974, 2031],
      [-931, 2032],
      [-942, 2051],
      [-955, 2053],
      [-965, 2055],
      [-973, 2047],
    ],
    0.136,
    0.091,
    paving,
    FLAGS,
  )
  plaza(
    b,
    [
      [-914, 2033],
      [-883, 2037],
      [-886, 2055],
      [-911, 2071],
      [-923, 2059],
    ],
    0.146,
    0.088,
    paving,
    FLAGS,
  )
  const a = new Frame(b, -945, 2040, 0.112)
  // Two shelters facing Place Barthélemy-Dorez, west of the métro steps.
  for (const u of [-12.56, -5.31]) {
    const g = a.shift(u, 3.11)
    for (const x of [-2.776, 0, 2.776]) g.box(x, -0.94, 0.109, 0.121, 0.117, 2.84, iron)
    g.box(0, 0, 2.917, 6.104, 2.36, 0.19, iron)
    g.box(0, 0, 3.107, 5.913, 2.197, 0.052, 0x859092)
    g.box(0, -0.854, 0.336, 5.59, 0.078, 2.18, 0x738489)
    g.box(0, -0.758, 2.24, 5.645, 0.121, 0.42, 0x343d42)
    fascia(g, 'dorez', 0, -0.674, 2.26, 3.768, 0.36)
    for (const s of [-1, 1]) bench(g.shift(s * 1.35, -0.22))
  }
  travellers(a.shift(-8, 5.249), 8, 11.93, 1.95, 2718, 0.095, false)
  const p = new Frame(b, -757.9, 1731.59, 1.759)
  marker(p, 'citePostes', 1.77, 0.24)
  const random = rng(682)
  for (const [x, z, ang, n] of [
    [-747, 1731, -0.188, 9],
    [-668, 1716, -0.194, 6],
    [-791, 1676, -0.184, 4],
  ]) {
    const court = new Frame(b, x, z, ang)
    const villa = n === 4
    for (let j = 0; j < n; j++) {
      const offset = (j % 2 ? 1 : -1) * (villa ? 0.894 : 1.106)
      const g = court.shift(5.426 + 8.154 * j, offset)
      g.box(0, 0, 0.177, 0.819, 0.557, 0.412, 0x85543c, 0, 0.952, 0.632)
      for (let k = -1; k <= 1; k++) g.round(k * 0.252, 0, 0.594, 0.27, 0.331, 0x5a743e, 0.194, 7)
      if (villa || j % 3 === 0) continue
      b.tree(g.x, g.z, 2.646 + random() * 0.519, random)
      if (j % 3 === 1) {
        const l = court.shift(4.262 + 8.154 * j, offset)
        for (const [y, r, h, col, top] of [
          [0.18, 0.196, 0.22, iron, 0.152],
          [0.4, 0.124, 0.559, iron, 0.068],
          [0.959, 0.067, 2.21, iron, 0.044],
          [3.169, 0.17, 0.465, 0xe7ca8d, 0.249],
          [3.634, 0.292, 0.207, iron, 0.039],
          [3.841, 0.044, 0.143, iron, 0.008],
        ])
          l.round(0, 0, y, r, h, col, top, 8)
      }
    }
  }
}
