import {
  BRICK,
  LIMESTONE,
  PANE,
  TINTED_GLASS,
  MIRROR,
  ROOFLIGHT,
  ZINC,
  FLAGS,
  SETTS,
  SOIL,
  rng,
} from './geometry.js'
import { tile } from './paving.js'
import { sash } from './stonework.js'
import { travellers } from './street.js'

const mullion = 0x37424a,
  lead = 0x71787b,
  bronze = 0x967157,
  stone = 0xc6b8a2

// The two glass skins stand 6.55 m apart. The façade facing the old
// pavilions carries a field of mirror dots, the street side has sunshades.
export function mirrorWing(f) {
  const g = f.shift(-0.672, -121.82),
    width = 70.48,
    h = 18.6,
    depth = 6.55
  g.box(0, 0, 0.068, width, depth, h - 0.07, 0x28363c)
  for (let s of [-1, 1]) {
    const front = s === 1,
      a = g.shift(0, (s * depth) / 2, front ? 0 : Math.PI)
    a.face(
      0,
      0.019,
      0.106,
      width,
      h - 0.106,
      front ? 0xa1b7bc : 0x8598a3,
      front ? MIRROR : TINTED_GLASS,
      0,
      0,
      44,
      10,
    )
    for (let j = 0; j <= 44; j++) {
      const x = width * (j / 44 - 0.5)
      a.box(x, 0.034, 0.071, j % 11 ? 0.048 : 0.114, 0.115, h - 0.07, mullion)
      if (!front && j % 2 === 0) a.box(x, 0.17, 3.813, 0.094, 0.31, 14.785, lead)
    }
    for (let j = 0; j <= 10; j++) {
      const y = ((h - 0.095) * j) / 10 + 0.062
      a.box(0, 0.035, y, width + 0.085, 0.142, j % 2 ? 0.05 : 0.101, mullion)
      if (!front && j > 1 && j < 10 && j % 2 === 0) {
        a.box(0, 0.09, y - 0.374, width, 0.17, 0.335, lead)
        for (let t of [0, 0.152]) a.box(0, 0.273, y - t, width, 0.54, 0.063, stone)
      }
    }
    const end = g.shift((s * width) / 2, 0, (-s * Math.PI) / 2)
    end.face(0, 0.02, 0.081, depth, h - 0.081, 0x8798a9, TINTED_GLASS, 0, 0, 4, 10)
    for (let j = -2; j <= 2; j++) end.box((j * depth) / 4, 0.057, 0.082, 0.068, 0.143, h - 0.088, mullion)
    for (let j = 0; j <= 10; j++)
      end.box(0, 0.072, (j * (h - 0.04)) / 10 + 0.034, depth, 0.152, 0.081, mullion)
    for (let i = 0; i < 4; i++) {
      const v = a.shift((i - 1.5) * 16, 0.192)
      v.box(0, 0.022, 0.086, 3.29, 0.32, 3.54, mullion)
      sash(v, 0, 0.198, 0.126, 2.86, 3.188, 0x395360, bronze, 2, 1)
      for (let side of [-1, 1]) v.box(side * 0.206, 0.307, 1.07, 0.045, 0.161, 1.111, bronze)
    }
    g.box(0, s * 3.224, h, width + 0.114, 0.21, 0.329, lead)
    for (let k = -2; k <= 2; k++) {
      g.box(k * 14.07, s * 2.817, h + 0.05, 13.99, 0.487, 0.185, stone)
    }
  }
  g.box(0, 0, h - 0.019, width - 0.15, depth - 0.23, 0.084, lead, ZINC)
  for (let i = -4; i <= 4; i++) {
    const x = i * 7.6
    g.box(x, 0, h + 0.064, 6.82, 2.158, 0.506, 0x525454, ZINC)
    for (let j = -2; j <= 2; j++) g.box(x + j * 1.31, 0, h + 0.553, 1.218, 1.844, 0.076, 0x64787b, ROOFLIGHT)
  }

  // The glass floor over the temporary exhibition gallery sits flush
  // within the granite court. The old lantern remains visible above it.
  tile(f, 0, -103.32, 0.09, 85, 50.35, 0x988d7f, FLAGS)
  tile(f, 0, -137.32, 0.093, 79, 21.33, 0xb09e89, SETTS)
  for (let x of [-33, -27, -21, -15, -9, -3, 3, 9, 15, 21, 27, 33])
    tile(f, x, -101, 0.116, 0.103, 34.88, 0xe1d8bd, FLAGS)
  const floor = f.shift(0, -108.3)
  floor.box(0, 0, 0.094, 44.18, 16.85, 0.258, lead)
  floor.slab(0, 0, 0.362, 43.52, 16.31, 0x668992, PANE)
  for (let i = -10; i <= 10; i++) {
    floor.box(i * 2.17, 0, 0.361, 0.104, 16.49, 0.062, mullion)
    for (let j = -3; j <= 3; j++) {
      if (i < 10 && j < 3) {
        const t = 1.085 + i * 2.17
        floor.slab(t, 1.355 + j * 2.71, 0.376, 2.059, 2.583, (j + i) % 4 ? 0x6e989f : 0x779ca5, PANE)
      }
    }
  }
  for (let j = -3; j <= 3; j++) floor.box(0, j * 2.71, 0.367, 43.57, 0.089, 0.06, mullion)
  const patio = g.shift(0.56, -12.13)
  patio.box(0, 0, 0.082, 23.14, 12.51, 4.168, lead, ZINC)
  patio.box(0, 0, 4.219, 23.66, 12.88, 0.251, stone)
  for (let s of [-1, 1]) {
    floor.box(s * 22.189, 0, 0.071, 0.435, 17.59, 0.383, stone)
    floor.box(0, s * 8.599, 0.071, 44.792, 0.445, 0.383, stone)
    const wall = patio.shift(11.592 * s, 0, (-s * Math.PI) / 2)
    wall.face(0, 0.02, 0.193, 12.56, 3.989, 0x8292a4, TINTED_GLASS, 0, 0, 8, 2)
    for (let j = -3; j <= 3; j++) wall.box(j * 1.58, 0.111, 0.149, 0.088, 0.261, 4.069, mullion)
    for (let j = 1; j <= 3; j++) patio.box(j * s * 3.09, 0, 4.459, 2.33, 7.443, 0.773, lead, ZINC)
    const r = rng(92 + s)
    for (let z of [-136, -144]) {
      const a = f.shift(s * 25.77, z)
      tile(a, 0, 0, 0.151, 21.68, 6.39, 0x768148, SOIL)
      for (let t of [-7, 1.4, 9]) {
        const [x, , v] = a.p(t, 0, 0)
        f.b.tree(x, v, 6.55 + r() * 3.19, r)
      }
    }
    for (let j = 0; j < 9; j++) {
      const a = f.shift(37.84 * s, -90 - j * 3.18)
      a.round(0, 0, 0.113, 0.084, 1.124, mullion, 0.074, 8)
      a.round(0, 0, 1.232, 0.086, 0.12, stone, 0.074, 8)
    }
  }
  const door = g.shift(0.56, -18.42, Math.PI)
  door.face(0, 0.014, 0.155, 23.13, 3.968, 0x68909d, TINTED_GLASS, 0, 0, 14, 2)
  for (let i = -7; i <= 7; i++) door.box(i * 1.643, 0.118, 0.105, 0.12, 0.33, 4.1, mullion)
  door.box(0, 0.86, 3.272, 7.118, 2.75, 0.174, lead)
  travellers(f.shift(1, -94), 13, 45, 6, 931, 0.123, false)
}
// The three parts of the back elevation share the red frame and ochre
// infills visible in the facing mirror. The old gallery bridges the steps.
export function rearGallery(f) {
  const frame = 0x893c2c,
    deep = 0x5a3429,
    buff = 0xc79451,
    gold = 0xe3b967,
    bone = 0xdfceb1
  for (let s of [-1, 1]) {
    const a = f.shift(s * 27, -86.54, Math.PI)
    a.face(0, 0.041, 0.158, 18, 21.67, frame, BRICK, 0, 0, 3.6, 4.31)
    for (let y of [1.02, 6.99, 16.652, 21.289]) a.box(0, 0.24, y, 18.32, 0.624, 0.437, y > 20 ? stone : deep)
    for (let i = -1; i <= 1; i++) {
      const x = 5.64 * i
      for (let [y, h] of [
        [1.46, 5.3],
        [7.61, 8.79],
        [17.272, 3.91],
      ]) {
        const w = i ? 4.67 : 3.044
        a.face(x, 0.122, y, w, h, buff, LIMESTONE, 0, 0, w / 5, h / 5)
        for (let k of [-1, 1]) {
          a.box(x + k * (w / 2 + 0.18), 0.19, y - 0.101, 0.288, 0.31, h + 0.236, deep)
          a.box(x, 0.219, y + h * 0.5 + k * (h * 0.5 - 0.091), w + 0.06, 0.29, 0.191, gold)
        }
      }
    }
    for (let k of [-2, -1, 1, 2]) {
      const x = k * (Math.abs(k) > 1 ? 4.247 : 2.538)
      a.box(x, 0.303, 0.34, 0.923, 0.684, 21.1, frame, BRICK)
      for (let y of [1, 6.715, 16.51, 21.14]) a.box(x, 0.417, y, 1.282, 0.887, 0.663, deep)
      for (let d of [-1, 1]) a.face(x + d * 0.271, 0.666, 1.419, 0.074, 19.67, buff)
    }
    // Return the masonry around the inner reveals of both pavilions.
    const inner = f.shift(s * 17.977, -76, (s * Math.PI) / 2)
    inner.face(0, 0.047, 0.32, 20.89, 21.48, frame, BRICK, 0, 0, 4.18, 4.3)
    for (let j = -2; j <= 2; j++)
      for (let [y, h] of [
        [1.6, 4.96],
        [7.794, 8.39],
        [17.542, 3.11],
      ])
        inner.face(4.01 * j, 0.074, y, 3.259, h, buff, LIMESTONE, 0, 0, 0.611, h / 5)
    for (let y of [1.02, 6.99, 16.652, 21.289]) inner.box(0, 0.218, y, 21.072, 0.462, 0.421, deep)
    for (let k of [-1, 1]) {
      const x = k * 1.47
      a.round(x, -7.182, 29.752, 0.372, 2.072, deep, 0.221, 10)
      a.round(x, -7.182, 31.81, 0.248, 0.882, gold, 0.049, 10)
    }
  }
  const gallery = f.shift(0, -79.55, Math.PI)
  gallery.face(0, 0.041, 0.092, 36, 13.564, frame, BRICK, 0, 0, 7.2, 2.71)
  gallery.box(0, 0.233, 0.113, 36, 0.548, 0.371, stone)
  for (let j = -3; j <= 3; j++) {
    const x = j * 5.115
    gallery.face(x, 0.102, 0.482, 4.89, 4.525, deep)
    sash(gallery, x, 0.132, 0.565, 4.654, 4.211, 0x334449, mullion, 4, 2)
    gallery.face(x, 0.126, 5.489, 4.641, 2.706, buff, LIMESTONE)
    gallery.box(x, 0.18, 8.721, 4.924, 0.398, 4.47, mullion)
    for (let i = -1; i <= 1; i++)
      sash(gallery, x + i * 1.577, 0.414, 8.897, 1.521, 4.083, 0x526976, lead, 2, 3)
    for (let s of [-1, 1]) {
      gallery.box(x + s * 2.531, 0.304, 0.346, 0.221, 0.364, 12.97, bone)
      gallery.box(x + s * 2.531, 0.36, 0.354, 0.536, 0.56, 0.512, stone)
    }
  }
  for (let y of [5.098, 8.333, 13.257]) gallery.box(0, 0.322, y, 36.07, 0.751, 0.361, deep)
  for (let i = -8; i <= 8; i++) {
    const x = i * 2.15
    gallery.box(x, -0.281, 13.587, 0.098, 0.318, 5.309, lead)
  }
  for (let y of [13.591, 16.097, 18.634]) gallery.box(0, -0.341, y, 36.05, 0.45, 0.206, lead)
}
