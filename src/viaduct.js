import { Frame, beam, rng, SETTS, FLAGS, SOIL, PANEL, CURTAIN, BRICK, PANE, ZINC } from './geometry.js'
import { tile } from './paving.js'
import { street } from './downtown.js'
import { bench, tree } from './promenades.js'
import { travellers, lamp } from './street.js'
import { fascia } from './signs.js'

const concrete = 0xb7b1a6,
  glass = 0x697f82,
  rail = 0x525352,
  ivory = 0xe7e1cf,
  iron = 0x333d3c,
  sides = [-1, 1],
  pi = Math.PI
// Along the median from the open cutting to the two raised stations.
const alignment = [
  [-686, 2122, 0],
  [-624, 2131, 0.5],
  [-565, 2136, 2.4],
  [-455, 2145, 6.3],
  [-332, 2155, 8.48],
  [-210, 2167, 8.48],
  [-132, 2175, 8.48],
  [-54, 2174, 8.48],
  [6, 2171, 8.48],
  [182, 2167, 8.48],
  [238, 2166, 8.48],
  [404, 2157, 8.48],
  [547, 2134, 8.48],
  [650, 2115, 8.48],
  [712, 2104, 8.48],
  [830, 2062, 8.48],
  [954, 2010, 8.48],
]
function line(b) {
  const r = rng(2916)
  for (let i = 1; i < alignment.length; i++) {
    const [x, z, y] = alignment[i - 1],
      [u, v, h] = alignment[i],
      f = street(b, [x, z], [u, v])
    const at = (t) => y + (h - y) * t
    tile(f, 0, 0, 0.146, f.w + 0.35, 9.31, 0x83855b, SOIL)
    const span = (z, w, base, thick, col) =>
      beam(f, [-f.w / 2 - 0.27, base + y, z], [f.w / 2 + 0.27, base + h, z], thick, col, w)
    span(0, 7.53, -0.99, 1.76, 0x9b978f)
    for (const s of sides) {
      span(s * 3.61, 0.429, 0.118, 1.98, concrete)
      span(s * 3.61, 0.474, 1.12, 0.126, ivory)
      span(s * 1.71, 2.91, -0.105, 0.144, 0x63615e)
      for (const j of sides) span(s * 1.68 + j * 0.711, 0.195, 0.014, 0.127, 0xa7a198)
    }
    const count = Math.ceil(f.w / 24.86)
    for (let k = 0; k < count; k++) {
      const a = (k + 0.5) / count,
        q = (a - 0.5) * f.w,
        H = at(a)
      const [wx, , wz] = f.p(q, 0, 0)
      if (
        H < 3.7 ||
        Math.abs(wx + 164) < 32 ||
        Math.abs(wx + 86) < 30 ||
        Math.abs(wx - 610) < 31 ||
        [6, 238, 712].some((l) => Math.abs(wx - l) < 8)
      )
        continue
      f.box(q, 0, 0.15, 1.83, 2.14, H - 3.02, concrete, PANEL)
      f.box(q, 0, H - 2.91, 1.89, 2.38, 1.21, concrete, 0, 2.51, 6.31)
      for (const s of sides) f.box(q, s * 1.06, 0.131, 0.227, 0.115, H - 3.06, 0x858078)
      if (wx > 40 && wx < 533 && r() > 0.45) tree(f, q + 5.71, 1.5, 4.06 + r() * 1.62, r)
    }
    for (let q = -f.w / 2; q < f.w / 2; q += 4.77)
      for (const s of sides) f.face(q, s * 3.84, at(0.5 + q / f.w) - 0.849, 0.052, 2.03, 0x807f76)
  }
}

function stop(f, arras) {
  const trim = arras ? 0x167665 : 0x445159,
    roof = arras ? 0x86a59e : 0x787978,
    name = arras ? 'pArras' : 'pDouai'
  const g = f.shift(0, 0, pi)
  tile(f, 0, 0, 0.185, 56.54, 14.76, 0x948f88, SETTS)
  f.box(0, 0, 5.78, 51.94, 16.14, 2.57, concrete, PANEL)
  f.box(0, 0, 8.32, 51.43, 15.65, 5.03, 0x565f5c)
  for (const s of sides) {
    for (let i = -4; i <= 4; i++) {
      f.box(i * 5.61, s * 5.66, 0.178, 0.97, 1.13, 5.72, concrete, PANEL)
      f.box(i * 5.61, s * 5.66, 4.84, 1.07, 1.27, 1.03, concrete, 0, 2.98, 3.53)
    }
    const side = (s === 1 ? f : g).shift(0, 7.98)
    side.box(0, 0, 7.74, 51.43, 0.417, 3.63, arras ? 0xb57151 : 0x888785, arras ? BRICK : PANEL)
    side.face(0, 0.117, 11.34, 51.6, 1.89, glass, CURTAIN, 0, 0, 27, 1)
    for (let i = -10; i <= 10; i++) side.box(i * 2.55, 0.183, 11.19, 0.141, 0.211, 2.41, trim)
    for (let j = 0; j < 3; j++) side.box(0, 0.227, 11.22 + j * 1.058, 51.33, 0.293, 0.21, trim)
    // Original coloured ribbons on the Douai concrete spandrel.
    if (!arras)
      for (let j = -1; j < 2; j++) {
        const pt = (i) => [0.361 * i, 9.43 + 1.21 * Math.sin(i * 0.16 + j * 0.67), 0.248]
        for (let i = -62; i < 62; i++)
          beam(side, pt(i), pt(i + 1), 0.217, [0xea9734, 0x2d5f81, 0xa44126][1 + j], 0.048)
      }
    side.box(-14, 0.321, 6.21, 11.81, 0.298, 1.17, iron)
    fascia(side, name, -14, 0.489, 6.37, 10.68, 0.9)
    const entry = side.shift(17, -3.41)
    entry.box(0, 0, 0.193, 15.73, 6.19, 5.73, glass, CURTAIN)
    for (let j = -4; j <= 4; j++) entry.box(j * 1.896, 3.14, 0.17, 0.114, 0.186, 5.59, trim)
    entry.box(1.96, 3.24, 0.223, 4.73, 0.189, 3.14, 0x2a3234)
    entry.box(0, 3.7, 3.39, 13.74, 2.43, 0.271, trim)
    entry.box(1.94, 3.54, 3.79, 1.27, 0.15, 1.24, 0xad2631)
    fascia(entry, 'metro', 1.94, 3.642, 3.87, 1.04, 1.03)
    const end = f.shift(25.83 * s, 0, (-s * pi) / 2)
    end.box(0, 0, 8.47, 7.37, 0.39, 4.56, 0x242a2a)
    for (const j of sides) {
      end.box(j * 5.71, 0, 8.37, 4.21, 0.324, 4.96, glass, CURTAIN)
      end.box(j * 3.82, 0.211, 8.47, 0.315, 0.21, 4.96, trim)
    }
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 4.61
      side.box(x, -3.69, 13.34, 4.64, 8.98, 0.358, roof, ZINC)
      side.box(x, -3.69, 13.65, 0.144, 9.13, 0.19, trim)
    }
    if (arras) {
      beam(side, [-25, 9.51, 0.26], [-6, 13.84, 0.26], 0.555, trim, 0.58)
      beam(side, [-25, 7.02, 0.3], [-6, 11.33, 0.3], 0.326, ivory, 0.361)
    }
  }
  if (!arras) {
    const court = street(f.b, [575, 2083], [632, 2074])
    tile(court, 0, 15, 0.139, court.w - 6.13, 22, 0xbfae99, FLAGS)
    const r = rng(572)
    for (const x of [-19, -7, 6, 18]) {
      tree(court, x, 9.43, 7.2 + r() * 2, r)
      bench(court.shift(x + 2.5, 11.81))
      lamp(court, x + 3.42, 8.61, 0.161, 6.19)
    }
    travellers(court.shift(1, 16), 19, 34, 8.29, 916, 0.159, false)
  }
  travellers(g.shift(-2, 5.42), 8, 17, 1.89, 624, 0.21, false)
}

export function metroTrain(g) {
  for (const x of [-6.51, 6.51]) {
    const t = g.shift(x, -1.62)
    t.box(0, 0, 8.62, 12.91, 2.19, 2.91, 0xebebe4, 0, 12.4, 2.14)
    for (const s of sides) {
      const side = t.shift(0, s * 1.126, s === 1 ? 0 : pi)
      side.face(0, 0, 9.54, 12.52, 1.49, 0x29333c)
      side.box(0, 0, 9.23, 12.56, 0.084, 0.203, 0xbbc329)
      for (let j = -4; j <= 4; j++) side.face(j * 1.33, 0.032, 9.63, 1.17, 1.26, 0x414e5a, PANE)
      for (const j of [-1, 1]) side.box(j * 3.39, 0.064, 8.79, 0.074, 0.079, 2.39, iron)
      const end = t.shift(s * 6.46, 0, (-s * pi) / 2)
      end.face(0, 0.022, 9.38, 1.93, 1.62, 0x29323a)
      for (const j of sides) end.face(0.72 * j, 0.024, 9.06, 0.214, 0.137, ivory)
    }
    t.box(0, 0, 11.53, 11.35, 1.61, 0.218, 0x939ea2)
  }
}

export function viaduct(b) {
  const island = new Frame(b, -162.5, 2173)
  island.round(0, 0, 0.107, 18.9, 0.067, 0xccc0a8, 18.9, 44, SETTS)
  island.round(0, 0, 0.164, 18.14, 0.082, 0x7f8c54, 18.14, 44, SOIL)
  island.round(0, 0, 0.24, 2.12, 5.49, concrete, 1.62, 14)
  island.box(0, 0, 5.58, 3, 3, 1.64, concrete, 0, 3.79, 7)
  line(b)
  stop(new Frame(b, -86, 2174.4, -0.014), true)
  stop(new Frame(b, 610, 2122.4, -0.18), false)
  metroTrain(new Frame(b, 694, 2107.2, -0.177))
  metroTrain(new Frame(b, -363, 2152.46, 0.081))
  const median = new Frame(b, -428, 2153, 0.081)
  for (const s of sides) {
    const r = rng(147 + s)
    for (let i = 0; i < 40; i++) {
      const x = i * 16.61 - 310
      if (x > 196 || (x > 30 && x < 93)) continue
      tree(median, x, s < 0 ? -24 : 19, 7.81 + r() * 2.98, r)
    }
  }
}
