import { Frame, BRICK, FLAGS, PANE, ROAD, SETTS, ZINC, MEADOW, beam } from './geometry.js'
import { bodies } from './portMap.js'
import { street } from './downtown.js'
import { tile } from './paving.js'
import { sash } from './stonework.js'
import { bench } from './promenades.js'
import { travellers } from './street.js'
import { fascia } from './signs.js'

const metal = 0x444747,
  rail = 0x95958d,
  limestone = 0xcdc6b6,
  cream = 0xe1dac6,
  pane = 0x506572,
  blue = 0x2b394b,
  timber = 0x986d50,
  red = 0xb13229,
  sides = [-1, 1],
  half = Math.PI / 2

function access(f, key) {
  // The cut is dark below the steel nosings. As the viewer descends, the
  // guardrails converge on the handrails of the two escalators.
  const width = 3.25
  f.box(0, 0, 0.123, 9.31, width + 0.49, 0.067, limestone)
  tile(f, 0, 0, 0.194, 8.7, width, 0x252931)
  for (let i = 0; i < 19; i++) {
    const t = i / 19
    tile(f, -4.14 + t * 8.596, 0, 0.207, 0.068 * (1 - 0.53 * t), width - 0.69 * t, rail)
  }
  for (const s of [-1, 0, 1]) {
    const z = s * width * 0.5
    beam(f, [-4.28, 1.059, z], [3.721, 0.241, z * 0.773], 0.097, metal, 0.109)
    if (!s) continue
    f.box(0, z, 0.193, 9.05, 0.132, 0.283, rail)
    for (let i = -12; i <= 12; i++) f.box(i * 0.371, z, 0.366, 0.045, 0.054, 0.827, rail)
    for (let y of [0.769, 1.207]) f.box(0, z, y, 9.083, 0.065, 0.061, metal)
  }
  f.box(4.523, 0, 0.17, 0.088, width, 0.987, rail)
  const sign = f.shift(-4.526, -1.482, half)
  sign.round(0, 0, 0.184, 0.072, 3.061, metal, 0.061, 8)
  sign.box(0, 0, 2.943, 0.774, 0.774, 0.816, cream)
  for (let i = 0; i < 4; i++) {
    const g = sign.shift(0, 0, i * half)
    for (const s of sides) {
      g.face(s * 0.266, 0.405, 3.026, 0.084, 0.646, red)
      beam(g, [s * 0.257, 3.609, 0.419], [0, 3.198, 0.419], 0.091, red)
    }
  }
  f.box(1.72, -1.66, 1.61, 3.87, 0.204, 0.546, blue)
  for (let x of [0.13, 3.416]) f.round(x, -1.66, 0.197, 0.05, 1.424, metal, 0.05, 7)
  fascia(f, key, 1.72, -1.546, 1.671, 3.611, 0.42)
  fascia(f.shift(1.72, -1.778, Math.PI), key, 0, 0, 1.671, 3.611, 0.42)
}
export function avenue(b) {
  // Setback outside the houses on the approach to Allée Clémentine Deman.
  const bretagne = street(b, [-2871, 253], [-2905, 269])
  tile(bretagne, 0, 13.08, 0.081, bretagne.w + 1.13, 10.4, 0xb7ae9d, FLAGS)
  tile(bretagne, -0.3, 11.63, 0.108, 27.43, 3.67, 0x879155, MEADOW)
  for (const s of sides) {
    bretagne.box(-0.3, 11.63 + s * 1.839, 0.103, 27.49, 0.165, 0.106, limestone)
    bretagne.box(s * 13.65 - 0.3, 11.63, 0.103, 0.165, 3.71, 0.106, limestone)
    bench(bretagne.shift(s * 8.265, 14.721))
  }
  travellers(bretagne.shift(1.6, 6.127), 5, 24.8, 1.275, 321, 0.141, false)
  const bois = new Frame(b, -2336, 309, -2.015),
    canteleu = new Frame(b, -2762, -17, -2.335)
  for (let s of sides) {
    tile(bois, 2, 8.967 * s, 0.118, 26.382, 3.187, 0xbdb9ae, FLAGS)
    access(bois.shift(2.1, s * 7.736, s === 1 ? Math.PI : 0), 'bois')
    travellers(bois.shift(2.74, s * 4.89), 3, 13.209, 1.038, 246 + s, 0.131, false)
  }
  tile(canteleu, -7, -9.624, 0.094, 16.815, 5.62, limestone, FLAGS)
  access(canteleu.shift(-1.57, -6.783), 'canteleu')
  travellers(canteleu.shift(-2.2, -4.474), 4, 17.451, 0.833, 72, 0.138, false)
  const lift = bois.shift(-6.352, 7.353)
  lift.box(0, 0, 0.134, 2.341, 2.687, 2.944, pane, PANE)
  for (let s of sides) for (let k of sides) lift.box(1.17 * s, 1.339 * k, 0.134, 0.118, 0.136, 3.031, rail)
  lift.box(0, 0, 3.079, 2.45, 2.761, 0.137, metal)
  lift.box(0, 0, 2.421, 2.359, 2.726, 0.462, blue)
  fascia(lift.shift(0, 0, half), 'bois', 0, 1.203, 2.472, 1.98, 0.35)
  for (const [u, v] of [
    [
      [-2239, 509],
      [-2268, 447],
    ],
    [
      [-2314, 358],
      [-2330, 322],
    ],
    [
      [-2388, 218],
      [-2431, 199],
    ],
    [
      [-2591, 118],
      [-2650, 85],
    ],
    [
      [-2712, 35],
      [-2745, 0],
    ],
    [
      [-2909, -148],
      [-2943, -171],
    ],
  ]) {
    const g = street(b, u, v)
    for (const s of sides) {
      tile(g, 0, s * 4.778, 0.141, g.w - 13, 1.616, 0x977564, SETTS)
      tile(g, 0, s * 5.627, 0.15, g.w - 13, 0.119, cream)
      for (let x = -g.w / 2 + 9; x < g.w / 2 - 7; x += 6.291)
        g.round(x, s * 5.827, 0.127, 0.066, 0.79, metal, 0.062, 7)
    }
  }
}

function deck(b, start, end, width, foot = false) {
  const f = street(b, start, end),
    w = f.w / 2,
    edge = width / 2 - 0.16,
    walk = foot ? 0.128 : 1.928
  const y = foot ? 0.49 : 0.324
  f.box(0, 0, 0.056, f.w, width, y - 0.064, metal)
  tile(f, 0, 0, y, f.w, width - 0.11, foot ? timber : 0x5e5955, foot ? SETTS : ROAD)
  if (!foot) {
    for (const x of [-w + 0.38, w - 0.38]) tile(f, x, 0, y + 0.011, 0.132, width - 0.19, ironGrey, ROAD)
    for (let x = -w + 2; x < w - 1; x += 4.77) tile(f, x, 0, y + 0.023, 2.211, 0.108, cream, FLAGS)
  }
  for (const s of sides) {
    const z = edge * s
    if (!foot) f.box(0, s * (edge - walk / 2), y, f.w, walk, 0.107, stoneGrey)
    f.box(0, z, 0.09, f.w, 0.184, 0.475, metal)
    for (let j = 0; j <= Math.ceil(f.w / 1.31); j++)
      f.box(-w + (j * f.w) / Math.ceil(f.w / 1.31), z, y, 0.083, 0.1, 1.32, metal)
    for (let j = 1; j <= 4; j++) f.box(0, z, y + 0.193 + j * 0.276, f.w, 0.097, 0.058, j === 4 ? cream : rail)
    if (!foot) {
      f.box(-s * (w - 1), z, y, 0.671, 0.619, 1.129, 0x8a776b)
      f.box(-s * (w - 1), z, y + 1.119, 0.741, 0.759, 0.136, limestone)
    }
  }
}
const stoneGrey = 0xaaa598,
  ironGrey = 0x3c3e41

function launch(f, n) {
  const hull = [0x223747, 0x475660, 0x762f23, 0xe3d4ac][n % 4]
  f.box(0, 0, 0.048, 12.61, 2.978, 0.66, hull, 0, 13.715, 3.437)
  for (let s of sides) {
    f.round(6.49 * s, 0, 0.051, 1.219, 0.662, hull, 1.661, 12)
    f.box(0, s * 1.633, 0.663, 13.511, 0.119, 0.127, cream)
    for (let j = -2; j <= 2; j++) f.round(j * 2.52, 1.73 * s, 0.312, 0.141, 0.478, metal, 0.175, 6)
  }
  f.box(0, 0, 0.709, 13.46, 3.28, 0.061, timber)
  f.box(-0.394, 0, 0.763, 8.29, 2.648, 0.942, cream)
  for (let s of sides)
    for (let i = -2; i <= 2; i++)
      f.face(s > 0 ? i * 1.411 - 0.631 : -i * 1.411 - 0.631, 1.342 * s, 1.017, 1.106, 0.483, pane, PANE)
  f.box(-1.517, 0, 1.709, 6.18, 2.813, 0.131, n % 2 ? blue : limestone)
  f.box(2.824, 0, 1.702, 2.282, 2.43, 1.026, blue, PANE)
  f.box(2.824, 0, 2.731, 2.508, 2.675, 0.131, cream)
  f.round(3.55, 0, 2.85, 0.039, 1.207, rail, 0.024, 7)
}

export function canteleuCanal(b) {
  const ring = bodies[3]
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      d = ring[(i + 1) % ring.length]
    if (a[1] < 100 || a[1] > 1027 || a[0] < -3241) continue
    const f = street(b, a, d)
    if (f.w < 0.52) continue
    f.box(0, 0, 0.037, f.w + 0.112, 0.51, 0.278, 0x807668)
    f.box(0, 0, 0.307, f.w + 0.143, 0.58, 0.112, limestone)
    for (let x = 4; x < f.w - 1.8; x += 10.627) {
      f.round(x - f.w / 2, 0, 0.389, 0.154, 0.252, metal, 0.117, 7)
      f.round(x - f.w / 2, 0, 0.642, 0.195, 0.082, metal, 0.195, 7)
    }
  }
  deck(b, [-2460, 186], [-2444, 193], 11.48)
  deck(b, [-2927, 654], [-2908, 678], 11.21)
  deck(b, [-3065, 795], [-3052, 808], 9.47)
  deck(b, [-2100, -145], [-2081, -112], 10.61)
  deck(b, [-2679.4, 393.48], [-2655.9, 405.58], 2.269, true)
  const jetty = street(b, [-3031, 844], [-3110, 923])
  jetty.box(0, 0, 0.057, jetty.w, 4.119, 0.421, stoneGrey)
  tile(jetty, 0, 0, 0.481, jetty.w, 4.071, 0xbfae97, FLAGS)
  for (const s of sides)
    for (let j = 0; j < 6; j++) {
      const x = -40 + j * 17 + (s > 0 ? 3 : 0)
      const pontoon = jetty.shift(x, s * 8.338, s * 1.066)
      pontoon.box(0, 0, 0.084, 15.352, 1.261, 0.301, rail)
      tile(pontoon, 0, 0, 0.398, 15.427, 1.215, timber)
      if (j !== 3 || s !== 1) launch(pontoon.shift(0, s * 2.496), j + (s + 1))
      jetty.box(x, s * 1.712, 0.453, 0.414, 0.431, 1.081, metal)
      jetty.box(x, s * 1.712, 1.472, 0.428, 0.442, 0.124, cream)
    }
  for (const [x, z, a] of [
    [-2703, 473, -1.073],
    [-2584, 294, -0.64],
    [-2834, 602, -0.708],
    [-2890, 644, -0.68],
    [-3024, 758, -0.733],
  ]) {
    launch(new Frame(b, x, z, a), 2)
  }
}

// The public counter occupies the tall ground floor of the five-storey
// office block at the corner of Quai de l'Ouest and Pont à Fourchon.
export function mairieBois(b) {
  const f = new Frame(b, -2869.33, 681.07, 0.847)
  const brick = 0x934936,
    umber = 0x653b31
  f.box(0, 0, 0, 29.523, 17.515, 17.886, brick, BRICK)
  f.box(0, 0, 17.89, 29.547, 17.578, 0.127, brick)
  f.box(0, 0, 18.019, 28.91, 16.97, 0.064, zincRoof, ZINC)
  for (let side = 0; side < 4; side++) {
    const w = side % 2 ? 17.52 : 29.55,
      n = side % 2 ? 10 : 18
    const g = f.shift(0, 0, side * half).shift(0, side % 2 ? 14.77 : 8.764)
    g.face(0, 0.039, 0.142, w, 0.18, stoneGrey)
    for (let j = 0; j < 5; j++) {
      const count = j ? n : n / 2,
        dx = (w - 1.039) / count,
        glass = j ? dx * 0.587 : dx - 0.407
      const y = j ? 4.576 + (j - 1) * 3.25 : 0.193,
        h = j ? 2.179 : 3.61
      for (let i = 0; i < count; i++) {
        const x = (i + 0.5 - count / 2) * dx
        g.face(x, 0.061, y, glass + 0.119, h + 0.126, umber)
        g.face(x, 0.084, y + 0.027, glass - 0.099, h - 0.094, (i + 3 * j) % 5 === 0 ? 0x738089 : blue, PANE)
        g.box(x - glass / 2, 0.121, y, 0.113, 0.24, h + 0.127, umber)
        g.box(x, 0.117, y - 0.019, glass + 0.19, 0.242, 0.066, metal)
        if (!j) {
          g.face(x, 0.123, 2.874, glass, 0.087, metal)
          g.face(x, 0.137, 0.186, 0.082, 3.025, metal)
        }
      }
    }
  }
  const entry = f.shift(-4.47, 8.974)
  entry.box(0, 0.039, 3.337, 6.96, 0.476, 0.639, blue)
  fascia(entry, 'mairiebois', 0, 0.288, 3.422, 6.335, 0.434)
  for (const s of sides) entry.box(s * 1.571, 0.096, 0.14, 0.119, 0.255, 3.201, metal)
  const plazaFrame = f.shift(0, 13.263)
  tile(plazaFrame, 0, 0, 0.114, 33, 9.55, 0xbbafa1, FLAGS)
  for (let j = -5; j <= 5; j++) plazaFrame.round(j * 2.876, 3.048, 0.119, 0.071, 0.815, metal, 0.063, 8)
  for (let i = 0; i < 3; i++) bench(plazaFrame.shift(i * 2.803 + 3.71, 0.912))
  travellers(plazaFrame, 6, 15.91, 2.217, 873, 0.136, false)
  for (let i = 0; i < 6; i++) {
    const g = f.shift(-8.47 + 3.423 * i, -2.651, 0.147)
    g.box(0, 0, 18.084, 3.233, 6.533, 0.257, rail)
    for (let k = -2; k <= 2; k++) g.box(0, k * 1.284, 18.344, 3.136, 1.244, 0.056, 0x283751, PANE)
  }
}

const zincRoof = 0x585657
export function piscine(b) {
  const f = new Frame(b, -2151.31, 48.12, -0.595)
  // Glazed end screens between the concrete portal frames of the pool.
  f.box(0, 0, 0, 62.43, 50.71, 13.772, stoneGrey)
  for (const s of sides) {
    const g = f.shift(0, 0, s > 0 ? 0 : Math.PI).shift(0, 25.386)
    for (let i = -8; i <= 8; i++) {
      const x = i * 3.566
      sash(g, x, 0.065, 0.455, 3.432, 12.461, pane, metal, 3, 6)
      g.box(x - 1.744, 0.21, 0.151, 0.276, 0.617, 14.41, limestone)
    }
    for (const y of [4.818, 9.26, 13.56]) g.box(0, 0.171, y, 62.63, 0.554, 0.423, cream)
    const h = f.shift(s * 31.23, 0, -s * half)
    for (let i = -5; i <= 5; i++) {
      sash(h, i * 4.527, 0.086, 4.34, 4.387, 8.605, pane, rail, 3, 6)
      h.box(i * 4.527 - 2.226, 0.336, 0, 0.356, 1.075, 14.986, limestone)
    }
  }
  for (let j = -5; j <= 5; j++) {
    const g = f.shift(j * 5.735, 0)
    for (const s of sides) {
      const p = (x, z) => g.p(x, 14.481 + z * 0.097, z * s)
      b.quad(p(-2.874, 0), p(2.874, 0), p(2.874, 26.375), p(-2.874, 26.375), zincRoof, ZINC, 0, 0, 1.09, 5.52)
      beam(g, [-2.801, 14.43, 0], [-2.801, 16.986, s * 26.424], 0.281, limestone, 0.419)
      g.box(0, s * 25.997, 13.937, 5.749, 0.176, 2.936, rail)
    }
  }
  const entry = f.shift(15.22, 25.67)
  entry.box(0, 4.776, 0, 31.35, 9.877, 5.32, pane, PANE)
  for (let j = -5; j <= 5; j++) {
    const x = j * 2.791
    sash(entry, x, 9.736, 0.119, 2.74, 4.103, blue, stoneGrey, 2, 3)
    entry.box(x - 1.403, 9.781, 0.133, 0.115, 0.254, 4.462, cream)
  }
  entry.box(0, 5.331, 4.33, 31.91, 11.455, 0.997, limestone)
  fascia(entry, 'marx', 0, 11.089, 4.373, 12.07, 0.855)
}
