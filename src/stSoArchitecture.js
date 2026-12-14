import {
  Frame,
  rng,
  beam,
  tint,
  PANEL,
  BRICK,
  ZINC,
  PANE,
  CURTAIN,
  FLAGS,
  ROOFLIGHT,
  SOIL,
  SETTS,
} from './geometry.js'
import { stSoPlots } from './stSoPlots.js'
import { cap } from './pavilions.js'
import { FLATS, joinery, modules } from './frontage.js'
import { street } from './downtown.js'
import { tile } from './paving.js'
import { lamp, travellers } from './street.js'
import { bench, terrace } from './promenades.js'
import { fascia } from './signs.js'

const metal = 0x384249,
  pale = 0xe9e6dc,
  stone = 0xbcb4a4,
  wood = 0xb88154,
  brick = 0x984e37,
  glass = 0x718fa3
const sides = [-1, 1],
  pi = Math.PI

// The sports hall has four inverted timber roof sections over the glazed base.
export function triplex(b) {
  const f = new Frame(b, 685.82, 1107.93, 0.008)
  f.box(0, 0, 0.09, 23.5, 34.7, 9.36, 0x777f81, CURTAIN)
  tile(f, 0, 0, 0.082, 24.8, 38.6, stone, FLAGS)
  const width = 23.62,
    depth = 34.8,
    step = depth / 4
  for (const s of sides) {
    const end = f.shift(0, (s * depth) / 2, s === 1 ? 0 : pi)
    end.box(0, 0, 9.4, width, 0.23, 13.15, pale, PANEL)
    for (let j = -18; j <= 18; j++) end.face(j * 0.636, 0.152, 9.41, 0.051, 13.12, 0xbfc0ba)
    const flank = f.shift((s * width) / 2, 0, (-s * pi) / 2)
    for (const [g, w, n] of [
      [end, width, 13],
      [flank, depth, 19],
    ]) {
      for (let j = 0; j <= n; j++) {
        const x = w * (j / n - 0.5)
        g.box(x, 0.134, 0, 0.14, 0.414, 9.54, pale)
        g.face(x, 0.355, 0.28, 0.084, 9.12, wood)
      }
      for (const y of [3.47, 4.94, 9.31]) g.box(0, 0.076, y, w, 0.381, 0.141, pale)
    }
  }
  for (let i = 0; i < 4; i++) {
    const z0 = -depth / 2 + i * step
    const roof = (x, j, lift = 0) => [x, 22.55 - 3.78 * Math.sin((pi * j) / 20) + lift, z0 + (step * j) / 20]
    for (let j = 0; j < 20; j++) {
      const a = (x, t) => f.p(...roof(x, t))
      b.quad(
        a(-width / 2, j),
        a(width / 2, j),
        a(width / 2, j + 1),
        a(-width / 2, j + 1),
        tint(pale, 0.94 + (i % 2) * 0.039),
        j >= 9 && j <= 10 ? ROOFLIGHT : ZINC,
        0,
        0,
        6,
        0.2,
      )
      for (const sign of sides) {
        const x = (sign * width) / 2,
          p = roof(x, j),
          q = roof(x, j + 1)
        b.quad(
          f.p(x, 9.4, p[2]),
          f.p(x, 9.4, q[2]),
          f.p(...q),
          f.p(...p),
          pale,
          PANEL,
          j * 0.22,
          0,
          0.22,
          2.5,
        )
        beam(f, p, q, 0.105, pale)
        beam(f, [x, 9.43, p[2]], p, 0.049, 0xcecfc8)
      }
    }
    for (let t = -4; t <= 4; t++)
      beam(f, roof(-width / 2, t * 2 + 10, 0.042), roof(width / 2, t * 2 + 10, 0.042), 0.08, 0xc9c6bb)
  }
  const entry = f.shift(11.9, -10.51, -pi / 2)
  entry.box(0, 1.32, 4.37, 12, 3.42, 0.35, pale)
  entry.box(0, 2.92, 4.69, 11.6, 0.335, 0.87, metal)
  fascia(entry, 'triplex', 0, 3.11, 4.764, 9, 0.71)
  for (let x of [-2, 2]) entry.box(x, 0.22, 0.15, 3.61, 0.323, 3.16, 0x374954, CURTAIN)
  for (let x of [-5.4, 5.4]) entry.box(x, 2.47, 0.08, 0.135, 0.137, 4.32, metal)
  travellers(entry.shift(0, 4), 9, 11, 4, 736, 0.12, false)
  // The long, low workshop continues west along the same frontage.
  const shed = new Frame(b, 628.5, 1113.56, 0.008)
  shed.box(0, 0, 0, 89.1, 25.3, 5.92, brick, BRICK)
  for (const s of sides) {
    const g = shed.shift(0, s * 12.69, s === 1 ? 0 : pi)
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) * 5.93
      g.box(x - 2.91, 0.093, 0, 0.224, 0.31, 5.98, stone)
      g.face(
        x,
        0.033,
        i % 4 === 2 ? 0.178 : 1.69,
        5.39,
        i % 4 === 2 ? 4.92 : 3.43,
        glass,
        CURTAIN,
        i * 4,
        0,
        4,
        2,
      )
      g.box(x, 0.127, 5.15, 5.77, 0.412, 0.11, pale)
      if (i % 4 === 2) g.box(x, 0.6, 3.66, 5.51, 1.54, 0.12, metal)
    }
    const end = shed.shift(s * 44.59, 0, (-s * pi) / 2)
    end.face(0, 0.018, 0.136, 7.8, 4.95, metal, CURTAIN, 0, 0, 6, 2)
    for (const j of [-1, 1]) end.face(j * 8, 0.026, 2.02, 6.7, 3.05, glass, CURTAIN, 0, 0, 5, 2)
  }
  for (let i = -1; i <= 1; i++) {
    const g = shed.shift(0, i * 8.49)
    g.box(0, 0, 5.92, 89.4, 8.53, 1.91, 0xacb1b2, ZINC, 89.4, 0.135)
    for (let k = -6; k <= 6; k++)
      g.box(k * 6.73, 0, 7.567, 5.72, 1.42, 0.486, 0x7295aa, ROOFLIGHT, 5.68, 0.24)
  }
}

// Twin barrel vaults, glazed tympana and the long projecting concrete eaves.
export function bazaar(f) {
  const length = 154,
    grey = 0x929694
  f.box(length / 2, 0, 0.04, length, 24.56, 6.94, brick, BRICK)
  for (const s of sides) {
    const g = f.shift(length / 2, 12.315 * s, s === 1 ? 0 : pi)
    for (let i = 0; i < 25; i++) {
      const x = (i - 12) * 6.14
      g.box(x - 3.02, 0.097, 0.1, 0.245, 0.31, 7.12, stone)
      g.face(
        x,
        0.052,
        i % 5 === 2 ? 0.25 : 1.17,
        5.76,
        i % 5 === 2 ? 6.41 : 5.49,
        glass,
        CURTAIN,
        4 * i,
        0,
        4,
        3,
      )
      for (let k = 0; k <= 4; k++) g.box(x + (k - 2) * 1.44, 0.116, 0.185, 0.101, 0.144, 6.54, wood)
      g.box(x, 0.099, 3.52, 5.88, 0.197, 0.116, metal)
      if (i % 3 === 0) beam(g, [x, 4.7, 0.18], [x, 6.99, 3.73], 0.139, grey)
    }
    g.box(0, 1.86, 6.84, length, 4.15, 0.263, stone)
    g.box(0, 3.91, 6.87, length, 0.188, 0.33, grey)
    const axis = f.shift(0, 6.15 * s)
    const pt = (j, x, up = 0) => [x, 7.05 + 2.86 * (1 - (j / 10) ** 2) + up, 0.615 * j]
    for (let j = -10; j < 10; j++) {
      const p = (j, x) => axis.p(...pt(j, x))
      f.b.quad(
        p(j, 0),
        p(j, length),
        p(j + 1, length),
        p(j + 1, 0),
        Math.abs(j + 0.5) < 2 ? glass : grey,
        Math.abs(j + 0.5) < 2 ? ROOFLIGHT : ZINC,
        0,
        0,
        51,
        0.37,
      )
      for (const x of [-0.04, length + 0.04]) {
        const u = pt(j, x),
          v = pt(j + 1, x)
        f.b.quad(axis.p(x, 6.912, u[2]), axis.p(x, 6.912, v[2]), axis.p(...v), axis.p(...u), glass, PANE)
        beam(axis, u, v, 0.273, stone)
        if (j % 3 === 0) beam(axis, [x, 6.921, u[2]], u, 0.095, wood)
      }
      for (let i = 0; i <= 25; i++)
        beam(axis, pt(j, (i * length) / 25, 0.065), pt(j + 1, (i * length) / 25, 0.065), 0.105, stone)
    }
    for (const x of [0, length]) {
      const gate = axis.shift(x, 0, x === 0 ? pi / 2 : -pi / 2)
      gate.face(0, 0.056, 0.088, 12.26, 6.883, glass, CURTAIN, 0, 0, 8, 2)
      for (let i = -4; i <= 4; i++) gate.box(i * 1.521, 0.111, 0.06, 0.139, 0.185, 6.97, wood)
      for (const y of [3.37, 6.86]) gate.box(0, 0.116, y, 12.3, 0.23, 0.183, wood)
      gate.box(0, 0.157, 0.12, 3.04, 0.29, 3.19, 0x506b72, CURTAIN)
      for (let i of [-2, 2]) gate.box(i * 1.67, 0.993, 0.152, 2.42, 0.76, 0.577, stone)
    }
  }
  const east = f.shift(length + 7.3, 0)
  tile(east, 0, 0, 0.102, 15.7, 39.6, 0xbfae9b, SETTS)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) east.box(5.1, s * (4.1 + i * 3.5), 0.108, 0.169, 0.164, 1.06, metal)
    bench(east.shift(2.1, s * 9, pi / 2))
    lamp(east, 3.47, s * 14.1, 0.112, 5.3)
  }
  travellers(east, 9, 9.67, 24, 759, 0.129, false)
  const sign = f.shift(-0.3, 0, pi / 2)
  sign.box(0, 0.051, 4.16, 11, 0.212, 1.74, 0xe8be4b)
  fascia(sign, 'bazaar', 0, 0.18, 4.38, 10.3, 1.29)
  const court = f.shift(29, 20.67)
  tile(court, 0, 0, 0.103, 67, 15.1, 0xbcae99, SETTS)
  for (let i = -2; i <= 2; i++) terrace(court.shift(i * 10, 0), 3, i % 2 ? 0xf0daaa : 0xb77646)
  travellers(court.shift(0, 4.1), 14, 53, 3, 726, 0.149, false)
}

export function perimeter(b) {
  for (const [id, h, kind, ...rings] of stSoPlots) {
    cap(b, rings, h, 0xa5a39c, ZINC)
    const tower = kind === 'cambrai',
      gold = kind === 'painleve'
    for (const ring of rings)
      for (let i = 0; i < ring.length; i++) {
        const g = street(b, ring[i], ring[(i + 1) % ring.length]),
          w = g.w
        if (w < 1.92) {
          g.face(0, 0, 0, w, h, stone, PANEL)
          continue
        }
        if (tower) {
          const [n, l] = modules(w, h, FLATS)
          g.face(0, 0, 0, w, h, 0xd6b99b, FLATS, 0, 0, n, l)
          joinery(g, w, h, FLATS, n, l, id, w > 21)
        } else {
          const bays = Math.max(1, Math.round(w / 1.53)),
            levels = gold ? 7 : 5,
            dy = h / levels
          g.face(0, 0, 0, w, h, gold ? 0x78939d : 0x7891a4, CURTAIN, i, 0, bays, levels)
          for (let k = 1; k <= levels; k++) {
            g.box(0, 0.061, k * dy - 0.459, w, 0.26, 0.442, gold ? metal : stone)
            if (!gold && k < levels) g.face(0, 0.107, k * dy, w, 0.46, 0x667070)
          }
          for (let k = 0; k < bays; k++) {
            const x = ((k + 0.5 - bays / 2) * w) / bays
            g.box(x, 0.139, 0, 0.108, 0.38, h, gold ? 0x9c804e : 0x999a99)
            if (gold && ring === rings[0])
              for (let n = 0; n < 3; n++)
                g.box(x + (n - 1) * 0.42, 0.265, dy, 0.093, 0.48, dy * 2.04, 0xae8c55)
          }
          if (w > 60) {
            g.box(0, 0.21, 0.032, 8.36, 0.74, 3.15, 0x3b5360, CURTAIN)
            g.box(0, 1.11, 3.19, 11, 2.73, 0.214, pale)
            for (let s of sides) g.box(s * 4.8, 2.09, 0.1, 0.123, 0.137, 3.12, metal)
          }
        }
        g.box(0, 0.065, h - 0.144, w + 0.09, 0.437, 0.51, stone)
        if (w > 28) {
          g.box(0, -5, h, Math.min(w * 0.65, 36), 5.63, 1.51, 0x848988, PANEL)
          for (let j = -2; j <= 2; j++) g.box(j * 3.12, -5, h + 1.51, 2.68, 3.28, 0.36, 0xb4b3af)
        }
      }
  }
  const g = new Frame(b, 1020, 1098, 0.44)
  tile(g, 0, 0, 0.079, 36, 13, 0x7f9552, SOIL)
  const random = rng(34379649)
  for (let i = -2; i <= 2; i++) b.tree(1023 + i * 7, 1092 + i * 2, 6.17, random)
  const f = new Frame(b, 724, 1108, 0.008)
  tile(f, 0, 0, 0.1, 48.71, 37.5, 0xbfb5a6, FLAGS)
  tile(f, 2.1, 27.67, 0.113, 9.15, 48, 0xb6ab98, SETTS)
  for (const s of sides)
    for (let k = -2; k <= 2; k++) {
      lamp(f, s * 7, k * 6.75, 0.11, 5.6)
      if (k % 2 === 0) bench(f.shift(s * 9, k * 6.75, (s * pi) / 2))
    }
  travellers(f, 13, 29, 31, 546, 0.13, false)
}
