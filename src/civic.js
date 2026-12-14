import {
  Batch,
  Frame,
  beam,
  rng,
  tint,
  CIVIC,
  QUARTIER,
  SLATE,
  BRICK,
  LIMESTONE,
  CURTAIN,
  FLAGS,
  SETTS,
  ROAD,
  SOIL,
  WATER,
  ROOFLIGHT,
} from './geometry.js'
import { print, rails, dormer, street } from './downtown.js'
import { gantois } from './gantois.js'
import { reduit } from './reduit.js'
import { beffroi } from './beffroi.js'
import { sash, archHead } from './stonework.js'
import { lily } from './carving.js'
import { bench, tree } from './promenades.js'
import { porteParis } from './porteParis.js'
import { fascia, sign } from './signs.js'
import { tile, lights } from './paving.js'
import { travellers } from './street.js'

const pi = Math.PI,
  sides = [-1, 1]
const limestone = 0xd7c8b3,
  light = 0xf1e6d2,
  white = 0xffffff,
  iron = 0x252932,
  slate = 0x9898a2,
  zinc = 0x575866,
  granite = 0x969087,
  shadow = 0x453d36,
  gold = 0xe3b467
function pediment(f, w, y, h, z, stone = limestone) {
  const p = (x, a) => f.p(x, a, z)
  f.b.tri(p(-w / 2, y), p(w / 2, y), p(0, y + h), stone)
  for (const s of sides) beam(f, [s * w * 0.51, y, z], [0, y + h, z], 0.21, light, 0.43)
  f.box(0, z, y - 0.178, w + 0.25, 0.55, 0.245, light)
}
function moulding(f, x, y, z, r, t, col, segments = 32) {
  const pt = (i, R) =>
    f.p(x + R * Math.cos((i * pi * 2) / segments), y + R * Math.sin((i * pi * 2) / segments), z)
  for (let i = 0; i < segments; i++) f.b.quad(pt(i, r), pt(i + 1, r), pt(i + 1, r + t), pt(i, r + t), col)
}
function pinnacle(f, x, z, y, r, h) {
  f.round(x, z, y, r * 1.23, h * 0.112, limestone, r, 8)
  f.round(x, z, y + h * 0.111, r, h * 0.847, light, 0.056, 8, LIMESTONE)
  for (let i = 1; i <= 5; i++) {
    const radius = r * (1 - i * 0.157)
    f.round(x, z, y + h * (0.102 + i * 0.132), radius + 0.082, 0.13, limestone, radius, 8)
  }
  f.round(x, z, y + h * 0.95, 0.093, 0.39, granite, 0.052, 6)
}

// Nested pointed archivolts, with the rear door recessed under the canopy.
function portal(f, w, y, h) {
  const r = w / 2,
    spring = y + h * 0.44
  print(f, CIVIC, [784, 318, 1096, 625], y, h, 0, w, 0.073)
  for (const side of sides) {
    for (let k = 0; k < 4; k++) {
      let reach = r * (0.75 + 0.066 * k),
        z = 0.14 + 0.19 * k
      let point = (a) => [side * reach * (1 - a * a), spring + h * (0.432 + 0.041 * k) * a, z]
      for (let j = 0; j < 9; j++)
        beam(f, point(j / 9), point((j + 1) / 9), 0.149 + 0.018 * k, k % 2 ? light : limestone, 0.268)
      f.round(side * reach, z, y, 0.118, spring - y, limestone, 0.112, 8)
      for (let level of [y + 0.22, spring - 0.22])
        f.round(side * reach, z, level, 0.156, 0.238, light, 0.189, 8)
    }
    beam(f, [side * r * 1.12, spring + 0.56, 0.853], [0, y + h + 0.97, 0.853], 0.223, light, 0.434)
  }
  pinnacle(f, 0, 0.85, y + h + 0.92, 0.248, 1.58)
}

function sacreCoeur(b) {
  const f = new Frame(b, -804, 485, 0.273)
  tile(f, 0, -2, 0.278, 28, 13.5, 0xb4a89a, FLAGS)
  tile(f, 0, 2.08, 0.288, 19.6, 7.27, 0xbdb09e, FLAGS)
  for (let i = 0; i < 4; i++)
    f.box(0, 1.41 - i * 0.235, 0.28 + i * 0.129, 10, 3.92 - 0.47 * i, 0.137, granite)
  // Nave, lower aisles, transept and eastern chevet.
  f.box(0, -39.5, 0, 26.6, 52, 14.46, limestone, LIMESTONE)
  f.box(0, -39.5, 14.4, 26.9, 52.3, 3.86, slate, SLATE, 12.7, 52.3)
  f.box(0, -39.1, 15, 12.68, 55.8, 8.65, limestone, LIMESTONE)
  f.box(0, -39.1, 23.65, 13.1, 56, 8.52, slate, SLATE, 0.154, 56)
  f.box(0, -12.85, 16.04, 22, 3.5, 3.3, slate, SLATE, 9, 3.4)
  f.box(0, -39.1, 32.13, 0.29, 56.3, 0.21, zinc)
  f.box(0, -38.9, 0, 29.7, 10.4, 23.65, limestone, LIMESTONE)
  f.box(0, -38.9, 23.65, 30, 10.98, 8.52, slate, SLATE, 30, 0.13)
  for (const [r, y, h] of [
    [13.22, 0, 14.4],
    [6.42, 15.9, 7.75],
  ]) {
    f.round(0, -65.1, y, r, h, limestone, r, 12, LIMESTONE)
    f.round(0, -65.1, y + h, r + 0.29, y ? 8.5 : 4, slate, y ? 0.14 : 6, 12, SLATE)
    for (let j = -3; j <= 3; j++) {
      const g = f.shift(0, -65.1, pi + (j * pi) / 6)
      print(g, QUARTIER, [12, 631, 213, 1251], y + 1.08, h - 1.08, 0, r * 0.45, r + 0.04)
      g.box(-r * 0.226, r - 0.21, y, 0.63, 0.89, h, limestone, LIMESTONE)
    }
  }
  for (const s of sides) {
    const transept = f.shift(s * 14.86, -38.9, (-s * pi) / 2)
    for (let j = -1; j <= 1; j++) print(transept, QUARTIER, [12, 632, 211, 1246], 1.05, 22.47, j * 3.4, 3.4)
    pediment(transept, 10.46, 23.65, 8.29, 0.13)
    for (const u of sides) {
      beam(transept, [u * 5.29, 23.58, 0.33], [0, 32.33, 0.33], 0.31, light)
      pinnacle(transept, u * 4.97, 0.32, 23.48, 0.32, 2.1)
    }
    moulding(transept, 0, 26.06, 0.35, 1.46, 0.17, light)
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6
      beam(transept, [0, 26.06, 0.36], [1.45 * Math.cos(a), 26.06 + 1.45 * Math.sin(a), 0.36], 0.079, light)
    }
    for (let j = 0; j < 10; j++) {
      if (j === 4 || j === 5) continue
      const z = -15.94 - j * 5.15
      const g = f.shift(s * 13.3, z, (-s * pi) / 2)
      print(g, QUARTIER, [11, 632, 211, 1246], 0.32, 14.06, 0, 5.15)
      print(g, QUARTIER, [211, 632, 414, 1246], 18, 5.65, 0, 5.15, -6.899)
      const t = g.shift(2.44, 0)
      t.box(0, 0.16, 0.11, 0.81, 1.65, 12.3, limestone, LIMESTONE, 0.668, 1.18)
      t.box(0, 0.16, 12.4, 0.709, 1.31, 2.43, light, 0, 0.534, 0.814)
      beam(t, [0, 14.73, 0.28], [0, 21.15, -6.77], 0.79, limestone, 0.582)
      pinnacle(t, 0, 0.14, 14.8, 0.471, 3.69)
    }
    // Flanking doors face the two different arms of the intersection.
    const side = f.shift(s * 9, -5.9, -s * 0.826)
    side.box(0, -4.99, 0, 12.43, 9.98, 16.04, limestone, LIMESTONE)
    portal(side, 7.22, 0.31, 11.89)
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 1.351,
        y = 18.61 - s * x * 0.437
      side.box(x, 0, 15.9, 0.23, 0.46, y - 15.9, light)
      side.box(x, 0, y - 0.312, 0.39, 0.55, 0.394, limestone)
    }
    for (let y of [16.1, 18.59]) beam(side, [-6, y + 2.6 * s, 0], [6, y - 2.6 * s, 0], 0.383, light, 0.62)
    f.round(s * 13.06, -10.08, 0, 1.54, 19.95, limestone, 1.133, 8, LIMESTONE)
    for (let i = 0; i < 8; i++) {
      const g = f.shift(s * 13.06, -10.08, i * pi * 0.25)
      g.box(0, 1.281, 1.23, 0.176, 0.269, 18.29, light)
      g.face(0.466, 1.292, 14.81, 0.442, 3.27, shadow)
      pinnacle(g, 0, 1.29, 19.72, 0.21, 1.6)
    }
    for (let y of [2, 9, 13, 19.57]) f.round(s * 13.06, -10.08, y, 1.565, 0.319, light, 1.623, 8)
    pinnacle(f, s * 13.06, -10.08, 19.89, 1.28, 7.96)
  }
  const t = f.shift(0, -5.42)
  t.box(0, 0, 0, 10.97, 10.86, 33.17, limestone, LIMESTONE)
  print(t, CIVIC, [737, 145, 1142, 339], 11.13, 10.97, 0, 10.96, 5.496)
  portal(t.shift(0, 5.46), 9.38, 0.82, 11.91)
  for (const r of [3.03, 3.35]) moulding(t, 0, 16.52, 5.556, r, 0.12, light)
  // Four corner turrets give way to an eight-sided lantern.
  for (let j = 0; j < 4; j++) {
    let g = t.shift(0, 0, (j * pi) / 2)
    print(g, CIVIC, [751, 3, 1127, 145], 22.2, 10.71, 0, 10.9, 5.49)
    for (let k = -1; k <= 1; k++) {
      let x = k * 2.61
      for (let l = 0; l < 9; l++) g.box(x, 5.553, 22.91 + l * 0.827, 1.77, 0.263, 0.151, 0x867968)
      pediment(g.shift(x, 0), 2.89, 32.14, 2.11, 5.721)
    }
    for (let y of [1.6, 6.3, 21.61, 32.82]) g.box(0, 5.486, y, 11.4, 0.62, 0.444, light)
    let u = g.shift(5.34, 5.27)
    u.round(0, 0, 0, 1.42, 31.34, limestone, 1.03, 8, LIMESTONE)
    for (let y of [1, 6.5, 13.14, 19.73, 22, 30.85]) u.round(0, 0, y, 1.478, 0.37, light, 1.536, 8)
    for (let k = 0; k < 6; k++) {
      const v = u.shift(0, 0, (k * pi) / 3)
      v.box(0, 1.074, 18.74, 0.262, 0.341, 13.17, light)
      pinnacle(v, 0, 1.074, 31.86, 0.299, 2.79)
    }
    pinnacle(u, 0, 0, 31.28, 1.08, 6.33)
  }
  t.round(0, 0, 33.1, 5.62, 20.1, limestone, 4.96, 8, LIMESTONE)
  for (const y of [33.14, 39.75, 52.43])
    t.round(0, 0, y, y > 41 ? 5.23 : 5.74, 0.62, light, y > 41 ? 5.42 : 5.95, 8)
  for (let i = 0; i < 8; i++) {
    const g = t.shift(0, 0, ((i + 0.5) * pi) / 4)
    for (let k = 0; k < 2; k++) {
      const z = k ? 5.02 : 5.21,
        y = k ? 40.45 : 34.11,
        h = k ? 11.64 : 5.39
      print(g, CIVIC, [765, 3, 884, 145], y, h, 0, 3.974, z)
      for (let j = 0; j < (k ? 11 : 5); j++)
        g.box(0, z + 0.064, y + 0.37 + j * 0.78, 1.76, 0.25, 0.158, granite)
      pediment(g, 3.82, y + h - 0.86, 2.16, z + 0.226)
    }
    const rib = t.shift(0, 0, (i * pi) / 4)
    rib.box(0, 5.32, 32.83, 0.918, 1.25, 20.7, light, 0, 0.462, 0.77)
    pinnacle(rib, 0, 5.39, 53.4, 0.67, 5.43)
    beam(rib, [0, 53, 4.95], [0, 73.55, 0.12], 0.49, light, 0.432)
    for (let j = 0; j < 8; j++) {
      const y = 53.37 + j * 2.47,
        r = (73.9 - y) * 0.222
      const dx = r * 0.405
      for (const s of sides) beam(g, [s * dx, y, r], [0, y + 2.41, r - 0.53], 0.178, limestone)
      g.box(0, r, y, 2 * dx, 0.25, 0.209, light)
      rib.round(0, r * 1.082, y, 0.377, 0.566, light, 0.13, 6)
    }
  }
  t.round(0, 0, 71, 0.646, 2.7, light, 0.097, 8)
  t.round(0, 0, 73.59, 0.074, 1.41, iron, 0.063, 7)
  t.box(0, 0, 74.42, 0.831, 0.115, 0.112, iron)
  travellers(f.shift(0, 4.66), 9, 16.6, 2.67, 14, 0.297, false)
}

// Local X runs parallel to both palace fronts. Positive Z points toward the museum.
const republic = (b) => new Frame(b, -168.3, 640.5, -0.854)
function column(f, x, z, y, h, r) {
  f.box(x, z, y, r * 2.83, r * 2.86, 0.59, limestone, LIMESTONE)
  f.round(x, z, y + 0.53, 1.26 * r, 0.32, light, 1.13 * r, 12)
  f.round(x, z, y + 0.82, r, h - 1.88, light, r * 0.857, 12, LIMESTONE)
  for (let j = 0; j < 3; j++)
    f.round(
      x,
      z,
      y + h - 1.093 + 0.255 * j,
      r * (0.967 + j * 0.118),
      0.29,
      limestone,
      r * (1.05 + j * 0.125),
      12,
    )
  f.box(x, z, y + h - 0.369, r * 2.69, r * 2.65, 0.38, light)
}
function finial(g, x, z, y, r = 0.38) {
  g.round(x, z, y, r, 0.36, limestone, 0.69 * r, 8)
  g.round(x, z, y + 0.359, 0.69 * r, 0.581, light, r * 1.11, 9)
  g.round(x, z, y + 0.94, r * 1.16, 0.413, limestone, 0.06, 9)
}
function dome(f) {
  f.round(0, 0, 0, 7.82, 6.94, limestone, 7.82, 12, LIMESTONE)
  f.round(0, 0, 6.94, 7.56, 13.19, limestone, 7.56, 12, LIMESTONE)
  for (let j = 0; j < 12; j++) {
    const g = f.shift(0, 0, ((j + 0.5) * pi) / 6)
    print(g, CIVIC, [12, 403, 100, 625], 0.24, 6.63, 0, 4.08, 7.61)
    print(g, CIVIC, [26, 37, 183, 397], 7.06, 12.99, 0, 3.87, 7.347, 0xb8cde4)
    column(g, 1.86, 7.26, 7.18, 12.78, 0.353)
    beam(g, [0, 20.56, 7.38], [0, 24.1, 5.93], 0.109, granite)
    beam(g, [0, 24.1, 5.93], [0, 26.02, 2.06], 0.11, granite)
    if (j % 2 === 0) finial(g, 0, 7.587, 20.68)
  }
  for (let y of [1, 6.81, 19.91]) f.round(0, 0, y, 7.974, 0.59, light, 8.098, 24)
  let r = 7.48
  for (let i = 0; i < 7; i++) {
    let a = (((i + 1) / 7) * pi) / 2,
      y = 20.5 + 5.8 * Math.sin((i * pi) / 14),
      nr = 1.7 + 5.78 * Math.cos(a)
    f.round(0, 0, y, r, 20.5 + 5.8 * Math.sin(a) - y, slate, nr, 24, SLATE)
    r = nr
  }
  f.round(0, 0, 26.25, 1.91, 0.523, gold, 1.94, 12)
  f.round(0, 0, 26.77, 1.29, 2.71, iron, 1.45, 12)
  for (let i = 0; i < 8; i++) f.shift(0, 0, (i * pi) / 4).round(0, 1.304, 26.69, 0.125, 2.93, gold, 0.12, 6)
  f.round(0, 0, 29.39, 1.68, 1.69, zinc, 0.26, 12)
  finial(f, 0, 0, 31, 0.32)
}
function museum(b) {
  const f = republic(b).shift(0, 117.7, pi)
  // Central seven-door arcade and roof crest.
  f.box(0, -9.41, 0, 36, 18.82, 20.71, limestone, LIMESTONE)
  print(f, CIVIC, [2, 404, 625, 625], 0.7, 6.76, 0, 36, 0.046)
  print(f, CIVIC, [2, 2, 625, 404], 7.46, 13.46, 0, 36, 0.044)
  for (let j = 0; j < 5; j++)
    f.box(0, 1.98 - j * 0.39, 0.1 + j * 0.133, 37.62, 4.16 - j * 0.78, 0.14, granite)
  for (let i = -3; i <= 3; i++) {
    const x = 4.94 * i
    f.box(x, 0.136, 0.74, 3.09, 0.34, 0.18, shadow)
    f.box(x, 0.146, 5.57, 0.65, 0.46, 0.99, light, 0, 0.86, 0.548)
    if (i < 3) f.box(x + 2.47, 0.036, 0.76, 0.658, 0.273, 6.29, limestone, LIMESTONE)
  }
  for (const x of [-16.66, -10.25, -3.73, 3.73, 10.25, 16.66]) column(f, x, 0.42, 7.43, 10.19, 0.499)
  for (const x of [-11.79, 0, 11.79]) {
    f.box(x, 0.212, 7.29, 6.64, 0.821, 0.327, light)
    rails(f, x, 0.563, 7.671, 5.74, 0.67, limestone)
    f.box(x, 0.169, 17.42, 9.62, 0.71, 0.27, light)
  }
  pediment(f, 10.97, 17.77, 2.61, 0.349, 0xd1c3b1)
  print(f, CIVIC, [222, 21, 404, 96], 17.8, 2.53, 0, 10.91, 0.592)
  f.box(0, -9.5, 20.88, 36, 19.64, 9.16, slate, SLATE, 32.65, 5.18)
  f.box(0, -9.5, 30.03, 33, 5.34, 0.25, zinc)
  for (let i = -14; i <= 14; i++) beam(f, [i * 1.24, 20.91, 0.35], [i * 1.127, 30.08, -6.89], 0.085, granite)
  rails(f, 0, -6.98, 30.23, 32.85, 0.82, gold)
  f.box(0, -0.145, 7.094, 36.21, 1.23, 0.35, light)
  for (let s of sides) {
    const x = s * 27.66
    let wing = f.shift(x, 1.68)
    wing.box(0, -12.51, 0, 19.63, 25, 21.47, limestone, LIMESTONE)
    wing.box(0, -10.26, 21.38, 19.73, 21.03, 10.94, slate, SLATE, 5.27, 7.62)
    wing.box(0, -10.26, 32.31, 5.36, 7.73, 2.12, slate, SLATE, 0.43, 2.3)
    for (const k of sides) {
      beam(wing, [k * 9.84, 21.39, 0.28], [k * 2.658, 32.35, -6.456], 0.19, granite)
      beam(wing, [k * 2.658, 32.35, -6.456], [k * 0.14, 34.51, -9.11], 0.188, gold)
      for (let j = 0; j < 4; j++) finial(wing, k * (5.8 + j * 1.13), 0.45, 21.9, 0.33)
    }
    finial(wing, 0, -9.1, 34.4, 0.467)
    wing.round(0, -9.14, 35.46, 0.091, 5.74, granite, 0.052, 7)
    wing.face(0, 0.081, 0.232, 18.95, 6.81, 0xe5d6c0, LIMESTONE, 0, 0, 3.86, 1.36)
    print(wing, CIVIC, [24, 409, 90, 625], 0.438, 6.43, 0, 4.19, 0.128)
    print(wing, CIVIC, [8, 4, 202, 405], 7, 14.46, 0, 15, 0.068, 0xc7d9f2)
    for (let k = 0; k < 9; k++) wing.box(0, 0.051, 0.83 + k * 0.668, 19.66, 0.112, 0.04, 0x988976)
    for (const j of [-8.53, -6.42, 6.42, 8.53]) {
      wing.box(j, 0.41, 0.087, 2.17, 1.76, 7.08, limestone, LIMESTONE)
      column(wing, j, 0.86, 7.18, 13.41, 0.673)
    }
    for (const j of [-1, 1]) {
      wing.box(j * 4.01, 0.28, 7.21, 1.21, 0.93, 12.92, limestone, LIMESTONE)
      finial(wing, j * 4.01, 0.632, 20.92, 0.54)
    }
    wing.box(0, 0.43, 6.87, 20.13, 2.17, 0.386, light)
    wing.box(0, 0.31, 20.51, 19.82, 1.99, 0.61, light)
    for (let i = 0; i < 18; i++) {
      let p = (j) => [7.08 * Math.cos((j * pi) / 18), 20.51 + 2.57 * Math.sin((j * pi) / 18), 1.366]
      beam(wing, p(i), p(i + 1), 0.428, light, 0.623)
    }
    dome(f.shift(38.08 * s, -11.94))
    const side = f.shift(s * 35, -49, (-s * pi) / 2)
    side.box(0, -6, 0, 54, 12, 19.8, limestone, LIMESTONE)
    for (let j = -4; j <= 4; j++) {
      print(side, CIVIC, [6, 13, 206, 625], 0.043, 19.75, j * 6, 6, 0.061)
      column(side, 6 * j - 2.89, 0.23, 7.02, 12.3, 0.412)
    }
    side.box(0, -6, 19.71, 54, 12.65, 6.29, slate, SLATE, 54, 1.41)
    for (let j = -4; j <= 4; j++) dormer(side, j * 6, 19.86)
    f.box(27 * s, -76, 0, 18, 21, 21.81, limestone, LIMESTONE)
    const rear = f.shift(36.07 * s, -76, (-s * pi) / 2)
    for (let k = -1; k <= 1; k++) print(rear, CIVIC, [16, 6, 200, 624], 0.29, 21.47, k * 6.93, 6.94)
    print(f.shift(s * 27, -86.56, pi), CIVIC, [632, 633, 1250, 1251], 0, 21.72, 0, 18)
    f.box(27 * s, -76, 21.81, 18.1, 21.39, 8.24, slate, SLATE, 4.28, 5.76)
  }
  for (const y of [6.99, 20.37]) f.box(0, 0.08, y, 36.2, 1.26, 0.41, light)
  f.box(0, -49, 0, 46, 61, 13.62, limestone, LIMESTONE)
  f.box(0, -43, 13.61, 34, 42, 4.26, 0xb7d2da, ROOFLIGHT, 20, 33)
  f.box(0, -75, 0, 39, 7.56, 18.85, 0xa0b6c2, CURTAIN)
  f.box(0, -102, 0, 69.5, 15.39, 16.48, 0x637886, CURTAIN)
  f.box(0, -102, 16.48, 70, 15.65, 0.48, zinc)
  f.box(0, 0.49, 6.244, 14.22, 0.26, 0.79, iron)
  fascia(f, 'musee', 0, 0.639, 6.25, 12.51, 0.639)
  // Carved stone tablet on the centre of the skyline.
  f.box(0, -1.22, 20.74, 4.21, 3.88, 2.94, limestone, LIMESTONE, 3.26, 3.05)
  f.round(0, -1.19, 23.68, 1.77, 1.22, light, 0.323, 12)
}
function tricolore(f, x, z, y, h) {
  f.round(x, z, y, 0.072, h, 0x72757a, 0.047, 6)
  f.round(x, z, y + h, 0.137, 0.24, gold, 0.08, 8)
  const pt = (i, v) =>
    f.p(
      x + i * 0.267,
      y + h - 0.24 + v + 0.16 * Math.sin(i * 0.51) - i * 0.032,
      z + 0.29 * Math.sin(0.76 * i),
    )
  for (let i = 0; i < 15; i++)
    f.b.quad(
      pt(i, 0),
      pt(i + 1, 0),
      pt(i + 1, -2.43),
      pt(i, -2.43),
      [0x174789, white, 0xd62c39][Math.floor(i / 5)],
    )
}

function prefecture(b) {
  const f = republic(b).shift(0, -91.4)
  function pavilion(g, w, depth, n) {
    g.box(0, -depth / 2, 0, w, depth, 16.78, limestone, LIMESTONE)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w,
        l = 646 + (i % 5) * 118.23
      print(g, CIVIC, [l, 631, l + 118.23, 1251], 0, 16.72, x, w / n, 0.056, 0xf8f5ee)
      g.box(x, 0.21, 3.14, (w / n) * 0.62, 0.58, 0.21, light)
      g.box(x, 0.163, 9.87, (w / n) * 0.62, 0.49, 0.182, light)
      dormer(g, x, 16.78, 2.021)
    }
    for (const y of [3.02, 9.44, 15.94, 16.4]) g.box(0, 0.11, y, w + 0.33, y > 14 ? 1.36 : 0.7, 0.32, light)
    g.box(0, -depth / 2, 16.75, w + 0.228, depth + 0.529, 4.38, slate, SLATE, w - 2.6, depth - 3.35)
    g.box(0, -depth / 2, 21.12, w - 2.42, depth - 3.11, 0.226, zinc)
  }
  function portico(g, w, h, clock) {
    g.box(0, -1.11, 0.061, w, 2.19, h, limestone, LIMESTONE)
    print(g, CIVIC, [631, 635, 995, 1251], 0.22, h - 0.36, 0, w, 0.061)
    for (const x of [-0.426, -0.198, 0.198, 0.426]) column(g, x * w, 0.519, 3.46, h - 4.39, 0.499)
    for (const y of [3.32, h - 1.15, h - 0.41]) g.box(0, 0.432, y, w + 0.37, 1.61, 0.357, light)
    if (!clock) {
      print(g, CIVIC, [260, 134, 365, 375], 3.65, h - 5.79, 0, w * 0.27, 0.127, 0x9aaed6)
      pediment(g, w * 0.93, h - 0.07, 2.97, 0.48)
      moulding(g, 0, h + 0.89, 0.526, 0.58, 0.156, light)
      rails(g, 0, 1.38, 3.71, w * 0.79, 0.82)
    } else {
      g.box(0, -4, h, w, 9.63, 4.84, slate, SLATE, w - 3.26, 6.6)
      g.box(0, -3.85, h + 4.78, w - 3.29, 6.58, 0.265, zinc)
      g.box(0, 0.527, h - 6.35, 5.71, 1.07, 5.26, limestone, LIMESTONE)
      sign(g, 'clock', 0, 1.13, h - 5.74, 3.8, 3.8)
      moulding(g, 0, h - 3.84, 1.169, 1.83, 0.17, gold)
      pediment(g, w + 0.08, h - 0.32, 2.36, 1.13)
      for (const s of sides) finial(g, w * 0.43 * s, 0.367, h, 0.491)
      g.face(0, 0.168, 0.137, 4.83, 7.24, 0x38302c, CURTAIN, 0, 0, 5, 5)
      g.box(0, 1.05, 7.25, 10.21, 2.16, 0.237, light)
      rails(g, 0, 2.13, 7.52, 10.14, 0.983, iron)
      tricolore(g, 0, 2.21, 7.59, 10.63)
    }
  }
  pavilion(f.shift(0, -33.5), 83, 19.67, 19)
  pavilion(f.shift(0, -53.74, pi), 39.16, 13.6, 9)
  portico(f.shift(0, -31.76), 13.72, 22.98, true)
  for (let s of sides) {
    f.box(31 * s, -47, 0.03, 20.12, 70, 16.32, limestone, LIMESTONE)
    pavilion(f.shift(31 * s, -81.65, pi), 20.45, 14.5, 5)
    pavilion(f.shift(19.2 * s, -17.63, (s * pi) / 2), 34.65, 21.7, 8)
    pavilion(f.shift(41.47 * s, -41.44, (-s * pi) / 2), 81, 17.1, 18)
    pavilion(f.shift(30.55 * s, -1.54), 22, 16.82, 5)
    portico(f.shift(30.55 * s, 0), 17.84, 17.49, false)
    for (let i = 0; i < 4; i++) f.box(s * 33, -9 - 17 * i, 18, 1.61, 2.17, 4.89, limestone, LIMESTONE)
  }
  tile(f, 0, -13.1, 0.122, 48, 42, 0xb6a893, SETTS)
  // Ironwork has open spaces so the windows and courtyard remain visible.
  for (let i = -85; i <= 85; i++) {
    const x = i * 0.234,
      top = 4.88 + 1.34 * Math.exp(-x * x * 0.125)
    f.box(x, 0.446, 0.45, 0.051, 0.06, top - 0.52, iron)
    f.round(x, 0.446, top - 0.081, 0.088, 0.249, i % 3 ? iron : gold, 0.007, 5)
    if (i % 2 === 0) moulding(f, x - 0.104, 3.81, 0.461, 0.175, 0.042, iron, 9)
  }
  for (const y of [0.53, 1.09, 3.47, 4.12, 4.56]) f.box(0, 0.442, y, 40, 0.147, 0.107, iron)
  for (const s of sides) {
    f.box(11.86 * s, 0.43, 0.11, 16.37, 0.58, 0.596, granite)
    for (const x of [3.79, 11.48, 19.27]) {
      const h = x === 3.79 ? 6.37 : 5.58
      f.box(s * x, 0.42, 0.12, 0.581, 0.661, h, iron)
      for (let y of [1.24, h - 0.28, h]) f.box(s * x, 0.42, y, 0.786, 0.833, 0.164, iron)
      finial(f, s * x, 0.421, h + 0.17, 0.334)
    }
  }
}

function place(b) {
  const f = republic(b),
    random = rng(34)
  tile(f, 0, 12, 0.018, 125, 212, 0xab9986, SETTS)
  tile(f, 0, 15, 0.006, 308, 59, 0xb4a398, FLAGS)
  for (let s of sides) {
    tile(f, 70 * s, 7, 0.012, 57, 9, 0x716d67, ROAD)
    tile(f, 54 * s, 7, 0.042, 8, 8.68, 0x716d67, ROAD)
    for (let j = -5; j <= 5; j++) tile(f, 47 * s, 7 + j * 0.69, 0.086, 4, 0.28, light, FLAGS)
  }
  for (let z of [-81, 101]) tile(f, 0, z, 0.049, 99, 10.6, 0x706c66, ROAD)
  for (let s of sides) {
    if (s < 0) tile(f, 49 * s, 12, 0.062, 9, 191, 0x736c65, ROAD)
    tile(f, s * 5.6, 60, 0.083, 5.41, 109, 0xe9daca, FLAGS)
    tile(f, s * 8.51, 60, 0.091, 0.467, 109, granite, FLAGS)
    for (let z of [-46, 13, 65]) {
      const x = s * 31
      tile(f, x, z, 0.114, 17.2, 29.7, 0x677443, SOIL)
      for (let j of sides) {
        f.box(x + 8.43 * j, z, 0.071, 0.49, 30.02, 0.38, limestone, LIMESTONE)
        f.box(x, z + 14.67 * j, 0.071, 17.29, 0.52, 0.38, limestone, LIMESTONE)
        for (let i = -1; i <= 1; i++) {
          const [a, , c] = f.p(x + j * 5, 0, z + i * 9)
          b.tree(a, c, 6 + random() * 3.1, random)
        }
        for (let k = -8; k <= 8; k++)
          f.box(
            x + j * 7.84,
            z + k * 1.64,
            0.17,
            1.16,
            1.84,
            0.783 + random() * 0.26,
            tint(0x40521c, 0.84 + 0.3 * random()),
            0,
            1,
            1.73,
          )
      }
    }
    for (let j = 0; j < 10; j++) lights(f, s * 18.48, j * 15.26 - 64)
    for (let j = 0; j < 7; j++) {
      let z = -67 + 24 * j
      if (j === 1 || j === 2 || j === 3) continue
      travellers(
        f.shift((j === 4 || j === 5 ? 17.36 : 11.82) * s, z),
        7,
        6.31,
        17.21,
        425 + j + s,
        0.09,
        false,
      )
    }
  }
  // A circular basin around three bronze figures and a ring of water jets.
  const basin = f.shift(0, 39.2)
  travellers(f.shift(0, 88), 15, 26, 14.93, 185, 0.097, false)
  travellers(f.shift(0, 10), 9, 20, 6.93, 219, 0.097, false)
  basin.round(0, 0, 0.056, 18.86, 0.081, 0xcbb9a4, 18.86, 80)
  basin.round(0, 0, 0.13, 13.53, 0.28, limestone, 13.44, 80)
  basin.round(0, 0, 0.395, 12.26, 0.037, 0x69a1a1, 12.26, 80, WATER)
  for (let i = 0; i < 24; i++) {
    const g = basin.shift(0, 0, (i * pi) / 12)
    for (let j = 0; j < 4; j++) {
      const p = (k) => [0, 0.43 + 0.59 * k - 0.054 * k * k, 9.41 - 0.181 * k]
      beam(g, p(j), p(j + 1), 0.051, 0xdbeef2)
    }
    g.round(0, 9.16, 0.427, 0.71, 0.19, 0xb6cbcd, 0.169, 7)
    for (let j = 0; j < 8; j++) {
      const t = random() * 5.3
      g.round(
        (random() - 0.5) * 0.42,
        9.41 - 0.181 * t,
        0.43 + 0.59 * t - 0.054 * t * t + random() * 0.19,
        0.052,
        0.077,
        0xeaf4f2,
        0.031,
        4,
      )
    }
  }
  basin.round(0, 0, 0.438, 3.91, 0.67, granite, 3.52, 20)
  for (let i = 0; i < 3; i++) {
    const g = basin.shift(0, 0, (i * pi * 2) / 3),
      bronze = 0x354741
    g.round(0, 1.93, 1, 0.52, 1.76, bronze, 0.301, 9)
    g.round(0, 1.93, 2.76, 0.301, 1.07, bronze, 0.531, 9)
    g.round(0, 1.93, 3.8, 0.342, 0.66, bronze, 0.196, 9)
    for (const s of sides) beam(g, [0.42 * s, 3.64, 1.91], [s * 1.58, 3.51, 0.94], 0.16, bronze)
  }
  // Stepped amphitheatre and curved métro entrance.
  const m = f.shift(0, -28)
  m.round(0, 0, 0.056, 25, 0.084, granite, 25, 76)
  for (let j = 0; j < 11; j++) {
    const r = 9 + j * 1.12,
      y = 0.126 + j * 0.213
    const pt = (k, r, y) => m.p(Math.sin((k * pi) / 40) * r, y, -Math.cos((k * pi) / 40) * r)
    for (let i = -25; i < 25; i++) {
      const col = i % 10 === 0 ? granite : limestone
      b.quad(pt(i, r, y), pt(i + 1, r, y), pt(i + 1, r + 1.139, y), pt(i, r + 1.139, y), col)
      b.quad(pt(i, r, y - 0.216), pt(i + 1, r, y - 0.216), pt(i + 1, r, y), pt(i, r, y), 0x978d81)
      if (j === 10)
        b.quad(
          pt(i, r + 1.139, 0),
          pt(i + 1, r + 1.139, 0),
          pt(i + 1, r + 1.139, y),
          pt(i, r + 1.139, y),
          limestone,
        )
    }
  }
  m.round(0, 0, 0.138, 8.97, 0.031, 0xbdac94, 8.97, 64)
  for (let i = -6; i <= 6; i++) {
    const u = m.shift(0, 0, i * 0.156)
    u.box(0, -15, 2.24, 2.62, 5.41, 3.68, 0x879ba0, CURTAIN)
    u.box(0, -15, 5.86, 2.73, 5.85, 0.37, light)
    u.box(-1, -12.21, 1, 0.33, 0.33, 5.07, light)
  }
  m.box(0, -11.94, 4.63, 7.82, 0.47, 1.17, iron)
  fascia(m, 'republique', 0, -11.69, 4.83, 7.29, 0.75)
}

// The ceremonial elevation has a tall ground-floor arcade with ironwork,
// paired upper windows, and a continuous ribbon of lights below the gables.
function civicBay(f, w, front, entry) {
  const glass = 0x485157
  const n = front ? 4 : 3,
    dx = (w - 1.35) / n
  f.face(0, 0.035, 0.28, w - 0.51, 3.14, granite, LIMESTONE, 0, 0, w / 5, 0.63)
  f.box(0, 0.162, 2.87, w, 0.52, 0.298, light)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      bw = dx * 0.708
    if (!entry) {
      const y = 1.11
      f.box(x, 0.104, y, bw + 0.37, 0.25, 6.43, limestone, LIMESTONE)
      sash(f, x, 0.244, y + 0.13, bw, 5.99, glass, light, 2, 4)
      archHead(f, x, 0.27, y + 6.12, bw / 2, 0.61, 0.164, limestone, glass, 0.149, 11)
      for (let k = 0; k < 5; k++) f.face(x + ((k - 2) * bw) / 5, 0.429, 2.96, 0.046, 1.49, iron)
      for (let v of [3.12, 4.31, 4.45]) f.box(x, 0.443, v, dx, 0.061, 0.067, iron)
    }
    for (let y of [9.02, 12.66]) {
      f.box(x, 0.103, y - 0.14, bw + 0.28, 0.242, 2.78, limestone)
      sash(f, x, 0.241, y, bw, 2.42, glass, light, 2, 3)
      archHead(f, x, 0.247, y + 2.412, bw / 2, 0.416, 0.15, light, 0xba835d, 0.127, 9)
      f.box(x, 0.211, y - 0.195, bw + 0.48, 0.427, 0.152, light)
    }
    if (j && j % 2 === 0) f.box(x - dx / 2, 0.171, 8.39, 0.277, 0.459, 7.47, limestone)
  }
  if (front) {
    f.box(0, 0.137, 16.49, w, 0.343, 2.87, limestone, LIMESTONE)
    for (let k = -3; k <= 3; k++) {
      const x = (k * (w - 0.84)) / 7
      sash(f, x, 0.321, 16.71, 0.887, 1.689, glass, light, 1, 2)
      archHead(f, x, 0.332, 18.41, 0.449, 0.327, 0.093, light, glass, 0.171, 7)
    }
  }
}

function mairie(b) {
  // The monumental west front turns away from the long Rue du Réduit wing.
  const hall = new Frame(b, 444, 726, -0.3)
  function wing(f, w, depth, n, entrance = false) {
    f.box(0, -depth / 2, 0.061, w, depth, 19.71, white, BRICK)
    f.box(0, -depth / 2, 19.74, w + 0.511, depth + 0.634, 6.49, slate, SLATE, w - 0.048, 2.91)
    f.box(0, -depth / 2, 26.21, w, 3.22, 0.22, zinc)
    const dx = w / n
    for (let j = 0; j < n; j++) {
      const x = dx * (j + 0.5 - n / 2)
      const entry = entrance && j === Math.floor(n / 2)
      civicBay(f.shift(x, 0), dx, entrance, entry)
      for (let y of [3.21, 8.55, 15.91]) f.box(x, 0.063, y, dx, 0.31, 0.19, limestone)
      if (!entrance)
        for (let k = -2; k <= 2; k++) {
          const v = x + k * dx * 0.174
          f.face(v, 0.111, 16.77, dx * 0.138, 2.16, 0x54606a, CURTAIN, 0, 0, 2, 3)
          f.box(v - dx * 0.075, 0.06, 16.66, 0.167, 0.264, 2.36, limestone)
        }
      for (const side of sides) {
        const xx = x + side * (dx / 2 - 0.21)
        f.box(xx, 0.122, 0.54, 0.47, 0.69, 19.3, limestone, LIMESTONE)
        f.box(xx, 0.29, 15.27, 0.631, 0.61, 1.36, light, 0, 0.37, 0.56)
      }
      if (entrance ? j % 2 === 0 : j % 3 === 0 || j === n - 1) {
        const g = f.shift(x, 0.436)
        const r = entry ? 7.51 : 4.28
        pediment(g, dx, 19.7, r, 0.046, 0xa9573a)
        for (let i = -1; i <= 1; i++) {
          const hh = r * (i === 0 ? 0.633 : 0.316)
          g.box(i * dx * 0.18, 0.074, 20.12, dx * 0.116, 0.226, hh + 0.26, limestone)
          g.face(i * dx * 0.18, 0.207, 20.26, dx * 0.092, hh, 0x414147, CURTAIN, 0, 0, 2, 3)
        }
        for (const side of sides)
          beam(g, [(side * dx) / 2, 19.7, 0.059], [0, 19.7 + r, 0.059], 0.244, light, 0.25)
        for (let s of sides) {
          g.box(s * (dx / 2 - 0.16), 0.13, 19.42, 0.41, 0.54, 1.56, limestone, 0, 0.21, 0.35)
          for (let k = 1; k < 5; k++)
            g.box((s * k * dx) / 10, 0.141, 19.75 + r * (1 - k / 5) - 0.269, 0.172, 0.261, 0.443, light)
        }
        if (entry) lily(g, 0, 25.62, 0.267, 0.57, light)
        finial(g, 0, 0, 19.58 + r, 0.24)
      } else for (const side of sides) dormer(f, side * dx * 0.202 + x, 20.24, 1.86, false)
    }
    for (const y of [0.37, 3.01, 16.12, 19.34, 19.63]) f.box(0, 0.071, y, w + 0.56, 0.941, 0.273, limestone)
    f.box(0, 0.075, 0.098, w, 0.591, 0.713, granite, LIMESTONE)
    for (let j = 0; j < n; j++) {
      const x = dx * (j + 0.5 - n / 2)
      const rear = f.shift(x, -depth, pi)
      print(rear, CIVIC, [31, 634, 604, 1250], 0.96, 18.23, 0, dx, 0.071)
      rear.box(dx * 0.471, 0.109, 1.04, 0.46, 0.611, 18.8, limestone)
      for (let h of [3.21, 8.55, 16.34, 19.36]) rear.box(0, 0.08, h, dx, 0.32, 0.226, limestone)
      dormer(rear.shift(0, -0.83), 0, 20.12, 1.94, false)
      if (j % 3 === 1) {
        f.box(x, -depth * 0.41, 24.04, 1.34, 1.06, 3.91, 0x9c4c32, BRICK)
        f.box(x, -depth * 0.41, 27.92, 1.59, 1.27, 0.26, limestone)
      }
      for (let k = -2; k <= 2; k++) f.box(x + (dx * k) / 5, -depth / 2, 26.44, 0.071, 0.071, 0.62, iron)
      f.box(x, -depth / 2, 27, dx, 0.061, 0.061, iron)
    }
  }
  function doorway(g) {
    g.box(0, 0.504, 0.53, 10.61, 1.21, 7.47, limestone, LIMESTONE)
    g.face(0, 1.155, 0.546, 7.15, 3.13, 0x50362d)
    for (let j = 0; j < 28; j++) {
      const pt = (i, r, z) => g.p(r * Math.cos((i * pi) / 28), 3.62 + r * Math.sin((i * pi) / 28), z)
      b.tri(pt(0, 0, 1.157), pt(j, 3.62, 1.157), pt(j + 1, 3.62, 1.157), 0x251e1b)
      for (let k = 0; k <= 2; k++) {
        const r = 3.43 + k * 0.296,
          z = 1.28 + k * 0.193
        b.quad(
          pt(j, r, z),
          pt(j + 1, r, z),
          pt(j + 1, r + 0.309, z),
          pt(j, r + 0.309, z),
          j % 2 ? light : limestone,
        )
        b.quad(pt(j, r, z - 0.215), pt(j + 1, r, z - 0.215), pt(j + 1, r, z), pt(j, r, z), shadow)
      }
    }
    for (let k = -3; k <= 3; k++) g.box(k * 0.881, 1.19, 0.57, 0.093, 0.116, 3.43, 0xad7551)
    for (let s of sides) {
      for (let k = 0; k <= 2; k++)
        g.round(s * (3.57 + k * 0.295), 1.27 + k * 0.188, 0.38, 0.159, 3.27, limestone, 0.147, 8)
      g.box(s * 4.83, 1, 0.67, 0.65, 1.28, 6.69, granite, LIMESTONE)
      g.box(s * 4.83, 1.724, 4.6, 0.34, 0.39, 1.09, 0xffebbe)
    }
    for (let j = 0; j < 5; j++)
      g.box(0, 2.68 - j * 0.318, 0.122 + j * 0.096, 10.14, 4.29 - j * 0.636, 0.105, granite)
    for (let s of sides) {
      for (let j = 0; j < 3; j++) {
        const x = s * (j + 0.5) * 1.083
        g.box(x, 1.244, 0.626, 0.971, 0.166, 2.997, 0x765031)
        g.face(x, 1.338, 0.814, 0.776, 1.191, 0x58351f)
        g.face(x, 1.338, 2.16, 0.792, 1.287, 0x2e3534)
        for (let k = -1; k <= 1; k++) g.face(x + k * 0.24, 1.361, 2.14, 0.049, 1.37, 0x96683a)
      }
      g.box(s * 0.176, 1.42, 1.344, 0.069, 0.135, 0.881, gold)
      for (let j = 0; j <= 5; j++) {
        const t = (j * pi) / 12
        beam(
          g,
          [s * 0.84 * Math.cos(t), 3.64 + 0.84 * Math.sin(t), 1.235],
          [s * 3.36 * Math.cos(t), 3.64 + 3.36 * Math.sin(t), 1.235],
          0.089,
          0x996b45,
        )
      }
      g.round(s * 4.23, 1.86, 7.18, 0.306, 0.37, light, 0.48, 10)
      lily(g, s * 4.02, 6.64, 1.539, 0.526, gold)
    }
    g.box(0, 1.23, 3.501, 6.9, 0.294, 0.223, 0x9d7149)
    g.box(0, 1.12, 7.46, 10.83, 1.65, 0.33, light)
    rails(g, 0, 1.869, 7.79, 10.56, 0.819)
    g.box(0, 1.96, 7.691, 5.96, 0.213, 0.891, iron)
    fascia(g, 'mairie', 0, 2.09, 7.818, 5.54, 0.643)
  }
  const west = hall.shift(11.05, 66, pi / 2)
  wing(west, 48.31, 15.98, 5, true)
  doorway(west)
  const neck = street(b, [442.5, 737.7], [466.5, 766.35])
  wing(neck, neck.w, 15.56, 4)
  const tower = west.shift(-13.7, 0.183)
  tower.round(0, 0, 0.13, 3.09, 24.08, white, 2.98, 12, BRICK)
  for (let i = 0; i < 12; i++) {
    const strip = tower.shift(0, 0, (i * pi) / 6)
    strip.box(0, 2.98, 1, 0.29, 0.46, 24.86, limestone)
    for (let y of [4.32, 9.32, 14.36, 20.17]) {
      strip.box(0, 3.081, y, 1.18, 0.225, 3.46, limestone)
      sash(strip, 0, 3.209, y + 0.13, 0.835, 3.17, 0x384451, light, 1, 4)
      strip.box(0, 3.115, y - 0.084, 1.32, 0.361, 0.156, light)
    }
    strip.box(0, 3.12, 23.95, 0.59, 0.54, 1.33, light)
  }
  for (const y of [15.3, 19.4, 24.1, 25.64]) tower.round(0, 0, y, 3.42, 0.42, light, 3.54, 12)
  tower.round(0, 0, 26, 3.56, 1.16, slate, 1.93, 12, SLATE)
  wing(hall.shift(81.16, 90.58), 139, 14.53, 15)
  wing(hall.shift(82, 44.88, pi), 141, 15.92, 15)
  wing(hall.shift(151, 67.52, -pi / 2), 46.19, 16.09, 5)
  for (let x of [57, 107]) wing(hall.shift(x, 67.3, pi / 2), 21.85, 12.92, 3)
  hall.box(82, 68, 0, 118, 19, 9, 0x728495, ROOFLIGHT)
  for (let x of [42, 82, 128]) {
    const w = x === 82 ? 33 : 16
    hall.box(x, 68, 8.92, w, 15, 3.42, 0x728495, ROOFLIGHT, w, 4.77)
    for (let k = 0; k <= w; k += 2) {
      for (let s of sides)
        beam(hall, [x + k - w / 2, 9.04, 68 + 7.49 * s], [x + k - w / 2, 12.39, 68 + 2.37 * s], 0.123, zinc)
    }
  }
  tile(west, 0, 19, 0.081, 107, 62, 0xb5ab9e, FLAGS)
  tile(west, 0, 15, 0.098, 12.15, 31.7, 0xd6cec1, SETTS)
  tile(west, -38, 26, 0.111, 43, 41, 0xbcb2a4, SETTS)
  for (let s of sides) {
    tile(west, 19.6 * s, 18, 0.121, 22, 21, 0x687f46, SOIL)
    for (let j = -1; j <= 1; j++) tricolore(west, s * (12.32 + 3.18 * j), 7.12 + 0.69 * j, 0.17, 10.83)
    for (let k = 0; k < 4; k++) {
      const g = west.shift(s * 6.626, 10 + k * 5.71)
      g.box(0, 0, 0.141, 1.157, 4.77, 0.319, granite, LIMESTONE)
      g.box(0, 0, 0.46, 1.094, 4.45, 0.29, 0x565d32)
    }
  }
  const random = rng(229)
  for (let s of sides) {
    for (let j = 0; j < 3; j++) {
      const u = s * (13 + j * 5.42)
      bench(west.shift(u, 7.74, pi))
      tree(west, u, 23.87, 7.42 + random() * 3.2, random)
    }
    for (let j = 0; j < 32; j++) {
      const x = s * (7.61 + random() * 0.86)
      west.round(
        x,
        8.1 + j * 0.58,
        0.152,
        0.288,
        0.34 + random() * 0.42,
        j % 5 === 1 ? 0x9d6a68 : 0x68843c,
        0.124,
        6,
      )
    }
  }
  travellers(west.shift(0, 15), 18, 10, 22, 67, 0.103, false)
}

export function civicDistrict() {
  return [sacreCoeur, museum, prefecture, place, mairie, porteParis, beffroi, reduit, gantois].map((draw) => {
    const batch = new Batch()
    draw(batch)
    const mesh = batch.finish()
    if (draw === porteParis || draw === beffroi) mesh.preserveFaces = true
    return mesh
  })
}

export { pediment, portal, pinnacle, moulding }
