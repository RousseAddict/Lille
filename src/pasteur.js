import { Frame, ROAD, beam, rng } from './geometry.js'
import { path } from './paving.js'
import { carriage } from './downtown.js'

// Chainage follows the centre reserve from the Dondaines portal to the
// railway sidings. The longitudinal profile is interpolated between crossings.
export const pasteur = [
  [1150, 83, 0.18],
  [1171, 115, 0.35],
  [1197, 157, 1.14],
  [1223, 200, 2.68],
  [1249, 243, 4.72],
  [1270, 277, 6.57],
  [1292, 313, 8.09],
  [1308, 340, 9.09],
  [1322, 367, 10.04],
  [1334, 396, 10.77],
  [1342, 424, 11.32],
  [1347, 452, 11.51],
  [1348, 482, 11.41],
  [1346, 514, 10.84],
  [1342, 546, 9.98],
  [1335, 590, 8.89],
  [1326, 642, 7.73],
  [1320, 689, 6.79],
  [1316, 728, 5.61],
  [1316, 765, 4.33],
  [1319, 802, 2.93],
  [1326, 839, 1.77],
  [1337, 881, 0.63],
  [1348, 919, 0.19],
]
const concrete = 0xa39e94,
  rail = 0x9da5a6,
  paint = 0xe7dfcc
const sides = [-1, 1]

export function pasteurBridge(b) {
  const spine = pasteur.map(([x, z]) => [x, z]),
    levels = pasteur.map((a) => a[2])
  const deck = path(b, spine, levels)
  deck.band(-12.4, 12.4, 0, 0x59585a, ROAD)
  deck.band(-12.4, 12.4, -1.22, 0x625f5a)
  for (let s of sides) {
    const edge = 12.4 * s
    deck.band(edge, edge, -1.23, concrete, 0, 0.33)
    deck.band(edge, 11.82 * s, 0.34, rail)
    deck.band(s * 11.82, s * 11.82, 0, concrete, 0, 0.34)
    deck.band(s * 0.34, s * 0.19, 0.01, concrete, 0, 0.77)
    for (let x of [1.08, 11.14]) deck.band(s * x - 0.064, s * x + 0.064, 0.023, paint)
  }
  deck.band(-0.19, 0.19, 0.77, concrete)
  const random = rng(385)
  deck.along((f, d, i) => {
    const y = levels[i],
      grade = (levels[i + 1] - y) / d,
      at = (x) => y + x * grade
    for (let s of sides) {
      beam(f, [0, y + 0.94, s * 12.06], [d, levels[i + 1] + 0.94, s * 12.06], 0.117, rail)
      for (let j = 0; j < d; j += 3.28) f.box(j, s * 12.06, at(j) + 0.32, 0.092, 0.15, 0.64, rail)
      for (let j = 3; j < d - 1.6; j += 7.24)
        for (let lane of [4.37, 7.78])
          beam(
            f,
            [j - 1.42, at(j - 1.42) + 0.035, s * lane],
            [j + 1.42, at(j + 1.42) + 0.035, s * lane],
            0.046,
            paint,
            0.109,
          )
      if (random() > 0.38)
        carriage(
          f.shift(d * 0.5, s * (2.78 + 3.34 * Math.floor(random() * 3)), s === 1 ? 0 : Math.PI),
          [0xbcbdba, 0x9b4a3a, 0x323e50, 0x626976][Math.floor(random() * 4)],
          at(d * 0.5),
        )
      if (i % 2 === 0) beam(f, [0, y + 8.8, 0], [0, y + 9.44, s * 3.16], 0.14, rail)
    }
    if (i % 2 === 0) f.round(0, 0, y + 0.76, 0.113, 8.08, rail, 0.071, 7)
    if (f.z < 270 || f.z >= 726) {
      for (let s of sides) f.box(d / 2, s * 11.8, 0, d + 0.42, 1, Math.max(0.1, at(d / 2) - 0.92), concrete)
    }
  })
  // Keep supports clear of Chaude Rivière, the tracks and the two arms of Pont de Fives.
  for (let index of [5, 6, 9, 11, 13, 15, 17, 18]) {
    const [x, z, h] = pasteur[index],
      p = pasteur[index + 1],
      g = new Frame(b, x, z, Math.atan2(p[1] - z, p[0] - x))
    for (let s of sides) g.box(0, s * 6.36, 0, 1.94, 2.29, h - 1.91, concrete, 0, 2.45, 4.8)
    g.box(0, 0, h - 2.06, 2.72, 21.19, 0.97, concrete)
  }
}
