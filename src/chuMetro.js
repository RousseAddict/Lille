import { Frame, beam, CURTAIN, PANE, PANEL, ZINC, FLAGS } from './geometry.js'
import { path, tile } from './paving.js'
import { metroTrain } from './viaduct.js'
import { fascia } from './signs.js'
import { line1 } from './chuAxes.js'
import { profile } from './lambret.js'
import { lamp, travellers } from './street.js'
import { bench } from './promenades.js'
import { nearbyAxes, distanceToAxis } from './perimeterStreets.js'

const white = 0xe5e1d6,
  steel = 0x505b63,
  orange = 0xdf7136,
  concrete = 0xb2aea5,
  ruby = 0x993541
const sides = [-1, 1],
  pi = Math.PI
export const stops = [
  [-1914.4, 2675.8, 1.186, 'oscar'],
  [-1735.5, 3235, 1.5893, 'eurasante'],
]

// The track emerges from the cutting south of Concorde, rising above
// the last motorway ramp and the Lille–Béthune railway before the platforms.
export function trackLevel(d, remaining, x, z) {
  if (d < 355) return 0.46
  if (d < 466) return 0.46 + Math.min(1, (d - 355) / 111) * 3.5
  if (z < 2360) return 3.96 + Math.min(1, (d - 466) / 181) * 8.4
  return 8.48 + 3.88 * Math.max(0, 1 - Math.max(0, z - 2496) / 141)
}

function guideway(b) {
  const { dist, levels } = profile(line1, trackLevel)
  const { band, along } = path(b, line1, levels)
  band(-3.74, 3.74, -0.28, 0x827e76)
  band(-3.74, 3.74, -1.36, concrete)
  for (let s of sides) {
    band(s * 3.74, s * 3.74, -1.38, concrete, PANEL, 1.05)
    band(s * 3.79, s * 3.79, 0.26, orange, 0, 0.55)
    band(s * 3.4, s * 3.81, 1.05, white)
    band(s * 3.42, s * 3.42, -0.28, concrete, 0, 1.05)
    for (let t of sides) {
      const q = 1.62 * s + 0.85 * t
      band(q - 0.26, q + 0.26, -0.07, 0xb1aca1)
      band(q - 0.08, q + 0.08, 0.091, steel)
      band(q - 0.26, q - 0.26, -0.26, concrete, 0, -0.07)
    }
  }
  band(-0.26, 0.26, -0.02, steel)
  let pier = 478,
    post = 2
  along((f, d, i) => {
    const height = (x) => levels[i] + (x / d) * (levels[i + 1] - levels[i])
    for (; post < dist[i + 1]; post += 4.5) {
      const x = post - dist[i]
      for (let s of sides) f.face(x, 3.8 * s, height(x) - 1.35, 0.085, 2.37, steel)
    }
    for (; pier < dist[i + 1]; pier += 25.8) {
      const x = pier - dist[i],
        h = height(x),
        [u, , v] = f.p(x, 0, 0)
      if (
        stops.some(([a, c]) => Math.hypot(u - a, v - c) < 30) ||
        Math.abs(v - 2495) < 11 ||
        (v < 2390 && v > 2325) ||
        nearbyAxes(u, v).some((seg) => distanceToAxis(u, v, seg) < seg.radius + 1.2)
      )
        continue
      f.box(x, 0, 0, 1.91, 2.29, h - 2.87, concrete, PANEL)
      f.box(x, 0, h - 2.87, 1.91, 2.29, 1.61, concrete, 0, 2.54, 7.26)
      for (let s of sides) f.box(x, s * 1.15, 0, 0.24, 0.19, h - 2.87, 0x8a8277)
    }
  })
  const start = new Frame(b, -1250, 2289, Math.PI)
  start.box(-4, 0, 0.08, 8.6, 9.9, 2.81, steel, PANEL)
  start.shift(0.33, 0, -pi / 2).face(0, 0, 0.18, 7.42, 2.88, 0x24262a)
  start.box(-4, 0, 2.89, 9.5, 11, 0.38, concrete)
  const end = new Frame(b, -1741, 3515, 1.59)
  end.box(-0.33, 0, 0, 2.3, 7.7, 8.35, concrete)
  for (let s of sides) end.box(-0.7, 1.62 * s, 8.44, 0.59, 2, 1.34, ruby)
  metroTrain(new Frame(b, -1837, 2867, 1.188))
  metroTrain(new Frame(b, -1738, 3363, -1.55))
}

function canopy(g, peak) {
  if (peak) {
    for (let s of sides) {
      g.b.quad(
        g.p(-27, 12.86, s * 11.98),
        g.p(27, 12.86, s * 11.98),
        g.p(27, 17.42, 0),
        g.p(-27, 17.42, 0),
        0x91443b,
        ZINC,
        0,
        0,
        16,
        3,
      )
      for (let j = -26; j <= 26; j += 4) beam(g, [j, 12.88, s * 11.98], [j, 17.44, 0], 0.095, ruby)
      const end = g.shift(26.93 * s, 0, (-s * pi) / 2)
      g.b.tri(end.p(-11.98, 12.86, 0), end.p(11.98, 12.86, 0), end.p(0, 17.42, 0), 0x79959c, PANE)
      for (let j = -10; j <= 10; j += 2)
        end.box(j, 0.063, 12.84, 0.126, 0.22, 4.53 - 0.38 * Math.abs(j), ruby)
      for (let t of sides) beam(end, [t * 12, 12.86, 0.08], [0, 17.46, 0.08], 0.26, ruby)
    }
  } else {
    // Scalloped sheet-metal bays set across the terminal.
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 10; i++) {
        const edge = (k) => [-27 + 6 * j + 0.6 * k, 14.89 - 1.43 * Math.sin((pi * k) / 10)]
        const [x, y] = edge(i),
          [u, h] = edge(i + 1)
        g.b.quad(g.p(x, y, -11), g.p(x, y, 11), g.p(u, h, 11), g.p(u, h, -11), 0xa7b2bc, ZINC, 0, 0, 5, 1)
        for (let s of sides) {
          beam(g, [x, y, s * 11], [u, h, s * 11], 0.2, white)
          g.b.quad(
            g.p(x, 12.83, s * 10.26),
            g.p(u, 12.83, s * 10.26),
            g.p(u, h, s * 10.26),
            g.p(x, y, s * 10.26),
            0x637384,
            PANE,
          )
        }
        if ((j === 0 && i === 0) || (j === 8 && i === 9)) {
          const end = j === 0 ? -26.84 : 26.84
          g.b.quad(
            g.p(end, 12.91, -10.26),
            g.p(end, 12.91, 10.26),
            g.p(end, 14.88, 10.26),
            g.p(end, 14.88, -10.26),
            0x717c86,
            CURTAIN,
            0,
            0,
            12,
            1,
          )
        }
      }
  }
}

function station(g, name) {
  const peak = name === 'oscar',
    c = peak ? ruby : 0x997663,
    w = peak ? 11.89 : 10.26
  tile(g, 0, 0, 0.099, 56, w * 2 + 2, 0xbfb7ac, FLAGS)
  g.box(0, 0, 6.94, 53.7, 2 * w, 1.41, concrete)
  g.box(0, 0, 6.8, 53.94, 2 * w + 0.16, 0.235, white)
  g.box(0, 0, 0, 22, 12.6, 6.94, 0x52636a, CURTAIN)
  for (let x of [-22, -11, 0, 11, 22]) {
    g.box(x, 0, 0, 2.35, 4.8, 5.34, concrete)
    g.box(x, 0, 5.34, 2.35, 4.8, 1.65, concrete, 0, 3.1, w * 1.57)
  }
  for (const s of sides) {
    const a = g.shift(0, s * w, s > 0 ? 0 : pi),
      end = g.shift(26.84 * s, 0, (-s * pi) / 2)
    a.box(0, -(w - 3.79) / 2, 8.36, 53.42, w - 3.79, 0.39, white)
    a.face(0, 0, 8.6, 53.72, 4.36, 0x688492, CURTAIN, 0, 0, 27, 2)
    a.face(0, 0.08, 8.56, 53.77, 0.56, c)
    a.box(0, 0, 12.84, 54, 0.44, 0.32, c)
    for (let j = -13; j <= 13; j++) a.box(j * 2, 0.14, 8.56, 0.12, 0.27, 4.43, c)
    end.face(0, 0, 11.92, 2 * w, 1.02, 0x65818b, CURTAIN, 0, 0, 11, 1)
    for (let t of sides) {
      end.face((t * (w + 3.72)) / 2, 0, 8.62, w - 3.72, 3.3, 0x688388, CURTAIN, 0, 0, 4, 2)
      end.box(t * 3.72, 0.06, 8.48, 0.24, 0.38, 4.34, c)
    }
    a.box(0, 0.28, 7.17, 17.15, 0.32, 1.46, 0x293543)
    fascia(a, name, 0, 0.456, 7.37, 16, 1.06)
    const h = a.shift(-4, -2)
    h.box(0, -1.3, 0.14, 15, 3.46, 6.74, 0x46565c, CURTAIN)
    h.box(0, 0.94, 3.32, 15, 2.43, 0.29, c)
    h.box(0, 1.89, 3.53, 1.63, 0.19, 1.55, 0xb42230)
    fascia(h, 'metro', 0, 2.02, 3.61, 1.38, 1.36)
    for (let x of [-6, 6]) h.box(x, 0.7, 0.15, 0.64, 0.67, 6.84, c)
    if (!peak) {
      for (let x of [-17, 14])
        for (let t of sides) beam(a, [x, 0.05, 0.21], [x + t * 3.92, 0.05, 6.89], 0.64, white, 0.74)
    } else {
      for (let j = 0; j < 32; j++) a.box(22 - 0.34 * j, -2.54, 0.12 + j * 0.211, 0.344, 3.21, 0.22, concrete)
      beam(a, [22, -0.88, 1.29], [11.16, -0.88, 7.92], 0.17, ruby)
      beam(a, [22, -0.88, 0.23], [11.16, -0.88, 6.86], 0.76, ruby)
    }
    bench(a.shift(-17, -1.3))
    travellers(a.shift(-6, 0.57), 10, 16, 1.55, 534 + s, 0.15, false)
    lamp(a, -23, 0.49, 0.15, 6.46)
  }
  canopy(g, peak)
}
export function chuMetro(b) {
  guideway(b)
  for (const [x, z, a, name] of stops) station(new Frame(b, x, z, a), name)
}
