// Banque Scalbert-Dupont / CIC Nord Ouest and the two approaches to the bridge.
import { Frame, rng, CURTAIN, PANEL, FLAGS, SOIL, ZINC, ROOFLIGHT } from './geometry.js'
import { street } from './downtown.js'
import { fascia } from './signs.js'
import { travellers } from './street.js'
import { tile } from './paving.js'
import { tree } from './promenades.js'

const pi = Math.PI,
  sides = [-1, 1],
  ice = 0xd8e6ec,
  cyan = 0x84b4da,
  ink = 0x334b65,
  steel = 0x586371,
  pearl = 0xe3dfd5,
  silver = 0xa0aeb6

function monogram(f, x, z, y, w) {
  for (const s of sides)
    f.box(x + s * w * 0.296, z, y, w * 0.423, 0.114, w * 0.394, s < 0 ? 0x152e55 : 0x087078)
  f.box(x, z, y, 0.175 * w, 0.11, w * 0.394, 0x1a3c59)
  fascia(f, 'CIC', x, z + 0.072, y + 0.018 * w, w, 0.37 * w)
}

function plant(f, w, h) {
  f.box(0, -5.82, h, w - 0.36, 11.39, 0.23, 0xa4a5a6, ZINC)
  for (let x = 6; x < w - 3; x += 8.4) {
    const t = f.shift(x - w / 2, -6.91)
    t.box(0, 0, h + 0.24, 5.64, 4.27, 1.68, steel, PANEL)
    t.box(0, 0, h + 1.93, 5.81, 4.46, 0.14, silver)
    for (let s of sides) {
      t.round(1.34 * s, 0, h + 2.08, 1.09, 0.21, ink, 1.1, 14)
      for (let j = -4; j <= 4; j++) t.box(1.34 * s + j * 0.214, 0, h + 2.29, 0.071, 1.48, 0.083, silver)
    }
  }
}

// Pale horizontal glass bands wrap the corners above the recessed ground floor.
function wing(f, h, side) {
  const w = f.w,
    d = 12.28,
    dy = (h - 4.21) / 4
  f.box(0, -d / 2 - 1.8, 0, w, d - 3.6, 4.21, ink, CURTAIN)
  f.box(0, -d / 2, 4.21, w, d, h - 4.21, cyan, CURTAIN)
  for (let i = 0; i < 4; i++) {
    let g =
      i < 2
        ? f.shift(0, -i * d, i * pi)
        : f.shift(((i === 2 ? -1 : 1) * w) / 2, -d / 2, i === 2 ? pi / 2 : -pi / 2)
    const width = i < 2 ? w : d
    const n = Math.ceil(width / 1.486)
    for (let j = 0; j < 4; j++) {
      const y = 4.21 + dy * j
      g.face(0, 0.037, y, width, dy, j === 3 ? 0x93c9ea : cyan, CURTAIN, 0, 0, n, 1)
      g.box(0, 0.104, y, width + 0.07, 0.27, dy * 0.386, j === 0 ? pearl : ice, PANEL)
      g.box(0, 0.152, y + 0.022, width, 0.42, 0.105, silver)
      g.box(0, 0.154, y + dy * 0.385, width, 0.39, 0.07, steel)
    }
    for (let j = 0; j <= n; j++) g.box((j / n - 0.5) * width, 0.115, 4.24, 0.049, 0.14, h - 4.21, silver)
    g.box(0, 0.034, h - 0.156, width + 0.33, 0.47, 0.669, 0x8a9da7, PANEL)
    if (i !== 0) continue
    const count = Math.round(w / 5.25)
    for (let j = 0; j <= count; j++) {
      let x = w * (j / count - 0.5)
      g.round(x, -1.34, 0, 0.43, 4.28, pearl, 0.41, 14)
      g.round(x, -1.34, 0.089, 0.572, 0.38, steel, 0.529, 12)
      g.box(x, -2.16, 4.12, 0.51, 4.03, 0.194, silver)
    }
    g.box(0, -1.79, 4.19, w, 4.06, 0.1, steel)
    if (side) {
      monogram(g, side * (w / 2 - 9.5), 0.31, 4.34, 3.15)
      for (let i = 0; i < 6; i++)
        g.box(side * (w / 2 - 2.15 - i * 2.96), -2.05, 4.039, 0.66, 0.335, 0.089, 0xffecd1)
    }
  }
  plant(f, w, h)
}
function drum(f, r, y, h, col) {
  f.round(0, 0, y, r, h, col, r, 48, CURTAIN)
  for (let j = 0; j < 48; j++) {
    const g = f.shift(0, 0, (j * pi) / 24)
    g.box(0, r, y, 0.067, 0.078, h, steel)
  }
  for (let j = 0; j <= h + 0.01; j += h / Math.ceil(h / 3.6))
    f.round(0, 0, y + j, r + 0.118, 0.132, steel, r + 0.118, 48)
}

export function cic(b) {
  const south = street(b, [462.2, 2.5], [520.8, -43.4])
  const north = street(b, [525.46, -62.7], [501.1, -127.4])
  wing(south, 19.67, 1)
  wing(north, 21.37, -1)
  wing(street(b, [417.2, -39.1], [447.1, -7.6]), 19.89, 0)
  wing(street(b, [486, -123.2], [466, -80]), 20.84, 0)
  const f = new Frame(b, 516.77, -53.68, -1.029)
  // Round glazed atrium at the junction, with an overhanging upper drum.
  drum(f, 7.62, 0, 16.04, 0x567aa4)
  f.round(0, 0, 15.74, 10.49, 0.53, ink, 10.49, 56)
  drum(f, 10.49, 16.17, 6.57, 0x38587a)
  f.round(0, 0, 22.81, 10.67, 0.34, steel, 10.67, 56)
  f.round(0, 0, 23.15, 9.83, 0.132, 0x838b94, 9.83, 48)
  f.round(0, 0, 23.28, 4.31, 1.04, ink, 4.31, 32)
  f.round(0, 0, 24.32, 4.33, 0.41, glassRoof, 3.98, 32, ROOFLIGHT)
  monogram(f, 0, 10.58, 18.37, 6.98)
  for (let s of sides) {
    const g = f.shift(0, 0, s * 0.811)
    g.round(0, 8.23, 0.1, 0.686, 15.74, pearl, 0.642, 16)
    g.round(0, 8.23, 0.16, 0.784, 0.56, silver, 0.781, 16)
    g.box(0, 8.44, 15.51, 2.17, 4.23, 0.34, silver)
  }
  f.box(0, 8.1, 3.97, 9.14, 4.97, 0.304, steel, PANEL)
  f.box(0, 10.62, 4.1, 9.15, 0.106, 0.195, ice)
  for (let j of [-1, 0, 1]) {
    f.box(j * 2.47, 7.58, 0, 2.38, 0.316, 3.94, ink, CURTAIN)
    f.face(j * 2.47, 7.784, 1.27, 2.31, 0.147, pearl)
  }
  for (let s of sides) f.box(3.96 * s, 10.07, 0.085, 0.17, 0.17, 3.89, silver)
  for (let j = -5; j <= 5; j++) f.round(j * 2.67, 12.33, 0.15, 0.093, 0.95, steel, 0.092, 8)
  travellers(f.shift(0, 11.31), 8, 7.6, 2.51, 72, 0.14, false)
  const end = new Frame(b, 459.55, -5.46)
  drum(end, 6.63, 0.09, 20.48, ink)
  end.round(0, 0, 20.58, 6.86, 0.69, silver, 6.67, 32)
  end.round(0, 0, 21.26, 5.83, 1.476, ink, 5.83, 32, CURTAIN)
  for (let j = 0; j < 6; j++) {
    let rr = (t) => 5.74 * Math.cos((t * pi) / 12),
      y = (t) => 22.74 + 3.94 * Math.sin((t * pi) / 12)
    end.round(0, 0, y(j), rr(j), y(j + 1) - y(j), silver, rr(j + 1), 32, ZINC)
  }
  // Inner wings step down to the glazed courtyard.
  for (let [x, z, w, d, h, a] of [
    [492, -114, 14, 24, 20.2, 0.449],
    [474, -72, 14.7, 18.74, 8.44, 0.11],
    [500, -57, 26, 12.38, 17.8, 0.119],
    [482, -27, 19, 11, 17.96, -0.665],
    [438, -41, 18, 13, 19.2, -0.768],
    [455, -16, 16, 12, 19.2, -0.665],
  ]) {
    const g = new Frame(b, x, z, a)
    g.box(0, 0, 0, w, d, h, cyan, CURTAIN)
    g.box(0, 0, h, w + 0.19, d + 0.19, 0.42, silver, PANEL)
    for (let v = 4; v < h; v += 3.46) g.box(0, 0, v, w + 0.32, d + 0.31, 0.428, silver)
  }
  drum(new Frame(b, 494.84, -122.2), 6.8, 0.13, 21.62, glassRoof)
  drum(new Frame(b, 474.1, -84.15), 7.15, 0.07, 21.21, ink)
  const garden = new Frame(b, 475, -47, 0.116)
  tile(garden, 0, 0, 0.108, 49, 41, 0xa6a39b, FLAGS)
  const r = rng(640)
  for (let x of [-14, 0, 12]) {
    tile(garden, x, 1, 0.134, 9, 6, 0x605e3e, SOIL)
    tree(garden, x, 1, 7 + r() * 2, r)
  }
}
const glassRoof = 0x7e9ab5
