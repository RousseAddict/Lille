// Place des Buisses and Avenue Willy Brandt, between the two station forecourts.
import {
  Frame,
  beam,
  rng,
  BRICK,
  SETTS,
  ROAD,
  FLAGS,
  SOIL,
  PANEL,
  CURTAIN,
  RETAIL,
  ROOFLIGHT,
  ZINC,
} from './geometry.js'
import { print } from './downtown.js'
import { fascia, sign } from './signs.js'
import { lamp, travellers } from './street.js'
import { tile, path, plaza } from './paving.js'

const pi = Math.PI,
  sides = [-1, 1]
const iron = 0x353a40,
  silver = 0xa7aaab,
  black = 0x191f26,
  steel = 0x656c74,
  glass = 0x9baebb,
  white = 0xfffdfa,
  red = 0xc22b29,
  brick = 0x8e4936,
  stone = 0xcbbba7

function stairs(g, x, y, z, n) {
  const w = 0.328,
    h = 0.168
  for (let j = 0; j < n; j++) {
    g.box(x + j * w, z, y + (n - j) * h, w, 1.8, 0.097, silver)
    for (let s of sides)
      if (j % 3 === 0) g.box(x + j * w, z + s * 0.86, y + (n - j) * h, 0.052, 0.052, 1.17, silver)
  }
  for (let s of sides)
    for (let k of [-0.09, 0.42, 0.84, 1.17])
      beam(
        g,
        [x, y + n * h + k, z + s * 0.87],
        [x + n * w, y + k, z + s * 0.87],
        k < 0 ? 0.28 : 0.057,
        k < 0 ? steel : silver,
      )
}

export function tripostal(b) {
  // +x points towards Place des Buisses and +z towards the shopping centre.
  const f = new Frame(b, 656, 57, 0.378 + pi)
  f.box(0, 0, 0, 150, 18.75, 16.02, brick, BRICK)
  f.box(0, 0, 16.02, 150.28, 19.16, 0.28, silver, PANEL)
  f.box(0, 0, 16.3, 149.7, 18.4, 0.12, 0xc3c3bf, ZINC)
  for (const s of sides) {
    f.box(0, 9.18 * s, 16.28, 150, 0.29, 0.4, stone)
    const back = f.shift(0, 9.41 * s, s > 0 ? 0 : pi)
    if (s < 0)
      for (let j = 0; j < 6; j++)
        for (let y of [2.36, 6.86, 11.54]) {
          back.face(j * 24.8 - 62, 0.02, y, 23.47, 3.25, glass, CURTAIN, 0, 0, 15, 2)
          back.box(j * 24.8 - 62, 0.08, y, 23.7, 0.28, 0.16, silver)
        }
  }
  for (let i = 0; i < 7; i++) {
    const x = -65 + i * 21
    f.box(x, 3.96, 16.36, 5.47, 2.41, 0.69, steel, PANEL)
    for (let j of sides) f.round(x + 1.31 * j, 3.96, 17.05, 0.98, 0.15, iron, 0.88, 12)
    for (let j = 0; j < 3; j++) f.box(x - 5.6 + j * 0.52, -1.31, 16.41, 0.269, 0.42, 0.86, iron)
  }
  const end = f.shift(75, 0, -pi / 2)
  end.box(0, 0, 0, 18.84, 0.23, 4.08, 0x473f3b)
  end.face(0, 0.14, 0.18, 18.8, 2.21, glass, CURTAIN, 0, 0, 14, 1)
  end.box(0, 0.395, 3.02, 18.81, 1.36, 0.27, iron)
  end.box(-4.01, 0.56, 0, 1.82, 1.23, 17.04, brick, BRICK)
  for (let x of [-4.28, -3.69]) end.round(x, 0.51, 17, 0.127, 2.55, silver, 0.127, 10)
  end.box(1.35, 0.12, 12.04, 8.33, 0.18, 1.68, stone)
  end.face(1.35, 0.24, 12.21, 8.08, 1.32, glass, CURTAIN, 0, 0, 7, 1)
  end.box(-7.18, 0.15, 4.07, 3.82, 0.23, 11.66, 0xad462d)
  fascia(end, 'tri', -7.18, 0.282, 4.87, 1.63, 10.23, true)
  // Horizontal punched strips in the former post office.
  for (let i = 0; i < 4; i++) {
    const y = 0.51 + 3.95 * i
    f.face(62.33, 9.404, y, 21.15, 2.45, glass, CURTAIN, 0, 0, 22, 2)
    for (let j = 0; j <= 11; j++) f.box(51.76 + j * 1.923, 9.53, y, 0.29, 0.34, 2.48, 0xd5cbb2)
    for (let v of [0, 2.46]) f.box(62.33, 9.52, y + v, 21.77, 0.64, 0.19, stone)
  }
  f.face(48.14, 9.401, 0.46, 3.46, 14.76, glass, CURTAIN, 0, 0, 3, 8)
  for (let j = 0; j < 7; j++) f.box(48.14, 9.51, 0.21 + j * 2.12, 3.51, 0.38, 0.94, stone)
  f.box(71.36, 10.77, 0, 3.58, 3.69, 6.68, brick, BRICK)
  // Red steel mullions and ribbed spandrels of the exhibition hall.
  f.box(16, 9.45, 0, 58.6, 0.44, 4.11, 0x9b201d, PANEL)
  for (let x of [-7, 5, 20, 26, 32, 38]) {
    f.box(x, 9.79, 0, 4.43, 0.43, 3.68, x < 24 ? 0x90211d : iron, PANEL)
    if (x > 23) f.face(x, 10.02, 0.13, 4.23, 3.35, glass, CURTAIN, 0, 0, 3, 1)
  }
  for (let y of [5.27, 11.08]) {
    f.face(16, 9.41, y, 58.6, 4.35, glass, CURTAIN, 0, 0, 40, 4)
    f.box(16, 9.49, y - 0.25, 58.61, 0.71, 0.245, 0x9b8f81)
  }
  f.box(16, 9.52, 9.68, 58.62, 0.41, 1.21, 0xb4ada0, PANEL)
  for (let j = 0; j < 119; j++) f.face(-13.22 + j * 0.495, 9.733, 9.71, 0.029, 1.17, steel)
  for (let j = 0; j <= 20; j++) f.box(-13.3 + j * 2.93, 9.62, 5.05, 0.223, 0.72, 10.56, red)
  f.box(16, 9.64, 15.61, 59, 0.81, 0.33, 0xb7a69a)
  f.box(16, 10.69, 4.22, 58.67, 2.75, 0.21, 0x9c5141)
  // Luminous tubing, including the descending strokes of the Tripostal wordmark.
  const strokes = [
    '0010 5051',
    '0100101505 0511',
    '5051',
    '01001015 1505',
    '0001111000',
    '100005151101',
    '0010 5051',
    '01001011 0515',
    '000111',
  ]
  const pathPoints = (code) =>
    code.match(/../g).map((p) => [p[0] === '5' ? 0.5 : +p[0], p[1] === '5' ? 0.5 : +p[1]])
  for (let i = 0; i < 9; i++) {
    const x = 14.9 + i * 3.16
    for (let code of strokes[i].split(' ')) {
      const pts = pathPoints(code)
      for (let j = 1; j < pts.length; j++) {
        const p = ([u, v]) => [x + u * 2.03, 15.22 - v * 3.45, 10.08]
        beam(f, p(pts[j - 1]), p(pts[j]), 0.196, white)
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = 19.64 + j * 2.26,
      y = 10.07 - j * 1.52
    f.box(x, 10.082, y, 0.167, 0.157, 1.61, white)
    f.box(x - 0.789, 10.082, y, 1.69, 0.157, 0.173, white)
  }
  f.box(-19.17, 10.7, 0, 11.62, 4.21, 18.05, steel, PANEL)
  f.box(-19.17, 10.83, 15.41, 12.53, 5.16, 3.66, steel, PANEL)
  for (let j = 0; j < 2; j++) {
    const x = -13.3 + j * 11.86,
      y = 10.72 - j * 5.36
    f.box(x + 1.04, 11.64, y, 3.21, 2.28, 0.21, silver)
    for (let h of [0.43, 1.11]) f.box(x + 1.04, 12.62, y + h, 3.22, 0.07, 0.064, silver)
    stairs(f, x + 2.45, y - 5.36, 11.64, 32)
    for (let s of sides) f.box(x + 1.04, 11.63 + s * 0.91, 0, 0.17, 0.17, y + 1.09, steel)
  }
  for (let y of [1.27, 5.54, 10.52]) f.face(-50, 9.43, y, 48.18, 4.11, glass, CURTAIN, 0, 0, 32, 3)
  for (let j = 0; j <= 29; j++) f.box(-74 + j * 1.66, 9.63, 1.19, 0.26, 0.47, 13.68, silver)
  f.box(-50, 9.67, 14.97, 48.56, 0.96, 0.77, iron)
  f.box(31, 12.04, 3.41, 16.65, 4.41, 0.22, iron)
  for (let j = 0; j < 12; j++) f.box(23 + j * 1.45, 12.12, 3.38, 0.055, 4.41, 0.067, white)
  travellers(f.shift(34, 13.46), 13, 19.21, 2.8, 527, 0.14, false)
}

// The projecting corner is a soffit above the square. Only the upper edge
// reaches the tip of the triangular roof. The ground-floor wall turns inland.
export function flandresEntrance(b, mall) {
  const A = mall.p(-48, 0, -15),
    B = mall.p(-12, 0, -71),
    C = mall.p(-23, 0, -4)
  const g = new Frame(b, A[0], A[2], Math.atan2(A[2] - B[2], A[0] - B[0]))
  const length = Math.hypot(A[0] - B[0], A[2] - B[2])
  const x = (C[0] - A[0]) * g.c + (C[2] - A[2]) * g.s,
    z = (C[2] - A[2]) * g.c - (C[0] - A[0]) * g.s
  const h = 22.36
  g.box(-length / 2, -12.06, h, length, 24.12, 1.66, 0x777c7e, PANEL)
  for (let j = 0; j < 22; j++) g.box((-j * length) / 22, -12, h - 0.042, 0.058, 24, 0.068, iron)
  for (let j = 0; j < 6; j++) g.box(-length / 2, -j * 4, h - 0.064, length, 0.034, 0.068, steel)
  for (let j = 0; j <= 14; j++)
    for (let k of [-5, -16]) g.round(-2 - 4.28 * j, k, h - 0.116, 0.143, 0.071, white, 0.127, 8)
  const edge = (a, c) => {
    const w = Math.hypot(c[0] - a[0], c[1] - a[1]),
      t = g.shift((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, Math.atan2(c[1] - a[1], c[0] - a[0]))
    t.box(0, 0, h, w, 0.35, 2.49, 0xd4d6d5, PANEL)
    for (let y of [h + 0.09, h + 1.15, h + 2.27]) t.box(0, 0, y, w, 0.404, 0.09, y > 24 ? red : silver)
    for (let i = 0; i < w; i += 2.26) {
      t.box(i - w / 2, 0, h, 0.06, 0.42, 2.52, steel)
      beam(t, [i - w / 2, 24.72, -0.25], [i - w / 2, 26.01, 1.28], 0.072, iron)
    }
    for (let i = 0; i <= 6; i++) t.box(0, -0.22 + 0.25 * i, 24.72 + 0.21 * i, w, 0.095, 0.08, iron)
  }
  edge([-length, 0], [0, 0])
  edge([0, 0], [x, z])
  const shell = [
    [-length, -1],
    [-length, -15],
    [-56, -21],
    [-45, -23],
    [-41, -19],
    [-38, -13],
    [-35, -9.69],
    [-30, -8.02],
    [x * 0.44, -7.95],
    [x, z],
  ]
  for (let i = 1; i < shell.length; i++) {
    const [a, c] = shell[i - 1],
      [u, v] = shell[i],
      w = Math.hypot(u - a, v - c)
    const t = g.shift((a + u) / 2, (c + v) / 2, Math.atan2(v - c, u - a))
    const n = Math.max(1, Math.round(w / 2.04))
    t.face(0, 0, 0, w, h + 0.4, 0xcbdfea, CURTAIN, 0, 0, n, 12)
    for (let j = 0; j < n; j++) t.box(w * (j / n - 0.5), 0.086, 0, 0.088, 0.166, h, iron)
    for (let j = 1; j < 12; j++) t.box(0, 0.052, (j * h) / 12, w, 0.17, 0.084, steel)
    t.box(0, 0.23, 3.67, w, 0.58, 1.69, 0xd0d2d0, PANEL)
    for (let j = 0; j < Math.ceil(w / 6); j++) {
      const d = w / Math.ceil(w / 6)
      print(t, RETAIL, [630, 6, 1250, 288], 0.07, 3.62, (j + 0.5) * d - w / 2, d, 0.135)
      t.box((j + 0.5) * d - w / 2, 0.201, 0, 0.116, 0.291, 3.72, iron)
    }
    if (i === 8 || i === 9) {
      fascia(t, 'newYorker', 1, 0.55, 3.84, 7.8, 1.26)
      if (i === 9) {
        sign(t, 4, 0, 0.26, 12.84, 16.01, 3.67)
        fascia(t, 'centre', 0, 0.262, 10.94, 12.01, 1.17)
      } else sign(t, 4, 1.03, 0.27, 13.18, 21.58, 5.16)
    }
    if (i === 3) {
      t.box(0, 0.38, 0, w, 0.93, 5.31, iron)
      t.face(0, 0.91, 0.05, w - 0.56, 4.92, glass, CURTAIN, 0, 0, 7, 2)
      t.box(0, 1.51, 5.2, w + 1.16, 3.49, 0.45, silver)
      fascia(t, 'centre', 0, 0.26, 6.02, 9.52, 1.31)
    }
  }
  // At the hotel end the Corbusier elevation steps out over the access passage.
  g.box(-length + 1, -8, 0, 2.09, 16, h, glass, CURTAIN)
  g.box(-length + 2.31, -11, 6.2, 1.06, 7.03, 15.94, 0xb92c2a, PANEL)
  for (let j = 0; j <= 9; j++) {
    g.box(-length - 9.46, 1.81, 12.06 + j * 2.87, 14.7, 3.48, 0.24, steel)
    for (let k = 0; k < 4; k++)
      g.box(-length - 9.46, 3.51, 12.12 + j * 2.87 + k * 0.302, 14.7, 0.093, 0.091, k === 0 ? red : iron)
    beam(g, [-length - 16, 12.12 + j * 2.87, 2.17], [-length - 4, 14.97 + j * 2.87, 2.17], 0.281, red, 1.76)
  }
  for (let u of [-16, -9, -3]) g.box(-length + u, 3.24, 11, 0.23, 0.61, 30.54, iron)
  travellers(g.shift(-37, -3), 28, 29, 10.33, 844, 0.104, false)
}

// Low glass bus shelters and the sawtooth steel edges of the métro stairwells.
export function shelter(g, w, destination = 'flandres') {
  g.box(0, 0, 0.08, w, 1.66, 0.17, iron)
  for (let s of sides) {
    g.box(s * (w / 2 - 0.18), 0, 0.09, 0.15, 1.52, 2.71, steel)
    g.box(0, s * 0.75, 2.59, w, 0.16, 0.18, silver)
  }
  for (let j = 0; j < w; j += 2.4) g.box(j - w / 2, -0.71, 0.07, 0.097, 0.19, 2.69, iron)
  g.box(0, -0.45, 0.35, w * 0.83, 0.52, 0.19, steel)
  g.box(0, 0, 2.77, w + 0.45, 2.13, 0.24, 0x9ca9b4, ROOFLIGHT)
  g.box(0, 0.88, 2.42, 4, 0.11, 0.59, iron)
  fascia(g, destination, 0, 0.956, 2.47, 3.9, 0.46)
}
function entrance(g) {
  g.box(0, 0, 0.091, 3.59, 8.56, 0.16, black)
  for (let i = 0; i < 12; i++) tile(g, 0, 3.91 - i * 0.39, 0.27, 3.46, 0.37, 0x6c6b68 - i * 0x070707, FLAGS)
  for (let s of sides) {
    g.box(1.83 * s, 0, 0.08, 0.22, 8.82, 0.52, steel)
    for (let y of [0.69, 1.04, 1.31]) g.box(1.81 * s, 0, y, 0.07, 8.78, 0.07, silver)
    for (let i = -3; i <= 3; i++) g.box(1.81 * s, i * 1.39, 0.36, 0.092, 0.11, 1.03, iron)
  }
  g.box(0, -4.39, 0.09, 3.73, 0.28, 1.31, steel)
  const t = g.shift(-2.22, 3.66)
  t.box(0, 0, 0.09, 0.22, 0.21, 4.4, silver)
  for (const s of sides) {
    const m = t.shift(0, 0, s === 1 ? 0 : pi)
    m.box(0, 0, 3.19, 1.35, 0.34, 1.34, 0xca2124)
    fascia(m, 'metro', 0, 0.192, 3.28, 1.19, 1.14)
  }
}
function crossing(g, x, w = 6) {
  for (let j = -w; j <= w; j++) tile(g, x, j * 0.69, 0.247, 3.84, 0.336, 0xe1dbcd, FLAGS)
}
function tree(g, x, z, h, r) {
  const [a, , c] = g.p(x, 0, z)
  g.b.tree(a, c, h, r)
}
export function avenue(b) {
  const f = new Frame(b, 656, 57, 0.378),
    r = rng(342)
  tile(f, 29, -26, 0.071, 254, 35, 0xb2a99c, FLAGS)
  for (let s of sides) {
    const g = f.shift(0, -24 + s * 5.01)
    tile(g, 41, 0, 0.109, 231, 7.61, 0x585657, ROAD)
    for (let j = -73; j < 155; j += 5.6) tile(g, j, 0, 0.122, 2.58, 0.107, 0xd6cec1, FLAGS)
    for (let k of sides) tile(g, 41, k * 3.81, 0.14, 231, 0.26, 0xbcbcb9, FLAGS)
    for (let j = 0; j < 13; j++) lamp(f, -68 + j * 17, -24 + s * 9.2, 0.1, 7.1)
  }
  tile(f, 42, -24, 0.141, 229, 2.21, 0x867f73, SETTS)
  for (let x = -64; x < 144; x += 12) {
    f.box(x, -24, 0.142, 8, 1.76, 0.43, 0x938e83)
    tile(f, x, -24, 0.58, 7.5, 1.48, 0x66543a, SOIL)
    for (let j = 0; j < 9; j++)
      f.box(x - 3.13 + 0.78 * j, -24, 0.58, 0.93, 1.35, 0.39 + 0.36 * r(), 0x596331, 0, 0.66, 0.91)
  }
  // Hairpin at the station end of Avenue Willy Brandt.
  const loop = path(b, [
    [594, 11],
    [583, 7],
    [577, 5],
    [573, 1],
    [572, -5],
    [575, -12],
    [579, -15],
    [584, -15],
    [590, -11],
    [596, -4],
    [603, 2],
    [610, 5],
    [626, 11],
    [639, 19],
  ])
  loop.band(-3.73, 3.73, 0.161, 0x625e5c, ROAD)
  for (let s of sides) loop.band(3.74 * s, 3.99 * s, 0.17, stone, FLAGS)
  for (let x of [-55, 27, 104]) crossing(f.shift(0, -24), x, 12)
  for (let x = -78; x < 51; x += 2.51) f.round(x, -14.79, 0.08, 0.077, 0.88, steel, 0.061, 7)
  for (let x of [-51, 18, 68]) {
    for (let i = 0; i < 6; i++) f.round(x + i * 2, -35.03, 0.08, 0.143, 1.29, silver, 0.12, 8)
    travellers(f.shift(x, -35), 6, 12.76, 3.33, 113 + x, 0.11, false)
  }
  const tri = f.shift(-50, -14.14, pi)
  tri.box(0, 0, 0.09, 1.32, 0.29, 5.68, red)
  fascia(tri, 'tri', 0, 0.167, 0.69, 0.79, 4.59, true)
  tree(f, -83.5, -12.8, 5.9, r)
  tree(f, 11, -12.34, 7.78, r)
  // Ground-level glazing and the red-edged canopy along the south edge of the mall.
  const mall = new Frame(b, 613, -6, 0.376)
  for (let j = 0; j < 5; j++) {
    const t = mall.shift(28 + j * 61, 0)
    t.box(0, 2.16, 11.6, 56.5, 4.62, 0.52, silver, PANEL)
    t.box(0, 4.49, 11.58, 56.6, 0.16, 0.52, 0xc82728)
    for (let i = -4; i <= 4; i++) {
      let x = i * 6.24
      t.box(x, 0.655, 0, 6.19, 1.38, 4.31, iron)
      print(t, RETAIL, i % 2 ? [2, 296, 623, 548] : [629, 3, 1250, 286], 0.19, 3.73, x, 6.01, 1.37)
      t.box(x - 3.03, 1.24, 0, 0.29, 0.69, 5.12, silver)
      beam(t, [x, 9.5, 0.88], [x, 11.74, 4.26], 0.086, steel)
    }
  }
}

export function bus(f, destination = 'flandres') {
  f.box(0, 0, 0.394, 12.03, 2.52, 2.61, 0xd6d5ce, PANEL)
  f.box(0, 0, 3, 10.02, 2.38, 0.33, steel, PANEL)
  f.box(0, 0, 3.32, 4.27, 1.87, 0.28, iron)
  for (let s of sides) {
    const g = f.shift(0, s * 1.265, s === 1 ? 0 : pi)
    g.face(0, 0.016, 1.09, 11.97, 1.69, 0x42515c, CURTAIN, 0, 0, 9, 1)
    g.box(0, 0.021, 0.42, 11.97, 0.063, 0.43, red)
    for (let x of [-3.77, 3.77]) {
      for (let [r, z, c] of [
        [0.498, 0.093, black],
        [0.273, 0.123, silver],
        [0.104, 0.14, iron],
      ]) {
        const p = (i, d) => g.p(x + Math.sin((i * pi) / 10) * d, 0.647 + Math.cos((i * pi) / 10) * d, z)
        for (let i = 0; i < 20; i++) g.b.tri(p(i, r), p(i + 1, r), p(i, 0), c)
      }
    }
    for (let x of [-1.63, 4.96]) {
      g.box(x, 0.071, 0.31, 1.27, 0.069, 2.51, black)
      g.face(x, 0.12, 0.48, 1.16, 2.25, 0x536870, CURTAIN, 0, 0, 2, 1)
    }
    fascia(g, 'il', 1, 0.108, 0.51, 1.56, 0.47)
    const front = f.shift(6.064 * s, 0, (-s * pi) / 2)
    front.box(0, 0, 0.369, 2.48, 0.12, 2.56, red)
    front.face(0, 0.078, 0.949, 2.44, 1.97, 0x354555, CURTAIN, 0, 0, 1, 1)
    for (let k of sides) front.face(0.824 * k, 0.1, 0.53, 0.35, 0.181, white)
    front.box(0, 0.14, 2.52, 2.37, 0.061, 0.37, black)
    fascia(front, destination, 0, 0.19, 2.57, 2.19, 0.27)
  }
}

function avenueRoad(b, axis, r, y, col = 0x656260) {
  const { band, along } = path(b, axis)
  band(-r, r, y, col, ROAD)
  for (let s of sides) band(s * r, s * (r + 0.24), y + 0.013, stone, SETTS)
  along((f, d) => {
    for (let x = 3; x < d - 1.5; x += 5.31) tile(f, x, 0, y + 0.017, 2.22, 0.119, 0xd6cfc0, FLAGS)
  })
}

export function buisses(b) {
  const f = new Frame(b, 498, -4, -0.657),
    r = rng(1030)
  tile(f, 0, 0, 0.018, 163, 95, 0xb2aa9c, FLAGS)
  const plaza = new Frame(b, 429, 66, 0.18)
  tile(plaza, 0, 0, 0.013, 99, 141, 0xbaafa2, SETTS)
  tile(new Frame(b, 562, -32, -0.598), 0, -2, 0.028, 143, 86, 0xbab3aa, FLAGS)
  tile(new Frame(b, 584, 5, 0.39), 0, 0, 0.032, 69, 74, 0xb3a799, FLAGS)
  for (let i = -9; i <= 9; i++) tile(f, i * 7.85, 11, 0.037, 0.19, 50, 0x938e8a, SETTS)
  for (let j = -7; j <= 7; j++) tile(plaza, 8, j * 6.81, 0.029, 27, 0.22, 0xe4d5c2, FLAGS)
  avenueRoad(
    b,
    [
      [384, 52],
      [420, 59],
      [421, 78],
      [424, 94],
      [437, 117],
      [457, 138],
      [486, 163],
    ],
    4.68,
    0.073,
  )
  avenueRoad(
    b,
    [
      [421, 59],
      [425, 46],
      [435, 33],
      [448, 22],
      [460, 17],
    ],
    3.62,
    0.092,
  )
  parvis(f, r)
  avenueRoad(
    b,
    [
      [460, 17],
      [443, -1],
      [414, -32],
      [409, -37],
      [376, -57],
      [319, -91],
    ],
    2.39,
    0.087,
  )
  avenueRoad(
    b,
    [
      [435, 33],
      [415, 11],
      [391, -13],
    ],
    2.84,
    0.095,
  )
  // Le Corbusier bus bays with glass shelters and wide pedestrian crossings.
  for (let g of [plaza.shift(-7, 0, pi / 2)]) {
    for (let x of [-11, 11]) crossing(g, x)
  }
  shelter(f.shift(23, 9.62), 11.78)
  shelter(f.shift(-11, 9.62), 12.14)
  bus(f.shift(32, 5.27, pi))
  bus(f.shift(-9, -5.24))
  entrance(f.shift(-4, 16, pi / 2))
  entrance(new Frame(b, 397, 64, pi / 2 + 0.18))
  entrance(new Frame(b, 432, 101, 2.74))
  entrance(new Frame(b, 565, -28, -0.58))
  for (let i = 0; i < 28; i++) f.round(i * 2.56 - 23, 8.51, 0.09, 0.092, 1.01, steel, 0.082, 8)
  for (let [x, z] of [
    [450, 28],
    [464, 24],
    [481, 28],
    [505, 35],
    [522, 30],
    [535, 24],
    [541, 14],
    [544, 4],
    [452, 12],
    [405, 42],
  ]) {
    const g = new Frame(b, x, z, 0.18)
    tile(g, 0, 0, 0.062, 3.1, 2.43, 0x76624d, SOIL)
    tree(g, 0, 0, 7.32 + r() * 3.72, r)
    g.box(0, 1.46, 0.12, 3.47, 0.61, 0.41, steel)
    g.box(0, 1.46, 0.53, 3.47, 0.61, 0.12, 0x957350)
  }
  for (let [x, z] of [
    [551, -12],
    [572, -22],
    [483, 18],
    [500, 21],
    [467, 3],
    [427, 39],
    [432, 72],
    [401, 79],
    [404, 32],
  ])
    lamp(new Frame(b), x, z, 0.06, 9.5)
  for (let x of [554, 585]) {
    const g = new Frame(b, x, -20, 0.71)
    g.round(0, 0, 0.029, 1.29, 1.48, red, 1.78, 18)
    for (let i = 0; i < 40; i++)
      beam(g, [0, 1.46, 0], [r() * 2.98 - 1.49, 2 + r() * 1.12, r() * 2.98 - 1.49], 0.094, 0x778146)
  }
  travellers(f.shift(3, 12.7), 17, 61, 5.9, 338, 0.09)
  travellers(f.shift(49, 16), 19, 23, 17, 643, 0.092)
}

// Axes in metres along Le Corbusier, increasing east toward the bridge.
// The southern edge ends at a pedestrian forecourt above the Brandt turnaround.
function parvis(f, random) {
  const patch = (points, y, col, material) =>
    plaza(
      f.b,
      points.map(([x, z]) => {
        const [u, , v] = f.p(x, 0, z)
        return [u, v]
      }),
      f.a,
      y,
      col,
      material,
    )
  const asphalt = 0x58585a,
    paint = 0xeae8e0
  tile(f, 0, -10, 0.081, 118, 14.2, 0xbab2a8, FLAGS)
  // Flared mouth at Rue des Buisses, bus platforms and north turn to Canonniers.
  patch(
    [
      [-52, -10.6],
      [-45, -10.3],
      [-43, -17],
      [-39.2, -17],
      [-39.4, -12],
      [-35.5, -8.46],
      [52.6, -8.46],
      [59.8, -9.82],
      [65.2, -15.36],
      [67.69, -20.3],
      [76.43, -19.04],
      [76.24, -15.39],
      [78, -12.59],
      [83.42, -11.84],
      [82.8, 0.93],
      [79.86, 1.23],
      [76.58, 3.56],
      [74.82, 6.48],
      [73.31, 7.76],
      [-24.5, 7.76],
      [-28, 7.27],
      [-32.5, 4.46],
      [-37.4, -0.89],
      [-42.4, -2.64],
      [-53, -3.7],
    ],
    0.123,
    asphalt,
    ROAD,
  )
  // Join the bridge deck on its actual bearing.
  const bridge = new Frame(f.b, 560, -59, -0.608)
  tile(bridge, -1.1, 0, 0.137, 2.49, 12.38, asphalt, ROAD)
  const end = new Frame(f.b, 548, -55, -2.047)
  tile(end, 8.66, 0, 0.128, 8.94, 8.92, asphalt, ROAD)
  for (let j = -5; j <= 5; j++) tile(end, 6.49, j * 0.771, 0.16, 3.66, 0.402, paint, FLAGS)
  for (let j = -6; j <= 6; j++) tile(bridge, -2.41, j * 0.882, 0.162, 3.24, 0.458, paint, FLAGS)
  for (let x of [-49, -28.15, 53.56]) {
    const start = x === -49 ? -10.27 : -8.27
    for (let z = start + 0.4; z < (x === -49 ? -3.8 : 7.7); z += 0.89) {
      if (x !== -49 && z > -3 && z < -0.18) continue
      tile(f, x, z, 0.151, 3.81, 0.46, paint, FLAGS)
    }
  }
  for (let j = -2; j <= 2; j++) tile(f, -41.3 + j * 0.81, -14.63, 0.152, 0.39, 3.09, paint, FLAGS)
  for (let [x, z, a, n, m] of [
    [60, -6.09, 0, 8, 9],
    [67, 5.41, 0, 25, 5],
  ]) {
    const g = f.shift(x, z, a)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++)
        if ((i + j) % 2 === 0)
          tile(
            g,
            (i - (n - 1) * 0.5) * 0.621,
            (j - (m - 1) * 0.5) * 0.621,
            0.158,
            0.603,
            0.603,
            0xd6d2c9,
            FLAGS,
          )
  }
  // Flush refuge through both crossings, then a narrow raised stone separator.
  tile(f, 12.6, -1.67, 0.142, 87.1, 2.77, 0x958b80, SETTS)
  tile(f, 12.6, -1.67, 0.158, 76.14, 2.66, 0xb2a89b, FLAGS)
  for (let s of sides) f.box(12.6, -1.67 + s * 1.33, 0.123, 76.33, 0.186, 0.107, stone)
  for (let z of [-8.33, 7.74]) f.box(12, z, 0.122, 81.47, 0.22, 0.102, stone)
  for (let x = -24.1; x < 50; x += 5.1) {
    tile(f, x, 3.47, 0.156, 2.01, 0.103, paint, FLAGS)
    tile(f, x, -7.09, 0.156, 2.88, 0.129, paint, FLAGS)
  }
  for (let x = -24; x < 45; x += 3.27) tile(f, x, 6.68, 0.155, 1.65, 0.1, 0xe4c672)
  for (let x = -16.5; x < 39; x += 7.18) {
    tile(f, x, -12.67, 0.088, 6.96, 2.32, 0x6a6352, SOIL)
    tree(f, x, -12.67, 6.37 + random() * 2.85, random)
    for (let s of sides) f.box(x, -12.67 + s * 1.14, 0.085, 7.179, 0.148, 0.159, stone)
  }
  for (let [x, z, a] of [
    [48, -8.92, 0],
    [55, 8.31, pi],
    [78, 2.13, 0],
    [64, -18, pi / 2],
    [77.6, -16.63, pi / 2],
    [-31, -9, 0],
  ]) {
    const g = f.shift(x, z, a)
    g.round(0, 0, 0.09, 0.103, 4.53, steel, 0.086, 8)
    g.box(0, 0.09, 3.19, 0.431, 0.308, 1.223, black)
    for (let j = 0; j < 3; j++)
      g.box(0, 0.271, 3.24 + j * 0.396, 0.236, 0.033, 0.241, [0x116b4e, 0x5b371c, 0xcd3327][j])
  }
  for (let x = 55; x <= 76; x += 2.26) f.round(x, 8.87, 0.079, 0.09, 0.978, steel, 0.074, 8)
  tile(f, 65.6, 22.54, 0.062, 24.6, 28.94, 0xbdb7ab, FLAGS)
  for (let j = 0; j < 4; j++) tile(f, 55.6 + j * 6.16, 22.54, 0.067, 0.196, 28.96, 0x928982, SETTS)
  travellers(f.shift(65, 20), 22, 20, 19, 414, 0.071, false)
}
