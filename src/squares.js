import { Frame, beam, SOIL, WATER, FLAGS, rng, tint, LIMESTONE } from './geometry.js'
import { bench, tree } from './promenades.js'
import { tile } from './paving.js'
import { gardens } from './gardens.js'
import { lamp, travellers } from './street.js'

const stone = 0xbaa992,
  gravel = 0xc8b895,
  grass = 0x6b8344,
  iron = 0x32413c,
  sides = [-1, 1]

function play(f) {
  const red = 0xaf452b,
    blue = 0x406c76
  f.round(0, 0, 0.144, 5.91, 0.028, 0xba8054, 5.91, 26)
  for (const s of sides) {
    for (const t of sides) f.round(s, t, 0.17, 0.094, 3.28, stone, 0.094, 8)
    for (let k = 0; k < 7; k++) f.box(s, -0.89 + k * 0.29, 1.53, 0.091, 0.183, 1.28, blue)
    f.box(s, 0, 2.81, 0.096, 2.14, 0.13, red)
    beam(f, [s * 0.72, 1.79, 1], [s * 0.72, 0.44, 4.15], 0.16, red)
    for (const t of sides) beam(f, [s * 1.22, 0.18, -3 + t], [s * 1.22, 2.86, -3], 0.124, stone)
    beam(f, [s * 0.38, 2.8, -3], [s * 0.38, 0.69, -3], 0.031, iron)
  }
  f.box(0, 0, 1.48, 2.15, 2.14, 0.15, stone)
  f.box(0, 0, 3.32, 2.72, 2.72, 1.37, red, 0, 0.14, 0.14)
  f.box(0, -3, 2.78, 2.83, 0.12, 0.16, blue)
  f.box(0, -3, 0.58, 0.83, 0.41, 0.107, red)
  beam(f, [0, 1.59, 1], [0, 0.31, 4.12], 0.097, 0xc2c6bb, 1.38)
}
function quinquin(f) {
  f.round(0, 0, 0.15, 4.81, 0.19, stone, 4.81, 32, LIMESTONE)
  f.box(0, -0.61, 0.33, 3.63, 2.8, 3.81, 0xd2c5ae, LIMESTONE, 2.42, 1.85)
  f.box(0, -0.61, 4.14, 3.08, 2.48, 0.29, stone)
  f.round(0, -0.61, 4.41, 0.78, 0.92, iron, 0.53, 13)
  f.round(0, -0.65, 5.28, 0.43, 0.74, iron, 0.34, 13)
  f.box(0, 0.71, 2.67, 1.72, 0.51, 0.91, iron)
  f.box(0, 1.42, 0.33, 3.37, 2.04, 0.56, stone)
  f.round(-0.42, 1.41, 0.85, 0.87, 1.13, iron, 0.43, 13)
  f.round(-0.42, 1.41, 1.94, 0.42, 0.54, iron, 0.51, 12)
  f.round(-0.42, 1.41, 2.47, 0.27, 0.4, iron, 0.23, 12)
  beam(f, [-0.93, 2.36, 1.5], [0.24, 1.82, 1.85], 0.24, iron)
  beam(f, [0.24, 1.82, 1.85], [0.82, 2.12, 1.76], 0.34, iron)
}
function bed(f, x, z, r, rand) {
  f.round(x, z, 0.152, r, 0.27, 0x62743b, r * 0.86, 11)
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      d = r * Math.sqrt(rand()) * 0.79
    f.round(
      x + Math.cos(a) * d,
      z + Math.sin(a) * d,
      0.33,
      0.31,
      0.14 + rand() * 0.26,
      i % 3 ? tint(0x779044, 0.72 + 0.33 * rand()) : [0xcc916f, 0xddd494, 0xa893ab][i % 4],
      0.18,
      6,
    )
  }
}

function promenade(f, w, d, kind, rand) {
  const water = kind === 'pool'
  // The two promenades occupy the bed of the former canal.
  for (const s of sides) {
    tile(f, 0, s * 10, 0.107, w - 6, 13.5, grass, SOIL)
    tile(f, 0, s * (d * 0.5 - 1.17), 0.11, w, 2.21, gravel, FLAGS)
    for (let x = -w / 2 + 8; x < w / 2 - 3; x += 10.7) {
      tree(f, x, s * 14.12, 10 + rand() * 6, rand)
      bed(f, x, s * 6.68, 1.89, rand)
      if (s === 1) bench(f.shift(x, 3.69, Math.PI))
      else lamp(f, x, -3.89, 0.13, 5.32)
    }
  }
  if (water) {
    for (let s of sides) {
      f.box(-43, s * 8.3, 0.126, 26.4, 7.8, 0.294, stone)
      tile(f, -43, s * 8.3, 0.428, 25.65, 7.06, 0x497a72, WATER)
      for (let i = 0; i < 17; i++)
        f.round(-54 + i * 1.36, s * 10.97, 0.42, 0.21, 0.72 + rand() * 0.6, 0x748448, 0.034, 6)
    }
    play(f.shift(26, 10.12))
  } else quinquin(f.shift(w * 0.5 - 8, 0, -Math.PI / 2))
  travellers(f, 16, w - 27, 4.62, 44, 0.12, false)
}

export function squares(b) {
  for (let [i, [, x, z, a, w, d, kind]] of gardens.entries()) {
    if (kind === 'avenue' && d > w) {
      ;[w, d] = [d, w]
      a += Math.PI / 2
    }
    const f = new Frame(b, x, z, a),
      random = rng(i + 991)
    tile(f, 0, 0, 0.099, w, d, gravel, FLAGS)
    if (kind === 'pool' || kind === 'statue') {
      promenade(f, w, d, kind, random)
      continue
    }
    tile(f, 0, 0, 0.106, w - 2.41, d - 2.44, grass, SOIL)
    const small = kind === 'pocket'
    tile(f, 0, 0, 0.117, w, small ? 1.59 : 2.76, gravel, FLAGS)
    if (!small) tile(f, 0, 0, 0.118, 2.5, d, gravel, FLAGS)
    if (kind === 'play') play(f)
    const n = Math.max(2, Math.floor(w / 9))
    for (let s of sides) {
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5 - n * 0.5) * w) / n,
          v = s * d * 0.32
        if (small && k % 2 === (s + 1) / 2) continue
        if (Math.abs(u) < 2.2) continue
        tree(f, u, v, (small ? 5.6 : 8.33) + random() * (small ? 2.1 : 6.6), random)
        if (k % 2 === 0 && !small) bed(f, u, v * 0.62, 1.46, random)
      }
      const end = kind === 'play' ? 7.1 : w * 0.25
      bench(f.shift(s * end, s * (small ? 1.34 : 2.13), s > 0 ? Math.PI : 0))
      if (!small) lamp(f, -s * end, s * 2.05, 0.13, 4.26)
      if (d > 34)
        for (let t of sides) {
          for (let l = 13; l < d * 0.5 - 3; l += 10) tree(f, s * w * 0.26, t * l, 8.6 + random() * 4, random)
        }
    }
    if (!small) travellers(f.shift(-w * 0.27, 0), 3, w * 0.32, 1.77, 717 + i, 0.13, false)
  }
}
