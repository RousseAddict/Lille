import { Batch, Frame, BRICK, TILE, SLATE, LIMESTONE, ROOFLIGHT, beam, tint } from './geometry.js'
import { street } from './downtown.js'
import { archHead, sash } from './stonework.js'

// Seven parcels share one entablature, from place Louise-de-Bettignies
// around the cut corner of the Joker to avenue du Peuple-Belge.
const rim = [
  [71, -409.4],
  [76.6, -415.6],
  [79.6, -419.8],
  [82.2, -423.5],
  [86, -428.9],
  [85.4, -432.1],
  [79.3, -437.1],
  [71.8, -443.3],
  [64.7, -449.1],
  [61.2, -444.7],
  [64.1, -442.4],
  [61.5, -439.2],
  [66.3, -435.5],
  [70, -432.7],
  [67.6, -429.3],
  [67.2, -428.6],
  [64.2, -424.3],
  [60.1, -418.5],
]
const gold = 0xffbd39,
  light = 0xffdf78,
  amber = 0xb7641f,
  red = 0xc04c33,
  blue = 0x717279,
  black = 0x1a2026,
  joinery = 0x2c3c47,
  cream = 0xe3c891,
  eaves = 8.66

// Low relief rosettes on the festoons and on the carved tympana.
function flower(f, x, y, z, r, c) {
  const center = f.p(x, y, z + r * 0.27)
  const petal = (i, lift) => {
    const a = (i * Math.PI) / 5,
      w = lift ? 0.676 * r : r
    return f.p(x + Math.cos(a) * w, y + Math.sin(a) * w, z + (lift ? r * 0.579 : 0))
  }
  for (let i = 0; i < 10; i++) {
    const l = petal(i, true),
      r = petal(i + 1, true)
    f.b.quad(petal(i, false), petal(i + 1, false), r, l, tint(c, i % 2 ? 0.76 : 0.92))
    f.b.tri(l, r, center, tint(c, i % 2 ? 0.96 : 1.11))
  }
}

function cartouche(f, x, y, z) {
  const center = f.p(x, y, z + 0.119)
  const oval = (i, s) => {
    const a = (i * Math.PI) / 7
    return f.p(x + Math.cos(a) * 0.131 * s, y + Math.sin(a) * 0.17 * s, z + (s > 1 ? 0.021 : 0.061))
  }
  for (let i = 0; i < 14; i++) {
    f.b.quad(oval(i, 1.23), oval(i + 1, 1.23), oval(i + 1, 1), oval(i, 1), i % 2 ? light : gold)
    f.b.tri(oval(i, 1), oval(i + 1, 1), center, gold)
  }
  for (const s of [-1, 1]) {
    flower(f, x + s * 0.165, y + 0.118, z, 0.109, light)
    flower(f, x + s * 0.146, y - 0.067, z, 0.074, gold)
    flower(f, x + s * 0.053, y + 0.183, z, 0.083, gold)
  }
}

function scroll(f, x, y, z, s, r) {
  const p = (i, d) => {
    const a = i * 0.54,
      radius = r * (1 - i / 18) + d
    return f.p(x + s * Math.cos(a) * radius, y + Math.sin(a) * radius, z)
  }
  for (let i = 0; i < 14; i++) {
    f.b.quad(p(i, 0), p(i + 1, 0), p(i + 1, 0.052), p(i, 0.052), i % 2 ? light : gold)
  }
}

function corbel(f, x, y, w) {
  f.box(x, 0.125, y, w * 0.62, 0.23, 0.37, gold, 0, w, 0.45)
  f.box(x, 0.159, y + 0.37, w + 0.061, 0.418, 0.086, light)
  f.box(x, 0.126, y - 0.062, w * 0.74, 0.28, 0.078, amber)
}

function garland(f, x, w) {
  for (const s of [-1, 1]) {
    const end = x + s * w * 0.49
    beam(f, [end, 7.965, 0.161], [x + s * w * 0.36, 7.57, 0.157], 0.068, gold)
    scroll(f, end, 7.908, 0.183, s, 0.092)
  }
  for (let i = -4; i <= 4; i++) {
    const u = i / 4
    flower(
      f,
      x + u * w * 0.352,
      7.434 + u * u * 0.147,
      0.138,
      0.166 - 0.05 * Math.abs(u),
      i % 2 ? gold : light,
    )
    if (i % 2) flower(f, x + u * w * 0.327, 7.604 + u * u * 0.127, 0.119, 0.096, 0xe6902d)
  }
}

function niche(f, pointed) {
  // Projecting plinth with paired scroll brackets and a deep shell recess.
  f.box(0, 0.052, 4.134, 0.709, 0.394, 0.684, gold, 0, 0.843, 0.45)
  f.face(0, 0.29, 4.197, 0.554, 0.47, amber)
  f.face(0, 0.3, 4.236, 0.485, 0.398, 0xd88927)
  for (const s of [-1, 1]) {
    beam(f, [s * 0.528, 4.385, 0.194], [s * 0.416, 4.874, 0.179], 0.104, gold, 0.154)
    scroll(f, s * 0.453, 4.336, 0.297, s, 0.144)
    f.box(s * 0.398, 0.151, 5.037, 0.138, 0.29, 1.036, gold)
    f.box(s * 0.275, 0.087, 5.023, 0.068, 0.149, 1.061, amber)
    flower(f, s * 0.571, 5.786, 0.15, 0.099, light)
    flower(f, s * 0.564, 5.927, 0.144, 0.136, gold)
    flower(f, s * 0.539, 6.109, 0.165, 0.092, light)
  }
  for (const [y, w, d, h, c] of [
    [4.813, 0.868, 0.59, 0.09, amber],
    [4.903, 1.066, 0.63, 0.106, light],
    [5.009, 0.93, 0.5, 0.056, gold],
  ])
    f.box(0, 0.092, y, w, d, h, c)
  f.face(0, 0.067, 5.043, 0.636, 1.057, 0xe49937)
  archHead(f, 0, 0.067, 6.07, 0.319, 0.382, 0.156, gold, 0xe49937, 0.246, 9)
  if (pointed) {
    for (const s of [-1, 1]) {
      beam(f, [s * 0.614, 6.43, 0.201], [0, 6.981, 0.201], 0.131, gold, 0.264)
      beam(f, [s * 0.636, 6.517, 0.238], [0, 7.073, 0.238], 0.055, light, 0.276)
    }
    f.box(0, 0.17, 6.568, 0.113, 0.284, 0.385, gold, 0, 0.189, 0.372)
  } else {
    archHead(f, 0, 0.066, 6.09, 0.507, 0.576, 0.109, light, null, 0.285, 11)
    flower(f, 0, 5.713, 0.074, 0.211, light)
    f.face(0, 0.083, 5.251, 0.349, 0.237, gold)
  }
  for (const s of [-1, 1]) {
    beam(f, [s * 0.435, 7.828, 0.186], [0, 7.404, 0.171], 0.056, gold)
    scroll(f, s * 0.396, 7.79, 0.231, s, 0.114)
    corbel(f, s * 0.496, 7.493, 0.266)
  }
  cartouche(f, 0, 7.387, 0.195)
  corbel(f, 0, 7.742, 0.214)
}

function upper(f, x, w, pale) {
  const paint = pale ? cream : gold,
    frame = pale ? 0x713a2d : joinery
  f.face(x, 0.023, 4.171, w + 0.15, 3.011, black)
  sash(f, x, 0.048, 4.255, w, 2.817, 0x83909a, frame, 4, 7)
  for (const s of [-1, 1]) {
    f.box(x + s * (w / 2 + 0.056), 0.102, 4.173, 0.127, 0.217, 2.992, paint)
    f.box(x + s * (w / 2 + 0.133), 0.082, 4.19, 0.05, 0.176, 3.021, pale ? cream : light)
    f.box(x + s * (w / 2 - 0.029), 0.092, 4.206, 0.066, 0.105, 2.888, frame)
    f.box(x + s * (w / 2 + 0.094), 0.112, 4.202, 0.026, 0.231, 2.883, light)
  }
  f.box(x, 0.096, 4.19, 0.087, 0.058, 2.899, frame)
  f.box(x, 0.104, 5.861, w, 0.084, 0.109, frame)
  f.box(x, 0.134, 5.96, w, 0.059, 0.024, tint(frame, 1.66))
  f.face(x - 0.022, 0.134, 4.22, 0.022, 2.85, tint(frame, 1.74))
  f.box(x, 0.098, 7.083, w + 0.202, 0.246, 0.137, paint)
  f.box(x, 0.108, 7.206, w + 0.358, 0.298, 0.052, pale ? cream : light)
  f.box(x, 0.138, 4.132, w + 0.35, 0.383, 0.087, pale ? cream : light)
  for (const t of [-1, 0, 1]) corbel(f, x + t * w * 0.311, 7.796, 0.189)
  garland(f, x, w)
}

// Blue stone shopfronts and iron wall anchors. The first five bays have
// straight lintels. The arcade starts at the end of the neighbouring shop.
function shop(f, x, span, i, door) {
  const square = i < 2,
    pale = i >= 6,
    trim = pale ? 0xddd6c2 : blue,
    wood = square ? 0x93a6a8 : black,
    w = span - 0.511,
    spring = square ? 3.01 : 2.679
  for (const s of [-1, 1]) {
    const pier = x + s * (span * 0.5 - 0.123)
    f.box(pier, 0.093, 0.03, 0.245, 0.218, spring - 0.03, trim, LIMESTONE)
    f.box(pier, 0.104, 0.05, 0.26, 0.26, 0.312, trim)
    f.box(pier, 0.109, spring - 0.061, 0.26, 0.294, 0.101, pale ? cream : gold)
  }
  if (square) {
    f.box(x, 0.078, spring, span, 0.274, 0.179, trim)
    f.box(x, 0.086, spring + 0.179, span, 0.325, 0.067, gold)
  } else {
    archHead(f, x, 0.045, spring, w / 2, 0.832, 0.178, trim, 0xb25536, 0.177, 13)
    archHead(f, x, 0.049, spring, w / 2 + 0.178, 1.01, 0.071, pale ? cream : light, null, 0.206, 13)
    cartouche(f, x, 3.009, 0.118)
    if (i !== 4) {
      const tie = x - span / 2 + 0.024
      f.box(tie, 0.135, 2.857, 0.049, 0.058, 0.957, black)
      for (const s of [-1, 1]) beam(f, [tie, 3.227, 0.143], [tie + s * 0.197, 3.461, 0.13], 0.048, black)
    }
  }
  const sill = door ? 0.146 : 0.791
  f.box(x, 0.064, 0.023, w + 0.034, 0.247, sill, trim, LIMESTONE)
  f.face(x, 0.043, sill, w, spring - sill, 0x15181b)
  if (square) sash(f, x, 0.059, sill + 0.075, w - 0.131, spring - sill - 0.169, 0x41525d, wood, 4, 6)
  else
    f.face(
      x,
      0.056,
      sill + 0.088,
      w - 0.124,
      spring - sill - 0.157,
      door ? 0x657077 : 0x79858d,
      ROOFLIGHT,
      i + 0.049,
      0.041,
      door ? 1.902 : 0.902,
      0.918,
    )
  f.box(x, 0.084, spring - 0.113, w, 0.148, 0.126, wood)
  f.box(x, 0.103, sill - 0.049, w, 0.212, 0.088, wood)
  for (const s of [-1, 1]) f.box(x + s * (w / 2 - 0.044), 0.083, sill, 0.082, 0.125, spring - sill, wood)
  if (door || square || pale) f.box(x, 0.095, sill, 0.082, 0.104, spring - sill, wood)
  if (!door) f.box(x, 0.119, sill + 0.029, w, 0.208, 0.032, tint(trim, 1.16))
  if (door) {
    for (const s of [-1, 1]) {
      f.box(x + s * 0.116, 0.2, 0.848, 0.029, 0.039, 0.587, 0xb4afa1)
      for (const y of [0.861, 1.398]) f.box(x + s * 0.116, 0.162, y, 0.044, 0.119, 0.028, 0x949388)
    }
    f.box(x, 0.276, 0.034, w, 0.596, 0.107, blue)
  }
}

function dormer(f, x, shed, wide) {
  const w = wide ? 2.229 : 1.393,
    y = wide ? 11.174 : 10.824,
    depth = wide ? 4.68 : 3.633
  f.box(x, -depth / 2 - 0.221, eaves, w, depth, y - eaves, joinery)
  sash(f, x, -0.19, 8.873, w - 0.267, y - 9.022, 0x687886, black, wide ? 4 : 2, 4)
  for (const s of [-1, 1]) {
    f.box(x + s * (w / 2 - 0.059), -0.178, eaves, 0.116, 0.164, y - eaves, black)
    f.box(x + s * (w / 2 - 0.066), -0.11, eaves, 0.039, 0.067, y - eaves, 0x667b85)
  }
  f.box(x, -0.113, eaves, w + 0.21, 0.299, 0.108, 0x81888a)
  const p = (a, h, d) => f.p(x + a, y + h, d),
    r = w / 2 + 0.125
  if (shed) {
    const back = wide ? -5.71 : -3.72
    f.b.quad(
      p(-r, 0, 0.093),
      p(r, 0, 0.093),
      p(r, 0.871, back),
      p(-r, 0.871, back),
      0xd28256,
      TILE,
      0,
      0,
      0.42,
      0.582,
    )
    for (const s of [-1, 1]) {
      f.b.quad(
        p((s * w) / 2, 0, -0.218),
        p((s * w) / 2, 0.069, -0.218),
        p((s * w) / 2, 0.871, back),
        p((s * w) / 2, -0.067, back),
        joinery,
      )
      beam(f, [x + s * r, y, 0.093], [x + s * r, y + 0.871, back], 0.104, 0xb05b39)
    }
    f.box(x, -0.038, y - 0.09, w + 0.279, 0.279, 0.143, black)
  } else {
    f.b.tri(p(-r, 0, -0.2), p(r, 0, -0.2), p(0, 0.699, -0.2), joinery)
    for (const s of [-1, 1]) {
      f.b.quad(
        p(s * r, 0, -0.093),
        p(0, 0.699, -0.093),
        p(0, 0.699, -4.88),
        p(s * r, 0, -4.88),
        0xb86a42,
        TILE,
        0,
        0,
        0.895,
        0.274,
      )
      beam(f, [x + s * r, y, -0.076], [x, y + 0.699, -0.076], 0.103, 0x273238, 0.139)
    }
  }
}

function elevation(f, i) {
  const n = [3, 2, 1, 2, 1, 3, 4, 4][i],
    span = f.w / n,
    pale = i === 6
  for (const [y, d, h, c] of [
    [3.839, 0.262, 0.077, amber],
    [3.913, 0.363, 0.111, pale ? cream : gold],
    [4.016, 0.437, 0.079, pale ? cream : light],
    [4.09, 0.263, 0.05, amber],
    [8.159, 0.287, 0.101, pale ? cream : gold],
    [8.258, 0.448, 0.113, light],
    [8.37, 0.567, 0.122, gold],
    [8.487, 0.653, 0.078, light],
    [8.559, 0.697, 0.104, joinery],
  ])
    f.box(0, d * 0.31, y, f.w + 0.038, d, h, c)

  for (let k = 0; k < n; k++) {
    const x = (k + 0.5 - n / 2) * span
    shop(f, x, span, i, i === 4 || (i === 1 && k === 0) || (i === 6 && k === 3))
    // The window pairs on the avenue leave room for a blind aedicule.
    const offset =
      i >= 6 ? Math.sign(x) * (Math.abs(k - 1.5) < 1 ? 0.423 : 0.064) : i === 5 ? -x * 0.169 - 0.122 : 0
    upper(f, x + offset, Math.min(1.513, span * (i === 5 ? 0.54 : 0.612)), pale)
  }
  if (i === 3 || i >= 6) niche(f, false)
  if (i === 4) {
    f.round(1.174, 0.616, 0.093, 0.285, 0.426, 0xb07441, 0.342, 12)
    f.round(1.174, 0.616, 0.519, 0.342, 0.459, 0xb77f49, 0.284, 12)
    for (const y of [0.203, 0.827]) f.round(1.174, 0.616, y, 0.319, 0.052, blue, 0.319, 12)
  }
  if (i === 0) dormer(f, 1.751, true, true)
  if (i === 2 || i === 3) dormer(f, 0, false, false)
  if (i >= 5) for (const s of [-1, 1]) dormer(f, s * f.w * 0.247, i !== 7, false)
  if ([0, 1, 7].includes(i)) {
    const x = -f.w / 2 + 0.062
    f.round(x, 0.263, 0.141, 0.063, 8.447, 0x5a5654, 0.063, 7)
    for (let k = 0; k < 4; k++) f.box(x, 0.254, 0.713 + 2.246 * k, 0.157, 0.171, 0.068, joinery)
  }
}

function corner(f, pointed) {
  f.box(0, -0.174, 4.053, 1.389, 0.446, 4.137, red, BRICK)
  if (pointed) {
    f.box(0, -0.059, 2.645, 0.277, 0.421, 1.256, gold, 0, 0.514, 0.514)
    for (const s of [-1, 1]) {
      f.box(s * 0.118, 0.22, 2.828, 0.036, 0.067, 0.894, joinery)
      beam(f, [s * 0.118, 3.291, 0.22], [s * 0.26, 3.452, 0.178], 0.041, joinery)
      f.box(s * 0.26, 0.187, 3.431, 0.071, 0.077, 0.092, blue)
    }
  }
  for (const [y, h, d, c] of [
    [3.892, 0.112, 0.442, gold],
    [4.004, 0.088, 0.578, light],
    [8.136, 0.208, 0.446, gold],
    [8.344, 0.149, 0.753, light],
    [8.493, 0.166, 0.982, joinery],
  ])
    f.box(0, -0.015, y, 1.427, d, h, c)
  niche(f.shift(0, 0.064), pointed)
}

export function gilles() {
  const b = new Batch(),
    roof = new Frame(b, 86, -428.9, -0.91)
  // Two intersecting hipped roofs. Each corner of the footprint connects
  // to its ridge, including the valley at the inside bend of the courtyard.
  const ridge = [
    [-19, -6.1],
    [-16.3, -6.1],
    [-11, -6.1],
    [-6.6, -6.1],
    [-2.3, -6.1],
    [-2.3, -6.1],
    [-2.3, -10.3],
    [-2.3, -20],
    [-2.3, -26.7],
    [-2.3, -26.7],
    [-2.3, -25.6],
    [-2.3, -25.6],
    [-2.3, -19.6],
    [-2.3, -6.1],
    [-11, -6.1],
    [-11.8, -6.1],
    [-17, -6.1],
    [-19, -6.1],
  ].map(([x, z]) => roof.p(x, 13.3, z))
  // Cast-iron bollards follow the two façades around the chamfer.
  for (const [a, c, count] of [
    [[78, -411.6], [90.5, -428.7], 7],
    [[89.9, -433.2], [74.1, -446.5], 7],
  ]) {
    const line = street(b, a, c)
    for (let j = 0; j < count; j++) {
      const x = line.w * (j / (count - 1) - 0.5)
      line.round(x, 0, 0.06, 0.145, 0.648, joinery, 0.075, 8)
      line.round(x, 0, 0.708, 0.095, 0.062, blue, 0.101, 8)
      line.round(x, 0, 0.77, 0.103, 0.067, black, 0.066, 8)
    }
  }
  const faces = rim.map((point, i) => street(b, point, rim[(i + 1) % rim.length]))
  for (const [i, f] of faces.entries()) {
    const j = (i + 1) % rim.length,
      slate = i < 2 || i === 17 || i === 16,
      tile = slate ? 0x696366 : 0xb96844,
      material = slate ? SLATE : TILE,
      a = f.p(-f.w / 2, eaves, 0),
      c = f.p(f.w / 2, eaves, 0)
    if ([4, 8, 10, 17].includes(i))
      b.tri(a, c, ridge[i], tile, material, [0, 0], [f.w / 5, 0], [f.w / 10, 1.34])
    else b.quad(a, c, ridge[j], ridge[i], tile, material, 0, 0, f.w / 5, 1.34)
    if ([0, 4, 5, 8, 9, 11, 13, 17].includes(i)) beam(new Frame(b), a, ridge[i], 0.095, tile)
    f.face(0, 0, -0.15, f.w, eaves + 0.15, i === 6 ? 0xc25f46 : red, BRICK, 0, 0, f.w / 5, eaves / 5)
    if (i < 8) elevation(f, i)
    else {
      const n = Math.floor(f.w / 2.612)
      for (let k = 0; k < n; k++)
        for (const y of [0.851, 4.683])
          sash(f, ((k + 0.5 - n / 2) * f.w) / n, 0.067, y, 1.331, 2.349, 0x47505a, 0xb2aca4, 3, 5)
    }
  }
  for (const i of [2, 3, 4, 5, 6]) {
    const [x, z] = rim[i]
    const frame = new Frame(b, x, z, (faces[i - 1].a + faces[i].a) / 2)
    corner(frame.shift(i === 2 ? 0.43 : i === 6 ? -0.322 : 0, 0), i === 4 || i === 5)
  }
  for (const [x, z] of [
    [-10.7, -5.03],
    [-5.63, -6.09],
    [-1.443, -10.4],
    [-1.5, -19.93],
  ]) {
    roof.box(x, z, 11.712, 0.863, 0.99, 2.539, 0xb8542b, BRICK)
    roof.box(x, z, 14.246, 1.013, 1.087, 0.137, 0x8b4933)
    for (const s of [-1, 1]) roof.round(x + s * 0.2, z, 14.373, 0.119, 0.511, 0x5d4540, 0.102, 7)
  }
  return { ...b.finish(), preserveFaces: true }
}
