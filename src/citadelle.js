import { Frame, beam, rng, BRICK, LIMESTONE, SOIL, SETTS, FLAGS, WATER } from './geometry.js'
import { approach } from './waterfront.js'
import { path, plaza, tile } from './paving.js'
import { courtyardGate } from './citadelleBuildings.js'
import { street } from './downtown.js'
import { travellers } from './street.js'
import { tree } from './promenades.js'

const cream = 0xe2d6bd,
  stone = 0xb7aa92,
  iron = 0x3d4440,
  pi = Math.PI,
  sides = [-1, 1]
// The outline is deliberately asymmetric, following the orthophoto.
export const rim = [
  [-1355, -651],
  [-1277, -574],
  [-1298, -543],
  [-1200, -482],
  [-1179, -517],
  [-1081, -489],
  [-1144, -397],
  [-1185, -409],
  [-1221, -284],
  [-1178, -267],
  [-1180, -163],
  [-1286, -192],
  [-1286, -236],
  [-1418, -234],
  [-1417, -189],
  [-1522, -154],
  [-1529, -260],
  [-1483, -276],
  [-1525, -397],
  [-1567, -378],
  [-1637, -469],
  [-1533, -507],
  [-1504, -471],
  [-1402, -545],
  [-1426, -578],
]
function gate(f) {
  const w = 18.71
  const hall = f.shift(0, -15)
  courtyardGate(hall.shift(0, 0, pi), true)
  for (let s of sides) {
    f.box(s * 5.9, -0.16, 0.02, 6.73, 3.81, 7.67, stone, LIMESTONE)
    for (let i = 0; i < 7; i++) {
      f.box(s * 3.13, 1.89, i * 0.701, 0.912, 1.22, 0.647, i % 2 ? cream : stone, LIMESTONE)
      f.box(s * 8.31, 1.79, i * 0.993, 1.29, 0.79, 0.944, cream, LIMESTONE)
    }
    f.box(s * 6.05, 1.89, 0.63, 2.13, 0.21, 2.91, 0x8d806c)
    f.box(s * 6.05, 2.02, 1.64, 1.66, 0.17, 1.65, 0xccc1a8, LIMESTONE)
    f.box(s * 6.05, 2.08, 3.27, 2.31, 0.29, 0.26, cream)
    f.box(s * 6.05, 2.21, 3.51, 0.38, 0.16, 0.77, 0x5b554f)
  }
  f.box(0, 0, 5.59, w, 3.73, 3.54, cream, LIMESTONE)
  f.face(0, 1.92, 0, 5.47, 3.04, 0x241e1c)
  for (let i = 0; i < 21; i++) {
    const p = (j, r, z) => f.p(Math.cos((j * pi) / 21) * r, 2.81 + Math.sin((j * pi) / 21) * r, z)
    f.b.tri(p(i, 2.74, 1.95), p(i + 1, 2.74, 1.95), p(i, 0, 1.95), 0x261f1a)
    f.b.quad(
      p(i, 2.71, 2.57),
      p(i + 1, 2.71, 2.57),
      p(i + 1, 3.56, 2.57),
      p(i, 3.56, 2.57),
      i % 2 ? cream : stone,
    )
    f.b.quad(p(i, 2.71, 1.9), p(i, 2.71, 2.57), p(i + 1, 2.71, 2.57), p(i + 1, 2.71, 1.9), 0x776b58)
  }
  for (let s of sides) {
    f.box(s * 6.41, 1.43, 4.79, 5.82, 1.21, 0.22, cream)
    f.box(s * 4.94, 1.77, 4.52, 1.83, 0.55, 0.27, stone, 0, 2.38, 0.66)
    for (let j = 1; j <= 7; j++) f.box(s * 3.94, 1.52, 0.13 + j * 0.644, 0.098, 0.911, 0.031, 0x92866f)
  }
  for (let y of [6.48, 8.79, 9.16]) f.box(0, 1.93, y, w + 0.49, 0.97, 0.236, cream)
  f.box(0, 2.04, 6.88, 8.48, 0.25, 1.49, 0x605c51)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 23; i++)
      f.face((i - 11) * 0.325, 2.184, 7.1 + j * 0.293, 0.132 + 0.064 * Math.sin(i * 3 + j), 0.152, 0xc2af87)
  f.box(0, 0.21, 9.16, 8.91, 3.16, 6.42, cream, LIMESTONE)
  f.box(0, 1.87, 9.62, 7.02, 0.19, 5.4, stone, LIMESTONE)
  for (let s of sides) {
    f.box(s * 4.19, 1.84, 9.34, 0.47, 0.64, 6.3, cream)
    for (let j = 0; j < 13; j++) {
      const p = (k) => [
        s * (8.29 - 3.92 * Math.sin((k * pi) / 26)),
        9.63 + 4.09 * (1 - Math.cos((k * pi) / 26)),
        1.89,
      ]
      beam(f, p(j), p(j + 1), 0.425, cream)
    }
    for (let i = 0; i < 26; i++) {
      const p = (k) => [
        s * (7.08 + (1.25 - k * 0.034) * Math.cos(k * 0.36)),
        10.46 + (1.25 - k * 0.034) * Math.sin(k * 0.36),
        1.73,
      ]
      beam(f, p(i), p(i + 1), 0.291, stone)
    }
    for (let j = 0; j < 6; j++) {
      beam(
        f,
        [s * (0.37 + 0.14 * j), 10.21 + j * 0.51, 2.16],
        [s * (1.85 + 0.23 * j), 10.89 + j * 0.544, 2.16],
        0.29,
        cream,
      )
    }
  }
  for (let j = -15; j < 15; j++) {
    const p = (k) => [k * 0.319, 17.28 - 1.66 * (k / 15) ** 2, 2.05]
    beam(f, p(j), p(j + 1), 0.366, cream, 0.67)
    f.b.tri(f.p(...p(j)), f.p(...p(j + 1)), f.p(0, 15.4, 1.66), stone)
  }
  f.box(0, 1.96, 15.47, 9.7, 0.67, 0.21, cream)
  f.box(0, 2.13, 10.51, 0.29, 0.49, 3.26, 0xcbbb9a, 0, 2.14, 0.54)
  for (let i = 0; i < 11; i++)
    beam(
      f,
      [0, 12.88, 2.44],
      [1.37 * Math.cos((i * pi) / 5.5), 12.88 + 1.37 * Math.sin((i * pi) / 5.5), 2.39],
      0.119,
      0xe8cf96,
    )
  f.round(0, 0, 15.6, 0.067, 6.68, iron, 0.055, 7)
  for (let j = 0; j < 3; j++)
    f.box(0.51 + j, Math.sin(j * 3) * 0.2, 20.28, 1.02, 0.07, 1.85, [0x274582, 0xf3ede2, 0xb62b24][j])
}
export function citadelle(b) {
  const r = rng(414)
  const core = new Frame(b, -1340.6, -422.64, -0.04)
  plaza(b, rim, 0, 0.031, 0x6b7843, SOIL)
  const vertices = [rim.at(-1), ...rim, rim[0]]
  // Use a closed miter at each corner so the sloping earth and stone bands meet.
  const edge = vertices.slice(1, -1).map(([x, z], i) => {
    const normal = ([a, c], [u, v]) => {
      const d = Math.hypot(u - a, v - c)
      return [(v - c) / d, (a - u) / d]
    }
    const a = normal(vertices[i], vertices[i + 1]),
      c = normal(vertices[i + 1], vertices[i + 2]),
      m = 1 / (1 + a[0] * c[0] + a[1] * c[1])
    return (offset, y) => {
      if (offset === -23 && (i === 7 || i === 8)) offset = -18.6
      return [x + (a[0] + c[0]) * m * offset, y, z + (a[1] + c[1]) * m * offset]
    }
  })
  for (let [i, at] of edge.entries()) {
    const next = edge[(i + 1) % edge.length],
      g = street(b, rim[i], rim[(i + 1) % rim.length])
    const band = (u, h, v, k, color, mat = 0) =>
      b.quad(
        at(u, h),
        next(u, h),
        next(v, k),
        at(v, k),
        color,
        mat,
        0,
        0,
        g.w / 5,
        Math.hypot(h - k, v - u) / 5,
      )
    band(1, 0, 1, 1.24, 0x8c8569, LIMESTONE)
    band(1, 1.24, -0.12, 6.89, 0x964830, BRICK)
    band(-0.12, 6.89, -0.12, 7.32, 0xb8a88e, LIMESTONE)
    band(0.11, 7.32, -1.02, 7.32, stone)
    band(-1.02, 7.32, -4.59, 8.94, 0x6d833d, SOIL)
    band(-4.59, 8.94, -13, 8.79, 0x647939, SOIL)
    band(-13, 8.79, -23, 0.075, 0x516231, SOIL)
    band(1, 0.04, 12, 0.04, 0x344e39, WATER)
    const verge = i === 7 ? 0.381 : 0.85
    band(12, 0.04, 17, verge, 0x727748, SOIL)
    band(17, verge, 21, verge, 0xb1a282, SETTS)
    band(21, verge, 25, 0.043, 0x65773a, SOIL)
    if (i !== 7) for (let x = 6; x < g.w - 6; x += 14.5) tree(g, x - g.w / 2, 13.43, 10 + 4 * r(), r)
  }
  const ring = Array.from({ length: 5 }, (_, i) => {
    const t = i * pi * 0.4 - 0.04
    return [core.x + 70.1 * Math.sin(t), core.z - 70.1 * Math.cos(t)]
  })
  plaza(b, ring, 0, 0.127, 0xa66a52, SETTS)
  for (let i = 0; i < 5; i++) {
    const g = street(b, ring[i], ring[(i + 1) % 5])
    tile(g, 0, 0.69, 0.135, g.w, 1.29, 0xc1a388, SETTS)
    const positions = i === 4 ? [-31, -22, 22, 30] : [-31, -23, -15, -7, 7, 15, 23, 31]
    for (const x of positions) {
      tile(g, x, 5.2, 0.14, 2.19, 2.2, 0x6c6247, SOIL)
      tree(g, x, 5.2, 8 + r() * 3.34, r)
    }
    for (const point of [ring[i], [g.x, g.z]]) {
      const p = street(b, [core.x, core.z], point)
      tile(p, 2.61, 0, 0.145, p.w - 5.22, 3.76, 0xc6a58a, SETTS)
      for (const s of sides) tile(p, 2.61, s * 1.91, 0.151, p.w - 5.22, 0.149, 0x937055, FLAGS)
    }
  }
  for (const [radius, y, color] of [
    [10.24, 0.155, 0xc2a28a],
    [6.42, 0.166, stone],
    [5.87, 0.18, cream],
    [4.96, 0.19, stone],
  ])
    core.round(0, 0, y, radius, 0.01, color, radius, 48, FLAGS)
  travellers(core.shift(-11, -3), 4, 11, 4, 61, 0.17, false)
  const bridge = path(b, approach)
  bridge.band(-3.93, 3.93, 0.537, 0xb0a596, SETTS)
  for (let s of sides) bridge.band(s * 3.43, s * 4, 0.55, cream, FLAGS)
  bridge.along((g, d) => {
    for (let s of sides) {
      g.box(d / 2, 3.89 * s, 0.069, d, 0.21, 0.49, 0x756f62)
      for (let y of [0.64, 1.06, 1.57]) g.box(d / 2, s * 3.79, y, d, 0.074, 0.079, iron)
      for (let x = 0.25; x < d; x += 2.68) g.box(x, s * 3.79, 0.51, 0.084, 0.084, 1.11, iron)
      for (let x = 5; x < d; x += 8.54) {
        g.box(x, 3.89 * s, 1.34, 1.32, 0.44, 0.32, iron)
        for (let j = -3; j <= 3; j++)
          g.box(x + j * 0.18, 3.89 * s, 1.67, 0.26, 0.38, 0.17 + r() * 0.188, j % 2 ? 0xa92522 : 0x4c6932)
      }
    }
  })
  for (let s of sides) {
    const garden = new Frame(b, -1192, -379, 0.273)
    for (let j = 0; j < 7; j++) {
      const x = 10 + j * 6.6
      tree(garden, x, (15 + r() * 4) * s, 9 + r() * 7, r)
    }
  }
  gate(new Frame(b, -1192.35, -378.71, -1.297))
  travellers(new Frame(b, -1164, -371, 0.273), 4, 11, 4, 512, 0.56, false)
}
