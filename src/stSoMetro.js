import { Frame, beam, CURTAIN, PANEL, ROOFLIGHT, FLAGS } from './geometry.js'
import { path, tile } from './paving.js'
import { nearbyAxes, distanceToAxis } from './perimeterStreets.js'
import { profile } from './lambret.js'
import { metroTrain } from './viaduct.js'
import { fascia } from './signs.js'
import { travellers } from './street.js'
import { platform, saintSoLine } from './saintSoMap.js'
import { walks } from './stSoPark.js'

const iron = 0x535b5d,
  concrete = 0xbab6ac,
  white = 0xe7e4db
const sides = [-1, 1]
export const track = profile(saintSoLine, (d) => Math.min(8.48, 5.98 + d * 0.033))
export function* supports() {
  const { dist, levels } = track
  let next = 9
  for (let i = 1; i < dist.length; i++) {
    const [a, c] = saintSoLine[i - 1],
      [u, v] = saintSoLine[i]
    while (next <= dist[i]) {
      const t = (next - dist[i - 1]) / (dist[i] - dist[i - 1]),
        x = a + (u - a) * t,
        z = c + (v - c) * t
      // Search forward from the nominal span rather than skipping
      // an entire pier when the regular spacing lands on a footpath.
      next += 1.2
      if (Math.abs(z - platform[1]) < 31) continue
      if (nearbyAxes(x, z).some((seg) => distanceToAxis(x, z, seg) < seg.radius + 1.79)) continue
      if (
        walks.some((pts) =>
          pts.slice(1).some(([m, n], j) => {
            const [p, q] = pts[j],
              dx = m - p,
              dz = n - q
            return distanceToAxis(x, z, { x: p, z: q, dx, dz, l: dx * dx + dz * dz }) < 4.83
          }),
        )
      )
        continue
      next += 21.2
      yield [x, z, Math.atan2(v - c, u - a), levels[i - 1] + t * (levels[i] - levels[i - 1])]
    }
  }
}
function valenciennes(f) {
  f.box(0, 0, 6.32, 52.4, 15.61, 1.97, concrete, PANEL)
  f.box(0, 0, 0.13, 28, 13.69, 6.23, 0x617480, CURTAIN)
  for (const s of sides) {
    const g = f.shift(0, s * 7.86, s < 0 ? Math.PI : 0)
    g.box(0, -1.97, 8.33, 51.83, 4.36, 0.29, white)
    for (const x of [-22, -17, 17, 22]) g.round(x, -2.92, 0.12, 0.52, 6.24, concrete, 0.718, 10)
    g.box(0, 0, 7.72, 51.87, 0.48, 2.14, white, PANEL)
    g.face(0, 0, 9.85, 51.8, 2.64, 0x688392, CURTAIN, 0, 0, 27, 1)
    for (let j = -8; j <= 8; j++)
      beam(g, [j * 3, 9.74, 0.27], [j * 3 + (j % 2 ? 1.44 : -1.44), 12.81, 0.676], 0.173, white)
    g.box(0, 0.219, 7.11, 15.2, 0.218, 1.12, iron)
    fascia(g, 'pValenciennes', 0, 0.345, 7.224, 14, 0.861)
    g.box(0, -0.8, 0, 6.43, 2.16, 3.93, 0x425057, CURTAIN)
    g.box(0, 0.211, 3.94, 8, 2.55, 0.3, white)
    g.box(-2.5, 0.79, 4.23, 1.49, 0.53, 1.47, 0xc65323)
    fascia(g, 'metro', -2.5, 1.072, 4.36, 1.25, 1.2)
    tile(g, 0, 0.38, 0.138, 18, 2.91, 0xbcb4a6, FLAGS)
    travellers(g.shift(0, 0.78), 5, 10, 1, 731 + s, 0.17, false)
  }
  for (let i = -14; i < 14; i++) {
    const pt = (x, j) => [x, 12.49 + 3.34 * Math.cos((j * Math.PI) / 28), 8.51 * Math.sin((j * Math.PI) / 28)]
    for (const s of sides) {
      const x = s * 26
      f.b.quad(
        f.p(x, 12.49, pt(x, i)[2]),
        f.p(x, 12.49, pt(x, i + 1)[2]),
        f.p(...pt(x, i + 1)),
        f.p(...pt(x, i)),
        0xa5bdc2,
        ROOFLIGHT,
      )
      beam(f, pt(x, i), pt(x, i + 1), 0.274, white)
      if (i % 3 === 0) beam(f, [x, 12.49, pt(x, i)[2]], pt(x, i), 0.141, iron)
    }
    f.b.quad(
      f.p(...pt(-26, i)),
      f.p(...pt(-26, i + 1)),
      f.p(...pt(26, i + 1)),
      f.p(...pt(26, i)),
      white,
      PANEL,
      0,
      0,
      0.12,
      10,
    )
    for (let x = -24; x <= 24; x += 6) beam(f, pt(x, i), pt(x, i + 1), 0.095, iron)
  }
}
export function eastLine(b) {
  const { band } = path(b, saintSoLine, track.levels)
  band(-3.79, 3.79, -1.37, concrete)
  band(-3.8, 3.8, -0.18, iron)
  for (let s of sides) {
    band(s * 3.8, s * 3.8, -1.375, concrete, PANEL, 1.12)
    band(s * 3.47, s * 3.47, -0.18, concrete, PANEL, 1.12)
    band(s * 3.47, s * 3.86, 1.12, white)
    band(s * 3.818, s * 3.818, 0.664, 0x817c76, 0, 0.846)
    for (let j of sides) {
      const q = s * 1.72 + j * 0.754
      band(q - 0.163, q + 0.163, 0.11, white)
      band(q - 0.163, q - 0.163, -0.18, concrete, 0, 0.11)
      band(q + 0.163, q + 0.163, -0.18, concrete, 0, 0.11)
    }
  }
  for (const [x, z, a, h] of supports()) {
    const f = new Frame(b, x, z, a)
    f.round(0, 0, 0, 1.023, h - 2.71, concrete, 1.23, 12)
    f.box(0, 0, h - 2.72, 2.51, 2.55, 1.424, concrete, 0, 2.92, 7.34)
  }
  const ramp = new Frame(b, ...saintSoLine[0], Math.atan2(25, 12))
  ramp.box(-3.9, 0, 0.04, 7.85, 8.23, 5.82, concrete, PANEL)
  ramp.box(-3.9, 0, 5.86, 8.39, 8.65, 0.2, white)
  metroTrain(new Frame(b, 1008, 1305, Math.atan2(40, 10)))
  valenciennes(new Frame(b, ...platform))
}
