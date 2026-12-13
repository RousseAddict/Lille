// Saint-Maurice, looking east along the five parallel aisles from the western tower.
import { Frame, beam, rng, SLATE, LIMESTONE, SETTS, FLAGS, QUARTIER, CIVIC } from './geometry.js'
import { print } from './downtown.js'
import { pediment, portal, pinnacle, moulding } from './civic.js'
import { tile, lights } from './paving.js'
import { travellers } from './street.js'
const sides = [-1, 1],
  pi = Math.PI
const stone = 0xcabb9e,
  pale = 0xe1d3b9,
  slate = 0x8d919b,
  iron = 0x434043

function lancet(f, w, h, y = 1.76) {
  print(f, QUARTIER, [10, 632, 209, 1250], y, h, 0, w)
  f.box(0, 0.142, y - 0.28, w, 0.48, 0.31, pale)
  for (let j of [-1, 0, 1]) f.box(j * w * 0.174, 0.051, y + 0.49, 0.087, 0.178, h * 0.618, stone)
}
function pier(f, h) {
  f.box(0, 0.46, 0, 1.32, 2.06, h * 0.55, stone, LIMESTONE, 1.23, 1.79)
  f.box(0, 0.34, h * 0.55, 1.17, 1.47, h * 0.45, stone, LIMESTONE, 0.83, 1.19)
  for (const y of [0.66, h * 0.22, h * 0.55, h * 0.84, h - 0.21])
    f.box(0, 0.45, y, y < 10 ? 1.45 : 1.23, y < 10 ? 2.1 : 1.58, 0.3, pale, 0, 1.05, 1.39)
  pinnacle(f, 0, 0.39, h, 0.52, 4.02)
}

function bellTower(f) {
  f.box(0, 0, 0, 9.84, 9.84, 34.8, stone, LIMESTONE)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * pi) / 2).shift(0, 4.93)
    if (!j) {
      portal(g, 8.62, 0.6, 10.62)
      print(g, CIVIC, [777, 142, 1106, 316], 11.89, 8.76, 0, 9.7, 0.111)
      moulding(g, 0, 16.12, 0.194, 3.74, 0.24, pale)
    }
    for (let y of [1, 10.89, 20.68, 23.52, 34.56]) g.box(0, 0.13, y, 10.41, 0.56, 0.4, pale)
    print(g, CIVIC, [745, 2, 1139, 146], 23.88, 10.71, 0, 9.73, 0.07)
    for (let k = -1; k <= 1; k++) {
      for (let m = 0; m < 10; m++) g.box(k * 2.89, 0.14, 24.59 + 0.71 * m, 1.63, 0.21, 0.21, iron)
      pediment(g.shift(k * 2.89, 0), 3.15, 34.69, 2.37, 0.27)
    }
    for (let k = -6; k <= 6; k++) {
      g.box(k * 0.72, 0.18, 21.16, 0.22, 0.52, 2.44, pale)
      g.box(k * 0.72, 0.28, 35, 0.14, 0.24, 1.21, pale)
    }
    const t = g.shift(4.72, -0.12)
    t.round(0, 0, 0, 1.38, 34.95, stone, 0.97, 8, LIMESTONE)
    for (let y of [0.85, 6.6, 11, 16.9, 20.7, 23.57, 30.21, 34.49])
      t.round(0, 0, y, 1.45 - y * 0.01, 0.41, pale, 1.34 - y * 0.01, 8)
    for (let s of sides) {
      t.box(0.71 * s, 0.72, 24, 0.32, 0.39, 11.35, pale)
      pinnacle(t, 0.71 * s, 0.72, 35.35, 0.29, 3.6)
    }
    pinnacle(t, 0, 0, 34.94, 1.11, 8.63)
  }
  // The light, open stone spire narrows continuously above the bell chamber.
  f.round(0, 0, 34.69, 5.25, 6.94, stone, 4.29, 8, LIMESTONE)
  for (let i = 0; i < 8; i++) {
    const g = f.shift(0, 0, (pi * i) / 4),
      q = g.shift(0, 0, pi / 8)
    print(q, CIVIC, [758, 1, 885, 143], 35.33, 5.95, 0, 3.4, 4.69)
    beam(g, [0, 35, 5.29], [0, 65.1, 0.15], 0.452, pale)
    pinnacle(g, 0, 4.62, 40.83, 0.514, 4.69)
    for (let j = 0; j <= 10; j++) {
      const y = 41.12 + j * 2.16,
        z = (65.41 - y) * 0.156
      q.box(0, z, y, z * 0.86, 0.27, 0.21, pale)
      for (let s of sides) beam(q, [z * 0.414 * s, y, z], [0, y + 2.2, z - 0.34], 0.16, stone)
      g.round(0, z * 1.08, y, 0.333, 0.44, pale, 0.18, 6)
    }
  }
  f.round(0, 0, 64.19, 0.57, 2.65, stone, 0.075, 8)
  f.box(0, 0, 66.67, 0.124, 0.119, 2.38, iron)
  f.box(0, 0, 68.12, 1.45, 0.12, 0.116, iron)
}

export function maurice(b) {
  const f = new Frame(b, 287, 139, -0.505),
    r = rng(716)
  tile(f, -6, 0, 0.052, 127, 78, 0x9e9384, SETTS)
  tile(f, -54, 0, 0.103, 25, 72, 0xb6ab98, FLAGS)
  for (const s of sides) {
    tile(f, -7, s * 28.57, 0.079, 112, 6, 0x706b66, SETTS)
    for (let x = -40; x < 36; x += 15) lights(f, x, s * 24.6)
    for (let z of [16, 25, 33]) {
      const g = f.shift(-60, s * z)
      tile(g, 0, 0, 0.113, 3, 3, 0x635241, SETTS)
      b.tree(g.x, g.z, 10 + r() * 4, r)
    }
    travellers(f.shift(-53, 15 * s), 11, 12, 23, s + 35, 0.11, false)
  }
  f.box(-5, 0, 0, 77, 41, 17.6, stone, LIMESTONE)
  // Stepped terminations of the aisles around the chevet.
  for (let j = -2; j <= 2; j++) {
    const z = 8.2 * j,
      end = 43.7 - 5.73 * Math.abs(j),
      h = j === 0 ? 8.5 : 7.14
    f.box((end - 43.5) / 2, z, 0, 43.5 + end, 8.19, 17.61, stone, LIMESTONE)
    f.round(end, z, 0, 4.4, 17.6, stone, 4.4, 8, LIMESTONE)
    f.box((end - 43.64) / 2, z, 17.6, 43.64 + end, 8.31, h, slate, SLATE, 43.64 + end, 0.08)
    f.box((end - 43.64) / 2, z, 17.6 + h, 43.64 + end, 0.24, 0.19, iron)
    f.round(end, z, 17.6, 4.45, h, slate, 0.052, 8, SLATE)
    for (let k = -2; k < 2; k++) {
      const g = f.shift(end, z, -pi / 2 + ((k + 0.5) * pi) / 4).shift(0, 4.078)
      lancet(g, 3.32, 14.91)
      g.box(1.64, 0.16, 0, 0.57, 0.71, 17.1, stone, LIMESTONE)
    }
    if (!j) continue
    const g = f.shift(-43.51, z, pi / 2)
    pediment(g, 8.32, 17.6, h, 0.04)
    print(g, CIVIC, [761, 4, 883, 144], 17.65, 3.41, 0, 2.38, 0.125)
    pinnacle(g, 0, 0.024, 17.58 + h, 0.285, 2.29)
    if (Math.abs(j) === 1) {
      portal(g, 6.62, 0.59, 8.04)
      lancet(g, 7.52, 7.71, 9.29)
    } else lancet(g, 7.99, 14.78)
    pier(g.shift(Math.sign(j) * 4.04, 0), 18.57)
  }
  for (let s of sides) {
    for (let j = 0; j < 12; j++) {
      const x = -40.3 + j * 6.4,
        g = f.shift(x, s * 20.51, s > 0 ? 0 : pi)
      if (j !== 7 && j !== 8) lancet(g, 6.4, 14.45)
      if (j !== 8) pier(g.shift(-3.2 * s, 0), 17.75)
    }
    const g = f.shift(7.7, s * 24.05, s > 0 ? 0 : pi)
    g.box(0, -2, 0, 10.5, 4, 18.1, stone, LIMESTONE)
    g.box(0, -12.02, 18.1, 10.65, 24.21, 8.65, slate, SLATE, 0.108, 24.21)
    pediment(g, 10.47, 18.1, 8.6, 0.08)
    lancet(g, 9.58, 15.72)
    for (let k of sides) pier(g.shift(5.2 * k, 0), 18.75)
  }
  for (let i = 0; i < 4; i++) f.box(-46, 0, 0.11 + i * 0.121, 7.15 - i * 0.67, 26 - i * 0.57, 0.13, 0x908577)
  bellTower(f.shift(-42, 0, pi / 2))
}
