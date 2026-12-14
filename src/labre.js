import { Frame, BRICK, SLATE, FLAGS, SETTS, PANE, beam, tint } from './geometry.js'
import { archHead, sash } from './stonework.js'
import { fascia } from './signs.js'
import { tile, plaza } from './paving.js'
import { bench } from './promenades.js'

const brick = 0xa6533d,
  burnt = 0x86402e,
  trim = 0xb36649,
  grey = 0x696969,
  iron = 0x363a3d,
  slate = 0x40444c,
  lead = 0x74767b,
  glass = 0x353c41,
  gold = 0xc39955,
  sides = [-1, 1]

function belfry(f) {
  f.box(0, 0, 13.43, 3.445, 3.445, 3.24, slate, SLATE)
  f.box(0, 0, 16.67, 3.495, 3.495, 2.651, 0x20242a)
  for (const y of [16.51, 19.28, 19.53, 20.71]) {
    const w = y < 17 ? 3.71 : y < 20 ? 4.087 : 3.55
    f.box(0, 0, y, w, w, 0.156, lead)
    f.box(0, 0, y + 0.156, w, w, 0.11, slate, w - 0.32, w - 0.32)
  }
  f.box(0, 0, 19.59, 3.12, 3.12, 1.13, iron)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (Math.PI * j) / 2)
    for (let i = 0; i < 9; i++) g.box(0, 1.756, 16.805 + i * 0.274, 3.4, 0.27, 0.112, lead, 3.36, 0.11)
    for (const s of sides) {
      g.box(s * 1.533, 1.753, 16.61, 0.244, 0.326, 2.742, lead)
      g.box(s * 1.178, 1.763, 16.78, 0.087, 0.091, 2.43, grey)
      beam(g, [s * 1.532, 18.583, 1.844], [s * 0.792, 19.274, 1.844], 0.144, lead)
      beam(g, [s * 1.651, 20.85, 1.629], [s * 0.11, 24.901, 0.112], 0.059, lead)
      beam(g, [s * 0.959, 20.742, 1.704], [0, 21.548, 1.325], 0.101, lead)
    }
    for (let i = 0; i < 4; i++) g.box(0, 1.58, 19.786 + i * 0.216, 3.04, 0.108, 0.085, lead)
    g.b.tri(g.p(-0.96, 20.794, 1.691), g.p(0.96, 20.794, 1.691), g.p(0, 21.549, 1.325), iron)
  }
  f.box(0, 0, 20.893, 3.389, 3.389, 4.142, slate, SLATE, 0.129, 0.129)
  f.round(0, 0, 25.021, 0.159, 0.247, gold, 0.149, 12)
  f.box(0, 0, 25.234, 0.092, 0.097, 1.044, gold)
  f.box(0, 0, 25.858, 0.628, 0.102, 0.086, gold)
}

function oculus(f) {
  const y = 9.52,
    r = 1.327
  for (let j = 0; j < 44; j++) {
    const pt = (i, r, z) => f.p(r * Math.cos((i * Math.PI) / 22), y + r * Math.sin((i * Math.PI) / 22), z)
    f.b.tri(f.p(0, y, 0.151), pt(j, r, 0.151), pt(j + 1, r, 0.151), glass, PANE)
    for (const [a, b, z, col] of [
      [r, r + 0.12, 0.187, iron],
      [r + 0.12, r + 0.47, 0.215, trim],
      [r + 0.47, r + 0.57, 0.253, burnt],
    ])
      f.b.quad(pt(j, a, z), pt(j, b, z), pt(j + 1, b, z), pt(j + 1, a, z), tint(col, j % 2 ? 0.926 : 1))
  }
  for (let j = 0; j < 12; j++) {
    const a = (Math.PI * j) / 6
    const p = (theta) => [0.48 * Math.cos(theta), y + 0.48 * Math.sin(theta), 0.223]
    beam(f, p(a), p(a + Math.PI / 6), 0.044, lead)
    beam(f, p(a), [r * Math.cos(a), y + r * Math.sin(a), 0.223], 0.046, lead)
  }
}

// Local +Z looks across the church forecourt towards Rue Jules Guesde.
// The side on Rue de Colmar has seven narrow windows and a blind panel.
export function labre(b) {
  const f = new Frame(b, -800.15, 1850.15, 2.3),
    w = 18.46,
    d = 28.75,
    h = 11.32
  f.box(0, -d / 2, 0.09, w, d, h - 0.09, brick, BRICK)
  f.box(0, -d / 2, 0.118, w + 0.24, d + 0.24, 0.479, grey)
  for (const end of [f, f.shift(0, -d, Math.PI)]) {
    end.b.tri(
      end.p(-w / 2, h, 0),
      end.p(w / 2, h, 0),
      end.p(0, 15.55, 0),
      brick,
      BRICK,
      [0, 0],
      [w / 5, 0],
      [w / 10, 0.85],
    )
    for (const s of sides) {
      beam(end, [s * (w / 2 + 0.241), h + 0.055, 0.084], [0, 15.744, 0.084], 0.194, lead, 0.396)
      beam(end, [s * (w / 2 - 0.118), h - 0.191, 0.058], [0, 15.291, 0.058], 0.216, burnt, 0.253)
      for (let i = 0; i < 19; i++)
        end.box(s * (0.29 + i * 0.469), 0.082, 14.832 - i * 0.214, 0.217, 0.221, 0.337, trim)
    }
  }
  f.box(0, -d / 2, h, w + 0.532, d + 0.49, 4.38, slate, SLATE, 0.121, d + 0.49)
  f.box(0, -d / 2, 15.66, 0.17, d + 0.634, 0.165, lead)
  for (const s of sides) {
    const side = f.shift((s * w) / 2, -d / 2, (-s * Math.PI) / 2)
    for (let j = 0; j < 7; j++) {
      const x = s * (-10.47 + 3.422 * j)
      side.face(x, 0.03, 3.31, 1.72, 5.99, burnt)
      sash(side, x, 0.048, 3.465, 1.344, 5.638, glass, iron, 3, 9)
      archHead(side, x, 0.044, 9.097, 0.676, 0.147, 0.194, burnt, glass, 0.071, 11)
      side.box(x, 0.076, 3.34, 1.593, 0.259, 0.131, grey)
    }
    for (const x of [-14.19, -7.02, 6.65, 14.12]) {
      side.box(x, 0.094, 0.399, 0.348, 0.223, h - 0.41, brick, BRICK)
      side.round(x + 0.194, 0.241, 0.34, 0.062, h - 0.335, iron, 0.061, 8)
    }
    side.box(0, 0.123, h - 0.364, d + 0.199, 0.341, 0.246, burnt)
    for (let j = 0; j < 58; j++) side.box(-14 + j * 0.492, 0.134, h - 0.59, 0.207, 0.31, 0.245, trim)
    side.box(0, 0.197, h - 0.118, d + 0.543, 0.441, 0.163, iron)
    const ret = f.shift(s * 6.331, 0)
    ret.box(0, 0, 0.217, 0.926, 0.917, 12.366, brick, BRICK)
    ret.box(0, 0, 12.57, 1.172, 1.195, 0.207, burnt)
    f.box(s * 5.355, 0.119, 0.372, 0.327, 0.314, 7.74, trim, BRICK)
    f.box(s * 2.157, 0.389, 0.21, 0.562, 0.862, 4.15, brick, BRICK)
    f.box(s * 2.157, 0.392, 4.143, 0.726, 0.979, 0.186, burnt)
    f.box(s * 3.613, 0.122, 3.116, 0.87, 0.235, 1.648, burnt)
    archHead(f, s * 3.613, 0.149, 4.751, 0.371, 0.491, 0.115, trim, iron, 0.135, 13)
    sash(f, s * 3.613, 0.258, 3.227, 0.665, 1.531, glass, iron, 2, 4)
  }
  for (const [r, z, c] of [
    [5.18, 0.088, trim],
    [4.87, 0.137, burnt],
    [4.57, 0.177, trim],
  ])
    archHead(f, 0, z, 8.18, r, r, 0.202, c, null, 0.173, 43)
  oculus(f)
  archHead(f, 0, 0.339, 4.013, 1.914, 1.898, 0.387, brick, iron, 0.51, 31)
  archHead(f, 0, 0.629, 4.013, 1.753, 1.723, 0.19, burnt, glass, 0.157, 27)
  for (const s of sides) {
    f.box(s * 0.853, 0.565, 0.26, 1.676, 0.204, 3.8, 0x4a5257)
    for (let j = 0; j < 10; j++) f.face(s * (0.103 + j * 0.165), 0.674, 0.287, 0.023, 3.646, 0x303639)
    f.box(s * 0.187, 0.73, 1.475, 0.057, 0.12, 0.616, lead)
    beam(f, [s * 2.657, 5.061, 0.673], [0, 6.741, 0.673], 0.165, slate, 0.785)
  }
  f.box(0, 0.377, 6.861, 3.519, 0.25, 0.481, burnt)
  fascia(f, 'labre', 0, 0.534, 6.923, 3.29, 0.342)
  belfry(f.shift(0, -1.971))
  plaza(
    b,
    [
      [-806.4, 1857.2],
      [-820.6, 1844.6],
      [-813.1, 1830.8],
      [-794, 1843.1],
    ],
    -0.728,
    0.188,
    0xb49982,
    SETTS,
  )
  for (let j = 0; j < 3; j++)
    tile(f, 0, 1.713 - j * 0.361, 0.209 + j * 0.058, 5.83 - j * 0.21, 2.147 - j * 0.454, 0xb6a89b, FLAGS)
  for (const x of [-7.21, -5.83, -4.45, -3.07, 3.07, 4.45, 5.83, 7.21])
    f.round(x, 9.04, 0.171, 0.079, 0.911, iron, 0.072, 8)
  const [x, , z] = f.p(-4.968, 0, 6.24)
  b.tree(x, z, 8.83, () => 0.413)
  bench(f.shift(-4.92, 4.12))
  f.box(6.97, 3.281, 0.192, 2.41, 4.78, 0.317, grey)
  for (let j = 0; j < 5; j++) f.round(7.03, 1.39 + j * 0.918, 0.448, 0.82, 0.758, 0x4e6a35, 0.69, 9)
}
