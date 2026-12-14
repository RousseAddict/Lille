import { Frame, BRICK, LIMESTONE, SLATE, ZINC, FLAGS, beam } from './geometry.js'
import { archHead, sash } from './stonework.js'
import { cap } from './pavilions.js'
import { street } from './downtown.js'
import { effigy } from './carving.js'

const stone = 0xb5a893,
  cream = 0xd8ccba,
  dark = 0x4d4b48,
  iron = 0x424443,
  brick = 0x935942
const sides = [-1, 1],
  pi = Math.PI

function roundWindow(f, x, z, y, w, h) {
  const r = w / 2,
    spring = y + h - r
  sash(f, x, z + 0.055, y, w, h - r, 0x445967, iron, 4, 7)
  const colors = [0x4b7077, 0x84453e, 0x636783, 0x9d793d]
  for (let i = 0; i < 8; i++) {
    const dx = ((i + 0.5 - 4) * w) / 8
    for (let k = 0; k < 7; k++)
      f.face(
        x + dx,
        z + 0.069,
        y + ((h - r) * (k + 0.08)) / 7,
        w / 8 - 0.037,
        (h - r) * 0.119,
        colors[(i + 3 * k) % 4],
      )
  }
  for (let s of sides) {
    f.round(x + s * (r + 0.128), z + 0.09, y, 0.124, h - r, cream, 0.121, 8)
    f.box(x + s * (r + 0.128), z + 0.09, spring - 0.193, 0.416, 0.481, 0.196, stone)
  }
  archHead(f, x, z + 0.082, spring, r, r, 0.237, cream, iron, 0.213, 13)
  f.box(x, z + 0.032, y - 0.167, w + 0.65, 0.443, 0.179, cream)
}

// The church faces Rue Saint-Sauveur. Its square vestibule projects in
// front of the lower aisles. An octagonal drum rises over the crossing.
function parvis(f) {
  f.box(0, -4.14, 0, 16.31, 8.17, 21.81, stone, LIMESTONE)
  f.face(0, 0.037, 0.14, 11.37, 14.07, 0x948472, LIMESTONE, 0, 0, 2.3, 2.9)
  for (let j = -1; j <= 1; j++) roundWindow(f, j * 2.21, 0.104, 9.63, 1.49, j === 0 ? 6.36 : 4.91)
  for (let s of sides) {
    const x = s * 6.91
    f.box(x, 0.797, 0.08, 3.23, 3.28, 21.74, cream, LIMESTONE)
    f.box(x, 2.45, 0.24, 3.52, 0.527, 1.21, stone)
    for (let y of [3.14, 12.82, 14.82, 20.46, 21.12]) f.box(x, 2.51, y, 3.73, 0.667, 0.291, cream)
    f.round(x, 2.69, 13.12, 0.867, 0.353, stone, 1.01, 10)
    effigy(f.shift(x, 2.611, -s * 0.29), 13.47, 3.44, 0xc3b59c, 'standing', s)
    const g = f.shift(x, -1.54)
    g.box(0, 0, 21.76, 2.43, 2.57, 2.88, cream)
    for (let j = 0; j < 4; j++) {
      const u = g.shift(0, 0, (j * pi) / 2)
      for (let t of sides) u.face(t * 0.507, 1.32, 22.18, 0.59, 1.57, dark)
    }
    g.box(0, 0, 24.63, 2.86, 2.92, 1.14, stone, 0, 0.47, 0.52)
    beam(f, [s * 8.51, 21.67, 2.24], [0, 26.55, 2.24], 0.452, cream, 0.79)
    f.b.tri(f.p(0, 26.56, 2.04), f.p(0, 21.48, 2.04), f.p(s * 8.42, 21.48, 2.04), stone, LIMESTONE)
    for (let j = 0; j < 4; j++)
      f.box(s * (2.41 + j * 0.464), 1.47, 0.29, 0.358, 2.94, 5.59, j % 2 ? stone : cream)
    f.box(s * 3.07, 1.48, 5.79, 2.54, 3.21, 0.432, cream)
    beam(f, [s * 4.57, 7.55, 3.21], [0, 10.66, 3.21], 0.322, cream, 0.48)
    f.b.tri(f.p(0, 10.57, 3.07), f.p(0, 7.45, 3.07), f.p(s * 4.51, 7.45, 3.07), stone)
    roundWindow(f, s * 11.03, -1.7, 6.14, 2.27, 5.77)
    f.face(s * 11.03, -1.66, 0.413, 2.25, 4.41, iron)
    f.box(s * 11.03, -1.713, 5.19, 5.77, 0.408, 0.193, cream)
  }
  for (let j = 0; j < 5; j++) {
    const r = 5.19 + 0.405 * j
    archHead(f, 0, 0.041 + j * 0.458, 13.73, r, r, 0.412, j % 2 ? stone : cream, null, 0.479, 35)
  }
  for (let j = 0; j < 4; j++)
    archHead(
      f,
      0,
      2.024 + j * 0.291,
      5.81,
      1.99 + j * 0.414,
      2.04 + j * 0.39,
      0.417,
      j % 2 ? stone : cream,
      j ? null : dark,
      0.309,
      19,
    )
  f.face(0, 2.089, 0.329, 4.21, 5.49, 0x372b22)
  for (let j = -3; j <= 3; j++) f.face(j * 0.546, 2.112, 0.489, 0.479, 4.51, 0x58382b)
  f.box(0, 2.142, 5.02, 4.11, 0.274, 0.281, stone)
  for (let i = 0; i < 5; i++) f.box(0, 4.56 - i * 0.411, 0.128, 9.73 - i * 0.41, 2.31, 0.117 * (i + 1), stone)
  f.slab(0, 9, 0.088, 28.15, 13.27, 0xc7bdab, FLAGS)
}

function campanile(f) {
  f.round(0, 0, 0.086, 4.79, 28.27, stone, 4.57, 12, LIMESTONE)
  for (let j = 0; j < 8; j++) {
    const g = f.shift(0, 0, (j * pi) / 4)
    g.box(0, 4.378, 0.34, 1.88, 0.483, 26.99, brick, BRICK)
    for (let s of sides) g.box(s * 1.203, 4.44, 0.12, 0.36, 0.583, 27.71, cream)
    for (let y of [4.62, 10.12, 15.62, 21.12]) roundWindow(g, 0, 4.642, y, 1.11, 4.63)
    g.box(0, 4.41, 27.44, 3.64, 0.78, 0.571, cream)
    g.face(0, 3.79, 28.51, 3.3, 3.83, iron)
    for (let s of sides) {
      g.round(s * 1.41, 3.78, 28.62, 0.214, 3.39, cream, 0.214, 9)
      g.box(s * 1.41, 3.78, 31.91, 0.621, 0.69, 0.34, stone)
    }
    archHead(g, 0, 3.861, 30.92, 1.12, 1.127, 0.268, cream, dark, 0.22, 11)
    for (let k = 0; k < 6; k++) g.face(0, 3.973, 28.88 + k * 0.317, 2.21, 0.099, stone)
  }
  for (let [y, r] of [
    [26.61, 4.89],
    [27.87, 5.024],
    [28.34, 4.83],
    [32.23, 4.42],
  ])
    f.round(0, 0, y, r, 0.571, cream, r + 0.084, 16)
  for (let i = 0; i < 9; i++) {
    const r = (j) => 4.54 * Math.cos((j * pi) / 18),
      h = (j) => 32.8 + 6.07 * Math.sin((j * pi) / 18)
    f.round(0, 0, h(i), r(i), h(i + 1) - h(i), 0x839197, r(i + 1), 16, ZINC)
  }
  f.round(0, 0, 38.76, 0.477, 2.11, iron, 0.087, 8)
  f.box(0, 0, 40.44, 1.32, 0.141, 0.178, iron)
}

export function sauveurChurch(b, [, , , ring]) {
  const f = new Frame(b, 625.14, 632.64, pi / 2 - 0.224)
  cap(b, [ring], 14.1, 0x818588)
  for (const [i, p] of ring.entries()) {
    const g = street(b, p, ring[(i + 1) % ring.length])
    g.face(0, 0, 0, g.w, 14.1, stone, LIMESTONE, 0, 0, g.w / 5, 2.82)
    g.box(0, 0.02, 0.063, g.w + 0.052, 0.296, 1.016, dark)
    g.box(0, 0.03, 13.78, g.w + 0.065, 0.556, 0.395, cream)
    if (g.w < 4.2 || (g.w > 20.3 && g.x > 684)) continue
    const n = Math.round(g.w / 5),
      dx = g.w / n
    for (let j = 0; j < n; j++) {
      roundWindow(g, (j + 0.5 - n / 2) * dx, 0.102, 3.24, Math.min(2.13, dx * 0.55), 8.71)
      g.box((j - n / 2) * dx, 0.311, 0.25, 0.824, 1.19, 12.41, cream, LIMESTONE)
    }
  }
  f.box(0, -34.77, 14.07, 14.91, 61.71, 5.71, brick, BRICK)
  f.box(0, -34.77, 19.73, 15.44, 62.72, 6.57, 0x6e777d, SLATE, 0.19, 62.35)
  f.box(0, -39.91, 14.11, 37.43, 11.89, 5.52, stone, LIMESTONE)
  f.box(0, -39.91, 19.63, 38, 12.8, 5.94, 0x676c70, SLATE, 33.33, 0.14)
  for (let s of sides) {
    const side = f.shift(s * 7.46, -34.74, (-s * pi) / 2)
    for (let j = -5; j < 6; j++) roundWindow(side, j * 5.3, 0.062, 14.94, 1.8, 4.05)
    f.box(10.36 * s, -34, 14.09, 6.32, 62.21, 1.98, 0x627278, ZINC, 3.42, 56.72)
  }
  f.round(0, -39.91, 19.82, 9.14, 5.46, stone, 9.26, 8, LIMESTONE)
  f.round(0, -39.91, 25.28, 9.62, 3.83, 0x6e7171, 0.89, 8, ZINC)
  f.round(0, -39.91, 29.11, 0.31, 1.39, iron, 0.07, 7)
  parvis(f)
  campanile(f.shift(1.04, -68.72))
}
