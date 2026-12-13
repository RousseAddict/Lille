import { rng, FLAGS, SOIL, SETTS, ROAD } from './geometry.js'
import { crosswalk } from './junctions.js'
import { path, tile } from './paving.js'
import { tree, bench } from './promenades.js'
import { travellers, lamp } from './street.js'
import { fascia } from './signs.js'
import { carriage } from './downtown.js'
import { boulevards } from './routes.js'

const sides = [-1, 1],
  stone = 0xd4ccbe,
  paint = 0xe3dfd2,
  iron = 0x33373a
const cars = [0xb5b3b2, 0x494950, 0xedeade, 0x384457, 0x792825, 0x253836, 0x55514e]

function signal(g, name) {
  g.round(0, 0, 0.25, 0.094, 4.03, iron, 0.071, 8)
  g.box(0, 0.04, 2.42, 0.4, 0.25, 0.96, iron)
  for (let i = 0; i < 3; i++) {
    g.box(0, 0.177, 2.52 + 0.26 * i, 0.186, 0.037, 0.18, [0x235641, 0x744e25, 0xed3322][i])
    g.box(0, 0.235, 2.72 + 0.26 * i, 0.226, 0.203, 0.044, iron)
  }
  g.box(0, 0, 3.7, 1.83, 0.12, 0.462, 0x123047)
  fascia(g, name, 0, 0.07, 3.73, 1.76, 0.397)
}

function avenue(b, name) {
  const isCampus = name === 'vauban',
    random = rng(isCampus ? 226 : 149)
  const { along, band } = path(b, boulevards[name])
  const ink = 0x575456
  // Asymmetric colour and aggregate at the edge of the carriageway, with
  // a shallow granite upstand separating the cycle track from the footway.
  band(-8, 8, 0.271, ink, ROAD)
  for (const s of sides) {
    band(s * 8, s * 14.96, 0.355, 0xbcb5a8, FLAGS)
    band(s * 7.65, s * 8, 0.282, 0x6f6d68, SETTS)
    band(s * 8, s * 8, 0.276, 0x8f887e, 0, 0.369)
    band(s * 8, s * 8.29, 0.368, stone, FLAGS)
    band(s * 8.35, s * 10.02, 0.366, isCampus ? 0x935b49 : 0x75665e, ROAD)
    band(s * 9.99, s * 10.11, 0.376, stone, FLAGS)
    band(s * 5.47, s * 5.56, 0.281, 0xb2afa7, FLAGS)
  }
  along((f, d, i) => {
    if (d < 16) return
    // Leave openings in the central reservation for cross traffic.
    if (d > 34) {
      f.box(d / 2, 0, 0.273, d - 24, 2.52, 0.16, 0xa5a29a)
      tile(f, d / 2, 0, 0.443, d - 24.44, 2.12, 0x878770, SETTS)
      for (let x = 14; x < d - 12; x += 4.7) {
        tile(f, x, 0, 0.452, 3.99, 1.8, 0x5b503f, SOIL)
        for (let j = -2; j <= 2; j++)
          f.box(
            x + j * 0.77,
            0,
            0.451,
            0.94,
            1.65,
            0.26 + random() * 0.24,
            j % 2 ? 0x67733b : 0x536233,
            0,
            0.77,
            1.28,
          )
      }
    }
    if (d > 39) {
      crosswalk(f, 9, 7.83, 0.303, 3.72)
      // The two busiest intersections have pedestrian crossings on both approaches.
      const [u, , v] = f.p(d, 0, 0)
      if (Math.hypot(u + 479, v - 289) < 1 || Math.hypot(u + 1046, v - 300) < 1)
        crosswalk(f, d - 9, 7.83, 0.303, 3.72)
      for (let s of sides) {
        const g = f.shift(s > 0 ? 6 : 12, s * 8.27, s < 0 ? -Math.PI / 2 : Math.PI / 2)
        signal(g, name)
        tile(f, s > 0 ? 5.18 : 12.83, s * 3.44, 0.293, 0.37, 4.08, paint, FLAGS)
      }
    }
    for (let x = 14; x < d - 8; x += 5.85) {
      for (let s of sides) {
        tile(f, x, s * 3.56, 0.282, 2.39, 0.105, 0xb5b1ac, FLAGS)
        tile(f, x, s * 6.6, 0.285, 0.121, 2.12, stone, FLAGS)
        const [u, , v] = f.p(x, 0, 0)
        if (isCampus && Math.hypot(u + 1174, v - 494) < 17) continue
        if (x < 17 || x > d - 12) continue
        if (random() < 0.43)
          carriage(
            f.shift(x - 2.76, s * 6.64, s > 0 ? 0 : Math.PI),
            cars[Math.floor(random() * cars.length)],
            0.272,
          )
      }
    }
    const n = Math.round((d - 19) / 13.7)
    for (let j = 0; j < n; j++) {
      const x = 12 + ((j + 0.5) * (d - 22)) / n
      const [u, , v] = f.p(x, 0, 0)
      const campus = isCampus && Math.hypot(u + 1174, v - 494) < 18
      for (const s of sides) {
        if (campus) continue
        const g = f.shift(x, s * 10.98)
        tile(g, 0, 0, 0.368, 2.52, 1.57, 0x58422f, SOIL)
        for (let k of sides) tile(g, k * 1.32, 0, 0.37, 0.16, 1.79, stone, FLAGS)
        tree(g, 0, 0, 10.81 + random() * 5.77, random)
        if (j % 2 === 0) lamp(g, 3.96, 0, 0.347, 8.03)
        if (j % 4 === 1) bench(g.shift(-3.98, 0, s === 1 ? Math.PI : 0))
      }
    }
    if (d > 43)
      for (let s of sides)
        travellers(f.shift(d * 0.54, s * 12.4), Math.floor(d / 16), d * 0.72, 1.36, 411 + s + i, 0.356, false)
  })
}
export function liberte(b) {
  avenue(b, 'liberte')
}
export function vauban(b) {
  avenue(b, 'vauban')
}
