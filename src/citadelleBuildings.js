import {
  Frame,
  beam,
  tint,
  rng,
  BRICK,
  SLATE,
  LIMESTONE,
  ZINC,
  FLAGS,
  SETTS,
  SOIL,
  TILE,
} from './geometry.js'
import { dormer } from './downtown.js'
import { tree } from './promenades.js'
import { tile, plaza } from './paving.js'
import { travellers } from './street.js'
import { archHead, segmentalCornice, sash } from './stonework.js'

const ivory = 0xe1d7be,
  chalk = 0xd1c3a7,
  ash = 0x968c7b,
  lead = 0x505556,
  slate = 0x9fa6b5,
  red = 0x8e493e,
  sides = [-1, 1],
  pi = Math.PI

function bay(f, x, y, h, w, door, fine) {
  const jamb = fine ? 0.205 : 0.16,
    base = door ? 0.34 : y
  const col = door ? 0x3c332e : tint(0x425059, 0.82 + 0.31 * Math.sin(x * 48 + y))
  f.face(x, 0.036, base - 0.07, w + 2 * jamb + 0.06, h + 0.18, 0x63584d)
  for (const s of sides) {
    f.box(x + (s * (w + jamb)) / 2, 0.095, base, jamb, 0.145, h, chalk)
    if (fine)
      for (let i = 0; i < 3; i++)
        f.face(x + (s * (w + jamb * 1.45)) / 2, 0.176, base + 0.2 + (i * h) / 3, jamb * 2, 0.21, ivory)
  }
  f.box(x, 0.115, base + h, w + 2 * jamb, 0.235, 0.18, ivory)
  if (door) {
    archHead(f, x, 0.074, base + h, w / 2, 0.51, jamb, ivory, 0x202322)
    f.face(x, 0.069, base, w, h, col)
    for (const s of sides)
      for (const j of [0, 1]) {
        f.face(x + s * w * 0.24, 0.088, base + 0.17 + j * h * 0.45, w * 0.4, h * 0.39, 0x5e4436)
        f.face(x + s * w * 0.24, 0.106, base + 0.24 + j * h * 0.45, w * 0.32, h * 0.39 - 0.15, 0x482f27)
      }
    f.box(x, 0.55, 0.16, w + 0.63, 1, 0.18, ash)
  } else {
    f.box(x, 0.115, y - 0.13, w + 2 * jamb + 0.12, 0.357, 0.147, ivory)
    sash(f, x, 0.067, y, w, h, col, fine ? ivory : 0xa49e8e, fine ? 4 : 2, fine ? 6 : 3)
    if (fine) f.box(x, 0.16, y + h - 0.08, 0.195, 0.21, 0.38, ivory, 0, 0.32, 0.21)
  }
}

function front(f, w, h, n, style, entry) {
  const fine = style === 'logis',
    floors = h < 7 ? 1 : 2,
    step = w / n
  f.box(0, 0.038, 0.12, w, 0.15, 0.69, ash, LIMESTONE)
  for (const y of [h - 0.31, ...(floors === 2 ? [h * 0.5] : [])]) f.box(0, 0.071, y, w, 0.237, 0.162, ivory)
  if (!fine && floors === 2)
    for (const y of [1.15, 3.53, h * 0.5 + 1, h - 0.84]) f.face(0, 0.039, y, w, 0.135, chalk)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * step
    for (let j = 0; j < floors; j++) {
      const door = !j && entry && (i === Math.floor(n / 2) || (!fine && n > 8 && i % 5 === 1))
      const dy = h / floors
      const width = Math.min(step * 0.54, door ? 1.86 : fine ? 1.62 : 1.34)
      bay(f, x, j * dy + (j ? 0.87 : 1.05), door ? 3.14 : Math.min(2.95, dy - 1.93), width, door, fine)
    }
  }
  for (const s of sides) {
    f.box(s * (w / 2 - 0.31), 0.122, 0.34, 0.098, 0.116, h - 0.44, lead)
    for (let j = 0; j < h - 1.1; j += 0.94) f.face(s * (w / 2 - 0.2), 0.09, j + 0.78, 0.4, 0.31, ivory)
  }
}

function roof(f, w, d, h, rise, n, hip, material = SLATE) {
  const ridge = w - 2 * hip
  f.box(0, 0, h - 0.24, w + 0.39, d + 0.39, 0.21, chalk)
  f.box(0, 0, h - 0.078, w + 0.72, d + 0.72, 0.14, lead)
  f.box(
    0,
    0,
    h,
    w + 0.54,
    d + 0.54,
    rise,
    material === TILE ? 0xcb9076 : material === ZINC ? 0xa0a6a8 : slate,
    material,
    ridge,
    0.12,
  )
  f.box(0, 0, h + rise - 0.02, ridge + 0.1, 0.235, 0.149, lead)
  for (const s of sides) {
    if (hip > 0)
      for (const j of sides)
        beam(
          f,
          [s * (w / 2 + 0.26), h + 0.066, j * (d / 2 + 0.26)],
          [(s * ridge) / 2, h + rise + 0.06, 0],
          0.129,
          lead,
        )
    const side = f.shift(0, s * (d / 2 - 0.34), s < 0 ? pi : 0)
    for (let i = 0; i < n; i++) dormer(side, ((i + 0.5 - n / 2) * (w - hip * 0.9)) / n, h + 0.32, 1.39, false)
  }
  if (n && w > 13) {
    const count = w > 30 ? 4 : 2
    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1) - 0.5) * (ridge - 1.8)
      f.box(x, -0.51, h + rise - 2.24, 0.91, 1.14, 3.58, red, BRICK)
      f.box(x, -0.51, h + rise + 1.13, 1.09, 1.31, 0.18, chalk)
      f.box(x, -0.51, h + rise + 1.35, 0.65, 0.84, 0.046, 0x322e29)
    }
  }
}

function wing(f, w, d, h, rise, style = 'brick', hip = 1.45) {
  const service = style === 'service',
    fine = style === 'logis'
  const bays = Math.max(3, Math.round(w / (fine ? 3.14 : 3.56)))
  f.box(0, 0, 0.05, w, d, h - 0.05, fine ? 0xd8c8b3 : red, fine ? LIMESTONE : BRICK)
  for (const s of sides) {
    front(f.shift(0, (s * d) / 2, s < 0 ? pi : 0), w, h, bays, style, true)
    front(f.shift((s * w) / 2, 0, (-s * pi) / 2), d, h, Math.max(2, Math.floor(d / 3.25)), style, false)
  }
  roof(f, w, d, h, rise, service ? 0 : Math.max(1, Math.round(w / 5.43)), hip, service ? TILE : SLATE)
}

// In each of the paired ranges a taller pavilion turns towards the square.
function pairWing(f, length, depth, height, sign) {
  const end = 11.45
  wing(f.shift((-sign * end) / 2, 0), length - end, depth, height, 4.71, 'brick', 1.12)
  wing(f.shift((sign * (length - end)) / 2, 0.34), end, depth + 1.95, height + 0.59, 5.36, 'brick', 3.9)
}

function chapel(f) {
  const shade = 0x56473d,
    wine = 0x542d25
  f.box(0, -13.45, 0.09, 10.18, 26.5, 11.73, red, BRICK)
  roof(f.shift(0, -13.5, pi / 2), 26.2, 10.2, 11.8, 5.7, 0, 2.3)
  for (const s of sides) {
    const a = f.shift(s * 5.09, -13.5, (-s * pi) / 2)
    for (const x of [-9, -4.5, 0, 4.5, 9]) {
      a.face(x, 0.06, 5.63, 1.91, 4.19, 0x303640)
      archHead(a, x, 0.06, 9.82, 0.956, 0.95, 0.21, ivory, 0x303640)
      a.box(x + 2.08, 0.12, 0.2, 0.39, 0.52, 11.36, chalk, LIMESTONE)
    }
    const port = f.shift(s * 8.11, -0.73)
    for (const k of sides) port.box(k * 2.49, -2, 0.1, 1.07, 4, 5.89, red, BRICK)
    port.box(0, -2, 4.51, 6.04, 4, 1.48, red, BRICK)
    for (let i = 0; i < 17; i++) {
      const pt = (j, z, cap = false) =>
        port.p(1.96 * Math.cos((j * pi) / 17), cap ? 4.52 : 2.66 + 1.85 * Math.sin((j * pi) / 17), z)
      for (const z of [0, -4])
        port.b.quad(pt(i, z), pt(i + 1, z), pt(i + 1, z, true), pt(i, z, true), red, BRICK, 0, 0, 0.054, 0.26)
      port.b.quad(pt(i, 0), pt(i + 1, 0), pt(i + 1, -4), pt(i, -4), 0x786452)
    }
    port.box(s * 2.75, -9, 0.1, 0.51, 14.3, 5.78, red, BRICK)
    port.box(0, -2, 5.96, 6.42, 4.3, 0.37, lead)
    archHead(port, 0, 0.08, 2.66, 1.96, 1.85, 0.3, chalk, null)
    for (const k of sides) port.box(k * 2.11, 0.18, 0.16, 0.32, 0.2, 2.5, chalk)
  }
  f.box(0, -0.14, 0.15, 10.68, 0.98, 9.54, chalk, LIMESTONE)
  f.box(0, -0.13, 9.66, 5.95, 1.08, 6.32, ivory, LIMESTONE)
  for (const s of sides) {
    for (const x of [2.46, 4.76]) {
      f.box(s * x, 0.436, 0.21, 0.82, 0.46, 8.62, ivory, LIMESTONE)
      for (const y of [0.3, 0.91, 7.89, 8.34, 8.67]) f.box(s * x, 0.57, y, 1.09, 0.64, 0.2, chalk)
      for (let i = -1; i <= 1; i++)
        f.box(s * x + i * 0.258, 0.704, 7.54, 0.179, 0.217, 0.63, chalk, 0, 0.256, 0.26)
    }
    f.box(s * 2.58, 0.489, 9.61, 0.671, 0.433, 6.33, chalk, LIMESTONE)
    for (let i = 0; i < 6; i++) f.box(s * 2.59, 0.564, 10.13 + i * 0.85, 0.76, 0.34, 0.313, ivory)
    // Stone scrolls flanking the high arched window.
    for (let i = 0; i < 34; i++) {
      const p = (k) => {
        const a = k * 0.307 - 1.15,
          r = 1.09 - 0.027 * k
        return [s * (4.19 + r * Math.cos(a)), 10.59 + r * Math.sin(a), 0.539]
      }
      beam(f, p(i), p(i + 1), 0.233, ivory, 0.4)
    }
    f.b.tri(f.p(s * 2.88, 13, 0.35), f.p(s * 4.79, 9.64, 0.35), f.p(s * 2.88, 9.64, 0.35), chalk)
    f.round(s * 4.57, 0, 11.5, 0.27, 0.79, ivory, 0.057, 9)
  }
  for (const [y, w] of [
    [8.77, 10.73],
    [9.31, 11.23],
    [15.77, 6.25],
    [16.19, 6.63],
  ])
    f.box(0, 0.329, y, w, 1.29, 0.214, ivory)
  segmentalCornice(f, 0, 0.294, 16.37, 1.41, 6.59, 0.34, ivory, 1.38, chalk)
  segmentalCornice(f, 0, 0.69, 16.39, 1.04, 5.5, 0.135, ivory, 0.51)
  f.face(0, 0.439, 0.3, 2.77, 3.29, wine)
  for (const s of sides) {
    f.box(s * 1.565, 0.52, 0.28, 0.346, 0.38, 3.36, ash)
    for (let j = 1; j < 7; j++) f.face(s * j * 0.21, 0.487, 0.3, 0.022, 3.28, 0x311e1a)
    f.box(s * 0.084, 0.47, 0.33, 0.064, 0.061, 3.26, shade)
    f.box(s * 1.47, 0.48, 5.38, 0.75, 0.49, 0.42, ash)
    f.box(s * 1.47, 0.491, 5.78, 0.14, 0.53, 1.68, ivory)
  }
  archHead(f, 0, 0.48, 3.62, 1.39, 0.98, 0.31, ash, 0x282625, 0.29)
  f.box(0, 0.49, 4.96, 4.24, 0.91, 0.257, ivory)
  f.face(0, 0.434, 5.35, 0.88, 1.56, 0x857158)
  archHead(f, 0, 0.443, 6.91, 0.442, 0.512, 0.26, ivory, 0x857158)
  for (const s of sides) f.box(s * 0.615, 0.48, 5.32, 0.231, 0.382, 1.59, ivory)
  sash(f, 0, 0.46, 9.78, 2.77, 3.39, 0x303440, 0x181d24, 6, 7)
  archHead(f, 0, 0.461, 13.17, 1.385, 1.54, 0.283, chalk, 0x303440)
  for (let j = -2; j <= 2; j++)
    f.face(j * 0.46, 0.514, 13.16, 0.05, 1.52 * Math.sqrt(1 - (j / 3) ** 2), 0x202226)
  for (const s of sides) f.box(s * 1.509, 0.542, 9.71, 0.25, 0.249, 3.5, ivory)
  f.box(0, 0.68, 0.131, 4.66, 2.36, 0.168, ash)
}

// Façade on the courtyard side of the Porte Royale and smaller companion façade.
export function courtyardGate(f, royal) {
  const half = royal ? 24.5 : 12.4,
    h = royal ? 11.49 : 9.96
  const d = royal ? 11.76 : 8.9
  f.box(0, 0, 0.02, 2 * half, d, h - 0.02, red, BRICK)
  roof(f, 2 * half, d, h, royal ? 4.73 : 4.07, 0, 2.3)
  for (const s of sides) {
    const side = f.shift(0, s * d * 0.5, s === 1 ? 0 : pi)
    for (const x of royal ? [-16, -11, 11, 16] : [-7, 7]) dormer(side, x, h + 0.39, 1.61, false)
    for (const j of sides) {
      side.box(j * (half - 3.84), -d / 2, h + 1.61, 0.947, 1.33, 4.32, red, BRICK)
      side.box(j * (half - 3.84), -d / 2, h + 5.78, 1.13, 1.58, 0.224, chalk)
    }
    if (s < 0) continue
    const center = royal ? 8.03 : 3.06
    for (const y of [1.45, 4.23, h - 3.66, h - 0.71, h - 0.23])
      side.box(0, 0.124, y, half * 2, 0.361, 0.191, ivory)
    for (const x of royal ? [-5.31, 0, 5.31] : [0]) {
      const radius = x === 0 ? 2.55 : 1.91,
        y = x === 0 ? 3.47 : 3.62
      side.face(x, 0.34, 0.131, radius * 2, y, 0x241f1b)
      archHead(side, x, 0.34, y, radius, radius * 0.88, 0.32, chalk, 0x241f1b, 0.375)
      side.face(x, 0.372, 0.161, radius * 1.53, 2.91, 0x161513)
      archHead(side, x, 0.372, 3.071, radius * 0.765, 1.77, 0.13, 0x44392f, 0x161513, 0.04)
      bay(side.shift(0, 0.398), x, h - 3.49, 2.71, 1.73, false, true)
    }
    for (const s of sides) {
      for (const x of royal ? [2.96, center] : [center]) {
        side.box(s * x, 0.47, 0.16, 0.67, 0.679, h, ivory, LIMESTONE)
        for (const y of [0.26, 2.23, h - 0.76, h - 0.33]) side.box(s * x, 0.56, y, 0.933, 0.811, 0.26, chalk)
      }
      for (let i = 0; i < (royal ? 5 : 3); i++) {
        const x = s * (center + 1.76 + i * 2.98)
        bay(side, x, h - 3.49, 2.71, 1.46, false, true)
        bay(side, x, 1.52, 2.59, 1.43, false, true)
      }
      front(f.shift(s * half, 0, (-s * pi) / 2), d, h, 3, 'brick', false)
    }
    side.box(0, 0.46, h - 0.25, 2 * center + 0.84, 0.891, 0.388, ivory)
    segmentalCornice(side, 0, 0.28, h, royal ? 3.18 : 1.57, 2 * center + 0.76, 0.416, ivory, 1.32, chalk)
    side.box(0, 0.32, h, 2 * center, 0.71, royal ? 2.87 : 1.41, chalk, 0, center * 0.66, 0.69)
    for (const s of sides)
      for (let i = 0; i < 6; i++) {
        const p = (k) => [
          (s * (k + 0.5) * center) / 7,
          h + 0.329 + (royal ? 1.31 : 0.4) * Math.sin(k * 0.57),
          0.731,
        ]
        beam(side, p(i), p(i + 1), 0.143, ivory)
      }
  }
}

function lawn(f, x, z, w, d) {
  tile(f, x, z, 0.158, w + 0.61, d + 0.61, 0xbeb49e, FLAGS)
  tile(f, x, z, 0.169, w, d, 0x647e3a, SOIL)
  for (const s of sides) {
    f.box(x + (s * w) / 2, z, 0.177, 0.41, d, 0.36, 0x445926, 0, 0.345, d)
    f.box(x, z + (s * d) / 2, 0.177, w, 0.392, 0.36, 0x465f2b, 0, w, 0.327)
  }
}

function lodgings(g) {
  chapel(g.shift(-1.36, -61))
  wing(g.shift(-33.81, -82.64), 48.44, 15.1, 10.36, 5.55, 'logis', 5.41)
  wing(g.shift(32.08, -85.7), 46.81, 13.35, 10.44, 5.08, 'logis', 2.89)
  wing(g.shift(-64, -102.1, pi / 2), 17.46, 11.81, 7.53, 4.29)
  g.box(-33.41, -100.21, 0.12, 48, 19.78, 8.91, 0xcbbca8, LIMESTONE)
  g.box(-33.41, -100.21, 9.01, 48.56, 20.25, 0.41, 0x918c80, ZINC)
  for (let i = 0; i < 5; i++) g.box(-50 + i * 8, -101, 9.4, 4.3, 6.14, 0.821, 0xbbb4aa, ZINC)
  wing(g.shift(58, -99, pi / 2), 18.02, 9.7, 7.42, 3.2)
  wing(g.shift(62.5, -109), 30.4, 6, 4.56, 2.65, 'service')
  lawn(g, -32, -67.61, 33.61, 10.27)
  lawn(g, 29.81, -69.91, 34.12, 10.42)
  travellers(g.shift(4, -55), 6, 16, 4, 725, 0.173, false)
}

function courts(g) {
  // Recessed garden, arcaded screen and two linked courtyards on the south side.
  wing(g.shift(-14.39, 92.01, pi / 2), 32.46, 9.93, 10.24, 4.83)
  wing(g.shift(23, 92.22, pi / 2), 32.86, 9.43, 10.28, 4.8)
  wing(g.shift(4.39, 110.57), 38.19, 8.74, 10.1, 4.87)
  wing(g.shift(50.1, 97.14, pi / 2), 36.39, 12.65, 10.49, 5.28)
  wing(g.shift(38, 79.92), 28.17, 8.83, 10.15, 4.79, 'logis')
  wing(g.shift(54.36, 119.97), 55.43, 9.15, 9.52, 4.51)
  wing(g.shift(-41.39, 116.07), 50.11, 16.17, 10.01, 6.36, 'brick', 3.35)
  wing(g.shift(30.49, 130.65), 66.85, 7.88, 5.51, 3.97, 'service')
  wing(g.shift(5.7, 138.47), 17.21, 8.18, 5.56, 3.91, 'service')
  for (const s of sides) for (const j of sides) lawn(g, 4.4 + s * 6.64, 91 + j * 7.2, 10.55, 11.58)
  for (let i = -3; i <= 3; i++) {
    const x = 4.4 + 4.37 * i
    g.box(x, 78, 0.14, 0.56, 0.55, 2.46, chalk, LIMESTONE)
    g.box(x, 78, 2.6, 0.81, 0.84, 0.23, ivory)
    if (i < 3) {
      g.box(x + 2.18, 78, 0.13, 4.11, 0.36, 0.44, ash)
      g.box(x + 2.18, 78, 1.97, 4.1, 0.093, 0.094, lead)
      for (let j = -9; j <= 9; j++) g.face(x + 2.17 + 0.194 * j, 78, 0.49, 0.043, 1.65, lead)
    }
  }
}

export function citadelleBuildings(b) {
  // Coordinates in the five local street frames, measured on IGN building outlines.
  const radial = (a) => new Frame(b, -1346, -427, a)
  const grounds = radial(-0.04)
  plaza(
    b,
    [
      [-1347, -572],
      [-1210, -481],
      [-1200, -404],
      [-1247, -290],
      [-1414, -274],
      [-1490, -395],
      [-1473, -469],
    ],
    0,
    0.09,
    0xb3a089,
    SETTS,
  )
  lodgings(radial(-0.664))
  courts(grounds)
  const nw = radial(0.575),
    east = radial(1.85),
    west = radial(1.21)
  pairWing(nw.shift(-18, -71.5), 44.98, 11.38, 9.81, 1)
  pairWing(nw.shift(34, -71.25), 43.36, 10.61, 9.92, -1)
  wing(nw.shift(-33.96, -94.3), 41.91, 10.66, 9.31, 4.81)
  wing(nw.shift(-34, -110.6), 16.88, 10.61, 4, 2.59, 'service')
  wing(nw.shift(9, -126.1), 13.68, 14.96, 5.78, 3.67, 'service')
  const hall = nw.shift(40.23, -99.83)
  hall.box(0, 0, 0.07, 56.49, 20.89, 6.09, red, BRICK)
  roof(hall, 56.49, 20.89, 6.13, 6.51, 0, 0, ZINC)
  for (const s of sides) {
    front(hall.shift(0, s * 10.45, s === 1 ? 0 : pi), 56.4, 6.13, 13, 'brick', true)
    const end = hall.shift(s * 28.25, 0, (-s * pi) / 2)
    end.b.tri(
      end.p(-10.45, 6.12, 0.03),
      end.p(10.45, 6.12, 0.03),
      end.p(0, 12.62, 0.03),
      red,
      BRICK,
      [0, 0],
      [4.2, 0],
      [2.1, 1.31],
    )
    end.face(0, 0.057, 0.14, 4.53, 5.44, 0x463e34)
    for (let i = 0; i < 13; i++)
      beam(hall, [-26 + i * 4.33, 6.3, s * 10.71], [-26 + i * 4.33, 12.78, 0], 0.083, lead)
  }
  lawn(nw, -32, -82.84, 34.23, 7.17)
  for (const [x, z, w, d, h, s] of [
    [-22, -80.6, 43.1, 10.38, 10.03, 1],
    [31, -80.64, 42.8, 10.36, 9.84, -1],
    [-36.8, -103, 47.15, 10.5, 9.7, 1],
    [45, -103.35, 48, 10.78, 10.01, -1],
  ])
    pairWing(east.shift(x, z), w, d, h, s)
  for (const x of [-29, 38]) lawn(east, x, -91.39, 26.94, 8.48)
  for (const [x, z, w, d, h, s] of [
    [-18.68, 72.09, 43.37, 10.26, 10.32, 1],
    [34.7, 72.74, 43.08, 10.02, 10.43, -1],
    [-32.06, 96.1, 45.64, 10.33, 10.33, 1],
    [48.83, 95.3, 46.8, 10.24, 10.06, -1],
  ])
    pairWing(west.shift(x, z, pi), w, d, h, -s)
  for (const x of [-28, 40.9]) lawn(west, x, 84.04, 27.7, 8.39)
  wing(west.shift(26.43, 122), 8.13, 5.02, 3.41, 2.31, 'service')
  wing(west.shift(58.25, 115.91), 30.43, 7.48, 3.84, 2.77)
  courtyardGate(west.shift(7.32, 128, pi), false)
  const stone = west.shift(7.29, 147)
  stone.box(0, 0, 0.03, 14.56, 7.23, 10.19, ash, LIMESTONE)
  segmentalCornice(stone, 0, 3.59, 10.21, 2.84, 14.56, 0.56, chalk, 1.43, ash)
  stone.face(0, 3.68, 0.12, 4.81, 3.51, 0x2f2a21)
  archHead(stone, 0, 3.68, 3.62, 2.4, 2.21, 0.57, chalk, 0x2f2a21)
  const r = rng(697)
  for (const [x, z] of [
    [-42, 84],
    [-31, 90],
    [-28, 96],
    [69, 92],
    [78, 106],
    [89, 94],
    [-88, 70],
    [126, -15],
    [117, 65],
    [107, 73],
    [104, 81],
    [-124, -28],
    [-104, -72],
    [111, -51],
  ])
    tree(grounds, x, z, 9 + 5 * r(), r)
}
