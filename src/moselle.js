import { Frame, PANE, ZINC, FLAGS, ROAD, beam } from './geometry.js'
import { plaza, tile } from './paving.js'
import { street } from './downtown.js'
import { lamp, travellers } from './street.js'
import { parked, plaque } from './streetsWest.js'
import { fascia } from './signs.js'

const red = 0xc71f2d,
  grey = 0x505355,
  white = 0xf3eee3
function logo(g, x, y, w) {
  for (const s of [-1, 1]) {
    const color = s < 0 ? red : 0x12488e
    g.b.tri(
      g.p(x + s * w * 0.61, y, 0.53),
      g.p(x + s * w * 0.04, y - w * 0.53, 0.53),
      g.p(x + s * w * 0.04, y + w * 0.53, 0.53),
      color,
    )
  }
  for (let i = 0; i < 12; i++) {
    const a = 0.57 + i * 0.432
    const at = (t) => [x + w * 0.27 * Math.cos(t), y + w * 0.305 * Math.sin(t), 0.57]
    beam(g, at(a), at(a + 0.436), w * 0.134, white, 0.093)
  }
}
function sign(g, x) {
  g.box(x, 0.28, 4.05, 12, 0.35, 2.57, white)
  logo(g, x - 4.5, 5.41, 1.69)
  fascia(g, 'carrefour', x + 1.17, 0.48, 4.98, 8.26, 1.32)
  g.box(x + 3.1, 0.5, 3.99, 4.58, 0.19, 0.98, red)
  fascia(g, 'market', x + 3.1, 0.632, 4, 3.93, 0.91)
}
export function market(b) {
  // Recessed loading dock along the east elevation and the angled customer entrance.
  const ring = [
    [-2156, 1019.2],
    [-2170.4, 1042.7],
    [-2187.6, 1070.1],
    [-2185.9, 1071.2],
    [-2187.5, 1073.8],
    [-2185.9, 1080.9],
    [-2183.3, 1082.4],
    [-2184.4, 1084.1],
    [-2159, 1099.9],
    [-2137.9, 1065.6],
    [-2139.8, 1064.5],
    [-2137.2, 1060.3],
    [-2143.7, 1056.2],
    [-2130.7, 1035.1],
  ]
  plaza(b, ring, 0, 6.1, 0x919a9c, 0)
  ring.forEach((p, i) => {
    const g = street(b, p, ring[(i + 1) % ring.length]),
      w = g.w
    g.face(0, 0, 0, w, 6.1, 0xb6b2ab)
    g.box(0, 0.01, 5.86, w, 0.22, 0.61, grey)
    g.box(0, 0.01, 0.12, w, 0.22, 0.51, grey)
    for (let x = 0.22; x < w; x += 0.46) g.face(x - w / 2, 0.04, 0.64, 0.025, 5.22, 0x868785)
    if ([0, 1, 4, 7].includes(i)) {
      const n = Math.max(3, Math.round(w / 1.61))
      g.face(0, 0.124, 0.49, w - 0.12, 3.54, 0x3c535a, PANE)
      for (let k = 0; k < n; k++) {
        const x = (k / n - 0.5) * w
        g.box(x, 0.19, 0.36, 0.092, 0.149, 3.65, grey)
        if (k % 4 === 1 && i !== 4) g.face(x + 0.75, 0.174, 1, 1.19, 1.69, k % 3 ? 0xaa4133 : 0x739156)
      }
      g.box(0, 0.72, 3.76, w + 0.18, 1.74, 0.33, red)
      g.box(0, 0.05, 4.1, w, 0.18, 1.58, 0x404449)
    }
    if (i === 1 || i === 7 || i === 13) sign(g, 0)
    if (i === 4) {
      g.box(0, 0.18, 4.15, 5.81, 0.48, 1.55, red)
      fascia(g, 'market', 0, 0.46, 4.23, 4.79, 1.39)
      g.box(0, 1.33, 3.66, w + 2.35, 3.51, 0.32, red)
      for (let s of [-1, 1]) g.round(s * w * 0.46, 2.77, 0.08, 0.111, 3.65, grey)
      g.face(0, 0.35, 0.25, 4, 3.34, 0x27323a, PANE)
      for (let x of [-2, 0, 2]) g.box(x, 0.41, 0.25, 0.093, 0.12, 3.44, white)
      g.box(0, 0.22, 1.42, w, 0.48, 0.13, red)
    }
  })
  const f = new Frame(b, -2187, 1072, -1.012)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      f.box(5 + i * 11, 6 + j * 9, 6.11, 2.46, 2.52, 0.35, white)
      f.box(5 + i * 11, 6 + j * 9, 6.46, 2.16, 2.24, 0.22, 0xc1d2db, ZINC, 1.94, 1.96)
    }
  tile(f, 26, -7.74, 0.078, 76, 14.51, 0x666667, ROAD)
  tile(f, -7.55, 6.2, 0.082, 17.5, 19, 0x69686c, ROAD)
  tile(f, 23, -1.57, 0.151, 55, 2.51, 0xb3ada2, FLAGS)
  for (let i = 0; i < 19; i++) {
    const x = 1.7 + 2.63 * i
    tile(f, x, -11.38, 0.09, 0.119, 4.89, white)
    if (i % 3 !== 1)
      parked(f.shift(x + 1.31, -11.45, Math.PI / 2), [0x7a2828, 0xdedbce, 0x47505c, 0x686969][i % 4], 0.1)
  }
  for (let i = 0; i < 5; i++) {
    tile(f, -12, 13 - i * 2.71, 0.106, 5.1, 0.093, white)
    if (i !== 3) parked(f.shift(-12, 11.73 - i * 2.71), i % 2 ? 0x344250 : 0x9a9993, 0.12)
  }
  const drive = f.shift(-8, 14, Math.PI)
  drive.box(0, 0, 0.09, 0.24, 0.25, 3.92, grey)
  drive.box(0, 0, 2.65, 3.52, 0.35, 1.31, red)
  fascia(drive, 'marketDrive', 0, 0.21, 2.89, 3, 0.76)
  travellers(f.shift(7, -1.73), 7, 13, 1.16, 811, 0.16, false)
  for (let x of [8, 32, 50]) lamp(f, x, -14.47, 0.17, 6.82)
  for (let [x, z, name] of [
    [-2166, 1407, 'musset'],
    [-2226, 1446, 'delavigne'],
  ]) {
    const post = new Frame(b, x, z, -0.59)
    post.round(0, 0, 0.12, 0.052, 3.16, grey)
    plaque(post, name, 0, 0.06, 2.74, 2.24)
  }
}
