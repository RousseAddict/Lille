// Street elevations follow the annotated IGN plot edges, in metres east and south.
// Each frame's positive Z axis points into the square.
import {
  Batch,
  Frame,
  beam,
  tint,
  SLATE,
  ZINC,
  WALL,
  CLOCK,
  BRICK,
  LIMESTONE,
  PLACE,
  RANG,
  SETTS,
  FLAGS,
  CURTAIN,
} from './geometry.js'
import { travellers, lamp } from './street.js'
import { tile, path } from './paving.js'
import { archHead, segmentalCornice, sash } from './stonework.js'
import { fascia } from './signs.js'

const cream = 0xe3d5bf,
  bright = 0xf8edd7,
  sandstone = 0xb39878,
  ivory = 0xede5d6,
  slate = 0x9da1ac,
  iron = 0x262933,
  metal = 0x505762,
  gold = 0xe2b251,
  red = 0xac1726,
  white = 0xffffff
const pi = Math.PI,
  sides = [-1, 1]

function street(b, [x, z], [u, v]) {
  const f = new Frame(b, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
  f.w = Math.hypot(u - x, v - z)
  return f
}

// Pixel rectangles use the original 1254-square coordinate system of the façade atlases.
function print(f, kind, [left, top, right, bottom], y, h, x = 0, w = f.w, z = 0.032, col = white) {
  f.face(
    x,
    z,
    y,
    w,
    h,
    col,
    kind,
    left / 1254,
    1 - bottom / 1254,
    (right - left) / 1254,
    (bottom - top) / 1254,
  )
}

function course(f, y, h, depth, col = cream, w = f.w) {
  f.box(0, depth * 0.31, y, w, depth, h, col)
}
function rails(f, x, z, y, w, h = 0.79, col = iron) {
  const n = Math.ceil(w / 0.16)
  for (let i = 0; i <= n; i++) f.box(x - w / 2 + (w * i) / n, z, y, 0.039, 0.05, h, col)
  for (const v of [0.06, h * 0.79, h]) f.box(x, z, y + v, w + 0.07, 0.067, 0.058, col)
}
function balcony(f, x, y, w, d = 0.49) {
  f.box(x, d * 0.44, y - 0.134, w + 0.1, d + 0.14, 0.153, cream)
  rails(f, x, d, y, w, 0.7)
  for (const s of sides)
    f.box(x + s * w * 0.37, d * 0.25, y - 0.349, 0.17, d * 0.69, 0.252, sandstone, 0, 0.26, d)
}

function curtain(f, x, y, w, d, color) {
  const p = (u, v) => f.p(x + (u * w) / 2, y - v * 0.52, 0.14 + v * d)
  f.b.quad(p(-1, 0), p(1, 0), p(1, 1), p(-1, 1), color)
  f.box(x, d + 0.14, y - 0.82, w, 0.09, 0.31, tint(color, 0.8))
  for (const s of sides)
    beam(f, [x + s * w * 0.47, y - 0.92, 0.1], [x + s * w * 0.47, y - 0.61, d], 0.049, iron)
}

function portico(f, x, z, y, w, h) {
  f.box(x, z, y, w, 0.53, h, cream, LIMESTONE)
  f.face(x, z + 0.28, y + 0.15, w * 0.68, h - 0.44, 0x698195, CURTAIN, 0, 0, 2, 2)
  for (const q of [-0.29, 0, 0.29]) f.box(x + w * q, z + 0.315, y + 0.14, 0.068, 0.079, h - 0.3, bright)
  f.box(x, z + 0.32, y + h * 0.58, w * 0.62, 0.1, 0.08, ivory)
  f.box(x, z, y + h, w + 0.21, 0.86, 0.19, bright)
}

function dormer(f, x, y, w = 1.52, stone = true) {
  const c = stone ? cream : metal
  f.box(x, -1.31, y, w, 2.46, 1.83, c)
  f.face(x, -0.055, y + 0.11, w * 0.73, 1.49, 0x263341)
  f.face(x, -0.04, y + 0.11, 0.067, 1.49, c)
  f.face(x, -0.041, y + 0.96, w * 0.7, 0.066, c)
  f.box(x, -1.29, y + 1.81, w + 0.22, 2.83, 0.68, metal, 0, 0.075, 2.75)
  if (stone) {
    f.box(x, 0.052, y + 1.79, w + 0.22, 0.22, 0.616, ivory, 0, 0.023, 0.24)
    f.box(x, 0.061, y + 1.73, w + 0.26, 0.27, 0.105, bright)
  }
}

function roof(f, h, d, n, style = 'mansard', rise = 4.36) {
  const w = f.w
  const color = style === 'zinc' ? 0xb7b8bc : slate
  const mat = style === 'zinc' ? ZINC : SLATE
  course(f, h - 0.22, 0.19, 0.56, cream, w + 0.22)
  course(f, h, 0.15, 0.83, ivory, w + 0.29)
  if (style === 'gable') {
    f.box(0, -d / 2, h + 0.093, w + 0.12, d + 0.35, rise, color, mat, w + 0.12, 0.1)
  } else {
    f.box(0, -d / 2, h + 0.093, w + 0.13, d + 0.25, rise * 0.751, color, mat, w - 0.07, d - 2.13)
    f.box(0, -d / 2, h + 0.08 + rise * 0.751, w - 0.08, d - 2.13, rise * 0.249, color, mat, w - 0.1, 1.12)
  }
  f.box(0, -d / 2, h + rise + 0.09, w, 0.38, 0.21, 0x858889)
  for (let j = 0; j < n; j++)
    dormer(f, w * ((j + 0.5) / n - 0.5), h + 0.23, Math.min(1.56, (w / n) * 0.65), style !== 'gable')
  if (w > 4.35) {
    const x = w * 0.5 - 0.6
    f.box(x, -d * 0.47, h + rise - 2.2, 0.73, 1.37, 3.51, white, BRICK)
    f.box(x, -d * 0.47, h + rise + 1.31, 0.99, 1.65, 0.19, cream)
    for (const s of sides) f.round(x, -d * 0.47 + s * 0.34, h + rise + 1.5, 0.119, 0.56, 0x9a563c, 0.14, 7)
  }
}

function shell(f, h, d, style = 2) {
  const w = f.w
  f.box(0, -d / 2, 0, w, d, h, 0xcdbca7, LIMESTONE)
  for (const s of sides) {
    const g = f.shift(w * s * 0.5, -d / 2, (-s * pi) / 2)
    g.face(0, 0.016, 0, d - 0.15, h - 0.18, 0xe3dbd1, WALL, style * 64, 0, d / 8.43, 1)
  }
  f.shift(0, -d, pi).face(0, 0.015, 0, w, h, 0xdecfc4, WALL, style * 64, 0, Math.max(1, Math.round(w / 8)), 1)
}

// Use individual bays and floors so storey counts and sightlines follow each lot.
const shopTypes = [
  [2, 268],
  [270, 507],
  [510, 764],
  [767, 1005],
  [1010, 1251],
]
function townhouse(f, h, d, type, storeys = 3, shape = 'gable', n = 3) {
  shell(f, h, d, type)
  const [l, r] = shopTypes[type]
  const shop = 4.35
  print(f, RANG, [l, 529, r, 625], 0, shop)
  const level = (h - shop) / storeys
  for (let j = 0; j < storeys; j++) {
    const y = shop + j * level
    print(f, RANG, [l, j === storeys - 1 ? 330 : 430, r, j === storeys - 1 ? 430 : 529], y, level)
    course(f, y - 0.045, 0.132, 0.29, cream)
    for (let k = -1; k < 2; k++) {
      const x = f.w * 0.291 * k
      f.box(x, 0.11, y + 0.58, f.w * 0.218, 0.29, 0.095, ivory)
      if (type === 4 && j === 0) balcony(f, x, y + 0.62, f.w * 0.233)
    }
  }
  for (const s of sides) f.box(s * (f.w / 2 - 0.091), 0.083, shop, 0.18, 0.27, h - shop, cream)
  roof(f, h, d, n, shape, shape === 'gable' ? 5.12 : 4.24)
}
function classical(f, h, d, n = 3) {
  shell(f, h, d, 1)
  const width = f.w / n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * width
    print(f, RANG, [31, 950, 193, 1251], 0, h, x, width)
    balcony(f, x, h * 0.322, width * 0.92, 0.58)
    for (const y of [0.324, 0.634, 0.97]) f.box(x, 0.094, h * y, width, 0.29, 0.175, ivory)
  }
  roof(f, h, d, n, 'mansard', 4.45)
}

// Hôtel Carlton. Seven radial bays turn the corner from rue Faidherbe to rue Pierre-Mauroy.
function carlton(b) {
  const center = new Frame(b, 126.55, 26.48)
  const start = -1.425,
    turn = -2.397
  const at = (t) => [
    center.x + 10.09 * Math.cos(start + turn * t),
    center.z + 10.09 * Math.sin(start + turn * t),
  ]
  const rim = Array.from({ length: 8 }, (_, i) => at(i / 7))
  const outline = [[153.2, 21.9], ...rim, [143, 63], [157, 44.6]]
  const p = (a, h) => [a[0], h, a[1]]
  const core = [136, 32],
    h = 19.6
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      q = outline[(i + 1) % outline.length]
    b.tri(
      p(core, h),
      p(a, h),
      p(q, h),
      0x8a8783,
      ZINC,
      [0, 0],
      a.map((n) => n / 5),
      q.map((n) => n / 5),
    )
    b.tri(
      p(core, 23),
      p(a, 22.73),
      p(q, 22.73),
      0xa4abb4,
      ZINC,
      [0, 0],
      a.map((n) => n / 5),
      q.map((n) => n / 5),
    )
    const f = street(b, a, q)
    const n = i > 0 && i <= 7 ? 1 : Math.round(f.w / 3.25)
    const width = f.w / n
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5 - n / 2) * width
      const tone = i === 4 ? white : 0xfcf9f7
      print(f, PLACE, [666, 350, 791, 584], 0, 6.4, x, width, 0, tone)
      for (let k = 0; k < 3; k++) {
        const y = 6.4 + k * 4.4
        print(f, PLACE, k === 2 ? [666, 3, 791, 188] : [666, 194, 791, 349], y, 4.4, x, width, 0, tone)
        if (k > 0) balcony(f, x, y + 0.24, width * 0.64, 0.44)
        f.box(x - width * 0.423, 0.055, y, 0.213, 0.26, 4.4, cream, LIMESTONE)
        f.box(x - width * 0.423, 0.091, y + 4.03, 0.36, 0.34, 0.33, bright)
      }
      // The five street-level arches wrap around the hotel entrance.
      if (i >= 2 && i <= 6) {
        const span = i === 4 ? 2.99 : 2.57
        sash(f, x, 0.12, 0.179, span, 3.78, 0x242832, iron, 4, 2)
        archHead(f, x, 0.135, 3.95, span / 2, 1.286, 0.225, cream, 0x2a303b, 0.294)
        for (let k = 1; k <= 7; k++)
          beam(
            f,
            [x, 3.96, 0.179],
            [x + span * 0.5 * Math.cos((k * pi) / 8), 3.96 + 1.28 * Math.sin((k * pi) / 8), 0.179],
            0.051,
            metal,
          )
        for (const s of sides) {
          f.box(x + s * (width / 2 - 0.21), 0.113, 0.16, 0.43, 0.43, 3.78, cream, LIMESTONE)
          for (let j = 0; j < 8; j++)
            f.box(x + s * (width / 2 - 0.21), 0.21, 0.45 + j * 0.431, 0.48, 0.34, 0.067, ivory)
          f.box(x + s * (width / 2 - 0.24), 0.18, 3.813, 0.596, 0.516, 0.224, ivory)
          if (i === 4) f.box(x + s * 0.154, 0.173, 1.19, 0.048, 0.146, 0.719, gold)
        }
        f.box(x, 0.229, 3.43, span, 0.52, 0.319, iron)
        f.box(x, 0.327, 5.081, 0.29, 0.48, 0.492, ivory, 0, 0.48, 0.557)
        for (let j = 0; j < 2; j++) {
          const y = 11.01 + j * 4.4
          for (let k = -3; k <= 3; k++) {
            const at = (a) => [x + k * 0.239 + 0.112 * Math.cos(a), y + 0.374 + 0.254 * Math.sin(a), 0.492]
            for (let q = 0; q < 10; q++) beam(f, at((q * pi) / 5), at(((q + 1) * pi) / 5), 0.032, iron)
          }
        }
        segmentalCornice(f, x, 0.17, 17.92, 0.642, 2.46, 0.108, ivory, 0.266)
      } else curtain(f, x, 4.61, width * 0.734, 0.87, 0x24252b)
      if (i !== 4) {
        portico(f, x, -0.2, 19.88, 1.87, 2.41)
        f.box(x, 0.04, 22.44, 2.14, 0.46, 0.78, ivory, 0, 0.052, 0.46)
      }
    }
    f.box(-f.w / 2, 0.04, 0, 0.24, 0.32, h, cream, LIMESTONE)
    course(f, 6.07, 0.49, 0.92, cream, f.w + 0.17)
    course(f, 6.55, 0.134, 0.93, bright, f.w + 0.193)
    if (i !== 4) {
      const n = Math.ceil(f.w / 0.236)
      f.box(0, 0.51, 7.02, f.w + 0.18, 0.24, 0.106, ivory)
      for (let k = 0; k < n; k++) {
        const x = ((k + 0.5) / n - 0.5) * f.w
        f.box(x, 0.51, 6.67, 0.131, 0.132, 0.18, cream, 0, 0.087, 0.097)
        f.box(x, 0.51, 6.85, 0.084, 0.096, 0.172, ivory, 0, 0.122, 0.124)
      }
    }
    course(f, h - 0.68, 0.38, 0.51, cream, f.w + 0.2)
    course(f, h - 0.14, 0.32, 0.8, bright, f.w + 0.31)
    b.quad(
      f.p(-f.w / 2, h, 0),
      f.p(f.w / 2, h, 0),
      f.p(f.w / 2, 22.77, 0),
      f.p(-f.w / 2, 22.77, 0),
      slate,
      SLATE,
      0,
      0,
      f.w / 5,
      0.54,
    )
    if (i === 4) {
      f.box(0, 0.797, 5.94, 4.99, 0.223, 0.98, 0x534b42)
      fascia(f, 'carlton', 0, 0.938, 5.923, 4.891, 1.008)
      f.box(0, 0.51, 10.09, 3.48, 0.38, 0.93, 0x59524a)
      fascia(f, 'hotel', 0, 0.735, 10.07, 3.52, 1.09)
      fascia(f, 'stars', 0, 0.58, 9.56, 1.94, 0.61)
      for (const s of sides) f.round(s * 1.612, 0.31, 3.88, 0.194, 1.72, ivory, 0.221, 10)
    }
  }
  // The drum is set into the mansard, with paired pilasters and projecting oculi.
  const mid = start + turn / 2
  const t = center.shift(5.26 * Math.cos(mid), 5.26 * Math.sin(mid), mid - pi / 2)
  t.round(0, 0, 19.52, 5.47, 7.44, cream, 5.47, 36, LIMESTONE)
  for (let i = 0; i < 12; i++) {
    const f = t.shift(0, 0, (i * pi) / 6)
    print(f, PLACE, [668, 19, 790, 187], 22.96, 3.74, 0, 2.92, 5.5)
    print(f, PLACE, [668, 194, 790, 347], 19.65, 3.19, 0, 2.92, 5.5)
    f.box(1.42, 5.36, 19.71, 0.44, 0.59, 7, ivory, LIMESTONE)
    rails(f, 0, 5.79, 23.14, 3, 0.63)
    f.box(0, 5.47, 26.76, 1.91, 0.66, 0.47, cream)
    for (let j = 0; j < 20; j++) {
      const pos = (n, r) => f.p(r * Math.cos((n * pi) / 10), 27.67 + r * Math.sin((n * pi) / 10), 5.66)
      b.tri(pos(j, 0.46), pos(j + 1, 0.46), pos(j, 0), iron)
      b.quad(pos(j, 0.46), pos(j + 1, 0.46), pos(j + 1, 0.68), pos(j, 0.68), ivory)
    }
    if (i % 3 === 0) {
      segmentalCornice(f, 0, 5.63, 25.73, 0.657, 2.93, 0.182, bright, 0.68)
      for (const s of sides) f.round(s * 0.87, 5.4, 26.93, 0.23, 1.73, cream, 0.1, 8)
      f.box(0, 5.36, 28.16, 2.03, 0.8, 1.15, cream, 0, 0.53, 0.54)
      f.round(0, 5.36, 29.31, 0.235, 0.62, gold, 0.035, 7)
    }
  }
  for (const y of [19.43, 22.87, 26.48, 26.94]) t.round(0, 0, y, 5.88, 0.24, ivory, 5.92, 40)
  const dome = [
    [27.13, 5.59],
    [28.65, 5.41],
    [30.21, 4.91],
    [31.77, 4.05],
    [33.13, 2.88],
    [34.25, 1.49],
    [34.67, 0.88],
  ]
  for (let i = 1; i < dome.length; i++) {
    const [y, r] = dome[i - 1],
      [v, s] = dome[i]
    t.round(0, 0, y, r, v - y, 0x434956, s, 64, SLATE)
    for (let k = 0; k < 16; k++) beam(t.shift(0, 0, (k * pi) / 8), [0, y, r], [0, v, s], 0.138, 0x7c8386)
  }
  for (const [y, r, h, s] of [
    [34.67, 1.16, 0.29, 1.12],
    [34.96, 0.94, 0.97, 0.67],
    [35.93, 0.81, 0.22, 0.8],
    [36.15, 0.83, 1.05, 0.11],
    [37.2, 0.073, 1.42, 0.053],
  ])
    t.round(0, 0, y, r, h, iron, s, 20)
  t.round(0, 0, 38.44, 0.18, 0.36, gold, 0.07, 10)
}

// Classic shopfront with red projecting bookshop banners and its older, lower wing.
function bookshop(f) {
  shell(f, 20.94, 12.8)
  const w = f.w
  print(f, PLACE, [4, 1055, 622, 1250], 0, 4.73)
  for (const [j, label] of ['librairie', 'papeterie', 'multimedia'].entries()) {
    const x = (j - 1) * w * 0.311
    f.box(x, 0.121, 2.89, w * 0.265, 0.27, 0.446, metal)
    fascia(f, label, x, 0.272, 2.92, w * 0.205, 0.43)
  }
  course(f, 4.73, 0.88, 0.55, 0xcebfb4)
  fascia(f, 'books', 0, 0.48, 4.741, w * 0.742, 0.94)
  for (let j = 0; j < 4; j++) {
    const y = 5.61 + 3.83 * j
    print(f, PLACE, [4, j === 3 ? 591 : 738, 622, j === 3 ? 734 : 862], y, 3.835)
    course(f, y, 0.12, 0.42, ivory)
    for (let i = -1; i <= 1; i++) balcony(f, i * w * 0.297, y + 0.36, w * 0.193, 0.272)
  }
  for (let i = 0; i < 4; i++) {
    const x = w * (i - 1.5) * 0.309
    const g = f.shift(x, 0.704, -0.71)
    g.box(0, 0, 5.89, 1.11, 0.077, 3.56, red)
    for (const s of sides) {
      f.box(x, 0.6, s > 0 ? 9.44 : 5.89, 0.071, 1.33, 0.059, metal)
      fascia(g.shift(0, 0, s === 1 ? 0 : pi), 'furet', 0, 0.058, 5.98, 0.833, 3.36, true)
    }
    f.box(x, 0.09, 9.62, 0.117, 0.26, 11.02, ivory)
  }
  roof(f, 20.95, 12.8, 3, 'mansard', 3.86)
}

function bellevue(f) {
  const w = f.w
  shell(f, 21.2, 13.5)
  print(f, PLACE, [629, 916, 1252, 1250], 0, 6.38)
  course(f, 6.22, 1.32, 0.635, 0x96836d)
  fascia(f, 'belle', 0, 0.57, 6.23, w * 0.73, 1.49)
  for (let j = 0; j < 3; j++) {
    const y = 7.54 + j * 4.56
    print(f, PLACE, [629, j === 2 ? 590 : 738, 1251, j === 2 ? 735 : 899], y, 4.56)
    for (let i = 0; i < 4; i++) {
      if (j > 0) balcony(f, (i - 1.5) * w * 0.234, y + 0.39, w * 0.163, 0.31)
      const x = (i - 2) * w * 0.237
      f.box(x, 0.09, y, 0.303, 0.24, 4.57, 0xc7ad8b, LIMESTONE)
      f.box(x, 0.18, y + 3.76, 0.48, 0.36, 0.54, cream, 0, 0.69, 0.45)
    }
  }
  for (const s of sides) f.round(s * w * 0.241, 0.233, 0.05, 0.334, 6.27, cream, 0.274, 12)
  roof(f, 21.22, 13.5, 4, 'mansard', 4.86)
}

function newspaper(f) {
  const w = f.w,
    h = 22.12
  shell(f, h, 14.57)
  print(f, PLACE, [5, 483, 620, 582], 0, 4.62)
  course(f, 4.59, 1.32, 2.3, 0x79837f, w + 0.38)
  course(f, 5.91, 0.114, 2.36, cream, w + 0.43)
  fascia(f, 'voix', 0, 1.94, 4.65, w * 0.984, 1.27)
  f.box(0, 0.541, 3.18, 6.17, 1.16, 1.42, iron)
  fascia(f, 'fnac', 0, 1.14, 3.16, 2.42, 1.42)
  fascia(f, 'club', w * 0.364, 0.112, 3.48, w * 0.206, 0.62)
  for (let i = 0; i < 7; i++) {
    const x = (w * (i - 3)) / 7
    for (let j = 0; j < 4; j++) {
      const y = 6.02 + j * 4.02
      const l = 28 + (i % 5) * 71.2
      print(f, PLACE, [l, j === 3 ? 198 : 276, l + 70.8, j === 3 ? 275 : 355], y, 4.02, x, w / 7)
      f.box(x, 0.17, y + 0.448, 1.74, 0.53, 0.23, 0x4b4935)
      for (let p = -3; p <= 3; p++) {
        f.box(x + p * 0.22, 0.26, y + 0.64, 0.19, 0.31, 0.185, p % 2 ? 0xb32920 : 0x6a3523)
      }
    }
  }
  for (let j = 0; j < 8; j++) {
    const x = (w * (j - 3.5)) / 7
    f.box(x, 0.132, 5.95, 0.56, 0.6, h - 6.04, cream, LIMESTONE)
    for (const s of [-1, 0, 1]) f.box(x + s * 0.138, 0.412, 6, 0.065, 0.103, 15.7, bright)
    f.box(x, 0.24, 21.44, 0.54, 0.68, 0.57, cream, 0, 0.94, 0.88)
    f.box(x, 0.226, 22.01, 0.89, 0.81, 0.22, ivory)
    if (j === 0 || j === 7) f.round(x, 0.23, h, 0.36, 1, cream, 0.075, 8)
  }
  // A solid stair-step parapet masks the sloping slate roof behind the carvings.
  const peak = 36.74
  const count = 13
  const step = (peak - h) / count
  const roofDepth = 14
  f.box(
    0,
    -roofDepth / 2 - 0.4,
    h - 0.16,
    w - 0.31,
    roofDepth,
    peak - h - 0.84,
    slate,
    SLATE,
    1.5,
    roofDepth - 1,
  )
  for (let i = 0; i < count; i++) {
    const y = h + step * i
    const width = w - ((w - 1.53) * i) / (count - 1)
    const left = 314 - (260 * width) / w
    const top = 187 - ((i + 1) * 176) / count
    f.box(0, -0.182, y, width, 0.875, step, cream, LIMESTONE)
    print(f, PLACE, [left, top, 628 - left, top + 176 / count], y, step, 0, width, 0.272)
    for (const s of sides) {
      const dw = (w - 1.53) / 24
      f.box(s * (width - dw) * 0.5, -0.173, y + step - 0.088, dw + 0.12, 1.08, 0.103, 0x595554)
    }
  }
  for (let i = -1; i <= 1; i++) {
    const x = i * 2.21
    f.round(x - 1.08, 0.47, 22.32, 0.15, 2.55, cream, 0.16, 10)
    f.box(x, 0.35, 21.95, 2.26, 0.962, 0.21, ivory)
  }
  rails(f, 0, 0.86, 22.14, 6.9, 0.66, 0x81725f)
  print(f, PLACE, [267, 102, 364, 183], 27.36, 3.18, 0, 2.29, 0.374)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 2.21
    f.face(x, 0.334, 22.38, 1.59, 2.03, 0x212635)
    for (let i = 0; i < 14; i++) {
      const arc = (u, r) => f.p(x + r * Math.cos((u * pi) / 14), 24.38 + r * Math.sin((u * pi) / 14), 0.339)
      f.b.tri(arc(i, 0.794), arc(i + 1, 0.794), arc(i, 0), 0x212635)
      f.b.quad(arc(i, 0.794), arc(i + 1, 0.794), arc(i + 1, 0.934), arc(i, 0.934), ivory)
    }
    f.box(x, 0.392, 22.34, 0.105, 0.081, 2.07, metal)
  }
  f.round(3.29, 0.47, 22.32, 0.15, 2.55, cream, 0.16, 10)
  f.box(0, 0.42, 30.64, 3.17, 0.77, 1.01, cream, 0, 0.04, 0.64)
  balcony(f, 0, 27.39, 3.84, 0.96)
  for (const s of sides) {
    beam(f, [s * 1.49, 27.5, 0.99], [s * 3.07, 31.14, 2.02], 0.05, metal)
    const flag = f.shift(s * 3.06, 2.02, -0.34)
    for (let j = 0; j < 3; j++)
      flag.face(
        s * (0.265 + j * 0.53),
        0.021,
        30.06 - j * 0.14,
        0.541,
        1.1,
        s < 0 ? [0x252f69, white, red][j] : 0x2a365d,
      )
    for (let j = 0; j < 3; j++) {
      const g = f.shift(s * (w / 2 - 1.93 - j * 2.47), -7.29, (-s * pi) / 2)
      for (let k = -2; k <= 2; k++) {
        const x = k * 2.64,
          y = 22.41 + 3.69 * j
        g.box(x, -0.69, y, 1.46, 2, 1.54, metal)
        g.face(x, 0.34, y + 0.22, 1, 0.99, 0x212731)
        g.box(x, -0.68, y + 1.54, 1.63, 2.21, 0.19, cream)
      }
    }
  }
  f.box(0, -0.16, peak, 2.02, 1.49, 0.44, sandstone)
  // Three gilded figures on the summit.
  for (const j of [-1, 0, 1]) {
    const x = 0.605 * j,
      y = peak + 0.44
    f.round(x, -0.14, y, 0.36, 0.97, gold, 0.164, 9)
    f.round(x, -0.14, y + 0.97, 0.164, 0.66, 0xffca56, 0.274, 9)
    f.round(x, -0.14, y + 1.62, 0.129, 0.35, gold, 0.163, 9)
    beam(f, [x - 0.24, y + 1.4, -0.14], [x + 0.35, y + 1.16, 0.19], 0.12, gold)
  }
  f.box(4.2, -14.2, 16, 3.64, 3.89, 18.8, 0x594b47, LIMESTONE)
  f.box(4.2, -14.2, 34.81, 4.03, 4.22, 0.38, metal)
  for (const s of sides) {
    const side = f.shift(s * 1.821, -7.4, (-s * pi) / 2)
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 3.2
      side.box(x, -0.68, 32.91, 1.41, 2.64, 1.11, cream)
      side.face(x, 0.659, 32.97, 0.97, 0.99, iron)
      side.box(x, -0.72, 34.02, 1.59, 2.97, 0.26, metal)
    }
  }
  for (const s of sides)
    for (const k of sides) f.round(4.2 + s * 1.59, -14.2 + k * 1.61, 35.19, 0.113, 1.46, metal, 0.1, 7)
  f.box(4.2, -14.2, 36.63, 4.39, 4.58, 0.24, iron)
  f.round(4.2, -14.2, 36.86, 0.053, 3.83, metal, 0.026, 7)
}

function archTop(f, x, z, y, r, rise) {
  for (let i = 0; i < 20; i++) {
    const point = (j, v) =>
      f.p(x + v * Math.cos((pi * j) / 20), y + ((v * rise) / r) * Math.sin((pi * j) / 20), z)
    f.b.tri(point(i, r), point(i + 1, r), point(0, 0), sandstone)
    f.b.quad(point(i, r), point(i + 1, r), point(i + 1, r + 0.26), point(i, r + 0.26), cream)
    f.b.quad(point(i, r + 0.26), point(i + 1, r + 0.26), point(i + 1, r + 0.36), point(i, r + 0.36), metal)
  }
}

function theatre(f) {
  const w = f.w,
    h = 13.3
  shell(f, h, 14)
  f.face(0, 0.031, 0, w, h, 0xe4d7be, LIMESTONE)
  for (let i = -2; i <= 2; i++) {
    const x = i * w * 0.197
    f.box(x, 0.24, 0, w * 0.199, 0.5, 3.74, 0x827a70, LIMESTONE)
    f.face(x, 0.51, 0, 3.44, 2.99, 0x48505a, CURTAIN, 0, 0, 2, 2)
    if (i === 0) f.box(x, 0.34, 3.28, 5.7, 0.9, 0.39, sandstone)
  }
  const wall = 0xdbd1c1
  for (const x of [-8.88, -3.43, 0, 3.43, 8.88]) {
    for (const y of [4.35, 8.47]) {
      const w = x === 0 && y < 6 ? 2.31 : 1.71
      f.box(x, 0.1, y, w + 0.36, 0.247, 3.48, ivory)
      f.face(x, 0.24, y + 0.09, w, 3.23, x === 0 && y < 6 ? 0x6c9eaf : 0x546475, CURTAIN, 0, 0, 4, 7)
      f.box(x, 0.24, y - 0.09, w + 0.53, 0.34, 0.15, cream)
      f.box(x, 0.19, y + 3.39, w + 0.32, 0.41, 0.18, bright)
    }
  }
  for (const s of sides) {
    for (const x of [5.56, 6.45, 11.2]) {
      f.box(x * s, 0.116, 3.84, 0.86, 0.58, 8.78, wall, LIMESTONE)
      f.box(x * s, 0.21, 11.91, 1.13, 0.67, 0.57, cream)
    }
    archTop(f, s * 8.79, 0.31, h, 2.45, 1.6)
    f.round(s * 8.79, 0, 14.97, 0.18, 0.68, gold, 0.059, 8)
    // Stone stairs return to the raised side entrances.
    for (let j = 0; j < 19; j++) {
      const y = (19 - j) * 0.2
      const x = s * (6.22 + j * 0.308)
      f.box(x, 1.92, 0, 0.32, 2.6, y, 0x9d9487, LIMESTONE)
      f.box(x, 3.21, y, 0.047, 0.061, 0.87, iron)
    }
    beam(f, [s * 6.07, 4.7, 3.21], [s * 12.02, 0.94, 3.21], 0.076, iron)
  }
  f.box(0, 1.91, 3.54, 12.24, 2.79, 0.33, cream)
  rails(f, 0, 3.24, 3.86, 12.16, 0.84)
  for (const x of [-5.66, -2.21, 2.21, 5.66]) f.box(x, 3, 0, 0.39, 0.45, 3.62, 0x867d72)
  for (const y of [3.76, 7.95, 12.17, 12.98]) course(f, y, 0.194, 0.71, cream)
  f.box(0, -7, 13.14, w + 0.22, 14.43, 2.96, slate, SLATE, w - 5, 3)
  fascia(f, 'garde', 0, 0.38, 12.39, 6.58, 0.55)
  f.box(0, 0.24, 13.22, 4.55, 1.3, 5.12, cream, LIMESTONE)
  f.face(0, 0.95, 14.88, 2.14, 2.14, white, CLOCK)
  for (const s of sides) {
    for (const x of [1.5, 1.94]) {
      f.box(s * x, 0.981, 13.32, 0.369, 0.37, 4.61, ivory, LIMESTONE)
      f.box(s * x, 1.05, 17.67, 0.438, 0.536, 0.374, cream)
    }
    for (let j = 0; j < 5; j++) {
      const y = 13.61 + j * 0.23
      f.box(s * (0.34 + j * 0.13), 1.024, y, 0.32, 0.19, 0.141, sandstone)
    }
    for (const x of [-1.34, 0, 1.34]) {
      f.box(8.79 * s + x, 0.393, 13.42, 0.234, 0.237, 0.84, ivory, 0, 0.081, 0.19)
    }
  }
  f.round(0, 1.02, 13.69, 0.14, 0.75, cream, 0.334, 9)
  f.box(0, 0.22, 18.13, 5.2, 1.84, 0.26, ivory)
  f.box(0, 0.22, 18.39, 5.07, 1.66, 1.36, cream, 0, 0.09, 1.58)
  for (const s of sides) {
    beam(f, [0, 19.93, 1], [s * 2.71, 18.36, 1], 0.22, ivory, 0.42)
    rails(f, s * 3.87, 0.25, 13.35, 3.2, 1, 0xb9ac90)
    f.box(s * 4.86, 0.15, 14.29, 0.83, 0.92, 1.23, cream, 0, 0.67, 0.69)
    f.round(s * 4.86, 0.19, 15.45, 0.39, 0.75, sandstone, 0.21, 9)
  }
  f.round(0, 0, 19.64, 0.178, 1.31, metal, 0.04, 8)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) f.box(1.32 * s, 0.32, 4.04 + i * 0.92, 0.34, 0.36, 0.81, ivory)
    f.box(0.54 * s, 0.297, 4.05, 1.04, 0.22, 2.81, 0x30677a)
    for (const y of [4.31, 5.69]) f.box(0.54 * s, 0.416, y, 0.78, 0.109, 0.93, 0x295666)
  }
}

function south(b) {
  const span = (a, c) => street(b, a, c)
  // The retail corner and the narrow houses leading to the newspaper office.
  const corner = span([92.4, 29.8], [77.1, 41])
  shell(corner, 14.34, 10.8)
  print(corner, RANG, [273, 332, 758, 625], 0, 14.3)
  for (let j = -3; j <= 3; j++) {
    const x = (corner.w * j) / 7
    corner.box(x, 0.13, 4.67, 0.21, 0.21, 9.28, ivory)
  }
  course(corner, 4.46, 0.24, 0.61)
  roof(corner, 14.32, 10.8, 5, 'gable')
  corner.box(0, 0.124, 3.32, 5.14, 0.59, 0.88, iron)
  fascia(corner, 'zara', 0, 0.428, 3.35, 3.18, 0.83)
  const storefront = span([97.8, 33.08], [92.4, 29.8])
  townhouse(storefront, 14.3, 5.8, 2, 2, 'mansard', 1)
  for (const [a, q, h, n] of [
    [[77.1, 41], [72.3, 44.8], 19.57, 2],
    [[72.3, 44.8], [67, 48.2], 16.64, 1],
    [[67, 48.2], [62.9, 51.6], 20.72, 1],
    [[62.9, 51.6], [58.2, 54.7], 19.7, 1],
  ])
    classical(span(a, q), h, 12.4, n)
  const art = span([58.2, 54.7], [46.8, 63.6])
  shell(art, 21.53, 13, 2)
  print(art, RANG, [390, 630, 816, 942], 0, 21.5)
  for (const x of [-6.43, -2.21, 2.21, 6.43]) art.box(x, 0.16, 0, 0.45, 0.64, 21.49, cream, LIMESTONE)
  for (const y of [4.44, 14.74, 20.96]) course(art, y, 0.225, 0.46, cream)
  roof(art, 21.48, 13, 3, 'mansard', 4.96)
  portico(art, 0, -0.1, 21.62, 4.8, 2.75)
  archTop(art, 0, 0.29, 24.44, 2.33, 1.07)
  art.box(0, 0.28, 3.39, 7.82, 0.79, 1.1, iron)
  fascia(art, 'zara', 0, 0.69, 3.48, 4.29, 0.91)
  newspaper(span([46.8, 63.6], [32.1, 77.3]))
  theatre(span([32.1, 77.3], [14.6, 92.3]))
}

function west(b) {
  const span = (a, c) => street(b, a, c)
  const facade = span([-6.97, 92], [-15.11, 77])
  shell(facade, 14.8, 11.79)
  print(facade, RANG, [822, 630, 1250, 941], 0, 14.8)
  for (let i = -2; i <= 2; i++) curtain(facade, i * 3.39, 4.32, 3.03, 1.23, 0xb2292d)
  roof(facade, 14.8, 11.79, 5, 'gable')
  course(facade, 5.13, 0.25, 0.42)
  for (const s of sides) {
    const x = s * 3.18
    facade.box(x, -0.1, 14.8, 2.54, 2.87, 3.7, cream, LIMESTONE)
    facade.box(x, -0.1, 18.5, 2.89, 3.13, 0.44, bright)
    facade.round(x, -0.1, 18.94, 0.95, 1.71, 0x7b7e7e, 0.12, 12)
    facade.round(x, -0.1, 20.64, 0.07, 0.82, gold, 0.017, 6)
  }
  classical(span([-15.11, 77], [-17.28, 72.2]), 18.41, 12.6, 1)
  townhouse(span([-17.28, 72.2], [-21.1, 64.26]), 16.14, 12.78, 2, 2, 'mansard', 3)
  const oldShop = span([-21.1, 64.26], [-25.86, 54.87])
  shell(oldShop, 15.9, 12.6)
  print(oldShop, RANG, [4, 629, 386, 821], 5.22, 10.68)
  print(oldShop, PLACE, [4, 1054, 622, 1252], 0, 5.17)
  course(oldShop, 5.08, 0.24, 0.4)
  roof(oldShop, 15.9, 12.6, 4, 'gable')
  bookshop(span([-25.86, 54.87], [-29.5, 47.3]))
  bellevue(span([-29.5, 47.3], [-36.3, 33.9]))
  townhouse(span([-36.3, 33.9], [-38.81, 30.12]), 13.21, 12.64, 1, 2, 'gable', 1)
  const shop = span([-38.81, 30.12], [-42.4, 22.9])
  townhouse(shop, 19.5, 12.1, 4, 4, 'zinc', 2)
  curtain(shop, 0, 4.69, shop.w, 1.01, iron)
  const end = span([-42.4, 22.9], [-46.32, 15.8])
  townhouse(end, 20.54, 9.45, 0, 4, 'zinc', 2)
  const turn = span([-46.32, 15.8], [-49.3, 15.35])
  shell(turn, 20.54, 6.47)
  print(turn, RANG, [22, 332, 102, 624], 0, 20.54)
  roof(turn, 20.54, 6.47, 1, 'zinc', 2.28)
}

function north(b) {
  // Rue Nationale and rue Esquermoise open out on either side of this block.
  const bank = street(b, [-82.7, 12.4], [-59.92, -2.9])
  shell(bank, 12.92, 13.9)
  for (let i = 0; i < 3; i++) {
    const w = bank.w / 3,
      x = (i - 1) * w
    print(bank, RANG, [6, 633, 383, 943], 0, 12.9, x, w)
    for (let j = 0; j < 5; j++) bank.box(x + ((j - 2) * w) / 5, 0.064, 4.42, 0.136, 0.19, 8.42, cream)
  }
  course(bank, 4.05, 0.42, 0.67)
  roof(bank, 12.91, 13.9, 7, 'zinc', 3.31)
  for (const s of sides) bank.box(s * 11.33, -6.6, 15.04, 2.57, 6.65, 1.61, 0x878689, ZINC)
  const bankRow = street(b, [-104.5, 27], [-82.7, 12.4])
  classical(bankRow, 19.4, 13.54, 6)
  for (const [a, c, h, t, n] of [
    [[-57.8, -39.15], [-50.35, -35], 14.24, 2, 2],
    [[-50.35, -35], [-40.48, -29.57], 15.13, 0, 2],
    [[-40.48, -29.57], [-30.21, -34.1], 17.74, 4, 3],
    [[-30.21, -34.1], [-25.92, -36.04], 15.69, 1, 2],
  ]) {
    const f = street(b, a, c)
    townhouse(f, h, 9.31, t, 3, 'mansard', n)
    if (t === 4) curtain(f, 0, 4.21, f.w, 1.31, 0xeee5c4)
  }
  // The little stepped row opposite the Vieille Bourse.
  townhouse(street(b, [-6.1, -41.8], [5.9, -24]), 16.42, 12.6, 4, 3, 'mansard', 4)
  const a = [7.72, -21.22],
    z = [22.9, 1.52]
  for (let i = 0; i < 4; i++) {
    const at = (t) => [a[0] + ((z[0] - a[0]) * t) / 4, a[1] + ((z[1] - a[1]) * t) / 4]
    const f = street(b, at(i), at(i + 1))
    townhouse(f, [15.33, 15, 15.21, 15.67][i], 13.72, [0, 1, 2, 4][i], 3, 'gable', 2)
    if (!i) curtain(f, 0, 4.68, f.w, 1.04, iron)
  }
  const side = street(b, [22.9, 1.52], [36.98, -7.14])
  classical(side, 15.52, 10.12, 4)
}

function beauregard(b) {
  const f = street(b, [57.23, -20.94], [26.04, -71.21])
  const h = 15.61
  shell(f, h, 16.8)
  const width = f.w / 24
  for (let i = 0; i < 24; i++) {
    const x = width * (i - 11.5)
    const l = 20 + 76.69 * (i % 16)
    print(f, RANG, [l, 3, l + 76.69, 324], 0, h, x, width)
    for (const s of sides) f.box(x + s * width * 0.407, 0.11, 3.52, 0.1, 0.21, 11.99, cream)
    f.box(x - width * 0.5, 0.17, 14.22, 0.41, 0.46, 0.73, 0xc89858, 0, 0.61, 0.48)
    f.box(x - width * 0.5, 0.107, 14.88, 0.61, 0.42, 0.33, ivory)
    f.box(x, 0.118, 3.36, 2.05, 0.24, 0.17, ivory)
  }
  for (const y of [3.39, 15.22, 15.59]) course(f, y, 0.164, 0.61)
  f.box(0, -4.73, h + 0.14, f.w + 0.12, 10.25, 4.73, slate, SLATE, f.w - 7, 0.3)
  f.box(0, -12.8, h, f.w, 8.63, 3.58, slate, SLATE, f.w - 5.3, 0.12)
  for (let i = 0; i < 12; i++) {
    dormer(f, (i - 5.5) * width * 2, h + 0.14, 1.39, false)
    f.box((i - 5.5) * width * 2, -5.2, 18.44, 0.53, 1.21, 2.96, white, BRICK)
  }
  for (const i of [-2, -1, 0, 1, 2]) {
    const x = i * 10.2
    curtain(f, x, 3.71, 9.87, 1.23, i < 1 ? 0x9e2122 : 0x36322b)
  }
  fascia(f, 'bourse', -20.4, 1.404, 2.841, 5.6, 0.31)
  const end = street(b, [42.57, -10.68], [57.23, -20.94])
  print(end, RANG, [17, 3, 565, 324], 0, h, 0, end.w, 0.17)
  course(end, h - 0.28, 0.31, 0.716)
}
// The rounded block on the other side of rue Faidherbe, with its setback top storey.
function faidherbe(b) {
  const perimeter = [
    [156, -21],
    [150, -10],
    [150, -7],
    [153, -4],
    [198, 4],
    [201, -10],
    [215, -7],
    [216, -16],
    [205, -15],
    [202, -32],
    [159, -24],
  ]
  for (let i = 0; i < perimeter.length; i++) {
    const a = perimeter[i],
      q = perimeter[(i + 1) % perimeter.length],
      f = street(b, a, q)
    const w = f.w
    const point = ([x, z]) => [x, 22.95, z]
    b.tri(
      [179, 22.95, -13],
      point(a),
      point(q),
      0x747575,
      ZINC,
      [0, 0],
      a.map((n) => n / 5),
      q.map((n) => n / 5),
    )
    if (i >= 4 && i < 9) {
      f.box(0, -1, 0, w, 2, 22.94, cream, LIMESTONE)
      f.face(0, 0.025, 0, w, 22.85, 0xc9c3b9, WALL, 128, 0, Math.ceil(w / 8), 1)
      continue
    }
    const n = Math.round(w / 3.14),
      bay = w / n
    f.box(0, -1.3, 0, w, 2.6, 20.09, 0xdbcdbf, LIMESTONE)
    f.box(0, -1.46, 20, w, 2.64, 2.96, slate, ZINC, w, 1.65)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5 - n / 2) * bay
      for (let k = 0; k < 6; k++) {
        const y = k * 3.25 + (k ? 0.85 : 0.14)
        const width = bay * (k ? 0.553 : 0.83)
        f.box(x, 0.02, y, width + 0.26, 0.15, k ? 2.67 : 3.87, ivory, LIMESTONE)
        f.face(x, 0.114, y + 0.09, width, k ? 2.41 : 3.68, 0x686d71, CURTAIN, 0, 0, k ? 2 : 3, 2)
        f.box(x, 0.126, y + 0.064, 0.077, 0.06, k ? 2.48 : 3.67, cream)
        if (k >= 2 && k <= 4) balcony(f, x, y + 0.14, width + 0.29, 0.41)
      }
      portico(f, x, -0.068, 20.21, 1.9, 2.36)
    }
    for (const y of [3.73, 7.04, 16.82, 20.03, 22.89]) course(f, y, 0.22, 0.56, cream, w + 0.17)
    for (const y of [4.13, 17.24]) rails(f, 0, 0.57, y, w, 0.74)
    rails(f, 0, -0.56, 23.01, w, 0.72, metal)
  }
  for (let j = 0; j < 5; j++) {
    const g = new Frame(b, 159 + 8 * j, -11 + 1.41 * j, 0.181)
    g.box(0, 0, 22.95, 2.53, 1.78, 0.36, cream)
    g.slab(0, 0, 23.33, 2.26, 1.57, 0x727d83)
  }
  const road = new Frame(b, 116, 4, 0.18)
  tile(road, 139, 0, 0.05, 292, 26, 0xb3aa9d, FLAGS)
  tile(road, 139, 0, 0.071, 292, 9.91, 0x686461, SETTS)
  for (let s of sides) {
    tile(road, 139, s * 4.99, 0.117, 292, 0.37, 0xddd4c7, FLAGS)
    tile(road, 139, s * 4.47, 0.094, 292, 0.33, 0x4b4644, SETTS)
    tile(road, 139, s * 6.7, 0.093, 292, 0.18, 0x897f72, SETTS)
    for (let x = 14; x < 276; x += 3.31) {
      tile(road, x, s * 2.51, 0.092, 1.71, 0.174, 0xd4d1c6, FLAGS)
      if (x > 59 && !(x > 137 && x < 155) && x < 264)
        road.round(x, s * 5.49, 0.08, 0.068, 0.91, iron, 0.063, 6)
    }
  }
  for (let x of [20, 135, 163, 254])
    for (let i = -6; i <= 6; i++) tile(road, x, i * 0.717, 0.103, 3.82, 0.333, 0xdad7cc, FLAGS)
  for (let line of [
    [
      [198, 122],
      [262, 31],
      [284, -2],
      [305, -36],
    ],
    [
      [324, 100],
      [378, 51],
      [409, 14],
    ],
  ]) {
    const { band } = path(b, line)
    band(-7.63, 7.63, 0.032, 0xbcb2a3, FLAGS)
    band(-3.46, 3.46, 0.065, 0x776f68, SETTS)
  }
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      lamp(road, 22 + i * 46, s * 6.05, 0, 6.68)
      travellers(road.shift(38 + i * 46, s * 8.28), 14, 42, 3.85, 1703 + i * s, 0.066, false)
    }
    for (let j = 0; j < 19; j++) road.round(15 + j * 2.32, s * 5.43, 0, 0.065, 0.92, iron, 0.061, 7)
  }
  for (const [x, z, c] of [
    [44, -2.38, 0x808792],
    [96, 2.1, 0x884435],
    [116, -2.38, 0xf4eee4],
    [172, 2.1, 0x36373b],
    [231, 2.1, 0xd7d3cf],
  ]) {
    const car = road.shift(x, z, z < 0 ? pi : 0)
    carriage(car, c, 0.071)
  }
  for (const [x, z, angle, n, w, d] of [
    [106, 16, 0.39, 22, 12, 13],
    [111, 29, 0.86, 14, 15, 5],
    [129, 56, 0.86, 22, 34, 3],
    [36, 61, -0.7, 24, 26, 9],
    [56, 48, -0.7, 17, 24, 6],
    [78, 31, -0.7, 15, 19, 7],
    [-25, 47, 1.1, 16, 19, 3],
    [-11, 76, 1.1, 13, 24, 5],
  ])
    travellers(new Frame(b, x, z, angle), n, w, d, 187 + x, 0, false)
}

// Lead seams and roof lights step down behind the historic frontage towards the
// larger retail and theatre roofs. These use the same cut planes as the map data.
function roofscapes(b) {
  const plant = (f, x, z, y, n) => {
    for (let i = 0; i < n; i++) {
      const u = x + i * 2.1
      f.box(u, z, y, 1.81, 2.52, 0.86, 0x98948c, LIMESTONE)
      f.box(u, z, y + 0.86, 1.92, 2.63, 0.117, 0xccc8bf)
      for (const v of sides) f.round(u, z + v * 0.56, y + 0.97, 0.442, 0.076, metal, 0.43, 10)
    }
  }
  const light = (f, x, z, y, w, d) => {
    f.box(x, z, y, w, d, 0.56, 0x746e68)
    f.box(x, z, y + 0.56, w + 0.18, d + 0.18, 0.74, 0x89919e, 0, w + 0.18, 0.01)
    for (let i = 0; i <= Math.ceil(w); i++) {
      const u = x - w / 2 + (i * w) / Math.ceil(w)
      for (const s of sides) beam(f, [u, y + 1.31, z], [u, y + 0.57, z + s * (d / 2 + 0.15)], 0.067, cream)
    }
  }
  const theatre = new Frame(b, 39, 103, -0.698)
  light(theatre, 0.6, 2, 16, 11, 3.41)
  plant(theatre, -8, -3, 16, 3)
  const wing = new Frame(b, 72, 71, -0.666)
  light(wing, 0, 0, 16, 11.05, 2.21)
  const west = new Frame(b, -54, 64, -0.469)
  for (const z of [-6, -2.67, 0.6]) light(west, 2.66, z, 16, 16.4, 2.04)
  plant(west, -7.21, 4, 16, 5)
  const hotel = new Frame(b, 140, 32, 0.216)
  hotel.box(0, 0, 22.92, 16.09, 12.34, 0.64, 0x808487, ZINC, 15, 11)
  for (let i = -6; i <= 6; i++) hotel.box(i * 1.13, 0, 23.53, 0.061, 11.42, 0.105, metal)
  plant(hotel, 2.9, -2.76, 23.59, 2)
  light(hotel, -1.78, 2.14, 23.59, 6, 2.21)
}

export { street, print, course, balcony, rails, curtain, roof, dormer, townhouse }
export function downtown() {
  return [carlton, south, west, north, beauregard, faidherbe, roofscapes].map((draw) => {
    const b = new Batch()
    draw(b)
    return b.finish()
  })
}

export function carriage(car, c, y) {
  car.box(0, 0, y + 0.19, 4.29, 1.83, 0.61, c)
  car.box(-0.17, 0, y + 0.8, 3.11, 1.79, 0.68, 0x37404b, 0, 1.89, 1.48)
  car.box(-0.17, 0, y + 1.47, 1.93, 1.52, 0.088, c)
  for (const s of sides) {
    car.box(-0.246, s * 0.82, y + 0.81, 0.083, 0.092, 0.65, c)
    car.box(2.16, s * 0.62, y + 0.47, 0.082, 0.44, 0.18, ivory)
    car.box(-2.16, s * 0.62, y + 0.47, 0.082, 0.44, 0.17, red)
    for (const t of sides) car.box(1.28 * t, 0.86 * s, y + 0.03, 0.64, 0.23, 0.61, iron)
  }
}
