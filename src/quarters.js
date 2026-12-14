import {
  Batch,
  Frame,
  beam,
  tint,
  rng,
  SLATE,
  ZINC,
  BRICK,
  LIMESTONE,
  RANG,
  CURTAIN,
  QUARTIER,
  RETAIL,
  CIVIC,
} from './geometry.js'
import { street, print, course, balcony, rails, curtain, roof, dormer, townhouse } from './downtown.js'
import { frontages } from './plots.js'
import { travellers } from './street.js'
import { fascia } from './signs.js'
const pi = Math.PI,
  sides = [-1, 1],
  stone = 0xd6c5ac,
  light = 0xf2e8d7,
  pale = 0xe5dccb,
  lead = 0x505460,
  black = 0x27282b,
  white = 0xffffff,
  ochre = 0xb99466,
  brass = 0xcb9f51,
  grey = 0x86817a,
  brick = 0x943d2b,
  wine = 0x852529

function plate(f, key, x, y, w) {
  f.box(x, 0.306, y, w, 0.107, 0.61, 0xebe4d3)
  f.face(x, 0.369, y + 0.033, w - 0.067, 0.54, 0x154a66)
  fascia(f, key, x, 0.388, y + 0.042, w - 0.19, 0.502)
}

function capital(f, x, z, y, r) {
  f.round(x, z, y, r, 0.231, stone, r * 1.6, 12)
  for (let j = 0; j < 8; j++) {
    const g = f.shift(x, z, (j * pi) / 4)
    g.round(0, r * 1.24, y + 0.14, r * 0.33, 0.307, light, r * 0.48, 7)
  }
  f.box(x, z, y + 0.451, r * 3.7, r * 3.7, 0.171, pale)
}

// A barrel vault with open ends. Each strip joins the soffit to the stonework
// above the curve, leaving the road and its sightline clear all the way through.
function vault(f, half, rise, spring, ceil, depth) {
  const n = 40
  const at = (i, d, z) =>
    f.p((half + d) * Math.cos((i * pi) / n), spring + (rise + d) * Math.sin((i * pi) / n), z)
  for (let i = 0; i < n; i++) {
    f.b.quad(
      at(i, 0, 0),
      at(i + 1, 0, 0),
      at(i + 1, 0, -depth),
      at(i, 0, -depth),
      stone,
      LIMESTONE,
      0,
      0,
      0.085,
      depth / 4,
    )
    for (const z of [0, -depth]) {
      const top = (j) => f.p(half * Math.cos((j * pi) / n), ceil, z)
      f.b.quad(at(i, 0, z), at(i + 1, 0, z), top(i + 1), top(i), pale, LIMESTONE, (i / n) * 3, 0, 3 / n, 1)
      for (const [r, q, off, col] of [
        [0, 0.089, 0.182, light],
        [0.089, 0.371, 0.123, stone],
        [0.371, 0.481, 0.16, light],
      ]) {
        const p = (j, a) => at(j, a, z + (z === 0 ? off : -off))
        f.b.quad(p(i, r), p(i + 1, r), p(i + 1, q), p(i, q), i % 2 ? col : tint(col, 0.976))
      }
    }
  }
}

function galerie(b) {
  const f = street(b, [-25.92, -36.04], [-10.37, -42.77]),
    w = f.w,
    d = 10.61,
    spring = 7.23,
    ceil = 11.29
  const r = 3.58,
    side = w / 2 - r
  for (const s of sides) {
    const x = (r + side / 2) * s
    f.box(x, -d / 2, 0, side, d, ceil, pale, LIMESTONE)
    // Shop windows and mezzanine galleries on the two sides of the arch.
    print(f, QUARTIER, [645, 990, 1064, 1250], 0, 3.84, x, side, 0.04, s > 0 ? 0xb6ac9e : 0xfff1da)
    for (let j = -1; j <= 1; j++)
      print(f, QUARTIER, [15, 300, 132, 541], 3.89, 2.91, x + j * side * 0.309, side * 0.307)
    f.box(x, 0.12, 3.74, side, 0.51, 0.24, stone)
    f.box(x, 0.14, 6.81, side, 0.54, 0.19, light)
    curtain(f, x, 3.87, side - 0.22, 1.31, s > 0 ? 0x47413e : 0xe2d7bc)
    if (s < 0) {
      f.box(x, 0.24, 4.17, side, 0.45, 0.89, 0x224941)
      fascia(f, 'voute', x, 0.477, 4.24, side * 0.76, 0.72)
    } else {
      fascia(f, 'brass', x, 1.52, 3.065, side * 0.74, 0.283)
      rails(f, x, 0.365, 4, side, 0.74)
    }
    print(f, QUARTIER, [5, 282, 138, 618], 7, 4.28, x, side)
    balcony(f, x, 7.74, 1.98, 0.41)
    const col = s * (r + 0.028)
    f.box(col, 0.023, 0, 1.012, 1.095, 0.29, grey)
    f.round(col, 0.02, 0.28, 0.521, 0.49, stone, 0.407, 16)
    f.round(col, 0.02, 0.77, 0.393, 5.86, pale, 0.334, 18, LIMESTONE)
    for (const y of [0.82, 4.08, 6.48]) f.round(col, 0.017, y, 0.463, 0.146, light, 0.464, 16)
    capital(f, col, 0.03, 6.61, 0.364)
    const inside = f.shift(s * r, -d / 2, (s * pi) / 2)
    for (let j = 0; j < 4; j++) {
      const u = (d * (j - 1.5)) / 4
      print(inside, QUARTIER, [653, 995, 842, 1249], 0.18, 3.67, u, d / 4, 0.054, 0xb3afa8)
      print(inside, QUARTIER, [25, 286, 129, 573], 4.3, 2.57, u, d / 4, 0.063, 0xd6d3cc)
      inside.box(u - d / 8, 0.064, 0, 0.236, 0.226, 7.19, pale)
    }
    inside.box(0, 0.146, 3.94, d, 0.18, 0.318, stone)
    inside.box(0, 0.124, 7.06, d, 0.225, 0.17, light)
    const back = f.shift(x, -d, pi)
    print(back, QUARTIER, [627, 634, 968, 1249], 0, ceil, 0, side)
  }
  vault(f, r, 3.032, spring, ceil, d)
  for (let i = 0; i < 9; i++) {
    const y = 7.27 + i * 0.308
    const width = 2 * r * Math.sqrt(1 - ((y - spring) / 3.032) ** 2)
    f.box(0, 0.221, y, width, 0.066, 0.04, black)
  }
  for (const x of [-1.85, 0, 1.85]) f.box(x, 0.22, 7.25, 0.052, 0.059, x === 0 ? 2.93 : 2.56, black)
  fascia(f, 'alcide', 0, 0.317, 7.37, 5.47, 1.51)
  fascia(f, 'small', 0, 0.324, 8.95, 2.77, 0.51)
  const H = 19.64
  f.box(0, -d / 2, ceil, w, d, H - ceil, pale, LIMESTONE)
  print(f, QUARTIER, [2, 4, 625, 620], ceil, H - ceil)
  print(f.shift(0, -d, pi), QUARTIER, [2, 4, 625, 620], ceil, H - ceil, 0, w)
  for (const y of [11.97, 16.15]) {
    balcony(f, 0, y, 9.84, 0.91)
    for (const s of sides) balcony(f, s * w * 0.397, y, 2.31, 0.58)
    for (let j = -2; j <= 2; j++) {
      const x = j * 2.219
      f.box(x, 0.334, y - 0.68, 0.42, 0.746, 0.59, stone, 0, 0.69, 1.09)
      f.round(x, 0.82, y - 0.412, 0.174, 0.264, light, 0.27, 10)
    }
  }
  for (const y of [11.15, 19.27, 19.53]) course(f, y, 0.233, 0.75)
  f.box(0, -d / 2, H, w, d, 2.17, lead, ZINC, w - 2, d - 3)
  for (let i = 0; i < 30; i++) {
    const at = (j, o) => f.p((j - 15) * 0.36, 19.74 + 1.16 * (1 - ((j - 15) / 15) ** 2) + o, 0.326)
    const base = (j) => f.p((j - 15) * 0.36, 19.7, 0.326)
    b.quad(base(i), base(i + 1), at(i + 1, 0), at(i, 0), pale)
    b.quad(at(i, 0), at(i + 1, 0), at(i + 1, 0.201), at(i, 0.201), light)
  }
  for (let j = -5; j <= 5; j++) f.box(j * 0.94, 0.264, 18.98, 0.327, 0.517, 0.38, stone, 0, 0.42, 0.74)
  // The white corner between the gallery and the return to place du Théâtre.
  const g = street(b, [-10.37, -42.77], [-6.1, -41.8])
  townhouse(g, 15.63, 7.9, 1, 3, 'mansard', 1)
  travellers(f.shift(0, 5.51), 18, 23, 6, 192, 0, false)
  travellers(f.shift(0, -3.4), 5, 4.71, 8, 738, 0, false)
}

export function credit(f, h) {
  const w = f.w
  if (w < 5) {
    f.box(0, 0.02, 0, w, 0.52, h, stone, LIMESTONE)
    return
  }
  const n = Math.max(2, Math.round(w / 4.52)),
    bay = w / n
  f.box(0, -0.058, 0, w, 0.44, h, pale, LIMESTONE)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * bay
    f.box(x, 0.12, 0, bay, 0.44, 5.42, 0x968d81, LIMESTONE)
    const entry = j === Math.floor(n / 2)
    f.face(x, 0.369, entry ? 0.021 : 1.32, bay * 0.667, entry ? 5.17 : 3.37, 0x456071, CURTAIN, 0, 0, 5, 4)
    f.box(x, 0.14, 5.49, bay, 0.343, h - 5.49, 0xf3deda, BRICK)
    for (const s of sides) {
      f.box(x + s * bay * 0.461, 0.29, 5.22, 0.534, 0.554, h - 5.39, light, LIMESTONE)
      f.box(x + s * bay * 0.337, 0.29, 6, 0.151, 0.4, h - 7.45, pale)
    }
    const storey = (h - 6.4) / 4
    for (let k = 0; k < 4; k++) {
      const y = 5.75 + k * storey
      f.box(x, 0.28, y, bay * 0.661, 0.32, storey, pale, LIMESTONE)
      f.face(x, 0.478, y + 0.31, bay * 0.596, storey * 0.703, 0x677d8c, CURTAIN, 0, 0, 4, 2)
      for (let j = -1; j <= 1; j++)
        f.box(x + j * bay * 0.15, 0.497, y + 0.306, 0.079, 0.074, storey * 0.71, pale)
      f.box(x, 0.483, y + 0.295 + storey * 0.52, bay * 0.616, 0.088, 0.096, stone)
      f.box(x, 0.443, y + 0.16, bay * 0.679, 0.531, 0.173, light)
      if (k === 0) rails(f, x, 0.762, y + 0.36, bay * 0.631, 0.646)
    }
  }
  for (const y of [0.28, 5, 5.55, h - 1.07, h - 0.27]) course(f, y, 0.362, 1.1)
  roof(f, h, 12, n, 'mansard', 3.95)
}

// The store shares an irregular block with the rear parking deck.
function printemps(f, h) {
  const w = f.w,
    grey = 0xb0aba5,
    steel = 0x373439
  f.box(0, -0.12, 0.1, w, 0.57, h - 0.1, steel)
  for (let j = -2; j <= 2; j++) {
    const x = (w / 5) * j
    print(f, RETAIL, j % 2 ? [3, 11, 623, 286] : [2, 298, 624, 549], 0.23, 3.84, x, w / 5 - 0.26, 0.219)
    for (const side of sides) {
      f.box(x + side * (w / 10 - 0.135), 0.24, 0.14, 0.255, 0.22, 4.28, steel)
      f.box(x + side * 1.05, 0.276, 0.2, 0.072, 0.121, 3.93, black)
    }
    fascia(f, 'printemps', x, 0.194, 4.235, 2.11, 0.28)
  }
  f.box(0, 1.21, 4.61, w + 1, 2.86, 0.452, steel)
  f.box(0, 2.64, 4.68, w + 1, 0.117, 0.216, grey)
  for (let j = -13; j <= 13; j++) {
    f.box(j * 1.86, 1.38, 4.49, 0.077, 2.49, 0.132, black)
    f.box(j * 1.86, 2.05, 4.46, 0.46, 0.203, 0.16, 0xffe3a8)
  }
  const n = 32,
    step = w / n
  f.box(0, 0.17, 5.06, w, 0.45, h - 5, 0x66615b)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * step
    for (const [y, height] of [
      [5.08, 3.27],
      [8.37, 1.22],
      [9.61, 6.22],
      [15.85, 5.11],
      [20.98, h - 21],
    ]) {
      f.face(
        x,
        0.43,
        y,
        step - 0.027,
        height - 0.019,
        y === 8.37 ? 0xd6d7d2 : tint(0xbdb9b5, 0.985 + 0.027 * Math.sin(j * 43)),
      )
    }
    if (j % 3 === 0) f.box(x, 0.545, 9.12, 0.104, 0.26, 0.156, black)
  }
  f.box(0, 0.32, h - 0.15, w + 0.36, 1.62, 0.47, steel)
  f.box(0, 0.36, h + 0.32, w + 0.42, 1.97, 0.212, 0xa29c90)
  for (const s of sides) {
    f.box(s * (w / 2 - 0.67), 0.57, 5, 1.32, 0.72, h - 4.9, stone, LIMESTONE)
    const x = s * 18.73
    f.box(x, 0.52, 10.01, 5.79, 0.31, 12.47, steel)
    print(f, RETAIL, s < 0 ? [16, 29, 167, 270] : [432, 34, 591, 274], 10.12, 11.98, x, 5.63, 0.72)
    for (const y of [10, 22.12]) f.box(x, 0.71, y, 6, 0.29, 0.14, grey)
    for (let i = 0; i < 3; i++) f.box(20.82 * s, 1.25, 5.88 + i * 6.32, 0.21, 2.31, 0.17, steel)
    const sign = f.shift(20.82 * s, 2.34, (-s * pi) / 2)
    sign.box(0, 0, 5.62, 2.38, 0.21, 13.43, black)
    for (const side of sides)
      fascia(sign.shift(0, 0, side > 0 ? 0 : pi), 'printemps', 0, 0.124, 6.29, 1.61, 12.01, true)
  }
  fascia(f, 'shadow', 0.12, 0.58, 15.67, 17.6, 2.56)
  fascia(f, 'printemps', 0, 0.71, 15.81, 17.6, 2.56)
  f.box(0, -26, h, w, 51, 0.44, 0x767674)
  for (let row = 0; row < 3; row++) {
    for (let j = -7; j <= 7; j++) f.slab(j * 2.68, -7 - row * 16, h + 0.49, 0.082, 9.3, 0xe7e2ce)
    f.slab(0, -7 - row * 16, h + 0.49, 37.54, 0.123, 0xe7e2ce)
  }
  for (const s of sides) f.box(s * (w / 2 - 0.25), -26, h, 0.29, 51, 0.98, stone)
}

function retailFront(f, id, h, top, group, style) {
  const w = f.w,
    step = Math.max(1, Math.round(w / 2.74)),
    dx = w / step
  const ped = group === 'bethune',
    shop = Math.min(h * 0.47, ped ? 4.64 : 4.12)
  const n = Math.max(1, Math.round((h - shop) / 3.66)),
    dy = (h - shop) / n
  const grey = id % 9 < 4,
    tone = [white, 0xffeddf, 0xece6d9, 0xeadbcb, 0xffedcf][id % 5]
  const tintShop = style === 'mango' ? 0xffffff : 0xf2ece1
  f.box(0, -0.17, 0, w, 0.431, h, stone, LIMESTONE)
  for (let i = 0; i < step; i++) {
    const x = dx * (i + 0.5 - step / 2),
      left = (grey ? 629 : 2) + (i % 4) * 155.7
    for (let k = 0; k < n; k++) {
      const j = Math.min(2, n - 1 - k),
        y = shop + dy * k
      const bounds = [552, 795, 1042, 1251]
      if (id % 5 === 3) {
        let u = 10 + (i % 5) * 121.5
        print(f, QUARTIER, [u, k === 0 ? 281 : 2, u + 121, k === 0 ? 621 : 281], y, dy, x, dx, 0.065, tone)
      } else if (id % 5 === 2) {
        let u = 646 + (i % 5) * 108.5
        print(f, QUARTIER, [u, k === 0 ? 201 : 4, u + 108, k === 0 ? 389 : 201], y, dy, x, dx, 0.065, tone)
      } else print(f, RETAIL, [left, bounds[j], left + 155.7, bounds[j + 1]], y, dy, x, dx, 0.065, tone)
      f.box(x, 0.13, y + 0.067, dx * 0.734, 0.29, 0.113, light)
    }
    f.box(x - dx * 0.5, 0.09, shop, 0.174, 0.222, h - shop, pale)
    f.box(x - dx * 0.5, 0.129, h - 0.713, 0.251, 0.234, 0.519, light, 0, 0.411, 0.443)
  }
  for (let k = 1; k < n; k++) course(f, shop + k * dy - 0.088, 0.125, 0.372, stone)
  const panes = Math.max(1, Math.round(w / 8.24))
  for (let j = 0; j < panes; j++) {
    const x = ((j + 0.5 - panes / 2) * w) / panes
    const box =
      style === 'mango'
        ? [633, 3, 1248, 289]
        : [
            [2, 299, 623, 546],
            [631, 303, 1250, 546],
            [632, 5, 1250, 289],
            [4, 16, 624, 280],
            [635, 393, 1247, 622],
          ][id % 5]
    print(
      f,
      id % 5 === 4 && !style ? QUARTIER : RETAIL,
      box,
      0.162,
      shop - 0.162,
      x,
      w / panes,
      0.098,
      tintShop,
    )
    for (const s of sides) {
      f.box(
        x + s * ((w / panes) * 0.5 - 0.115),
        0.187,
        0.12,
        0.223,
        0.349,
        shop - 0.12,
        id % 2 ? lead : stone,
      )
      f.box(x + ((s * w) / panes) * 0.144, 0.155, 0.18, 0.052, 0.099, shop * 0.7, black)
    }
    f.box(x, 0.127, 0.139, w / panes, 0.343, 0.117, lead)
  }
  course(f, shop, 0.262, 0.701, light)
  if (style === 'mango') {
    f.box(0, 0.211, 3.53, w, 0.342, 1, black)
    fascia(f, 'mango', 0, 0.407, 3.62, 3.77, 0.783)
    plate(f, 'bethune', w / 2 - 1.3, 5, 2.38)
  } else if (id % 6 === 1)
    curtain(f, 0, shop - 0.18, w - 0.1, ped ? 0.846 : 1.13, id % 2 ? 0x651a26 : 0x342f2a)
  if (id % 4 === 2 && w < 15 && n > 1) balcony(f, 0, shop + 0.293, w - 0.15, 0.453)
  if (group === 'solferino' && id === 34396706) plate(f, 'solferino', w / 2 - 1.25, 5.05, 2.21)
  const rise = Math.min(5.45, Math.max(2.52, top - h))
  if (w < 25) roof(f, h, 9.19, Math.max(1, Math.round(w / 3.84)), id % 4 === 0 ? 'gable' : 'mansard', rise)
  else {
    course(f, h - 0.28, 0.33, 0.91)
    f.box(0, -4.5, h, w, 9, 0.66, 0x9b9792)
  }
}

// One glazed shopfront crosses seven small offsets in the recorded building line.
function arcade(b) {
  const f = street(b, [48, 272.9], [28.5, 308.7])
  const w = f.w
  f.box(0, -0.31, 0, w, 1.41, 18.76, pale, LIMESTONE)
  const glass = f.shift(0, 0.624)
  const dx = w / 5
  for (let j = -2; j <= 2; j++) {
    const x = j * dx
    print(glass, RETAIL, j === 0 ? [631, 3, 1251, 292] : [4, 298, 623, 547], 0.186, 4.48, x, dx - 0.28, 0.046)
    glass.face(x, 0.058, 4.7, dx, 12.34, 0xc2d5e0, CURTAIN, 0, 0, 4, 3)
    for (let k = 0; k < 8; k++) {
      const at = x + ((k + 0.5) / 8 - 0.5) * dx
      glass.box(at, 0.191, 11.91, 0.066, 0.287, 5.19, k % 2 ? black : grey)
      glass.box(at, 0.129, 5.18, 0.047, 0.162, 6.78, 0x828784)
    }
    glass.box(x, 0.29, 11.72, dx, 0.65, 0.173, lead)
    glass.box(x - dx / 2, 0.024, 0, 0.473, 1.113, 17.34, pale, LIMESTONE)
    glass.box(x, 0.117, 4.59, dx, 0.419, 0.37, lead)
    if (j % 2 === 0) glass.box(x, 0.484, 4.76, dx, 1.34, 0.164, 0x939fa6)
  }
  glass.box(0, -0.216, 17.06, w + 0.18, 1.72, 1.65, stone, LIMESTONE)
  glass.box(0, -0.35, 18.66, w + 0.33, 1.89, 0.33, lead)
  for (const s of sides) glass.box(s * w * 0.49, 0, 0, 0.78, 1.16, 18.69, pale, LIMESTONE)
}

function cinema(b) {
  const f = street(b, [-7.8, 352.5], [6.6, 327.2])
  const w = f.w
  f.box(0, -0.26, 0, w, 1.19, 12.67, stone, LIMESTONE)
  f.box(0, 0.36, 0, w, 0.27, 4.26, black)
  f.face(5.15, 0.521, 0.21, 15.97, 3.71, 0x5e758d, CURTAIN, 0, 0, 11, 2)
  for (let i = -4; i <= 4; i++) {
    f.box(5.15 + i * 1.91, 0.589, 0.14, 0.093, 0.162, 3.92, black)
    f.box(5.25 + i * 1.91, 0.662, 1.18, 0.046, 0.076, 0.584, stone)
  }
  f.box(5.15, 0.618, 3.17, 15.89, 0.173, 0.141, black)
  print(f, RETAIL, [632, 6, 1251, 289], 0.16, 3.84, -8.12, 10.56, 0.528)
  for (const y of [4.11, 6.95, 8.47, 12.42]) f.box(0, 0.559, y, w + 0.27, 0.94, 0.206, light)
  for (let j = -6; j <= 6; j++) {
    const x = (j * w) / 13
    f.box(x, 0.527, 4.49, 1.72, 0.35, 2.32, black)
    // Poster panels use cropped city details behind hand-set title bands.
    const ink = [0x126f98, 0xa4392c, 0x3e4260, 0x345550, 0xe8983d, 0x743428, 0x546d9a][(j + 6) % 7]
    const [sheet, rect] = [
      [CIVIC, [792, 123, 1071, 504]],
      [RETAIL, [20, 19, 218, 286]],
      [QUARTIER, [645, 651, 899, 975]],
      [CIVIC, [41, 2, 365, 453]],
      [RETAIL, [324, 24, 521, 276]],
      [QUARTIER, [1, 627, 405, 1240]],
      [RETAIL, [451, 302, 622, 545]],
    ][(j + 6) % 7]
    print(f, sheet, rect, 4.66, 2.02, x, 1.554, 0.726, tint(ink, 1.52))
    f.face(x, 0.74, 4.63, 1.55, 0.539, ink)
    for (let i = 0; i < 4; i++) f.face(x, 0.751, 4.78 + i * 0.064, 1.22 - i * 0.178, 0.029, white)
    f.face(x, 0.74, 6.46, 1.55, 0.219, ink)
    f.face(x, 0.751, 6.54, 1.11, 0.061, 0xffe5bb)
    f.box(x, 0.47, 8.61, 1.69, 0.25, 3.52, light)
    f.face(x, 0.613, 8.8, 1.316, 3.07, 0x808892, CURTAIN, 0, 0, 2, 2)
  }
  for (const side of sides) {
    const x = side * 6.78
    f.box(x, 0.859, 7.02, 4.33, 0.39, 1.73, 0x1c366f)
    fascia(f, 'ugc', x, 1.074, 7.51, 3.99, 0.817)
    for (let j = -1; j <= 1; j++) {
      const g = f.shift(x + j * 4.68, 0.63, pi / 2)
      g.box(-1.08, 0, 12.23, 2.26, 0.077, 0.077, black)
      g.box(-1.09, 0, 8.91, 1.83, 0.093, 3.22, 0x174981)
      for (let k of sides)
        fascia(g.shift(-1.09, 0, k > 0 ? 0 : pi), 'cinema', 0, 0.065, 9.09, 0.77, 2.73, true)
    }
  }
}

function frontage(b, group) {
  for (const [id, x, z, u, v, h, top, style] of frontages[group]) {
    if (id === 21049468 || id === 34396451) continue
    if (group === 'bethune' && [34399826, 34399920, 34399926, 34399927].includes(id)) continue
    const line = street(b, [x, z], [u, v])
    const f = line.shift(0, 0.167)
    const w = (f.w = line.w)
    const rand = rng(id * 11)
    if (style === 'printemps') {
      printemps(f, h)
      continue
    }
    if (['bethune', 'extension', 'solferino'].includes(group)) {
      retailFront(f, id, h, top, group, style)
      continue
    }
    if (style === 'credit') {
      credit(f, h)
      const door = (Math.floor(Math.round(w / 4.52) / 2) + 0.5 - Math.round(w / 4.52) / 2) * 4.52
      if (w > 16) {
        const g = f.shift(door, 0.626)
        g.box(0, 0, 0.134, 3.78, 0.589, 4.83, lead)
        g.face(0, 0.316, 0.17, 3.55, 4.62, 0x293038, CURTAIN, 0, 0, 5, 5)
        for (let i = 0; i < 20; i++) {
          const at = (j, r) => g.p(r * Math.cos((j * pi) / 20), 4.606 + r * Math.sin((j * pi) / 20), 0.52)
          g.b.tri(at(0, 0), at(i, 1.867), at(i + 1, 1.867), 0x312b27)
          g.b.quad(at(i, 1.867), at(i + 1, 1.867), at(i + 1, 2.347), at(i, 2.347), i % 2 ? light : stone)
        }
        for (const s of sides) g.round(s * 2.1, 0.267, 0.115, 0.3, 4.53, stone, 0.254, 10)
        g.box(0, 0.472, 6.251, 0.638, 0.71, 0.862, light, 0, 0.831, 0.71)
      }
      continue
    }
    const ornate = style === 'terrace' || style === 'brasserie'
    const type = style === 'meert' ? 0 : ornate ? 1 : id % 6
    const col = [0xfff8e8, white, 0xf3e1cf, 0xe8d6c7, 0xf7f8f4, 0xf1c48b, 0xffdfa9, 0xe1ccc4][id % 8]
    const rise = Math.max(2.49, Math.min(5.32, top - h))
    const n = Math.max(1, Math.round(w / (type === 1 ? 2.16 : 2.79)))
    const floors = style === 'meert' || ornate ? 2 : Math.max(2, Math.round((h - 4.36) / 3.68))
    const shop = style === 'meert' ? 4.64 : 4.17
    f.box(0, -0.221, 0, w, 0.434, h, stone, LIMESTONE)
    const bay = w / n
    for (let k = 0; k < floors; k++) {
      const level = (h - shop) / floors,
        y = shop + level * k
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5 - n / 2) * bay,
          fl = floors - k - 1
        if (!style && (id % 5 === 1 || id % 5 === 0) && n <= 5) {
          const l = [2, 270, 510, 767, 1010][id % 4],
            r = [268, 507, 764, 1005][id % 4]
          const space = (r - l) / 3
          print(
            f,
            RANG,
            [l + (j % 3) * space, fl ? 430 : 330, l + ((j % 3) + 1) * space, fl ? 529 : 430],
            y,
            level,
            x,
            bay,
            0.04,
            col,
          )
        } else if (type === 0 || type === 3) {
          const l = 636 + (j % 6) * 102.5
          print(f, QUARTIER, [l, fl ? 807 : 631, l + 102, fl ? 974 : 806], y, level, x, bay, 0.03, col)
        } else if (type === 1 || type === 4) {
          const l = 646 + (j % 5) * 108.5
          print(
            f,
            QUARTIER,
            [l, fl ? 201 : 4, l + 108, fl ? 389 : 201],
            y,
            level,
            x,
            bay,
            0.03,
            ornate && id % 3 !== 0 ? 0xffedbe : col,
          )
        } else {
          const l = 10 + (j % 5) * 121.5
          print(f, QUARTIER, [l, fl ? 281 : 2, l + 121, fl ? 621 : 281], y, level, x, bay, 0.032, col)
        }
        f.box(x, 0.057, y + 0.29, bay * 0.767, 0.224, 0.118, light)
        if (type === 2 && k === 1 && bay > 1.8) balcony(f, x, y + 0.563, bay * 0.763, 0.375)
      }
      if (type !== 1 && type !== 4) course(f, y, 0.102, 0.299, stone)
    }
    for (let j = 0; j <= n; j++) {
      const x = bay * (j - n / 2)
      f.box(x, 0.092, shop, 0.124, 0.179, h - shop, light)
      f.box(x, 0.104, h - 0.824, 0.214, 0.306, 0.454, pale, 0, 0.396, 0.441)
    }
    const dark = type === 1 || style === 'brasserie'
    let cols = Math.max(1, Math.round(w / 8.9))
    for (let i = 0; i < cols; i++) {
      const rect = dark
        ? [635, 392, 1248, 621]
        : type === 0 || type === 5
          ? [631, 979, 1249, 1250]
          : [818, 821, 1248, 941]
      print(
        f,
        dark || type === 0 || type === 5 ? QUARTIER : RANG,
        rect,
        0.015,
        shop,
        ((i + 0.5 - cols / 2) * w) / cols,
        w / cols,
        0.051,
        white,
      )
    }
    course(f, shop, 0.233, 0.51, pale)
    for (const s of sides) f.box(s * (w / 2 - 0.095), 0.091, 0, 0.181, 0.253, shop, lead)
    if (style === 'meert') {
      for (let j = 0; j < 6; j++) {
        const x = ((j - 2.5) * w) / 6
        f.box(x - w / 12, 0.134, 0, 0.159, 0.365, shop, 0x293434)
        f.box(x - w / 12, 0.343, 0.19, 0.04, 0.048, shop - 0.22, brass)
      }
      balcony(f, 0, shop + 0.242, w, 0.44)
      f.box(0, 0.32, 3.39, 2.91, 0.39, 0.653, 0x2b2b28)
      for (let j = 0; j < 18; j++) {
        const x = w * ((j + 0.5) / 18 - 0.5)
        f.box(x, 0.486, 5.06, 0.054, 0.041, 0.568, brass)
        f.round(x, 0.479, 5.611, 0.054, 0.073, brass, 0.039, 6)
      }
      fascia(f, 'meert', 0, 0.531, 3.426, 2.62, 0.558)
      plate(f, 'esquermoise', w * 0.371, 5.68, 2.24)
    } else if (ornate || rand() > 0.6) {
      const colour = ornate
        ? [0x911c27, 0x631917, 0x2b2826, 0xb52a27][id % 4]
        : [0x47252a, 0x2a3033, 0x1f3f38, 0xb8a17b][id % 4]
      curtain(f, 0, 3.861, w - 0.14, ornate ? 1.744 : 0.852, colour)
      if (ornate)
        fascia(f, style === 'brasserie' ? 'chicoree' : 'rihour', 0, 1.96, 3.032, Math.min(4, w * 0.69), 0.317)
    }
    if (group === 'nationale' && id % 3 !== 1) balcony(f, 0, shop + 0.304, w, 0.525)
    const depth = group === 'rihour' ? 9.25 : 8.23
    roof(
      f,
      h,
      depth,
      Math.min(7, Math.max(1, Math.round(w / 3.64))),
      id % 3 === 1 ? 'gable' : 'mansard',
      rise,
    )
  }
}

function palace(b) {
  const f = street(b, [-92.4, 187.2], [-101, 177.7])
  // The memorial stands in front of the south-east end of the chapel.
  const t = f.shift(3.73, -11.63)
  const h = 19.56,
    r = 6.58,
    length = 13.61
  const fabric = 0xdac8ac
  function chapelBay(g, w) {
    const n = Math.round(w / 4.43)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5),
        l = 11 + 201 * (i % 3)
      print(g, QUARTIER, [l, 631, l + 201, 1250], 0.056, h - 0.056, x, w / n, 0.033, white)
      const post = x - w / (2 * n)
      g.box(post, 0.311, 0.01, 0.832, 1.56, 7.25, fabric, LIMESTONE, 0.762, 1.36)
      g.box(post, 0.27, 7.25, 0.78, 1.39, 0.93, pale, 0, 0.65, 0.863)
      g.box(post, 0.205, 8.18, 0.659, 0.906, 9.63, stone, LIMESTONE, 0.553, 0.766)
      g.box(post, 0.217, 17.81, 0.573, 0.811, 1.14, light, 0, 0.177, 0.271)
      g.round(post, 0.22, 18.95, 0.172, 0.815, ochre, 0.027, 6)
      for (const y of [0.45, 6.71, 9.32, 13.32, 16.62])
        g.box(post, 0.241, y, y < 8 ? 0.962 : 0.728, y < 8 ? 1.79 : 1.02, 0.182, pale)
    }
    for (const y of [0.311, 6.57, h - 0.286]) g.box(0, 0.066, y, w + 0.159, 0.45, 0.231, light)
  }
  t.box(0, 0, 0, length, 2 * r, h, fabric, LIMESTONE)
  for (const s of sides) chapelBay(t.shift(0, s * r, s === 1 ? 0 : pi), length)
  chapelBay(t.shift(-length / 2, 0, pi / 2), r * 2)
  t.box(0, 0, h - 0.124, length, 2 * r + 0.35, 8.7, 0x80828e, SLATE, length, 0.119)
  const a = t.shift(length / 2, 0)
  for (let j = -2; j < 3; j++) {
    const p = (n, y, d) => a.p(Math.cos((n * pi) / 5) * d, y, Math.sin((n * pi) / 5) * d)
    const u = p(j - 0.5, 0, r),
      v = p(j + 0.5, 0, r),
      u1 = p(j - 0.5, h, r),
      v1 = p(j + 0.5, h, r)
    const g = street(b, [v[0], v[2]], [u[0], u[2]])
    chapelBay(g, g.w)
    b.quad(v, u, u1, v1, stone, LIMESTONE)
    b.tri(u1, v1, p(0, h + 8.58, 0), 0x83858e, SLATE, [0, 0], [0.92, 0], [0.46, 2.02])
    beam(
      a,
      [Math.cos(((j - 0.5) * pi) / 5) * r, h, r * Math.sin(((j - 0.5) * pi) / 5)],
      [0, h + 8.58, 0],
      0.101,
      lead,
    )
  }
  const sp = t.shift(1.8, 0)
  for (const [y, rb, l, rt, c] of [
    [25.19, 1.13, 4.7, 1.14, lead],
    [29.89, 1.32, 0.33, 1.36, stone],
    [30.22, 1.51, 0.917, 1.18, lead],
    [31.137, 1.18, 6.77, 0.055, 0x484552],
    [37.907, 0.138, 0.729, 0.025, brass],
  ])
    sp.round(0, 0, y, rb, l, c, rt, 8)
  for (let i = 0; i < 8; i++) sp.shift(0, 0, ((i + 0.5) * pi) / 4).face(0, 1.069, 28.72, 0.42, 1.02, 0x23212a)
  const tower = t.shift(-6.2, -8.125, pi / 8)
  tower.round(0, 0, 0, 2.81, 17.7, 0x93543e, 2.81, 8, BRICK)
  tower.round(0, 0, 17.7, 3.03, 0.37, light, 3.03, 8)
  tower.round(0, 0, 18.07, 3.05, 5.13, lead, 0.22, 8)
  for (let j = 0; j < 8; j++) {
    const g = tower.shift(0, 0, ((j + 0.5) * pi) / 4)
    for (let k = 0; k < 4; k++) g.face(0, 2.621, k * 3.615 + 1.73, 0.62, 1.69, 0x283239)
  }
  // Cut limestone plinth, fluted pilasters and three shallow narrative reliefs.
  const shell = 0xd4c2a6
  for (let k = 0; k < 4; k++)
    f.box(0, -1, 0.026 + k * 0.164, 13.34 - k * 0.456, 6.55 - k * 0.572, 0.177, grey)
  f.box(0, -2.43, 0.69, 10.91, 4.93, 21.37, shell, LIMESTONE)
  for (const s of sides) {
    f.box(4.44 * s, 0.199, 0.784, 1.91, 1.34, 15.64, light, LIMESTONE)
    f.box(3.44 * s, 0.315, 0.61, 0.464, 0.753, 15.92, stone)
    for (let j = -3; j <= 3; j++) f.box(4.44 * s + j * 0.222, 0.872, 0.816, 0.06, 0.066, 15.47, shell)
    for (const y of [0.7, 1.54, 16.17]) f.box(4.44 * s, 0.56, y, 2.267, 1.32, 0.35, pale)
  }
  f.box(0, 0.123, 16.46, 11.63, 1.92, 5.94, 0xe3d3b8, LIMESTONE)
  for (const y of [16.27, 22.32]) f.box(0, 0.095, y, 11.82, 2.22, 0.25, light)
  fascia(f, 'memorial', 0, 1.11, 19.51, 9.46, 1.22)
  fascia(f, 'dates', 0, 1.11, 18.37, 3.82, 0.72)
  for (let j = 0; j < 3; j++) f.face(0, 1.11, 17.32 + 0.231 * j, 7.33 - 0.43 * j, 0.037, 0xae9677)
  const rand = rng(1932)
  for (const y of [2.63, 7.24, 11.68]) {
    f.box(0, 0.182, y, 4.53, 0.431, 3.32, 0xb59e80, LIMESTONE)
    for (const p of [0, 3.279]) f.box(0, 0.416, y + p, 4.75, 0.924, 0.184, light)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.503,
        head = y + 1.71 + rand() * 1.21
      const c = tint(light, 0.698 + rand() * 0.258)
      const shoulder = x + rand() * 0.28 - 0.14
      beam(f, [x, y + 0.249, 0.53], [shoulder, head - 0.232, 0.598], 0.413, c, 0.465)
      beam(f, [x - 0.21, y + 0.261, 0.74], [shoulder, head * 0.5 + y * 0.5, 0.779], 0.144, stone, 0.158)
      f.round(x, 0.68, head - 0.258, 0.188, 0.419, c, 0.24, 7)
      beam(f, [x - 0.26, head - 0.416, 0.831], [x + 0.236, head - 1.18, 0.842], 0.154, pale)
    }
  }
  for (let j = 0; j < 32; j++) {
    const p = (k, r) => f.p(r * Math.cos((k * pi) / 16), 16.55 + r * Math.sin((k * pi) / 16), 1.277)
    b.tri(p(0, 0), p(j, 1.246), p(j + 1, 1.246), 0x807359)
    b.quad(p(j, 1.235), p(j + 1, 1.235), p(j + 1, 1.525), p(j, 1.525), light)
  }
  f.round(0, 1.347, 15.58, 0.807, 0.726, stone, 0.363, 12)
  for (const s of sides) {
    f.box(0.248 * s, 1.878, 16.964, 0.244, 0.038, 0.048, ochre)
    f.box(0.167 * s, 1.858, 16.42, 0.177, 0.092, 0.029, ochre)
    for (let j = 0; j < 5; j++) f.round(s * 0.453, 1.782, 16.887 - 0.132 * j, 0.111, 0.164, ochre, 0.152, 6)
  }
  f.box(0, 1.935, 16.51, 0.131, 0.174, 0.389, stone, 0, 0.072, 0.084)
  f.round(0, 1.434, 16.306, 0.384, 1.073, light, 0.478, 9)
  f.box(0, 1.19, 17.347, 1.227, 0.856, 0.196, brass)
}

function metro(b) {
  const t = new Frame(b, -40.34, 183.55, 0.359)
  t.box(0, 0, 0.062, 10.41, 10.41, 0.56, 0xbfb5a3, LIMESTONE)
  for (let i = 0; i < 4; i++) {
    const f = t.shift(0, 0, (i * pi) / 2)
    const apex = f.p(0, 4.236, 0)
    b.tri(f.p(-4.52, 0.627, 4.52), f.p(4.52, 0.627, 4.52), apex, 0x93b4ae, CURTAIN, [0, 0], [4, 0], [2, 2])
    for (let j = -2; j <= 2; j++)
      beam(f, [j * 2.26, 0.645, 4.52], [0, 4.27, 0], j % 2 === 0 ? 0.151 : 0.063, 0xb7bfbc)
    for (let j = 1; j < 4; j++) {
      const w = 4.52 - j * 1.13,
        y = 0.658 + j * 0.902
      beam(f, [-w, y, w], [w, y, w], 0.064, 0xc7cfca)
    }
    for (const s of sides) beam(f, [s * 3.39, 0.66, 4.52], [s * 1.13, 2.461, 2.26], 0.084, stone)
  }
  const m = new Frame(b, -27.5, 188.2, -0.421)
  m.round(0, 0, 0.059, 3.844, 0.241, stone, 3.846, 8)
  for (let i = 0; i < 8; i++) {
    const g = m.shift(0, 0, (i * pi) / 4)
    if (i !== 4 && i !== 0) g.face(0, 3.41, 0.27, 2.833, 2.75, 0x58828d, CURTAIN, 0, 0, 3, 2)
    g.box(1.414, 3.39, 0.264, 0.15, 0.168, 2.911, lead)
  }
  m.round(0, 0, 3.08, 4.159, 0.243, grey, 4.203, 8)
  m.round(0, 0, 3.323, 4.203, 0.811, pale, 1.271, 8)
  m.round(0, 0, 4.134, 1.28, 0.326, lead, 0.174, 8)
  for (let i = 0; i < 2; i++) {
    const f = m.shift(3.46 * i, 5.218, i * pi)
    f.round(0, 0, 0.028, 0.084, 3.51, lead, 0.079, 8)
    f.box(0, 0, 3.41, 1.022, 0.241, 1.071, 0x8b2027)
    fascia(f, 'metro', 0, 0.142, 3.49, 0.764, 0.927)
    f.box(0, 0, 2.995, 1.42, 0.268, 0.414, 0x272732)
    fascia(f, 'station', 0, 0.142, 3.041, 1.1, 0.372)
  }
}

function corner(b) {
  // The rounded shopfront at the fork of rue Basse and rue Esquermoise.
  const points = [
    [-236.5, -166.1],
    [-241.8, -163.3],
    [-242.4, -162.6],
    [-242.7, -161.8],
    [-242.6, -160.7],
    [-242.2, -159.9],
    [-238.6, -157.5],
    [-232.9, -160.4],
  ]
  const core = [-237, 18, -161.63]
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      q = points[(i + 1) % points.length],
      g = street(b, a, q)
    const n = Math.max(1, Math.round(g.w / 2.423))
    const p = (a, y, r = 1) => [core[0] * (1 - r) + a[0] * r, y, core[2] * (1 - r) + a[1] * r]
    b.quad(p(a, 0), p(q, 0), p(q, 18), p(a, 18), pale, LIMESTONE, 0, 0, g.w / 5, 4)
    b.quad(p(a, 18), p(q, 18), p(q, 21.17, 0.731), p(a, 21.17, 0.731), lead, SLATE, 0, 0, g.w / 5, 0.681)
    b.tri(p(a, 21.17, 0.731), p(q, 21.17, 0.731), [core[0], 21.83, core[2]], lead)
    print(g, QUARTIER, [636, 985, 1244, 1247], 0, 4.45)
    for (let j = 0; j < n; j++) {
      const x = g.w * ((j + 0.5) / n - 0.5)
      for (const y of [4.425, 8.93, 13.432]) {
        print(g, QUARTIER, [11, 281, 132, 621], y, 4.515, x, g.w / n)
        if (y < 10) balcony(g, x, y + 0.826, g.w / n, 0.59)
      }
      if (g.w / n > 1.27) dormer(g, x, 18.1, 1.33)
    }
    for (const y of [4.35, 8.88, 13.37, 17.83]) course(g, y, 0.236, 0.539, light, g.w + 0.162)
  }
}
function life(b) {
  const random = rng(435)
  for (const [x, z, h] of [
    [-81, 198, 11],
    [-88, 202, 12],
    [-120, 173, 10],
    [-113, 166, 9],
    [-104, 164, 8],
    [-20, 201, 11],
    [-28, 207, 12],
    [-17, 206, 10],
    [-75, 219, 10],
    [-73, 229, 8],
    [-35, 155, 6],
    [-246, -159, 6],
  ])
    b.tree(x, z, h, random)
  const f = street(b, [-49, 127], [-7, 93])
  for (let j = -4; j <= 4; j++) {
    const g = f.shift(j * 4.785, 3.76)
    const col = j === 2 || j === 3 ? 0xbda689 : j % 3 === 0 ? 0x453735 : 0x91202b
    g.box(0, 0, 2.62, 4.731, 3.71, 0.32, col)
    g.box(0, 0, 2.94, 4.731, 3.71, 0.614, tint(col, 1.21), 0, 0.774, 0.711)
    g.round(0, 0, 0.07, 0.065, 3.09, black, 0.061, 6)
    for (const s of sides)
      for (const t of sides) {
        const u = g.shift(s * 1.24, t * 0.78)
        u.round(0, 0, 0.063, 0.065, 0.659, lead, 0.059, 6)
        u.round(0, 0, 0.721, 0.453, 0.073, stone, 0.446, 8)
        for (const k of sides) {
          u.box(k * 0.676, 0, 0.07, 0.352, 0.289, 0.428, lead)
          u.box(k * 0.821, 0, 0.498, 0.112, 0.399, 0.37, 0x814c39)
        }
      }
    g.box(0, 2.093, 0.079, 4.319, 0.627, 0.608, 0x764938)
    for (let k = -5; k <= 5; k++)
      g.round(k * 0.38, 2.09, 0.686, 0.31, 0.344 + random() * 0.132, k % 3 ? 0x466341 : 0x7b834c, 0.196, 6)
  }
  for (const [x, z, a, n, w, d] of [
    [-25, 119, -0.704, 52, 46, 5],
    [-36, 151, 0.36, 32, 19, 13],
    [-77, 178, -0.684, 43, 42, 23],
    [-52, 201, -0.64, 24, 43, 10],
    [-103, 168, -0.32, 13, 17, 5],
    [-216, -141, 0.481, 31, 63, 5],
    [-128, -87, 0.547, 32, 51, 4],
    [-71, -37, 0.88, 14, 46, 6],
    [-344, -220, 1.107, 25, 58, 5],
    [-313, -188, 0.42, 34, 59, 5],
    [-32, -23, 0.32, 23, 22, 11],
  ]) {
    travellers(new Frame(b, x, z, a), n, w, d, n * 27, 0, false)
  }
  const start = street(b, [-49, 16], [-56, 20])
  plate(start, 'nationale', 1.56, 5.611, 2.14)
  plate(street(b, [-339.1, -217.1], [-332.7, -204.5]), 'royale', 4.13, 5.43, 1.92)
}
export function quarters() {
  return [
    arcade,
    cinema,
    galerie,
    palace,
    metro,
    corner,
    life,
    ...Object.keys(frontages).map((group) => (b) => frontage(b, group)),
  ].map((draw) => {
    const b = new Batch()
    draw(b)
    return b.finish()
  })
}
