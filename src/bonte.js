// Rue Bonte-Pollet at Rue de la Bassée. Local X follows the row towards the corner.
import { Frame, BRICK, SLATE, LIMESTONE, SOIL, SETTS, CURTAIN, beam, rng } from './geometry.js'
import { rails, dormer, roof } from './downtown.js'
import { plaque } from './streetsWest.js'
import { tree } from './promenades.js'
import { tile } from './paving.js'

const pi = Math.PI,
  ashlar = 0xede2cc,
  ivory = 0xf5ebdc,
  slate = 0x9396a1,
  iron = 0x33363b,
  brick = 0xa25e3b,
  ochre = 0xc98854,
  blue = 0x4f5a68,
  sides = [-1, 1]

function opening(f, x, y, w, h, { rise = 0.56, door = false, stone = false, panes = 2 } = {}) {
  const spring = y + h - rise,
    trim = stone ? ashlar : ochre
  const radius = w / 2,
    frame = door ? iron : ivory
  const p = (a, r, d) => f.p(x + Math.cos(a) * r, spring + Math.sin(a) * (rise + r - radius), d)
  const center = f.p(x, spring, 0.091)
  f.face(x, 0.092, y, w, h - rise, door ? 0x292c31 : 0x546475, CURTAIN, 0, 0, 1, 1)
  if (rise) {
    for (let i = 0; i < 17; i++) {
      const a = (pi * i) / 17,
        b = (pi * (i + 1)) / 17
      f.b.tri(center, p(a, radius, 0.091), p(b, radius, 0.091), 0x363739)
      for (let [offset, span, depth, color] of [
        [-0.04, 0.084, 0.11, frame],
        [0.044, 0.187, 0.128, stone ? ashlar : i % 2 ? brick : ochre],
        [0.23, 0.045, 0.152, trim],
      ]) {
        const r = radius + offset
        f.b.quad(p(a, r, depth), p(b, r, depth), p(b, r + span, depth), p(a, r + span, depth), color)
      }
    }
  }
  for (let s of sides) {
    f.box(x + s * radius, 0.1, y, 0.088, 0.138, h - rise, frame)
    f.box(x + s * (radius + 0.13), 0.056, y, 0.176, 0.211, h - rise, stone ? ashlar : brick)
    if (stone) f.box(x + s * (radius + 0.136), 0.21, spring - 0.145, 0.376, 0.41, 0.214, ivory)
  }
  if (!rise) f.box(x, 0.131, y + h, w + 0.42, 0.27, 0.126, trim)
  f.box(x, 0.171, y - 0.154, w + 0.44, 0.439, 0.159, ashlar)
  if (stone) f.box(x, 0.176, y + h - 0.091, 0.189, 0.326, 0.431, ivory, 0, 0.338, 0.367)
  if (door) {
    f.box(x, 0.165, y, w, 0.136, h - rise - 0.184, iron)
    for (let s of sides) {
      for (let k of [0, 1])
        f.box(
          x + w * s * 0.237,
          0.246,
          y + 0.18 + k * (h - rise) * 0.422,
          w * 0.402,
          0.048,
          (h - rise) * 0.36,
          0x424047,
        )
      f.round(x + s * 0.074, 0.304, y + 1, 0.034, 0.21, 0xaa885e, 0.033, 7)
    }
  } else {
    for (let i = 1; i < panes; i++)
      f.box(x - radius + (i * w) / panes, 0.122, y, 0.074, 0.151, h - rise, frame)
    f.box(x, 0.14, spring - (rise ? 0.084 : 0.42), w, 0.125, 0.082, frame)
    f.box(x, 0.129, y + 0.071, w, 0.106, 0.081, frame)
  }
}
function steps(g, x) {
  for (let i = 0; i < 4; i++) g.box(x, 1.19 - 0.318 * i, 0.13, 2.07, 0.36, 0.152 * (i + 1), 0xb6aea3)
}
function masonry(g, w) {
  for (const [y, h, d, c] of [
    [0, 1.33, 0.184, ashlar],
    [0.12, 0.389, 0.26, 0x968a7a],
    [1.28, 0.15, 0.344, ivory],
    [1.5, 0.095, 0.226, ashlar],
    [5.16, 0.12, 0.144, brick],
    [9.14, 0.176, 0.226, brick],
    [9.36, 0.175, 0.418, iron],
    [9.52, 0.194, 0.696, blue],
  ]) {
    g.box(0, d * 0.356, y, w + 0.07, d, h, c)
  }
  for (let x = -w / 2 + 0.288; x < w / 2; x += 0.581)
    g.box(x, 0.225, 9, 0.099, 0.289, 0.341, iron, 0, 0.134, 0.53)
}
function cornerHouse(f) {
  const front = f.shift(61.6, 7.53, pi),
    flank = f.shift(70, 14.85, -pi / 2),
    cut = f.shift(68.95, 8.55, -pi * 0.75)
  f.box(61.6, 14.056, 0, 12.6, 12.99, 9.61, brick, BRICK)
  f.box(68.91, 14.862, 0, 2.148, 10.51, 9.61, brick, BRICK)
  cut.box(0, -1.143, 0, 2.96, 2.286, 9.61, brick, BRICK)
  masonry(front, 12.61)
  masonry(flank, 10.53)
  masonry(cut, 2.99)
  for (let [g, spacing] of [
    [front, 3.97],
    [flank, 3.22],
  ]) {
    for (let i = -1; i <= 1; i++) {
      const x = i * spacing,
        door = g === flank && i === 0
      opening(g, x, door ? 0.74 : 1.61, door ? 1.796 : 1.287, door ? 3.674 : 2.889, {
        door,
        stone: door,
        rise: door ? 0.836 : 0.654,
      })
      opening(g, x, 6.016, 1.295, 2.401, { rise: 0 })
      if (door) {
        steps(g, x)
        for (let s of sides) {
          g.box(x + s * 1.288, 0.153, 0.14, 0.236, 0.383, 3.41, ashlar)
          g.round(x + s * 1.29, 0.225, 3.57, 0.211, 0.242, ivory, 0.31, 9)
        }
      } else g.face(x, 0.234, 0.543, 0.912, 0.36, iron)
      dormer(g.shift(0, 0.564), x, 10.056, 1.43, false)
    }
    for (let s of sides) g.round(s * (g === front ? 5.982 : 5.04), 0.316, 0.126, 0.074, 9.38, blue, 0.078, 8)
  }
  opening(cut, 0, 1.61, 1.29, 2.864)
  opening(cut, 0, 5.46, 1.475, 3.136, { rise: 0 })
  cut.box(0, 0.414, 5.216, 1.967, 0.87, 0.269, ivory, 0, 2.16, 0.98)
  rails(cut, 0, 0.857, 5.49, 2.11, 0.838)
  for (let s of sides) rails(cut.shift(s * 1.033, 0.482, pi / 2), 0, 0, 5.49, 0.738, 0.838)
  plaque(front, 'bonte', -5.16, 0.155, 3.67, 1.536)
  plaque(flank, 'bassee', 4.19, 0.22, 3.87, 1.54)
  // The roof shares the chamfer of the walls up to the break in the slate.
  const ring = (x1, x2, z1, z2, c, y) =>
    [
      [x1, z1],
      [x2 - c, z1],
      [x2, z1 + c],
      [x2, z2],
      [x1, z2],
    ].map(([x, z]) => f.p(x, y, z))
  const a = ring(54.76, 70.52, 7.01, 20.85, 2.53, 9.688),
    b = ring(56.6, 68.68, 8.85, 19.01, 1.44, 13.784)
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5
    f.b.quad(a[i], a[j], b[j], b[i], slate, SLATE, 0, 0, 2.64, 0.859)
    f.b.tri(b[i], b[j], f.p(62.58, 15.28, 14), slate, SLATE, [0, 0], [2.27, 0], [1.135, 1.1])
  }
  cut.box(0, -0.53, 9.37, 2.23, 1.59, 4.67, brick, BRICK, 0.572, 1.77)
  cut.box(0, -0.58, 14.03, 0.594, 0.98, 0.752, brick, BRICK)
  cut.box(0, -0.58, 14.78, 0.762, 1.162, 0.14, ashlar)
  cut.face(0, 0.378, 10.017, 0.869, 1.935, iron)
  cut.box(0, 0.4, 9.98, 1.28, 0.29, 0.159, ashlar)
  f.box(58.46, 15, 13.07, 1.364, 0.863, 2.662, brick, BRICK)
  f.box(58.46, 15, 15.712, 1.59, 1.06, 0.185, ashlar)
}
function garden(f) {
  const g = f.shift(48.876, 7.58, pi),
    r = rng(741)
  tile(f, 48.9, 15.06, 0.173, 12.93, 13.99, 0x576d40, SOIL)
  tile(f, 47.61, 13.02, 0.191, 3.44, 15.884, 0x988d7a, SETTS)
  for (let [x, z] of [
    [44, 11],
    [51, 11],
    [54, 13],
    [46, 18],
    [52, 17],
  ])
    tree(f, x, z, 5.77 + r() * 4.36, r)
  for (let [x, w] of [
    [-3.51, 5.79],
    [4.872, 3.05],
  ]) {
    g.box(x, 0, 0, w, 0.482, 3.31, brick, BRICK)
    g.box(x, 0, 0, w, 0.563, 0.929, ashlar)
    g.box(x, 0, 3.31, w, 0.646, 0.148, ashlar)
  }
  for (let x of [-0.58, 3.28]) {
    g.round(x, 0, 0.05, 0.412, 3.715, brick, 0.413, 24, BRICK)
    g.round(x, 0, 0.09, 0.458, 0.866, ashlar, 0.45, 16)
    g.round(x, 0, 3.747, 0.465, 0.259, brick, 0.551, 18)
    g.round(x, 0, 3.993, 0.58, 0.128, ashlar, 0.528, 18)
    g.round(x, 0, 4.122, 0.538, 0.104, ashlar, 0.093, 18)
  }
  g.box(1.35, 0, 0.207, 3.53, 0.107, 1.172, iron)
  for (let i = -12; i <= 12; i++) {
    const x = 1.35 + i * 0.132,
      h = 3.802 - Math.abs(i) * 0.051
    g.round(x, 0, 1.32, 0.027, h - 1.32, iron, 0.024, 5)
    g.round(x, 0, h, 0.054, 0.16, iron, 0.002, 5)
  }
  for (let s of sides) beam(g, [1.35, 3.674, 0.014], [1.35 + s * 1.574, 3.071, 0.014], 0.068, iron)
}
function townHouse(f) {
  const g = f.shift(33.49, 7.47, pi)
  g.w = 7.06
  g.box(0, -6.57, 0, g.w, 13.14, 10.14, brick, BRICK)
  g.box(2.006, -16.85, 0, 2.93, 7.92, 8.23, brick, BRICK)
  g.box(0, 0.043, 0, g.w, 0.235, 1.471, 0xb9b0a7, LIMESTONE)
  g.box(0, 0.142, 1.46, g.w, 0.345, 0.143, ashlar)
  roof(g, 10.1, 12.99, 0, 'mansard', 3.826)
  const x = 1.296
  g.box(x, 0.018, 1.4, 4.06, 0.49, 10.14, brick, BRICK)
  g.box(x, 0.018, 11.53, 4.06, 0.49, 2.738, brick, BRICK, 0.63, 0.49)
  g.round(x, 0, 14.12, 0.396, 0.414, iron, 0.762, 18)
  g.round(x, 0, 14.534, 0.755, 0.17, blue, 0.683, 18)
  const bay = g.shift(x, 0.289)
  for (let s of sides) {
    opening(bay, s * 0.695, 1.56, 1.056, 2.779, { rise: 0.42 })
    beam(g, [x + 2.1 * s, 11.42, 0.32], [x + 0.32 * s, 14.058, 0.32], 0.143, ashlar)
    g.round(x + 2.05 * s, 0.21, 11.454, 0.157, 0.473, ashlar, 0.243, 11)
    g.round(x + 2.05 * s, 0.21, 11.927, 0.24, 0.136, iron, 0.16, 10)
    g.box(x + s * 1.854, 0.319, 5, 0.206, 0.247, 6.59, ashlar)
  }
  opening(bay, 0, 5.18, 2.261, 3.083, { rise: 0.33, panes: 3, stone: true })
  opening(bay, 0, 9.384, 1.69, 2.344, { rise: 0.43, stone: true })
  bay.box(0, 0.356, 4.924, 3.43, 0.942, 0.284, ashlar)
  rails(bay, 0, 0.844, 5.208, 3.36, 0.91)
  for (let s of sides) rails(bay.shift(s * 1.64, 0.42, pi / 2), 0, 0, 5.21, 0.8, 0.91)
  g.box(x, 0.38, 8.79, 4.46, 0.63, 0.212, ashlar)
  opening(g, -2.06, 0.49, 1.701, 3.986, { rise: 0.453, stone: true, door: true })
  steps(g, -2.06)
  opening(g, -2.06, 5.731, 1.494, 2.521, { rise: 0.395, stone: true })
  dormer(g, -2.066, 10.04, 2.18)
  const wing = f.shift(39.78, 7.47, pi)
  wing.w = 5.48
  wing.box(0, -7.082, 0, 5.466, 14.168, 5.42, ochre, BRICK)
  wing.box(0, 0, 0.06, 5.48, 0.242, 0.841, ashlar)
  opening(wing, 0, 0.16, 3.363, 3.997, { rise: 0.661, door: true })
  roof(wing, 5.4, 13.99, 0, 'gable', 2.61)
}
export function bonte(b) {
  const f = new Frame(b, -2117, 1288, 0.981)
  cornerHouse(f)
  garden(f)
  townHouse(f)
}
