import { Frame, ROAD, FLAGS, SETTS, SOIL, MEADOW, rng } from './geometry.js'
import { portSpan, boisRamp, canteleuSpan } from './dunkerqueMap.js'
import { path, plaza, tile } from './paving.js'
import { street } from './downtown.js'
import { lamp, travellers } from './street.js'
import { parked } from './streetsWest.js'
import { parking } from './northQuarter.js'
import { tree, bench } from './promenades.js'

const charcoal = 0x42484b,
  steel = 0x53696e,
  cream = 0xdedbd0,
  stone = 0xb7afa1,
  road = 0x5f5d5a,
  deep = 0x45423e,
  sides = [-1, 1]

export function span(b, line) {
  const port = line === portSpan,
    canal = line === canteleuSpan,
    ramp = line === boisRamp
  const paved = ramp ? 2.84 : port ? 5.14 : 5.06,
    edge = ramp ? 5.32 : port ? 7.35 : 7.12
  const points = line.map(([x, z]) => [x, z]),
    levels = line.map((p) => p[2])
  const { band, pt, along } = path(b, points, levels)
  // Consecutive pieces share their full cross-section, even round a bend.
  // The lower flange and underside remain visible from the quays.
  const depth = canal ? 0.392 : 0.873
  band(-edge, edge, -depth, deep)
  band(-paved, paved, 0, road, ROAD)
  for (const s of sides) {
    // Leave a break only on the Bois-Blancs side of the viaduct.
    const verge = !ramp
      ? (a, c, y, col, mat = 0, h = y) =>
          along((f, len, i) => {
            if (port && s === 1 && (i === 5 || i === 6)) return
            if (canal && (i === 0 || (i === 6 && s === 1))) return
            // Drop the western kerb into the side street at Chemin des Vachers.
            const corner = (k, w, v) => pt(k, w, port && s === 1 && k === 2 && v > 0 ? 0.012 : v)
            b.quad(
              corner(i, a, y),
              corner(i + 1, a, y),
              corner(i + 1, c, h),
              corner(i, c, h),
              col,
              mat,
              0,
              a,
              len,
              c - a,
            )
          })
      : band
    verge(s * paved, s * (edge - 0.1), 0.129, stone, FLAGS)
    verge(s * paved, s * paved, 0, 0x82786a, 0, 0.129)
    verge(s * paved, s * (paved + 0.18), 0.139, cream, FLAGS)
    verge(s * edge, s * edge, -depth, steel, 0, 0.151)
    verge(s * (edge - 0.25), s * edge, 0.15, 0xa89e8d, SETTS)
    verge(s * (edge - 0.24), s * edge, -depth, steel)
    if (!ramp) {
      verge(3.46 * s, 3.572 * s, 0.023, cream)
      verge(3.636 * s, 4.987 * s, 0.011, 0x8c6b60, ROAD)
    }
  }
  const ground = (p) => [p[0], 0.018, p[2]]

  let distance = 0,
    nextMark = 3.1,
    nextLamp = 13
  along((f, len, i) => {
    const bottom = levels[i],
      pitch = (levels[i + 1] - bottom) / len
    const p = (t, z, h) => {
      const a = pt(i, z, h),
        c = pt(i + 1, z, h)
      return a.map((v, k) => v + (c[k] - v) * t)
    }
    const stonework = port ? i < 9 || i >= 17 : canal ? i < 2 || i >= 5 : true
    const w = port ? 1.68 : 1.42
    for (const s of sides) {
      if (port && s === 1 && (i === 5 || i === 6)) continue
      const z = s * (edge - 0.145)
      const left = p(0, z, -depth),
        right = p(1, z, -depth)
      if (stonework) {
        b.quad(
          ground(left),
          ground(right),
          p(1, z, 0.09),
          p(0, z, 0.09),
          0x978e81,
          SETTS,
          0,
          0,
          len,
          Math.max(0.45, bottom),
        )
      }
      if ((port && (i < 4 || i >= 19)) || (canal && (i < 1 || i > 5)) || ramp) continue
      const n = Math.ceil(len / w)
      for (let j = 0; j <= n; j++) {
        const [x, y, v] = p(j / n, z, 0.135)
        const post = new Frame(b, x, v, f.a)
        post.box(0, 0, y, 0.081, 0.114, 1.151, steel)
        post.box(0, 0, y, 0.177, 0.188, 0.158, charcoal)
        if (j < n)
          for (let k = 1; k <= 5; k++) {
            const [u, h, a] = p((j + k / 6) / n, z, 0.266)
            new Frame(b, u, a, f.a).box(0, 0, h, 0.032, 0.036, 0.916, steel)
          }
      }
      for (const h of [0.31, 1.171, 1.319]) {
        const dz = h > 1.2 ? 0.062 : 0.044
        b.quad(p(0, z - dz, h), p(1, z - dz, h), p(1, z + dz, h), p(0, z + dz, h), h > 1.2 ? cream : steel)
        for (const k of sides)
          b.quad(
            p(0, z + k * dz, h),
            p(1, z + k * dz, h),
            p(1, z + k * dz, h - 0.084),
            p(0, z + k * dz, h - 0.084),
            steel,
          )
      }
    }
    for (; nextMark <= distance + len; nextMark += 5.9) {
      if (ramp || (canal && nextMark < 11)) continue
      const x = nextMark - distance,
        y = bottom + pitch * x + 0.028
      const corner = (dx, dz) => f.p(x + dx, y + pitch * dx, dz)
      b.quad(
        corner(-1.382, -0.069),
        corner(1.382, -0.069),
        corner(1.382, 0.069),
        corner(-1.382, 0.069),
        cream,
      )
    }
    for (; nextLamp <= distance + len; nextLamp += 32) {
      if (ramp) continue
      const t = (nextLamp - distance) / len
      const [x, y, z] = p(t, (edge - 0.5) * (nextLamp % 64 < 32 ? -1 : 1), 0.144)
      lamp(new Frame(b, x, z, f.a), 0, 0, y, 8.12)
    }
    distance += len
  })
  if (port) {
    const rampPath = path(
      b,
      boisRamp,
      boisRamp.map((p) => p[2]),
    )
    const end = (w, h) => rampPath.pt(boisRamp.length - 1, w, h)
    // Fan the ramp out into two warped panels. Each half uses the
    // exact edge vertices of the viaduct and the transverse ramp grade.
    for (const s of sides) {
      const edgeAt = (w, h) => pt(6 + s, w, h)
      for (const [h, col, mat] of [
        [0, road, ROAD],
        [-depth, deep, 0],
      ]) {
        b.quad(end(0, h), end(s * 2.84, h), edgeAt(paved, h), pt(6, paved, h), col, mat, 0, 0, 5, 10)
      }
      b.quad(
        end(s * 2.84, 0.129),
        end(s * 5.32, 0.129),
        edgeAt(edge, 0.129),
        edgeAt(paved, 0.129),
        stone,
        FLAGS,
        0,
        0,
        2.5,
        9,
      )
      b.quad(end(s * 2.84, 0), end(s * 2.84, 0.14), edgeAt(paved, 0.14), edgeAt(paved, 0), cream)
      b.quad(
        end(s * 2.84, 0.14),
        end(s * 3.02, 0.14),
        edgeAt(paved + 0.18, 0.14),
        edgeAt(paved, 0.14),
        cream,
        FLAGS,
      )
      const a = end(s * 5.32, 0.129),
        c = edgeAt(edge, 0.129)
      b.quad(ground(a), ground(c), c, a, 0x978e81, SETTS, 0, 0, 9, 3)
    }
    for (const [i, s, col] of [
      [13, 1, 0x35526b],
      [12, -1, 0x9f483a],
    ]) {
      const [x, y, z] = pt(i, s * 1.74, 0.01)
      parked(new Frame(b, x, z, 0.678 + (s < 0 ? Math.PI : 0)), col, y)
    }
  }
  for (const i of port ? [9, 17] : canal ? [2, 5] : []) {
    const [x, z, y] = line[i],
      g = street(b, points[i - 1], points[i + 1])
    const f = new Frame(b, x, z, g.a)
    f.box(0, 0, 0.009, 1.27, edge * 2 + 0.38, y - depth + 0.077, 0x918572)
    f.box(0, 0, y - depth, 1.634, edge * 2 + 0.541, 0.155, stone)
    tile(f, 0, 0, y + 0.046, 0.194, paved * 2, deep)
    for (const s of sides) {
      f.box(0, s * edge, y - depth + 0.108, 1.302, 0.491, depth + 0.493, stone)
      f.box(0, s * edge, y + 0.591, 1.397, 0.55, 0.125, cream)
    }
  }
}

function crossing(f, x, r, y) {
  const n = Math.floor((r * 2 - 0.32) / 0.88)
  for (let j = 0; j < n; j++) tile(f, x, (j + 0.5 - n / 2) * 0.88, y, 3.05, 0.428, cream, FLAGS)
}

function canteleu(b) {
  // Flared apron at Rue Hegel / Avenue de Soubise.
  const west = new Frame(b, -2481, 178, 0.424)
  tile(west, 5.27, 0, 0.339, 17.97, 10.1, road, ROAD)
  plaza(
    b,
    [
      [-2493, 168],
      [-2484, 168],
      [-2472, 166],
      [-2465, 171],
      [-2470, 174],
      [-2472, 177],
      [-2470, 183],
      [-2470, 188],
      [-2479, 185],
      [-2483, 186],
      [-2490, 192],
      [-2496, 187],
      [-2490, 180],
      [-2490, 177],
    ],
    0.424,
    0.312,
    road,
    ROAD,
  )
  crossing(west, -12.28, 3.57, 0.343)
  crossing(west, 10.42, 4.79, 0.369)
  crossing(new Frame(b, -2481, 178, -0.571), 12.35, 3.142, 0.34)
  const hegel = new Frame(b, -2481, 178, 2.46)
  tile(hegel, 9.19, 0, 0.335, 18.4, 5.432, road, ROAD)
  crossing(hegel, 12.6, 2.69, 0.351)
  const east = new Frame(b, -2431, 199, 0.412)
  tile(east, -2.32, 0, 0.328, 11.794, 8.628, road, ROAD)
  plaza(
    b,
    [
      [-2438.7, 202.64],
      [-2437, 197.7],
      [-2431, 193.5],
      [-2422, 197],
      [-2421, 207],
      [-2429, 205],
      [-2433, 205],
      [-2438, 208],
      [-2440, 204],
    ],
    0.4,
    0.313,
    road,
    ROAD,
  )
  // The quay bends towards the bridge and leaves an open turning apron.
  const edge = path(b, [
    [-2434, 200.9],
    [-2439, 204.6],
    [-2457, 217.2],
    [-2481, 235],
  ])
  edge.band(-1.82, 2.21, 0.315, 0x716b64, ROAD)
  tile(east, 12, 0, 0.236, 26, 7.61, road, ROAD)
  const turn = path(b, [
    [-2407, 209],
    [-2397, 214],
    [-2390, 217],
    [-2385, 219],
    [-2381, 222],
    [-2373, 232],
  ])
  turn.band(-3.916, 3.916, 0.299, road, ROAD)
  for (const s of sides) turn.band(s * 3.866, s * 4.086, 0.306, cream, FLAGS)
  const peslin = new Frame(b, -2385, 219, -2.227)
  tile(peslin, 7.481, 0, 0.313, 15.01, 5.44, road, ROAD)
  crossing(peslin, 11.162, 2.581, 0.333)
  crossing(east, 10.93, 3.713, 0.327)
  // Planted bank between the canal and the parking court on Peslin.
  const green = [
    [-2431, 191],
    [-2428, 186],
    [-2420, 182],
    [-2416, 179],
    [-2407, 172],
    [-2400, 174],
    [-2390, 194],
    [-2387, 207],
  ]
  plaza(b, green, 0.4, 0.097, 0x72834d, MEADOW)
  path(b, [
    [-2429, 192],
    [-2412, 197],
    [-2403, 195],
    [-2398, 191],
    [-2407, 177],
  ]).band(-1.25, 1.25, 0.107, stone, SETTS)
  plaza(
    b,
    [
      [-2447, 213],
      [-2432, 202],
      [-2385, 223],
      [-2394, 234],
      [-2433, 223],
      [-2454, 231],
    ],
    0.399,
    0.073,
    stone,
    FLAGS,
  )
  plaza(
    b,
    [
      [-2377, 174],
      [-2360, 187],
      [-2353, 203],
      [-2376, 218],
      [-2398, 190],
    ],
    -0.615,
    0.061,
    0x857c72,
    ROAD,
  )
  const yard = street(b, [-2391, 202], [-2379, 193])
  tile(yard, 4, 5, 0.072, 24, 27, 0x837c74, ROAD)
  parking(b, [-2394, 201], [-2380, 191], rng(502))
  parking(b, [-2387, 211], [-2373, 201], rng(672))
  for (const [x, z] of [
    [-2422, 189],
    [-2414, 185],
    [-2399, 202],
    [-2393, 192],
    [-2394, 181],
  ]) {
    tree(new Frame(b, x, z), 0, 0, 6.8, rng(-x))
  }
  const walkway = street(b, [-2472, 225], [-2509, 253])
  bench(walkway.shift(-3, 4.2))
  travellers(walkway.shift(0, 3.581), 5, 21, 1.53, 802, 0.16, false)
}
function portEnd(b) {
  // Grey towpath below the west bank. Keep an opening at water level
  // between the abutment and bank for pedestrians.
  const walk = path(b, [
    [-2248, 639],
    [-2226, 632],
    [-2207, 625],
    [-2191, 616],
    [-2184, 609],
    [-2174, 595],
    [-2166, 579],
    [-2173, 561],
    [-2181, 548],
    [-2182, 538],
    [-2172, 522],
  ])
  walk.band(-1.861, 1.861, 0.08, 0xb4a48c, SETTS)
  path(b, [
    [-2229, 540],
    [-2222, 533],
    [-2217, 535],
    [-2203, 549],
    [-2188, 565],
    [-2166, 579],
  ]).band(-1.442, 1.442, 0.092, stone, SETTS)
  const park = street(b, [-2233, 634], [-2208, 623])
  bench(park.shift(0, 2.2))
  travellers(park, 4, 15.34, 1.56, 436, 0.09, false)
  // Flush approaches at Chemin des Vachers and the junction of the
  // two coast roads before the bridge starts climbing.
  const west = new Frame(b, -2216, 556, 1.126)
  tile(west, -1, 0, 0.287, 16.65, 10.21, road, ROAD)
  // A dropped kerb at the level junction just before the grade change.
  const lane = new Frame(b, -2216, 556, Math.atan2(7, -22))
  tile(lane, 6.23, 0, 0.351, 8.195, 5.263, road, ROAD)
  crossing(lane, 13.46, 2.584, 0.296)
  plaza(
    b,
    [
      [-2228, 557],
      [-2221, 553],
      [-2215, 550],
      [-2214, 561],
      [-2225, 561],
    ],
    -0.33,
    0.297,
    road,
    ROAD,
  )
  crossing(west, -6.48, 4.96, 0.323)

  // The two branches fan out evenly. One meets Lorraine at Turenne,
  // the other continues towards Boulevard de la Moselle.
  plaza(
    b,
    [
      [-2080, 702],
      [-2074, 697],
      [-2051, 713],
      [-2038, 722],
      [-2027, 727],
      [-2024, 732],
      [-2029, 737],
      [-2037, 733],
      [-2046, 727],
      [-2052, 724],
      [-2035, 739],
      [-2042, 746],
      [-2055, 731],
    ],
    0.674,
    0.307,
    road,
    ROAD,
  )
  const north = street(b, [-2075, 702], [-2031, 732]),
    south = street(b, [-2075, 702], [-2039, 741])
  for (const g of [north, south]) {
    tile(g, 0, 0, 0.317, g.w, 6.611, road, ROAD)
    crossing(g, g.w / 2 - 9.8, 3.138, 0.351)
    for (let i = -1; i < 2; i++) tile(g, 5.26 * i, 0, 0.334, 2.286, 0.117, cream)
  }
  plaza(
    b,
    [
      [-2055, 720],
      [-2044, 727.4],
      [-2038.9, 731.1],
      [-2041.45, 734.1],
    ],
    0.8,
    0.329,
    stone,
    SETTS,
  )
  plaza(
    b,
    [
      [-2049, 725.25],
      [-2040.2, 731.22],
      [-2041.58, 732.81],
    ],
    0.8,
    0.34,
    0x788356,
    SOIL,
  )
  // Planted median on the oblique junction with Lorraine and Turenne.
  plaza(
    b,
    [
      [-2020, 735],
      [-1999, 714],
      [-1992, 719],
      [-2010, 744],
    ],
    0.8,
    0.141,
    0x768855,
    MEADOW,
  )
  for (const [x, z] of [
    [-2011, 733],
    [-2005, 726],
    [-1999, 720],
  ])
    tree(new Frame(b, x, z), 0, 0, 6.54, rng(-x))
  crossing(new Frame(b, -2031, 732, -0.72), 13.736, 3.124, 0.341)
  crossing(new Frame(b, -2031, 732, 0.736), 10.83, 2.94, 0.342)
  crossing(new Frame(b, -2039, 741, 2.156), 12.9, 3.221, 0.344)
  plaza(
    b,
    [
      [-2039, 745],
      [-2043, 739],
      [-2024, 721],
      [-2020, 726],
    ],
    0.82,
    0.327,
    road,
    ROAD,
  )
}
export function dunkerque(b) {
  for (const axis of [portSpan, boisRamp, canteleuSpan]) span(b, axis)
  canteleu(b)
  portEnd(b)
}
