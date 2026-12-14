import { beam, FLAGS, ROAD, SOIL, rng, PANEL, BALLAST, CURTAIN } from './geometry.js'
import { nearbyAxes, distanceToAxis, perimeterStreets } from './perimeterStreets.js'
import { tree } from './promenades.js'
import { path, tile } from './paving.js'
import { street } from './downtown.js'
import { parked } from './streetsWest.js'
import { lamp, travellers } from './street.js'
import { fascia } from './signs.js'
import * as axes from './chuAxes.js'

const concrete = 0xb4b0a5,
  steel = 0x626a70,
  white = 0xe4e1d5,
  black = 0x31353a,
  signs = [-1, 1]
const minmax = (v) => Math.min(1, Math.max(0, v))

// Independently graded centre lines keep the A25, slip roads, pedestrian
// deck and railway out of the surface intersection graph.
export function profile(points, height) {
  let run = 0
  const dist = points.map(([x, z], i) => {
    if (i) run += Math.hypot(x - points[i - 1][0], z - points[i - 1][1])
    return run
  })
  const levels = points.map(([x, z], i) => height(dist[i], run - dist[i], x, z))
  return { dist, levels }
}

export const bridges = [
  [axes.bethuneDeck, 6.2, 2, (a, b) => 0.19 + 5.42 * minmax(Math.min(a, b) / 34)],
  [axes.lambret, 4.7, 1.53, (a, b) => 0.19 + 6.16 * minmax(Math.min(a / 68, b / 71))],
  [axes.footbridge, 1.43, 0, (a, b) => 0.22 + 6.47 * minmax(Math.min(a / 73, b / 48))],
  [axes.flyover, 3.7, 0.45, (a, b) => 0.18 + 6.4 * minmax(Math.min(a / 82, (b - 74) / 92))],
  [axes.railOverpass, 4.3, 1.38, (a, c) => 0.21 + 5.32 * minmax(Math.min(a, c) / 72)],
]
export const ground = [
  [axes.westbound, 7.42, 4],
  [axes.eastbound, 7.42, 4],
  [axes.toPostes, 3.05, 2],
  [axes.fromPostes, 3.05, 2],
  [axes.fromWest, 2.44, 1],
  [axes.outbound, 2.52, 1],
  [axes.loop, 2.53, 1],
  [axes.fork, 2.31, 1],
  [axes.inbound, 2.44, 1],
  [axes.toConcorde, 2.4, 1],
]
export function approachDeck(b, points, r, walk, grade, lanes, seed, trim = false) {
  const onFoot = !lanes,
    w = r + walk,
    rnd = rng(seed)
  const { dist, levels } = profile(points, grade)
  const { band, along } = path(b, points, levels)
  band(-r, r, 0, onFoot ? 0xcbb7a3 : 0x666363, onFoot ? FLAGS : ROAD)
  const elevated = Math.max(...levels) > 1
  // Guardrails stop at the foot of each ramp, before the zebra crossings.
  const first = trim ? Math.max(0, levels.findIndex((h) => h > 0.35) - 1) : 0
  const last = trim ? levels.findLastIndex((h) => h > 0.35) + 2 : levels.length
  const flank = trim ? path(b, points.slice(first, last), levels.slice(first, last)).band : band
  if (elevated) flank(-w, w, -0.84, 0x76736f)
  for (const s of signs) {
    if (walk) {
      band(r * s, w * s, 0.13, 0xbeb6ac, FLAGS)
      band(r * s, r * s, 0.01, concrete, 0, 0.134)
    }
    if (!onFoot) band((r - 0.41) * s, (r - 0.28) * s, 0.032, white)
    if (elevated) {
      const edge = s * w
      flank(edge, edge, -0.84, concrete, 0, 0.22)
      flank(edge, edge, 0.24, steel, 0, 0.38)
      flank(edge, edge, 1.19, steel, 0, 1.31)
      flank(edge, edge, 0.72, steel, 0, 0.79)
      flank(edge - 0.09, edge + 0.09, 1.32, white)
    }
  }
  let nextPier = 22,
    nextDash = 2,
    nextLight = 14,
    nextCar = 27,
    nextPost = 0.28
  along((f, d, i) => {
    const at = (q) => levels[i] + ((levels[i + 1] - levels[i]) * (q - dist[i])) / d
    const end = dist[i] + d
    if (elevated)
      for (; nextPier < end; nextPier += 24) {
        const x = nextPier - dist[i],
          h = at(nextPier)
        const [u, , v] = f.p(x, 0, 0)
        if (
          h < 3 ||
          Math.abs(v - 2500) < 11 ||
          (v > 2162 && v < 2248) ||
          (points === axes.postesDeck && v > 2257 && v < 2302) ||
          (points === axes.bethuneDeck && u > -2374 && u < -2303)
        )
          continue
        f.box(x, 0, 0, 1.35, w * 1.04, h - 1.54, concrete, PANEL)
        f.box(x, 0, h - 1.54, 1.42, w * 1.04, 0.77, concrete, 0, 1.52, w * 1.8)
      }
    if (elevated)
      for (; nextPost < end; nextPost += onFoot ? 1.05 : 2.67)
        if (i >= first && i < last - 1)
          for (let s of signs)
            f.box(nextPost - dist[i], s * w, at(nextPost) + 0.13, 0.098, 0.114, 1.21, steel)
    for (; nextDash < end; nextDash += 10.5)
      for (let j = 1; j < lanes; j++) {
        const p = nextDash - dist[i],
          z = r * ((2 * j) / lanes - 1)
        beam(f, [p, at(nextDash) + 0.035, z], [p + 3.2, at(nextDash + 3.2) + 0.035, z], 0.025, white, 0.136)
      }
    for (; nextLight < end; nextLight += onFoot ? 22 : 48)
      if (walk > 1 || lanes >= 3 || onFoot)
        lamp(
          f,
          nextLight - dist[i],
          w - (walk > 0.8 ? 0.38 : 0.23),
          at(nextLight) + 0.12,
          onFoot ? 4.1 : 9.35,
        )
    for (; nextCar < end; nextCar += 21 + rnd() * 43) {
      if (onFoot || Math.abs(at(nextCar + 2) - at(nextCar)) > 0.1 || d < 6) continue
      const lane = lanes === 1 ? 0 : lanes === 2 ? 1 : Math.floor(rnd() * lanes)
      parked(
        f.shift(nextCar - dist[i], r * ((2 * lane + 1) / lanes - 1)),
        [0x46515f, 0xa94538, 0xdadcdc, 0x969b9e, 0x30333a][Math.floor(rnd() * 5)],
        at(nextCar) + 0.04,
      )
    }
  })
}
function rail(b) {
  const { band, along } = path(b, axes.railway)
  band(-5.5, 5.5, 0.125, 0x8b8171, BALLAST)
  let next = 4
  for (const s of signs) {
    for (const t of signs) {
      const z = s * 2.1 + t * 0.718
      band(z - 0.085, z + 0.085, 0.28, steel)
    }
  }
  along((f, d) => {
    for (let x = 0.45; x < d; x += 1.32)
      for (const s of signs) tile(f, x, s * 2.1, 0.178, 0.31, 2.98, 0x91887d, FLAGS)
    for (; next < d; next += 43) {
      const [u] = f.p(next, 0, 0)
      if ((u > -1992 && u < -1930) || (u > -1092 && u < -1070)) continue
      for (const s of signs) {
        f.box(next, s * 4.91, 0, 0.165, 0.189, 6.78, steel)
        f.box(next, s * 3.45, 6.07, 0.136, 3.24, 0.145, steel)
      }
    }
    next -= d
  })
  // Lille-CHR platforms and shelters west of Avenue Oscar Lambret.
  const g = street(b, [-2217, 2537], [-2077, 2514])
  for (const s of signs) {
    const a = g.shift(0, 5.92 * s, s === 1 ? Math.PI : 0)
    a.box(0, 0, 0.05, 138, 3.67, 0.79, concrete)
    a.box(0, 1.54, 0.84, 138, 0.21, 0.035, white)
    for (let i = -1; i <= 1; i++) {
      const h = a.shift(i * 38, 0)
      for (const x of [-5, 5]) h.box(x, -0.63, 0.84, 0.16, 0.17, 2.9, steel)
      h.box(0, -0.24, 3.63, 14.1, 3.06, 0.25, white)
      h.face(0, -0.81, 1, 10, 2.5, 0x758c9d, CURTAIN, 0, 0, 5, 1)
      h.box(0, -0.62, 2.37, 4, 0.16, 0.84, 0x203b61)
      fascia(h, 'chr', 0, -0.521, 2.48, 3.65, 0.63)
    }
    travellers(a.shift(0, 0.58), 12, 94, 0.93, 762 + s, 0.86)
  }
}
export function lambret(b) {
  const joinHeight = (axis, pt) => {
    const [, , , h] = bridges.find(([line]) => line === axis)
    return profile(axis, h).levels[axis.indexOf(pt)]
  }
  for (let [i, [pts, r, n]] of ground.entries()) {
    const y = 0.124 + 0.005 * i
    const source =
      pts === axes.fork ? axes.railOverpass : pts === axes.inbound || pts === axes.loop ? axes.flyover : null
    const join = source
      ? joinHeight(
          source,
          source.find(([x, z]) => x === pts[0][0] && z === pts[0][1]),
        )
      : y
    // The eastern ramp goes under the Faubourg bridge at chainage 220 m
    // before climbing above both motorway carriageways.
    const level =
      pts === axes.toPostes
        ? (a, end) => y + 5.84 * minmax(Math.min((end - 31) / 55, (a - 232) / 78))
        : (a) => y + (join - y) * minmax(1 - a / 94)
    approachDeck(b, pts, r, 0, level, n, 825 + i, pts === axes.toPostes)
  }
  for (let [i, [pts, r, w, h]] of bridges.entries()) approachDeck(b, pts, r, w, h, i === 2 ? 0 : 2, 169 + i)

  rail(b)
  faubourg(b)
}

function faubourg(b) {
  const r = rng(1937),
    palette = [0x686f77, 0xb3b8ad, 0x792d2e, 0x333b43, 0x466477]
  for (const road of perimeterStreets) {
    if (road.name !== 'Rue du Faubourg de Béthune') continue
    const pts = road.points
    const side = pts[0][1] > 2179 - 0.27 * (pts[0][0] + 2600) ? 1 : -1
    // The IGN axes here are the two one-way carriageways. Keep cars
    // outside both lanes and set the lamps back from each side street.
    const { along } = path(b, pts)
    let step = 4
    along((f, d) => {
      for (; step < d; step += 6.2) {
        const a = f.shift(step, side * 3.18, side < 0 ? Math.PI : 0)
        if (a.x > -2431 || a.x < -2753) continue
        const clear = nearbyAxes(a.x, a.z).every(
          (s) => distanceToAxis(a.x, a.z, s) > s.radius + (s.name === road.name ? 0.98 : 4.2),
        )
        if (!clear) continue
        tile(a, 0, 0, 0.19, 5.96, 2.04, 0x83817c, FLAGS)
        const k = r()
        if (k < 0.56) parked(a, palette[Math.floor(r() * 5)], 0.208)
        else if (k < 0.84) {
          lamp(a, 0, 0.41, 0.19, 5.8)
          travellers(a.shift(0, 1.92), 2, 4, 1.15, Math.floor(step * 31), 0.16, false)
        } else {
          tile(a, 0, 0, 0.221, 2.3, 1.8, 0x777a4a, SOIL)
          tree(a, 0, 0, 5.12 + 1.2 * r(), r)
        }
      }
      step -= d
    })
  }
}
