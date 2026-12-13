import { Frame, beam, LIMESTONE, SLATE, ZINC } from './geometry.js'
import { archHead, sash, segmentalCornice } from './stonework.js'
import { fascia } from './signs.js'

const shell = 0xd7cbb4,
  stone = 0xe4d9c2,
  light = 0xf0e5cd,
  shadow = 0xac9b84,
  bronze = 0x272627,
  slate = 0x9da3b1,
  glass = 0x323d48,
  sides = [-1, 1],
  pi = Math.PI

function gallery(f, x, y, w, h) {
  const r = w / 2
  f.face(x, 0.064, y - 0.09, w + 0.42, h + 0.22, shadow)
  sash(f, x, 0.086, y, w, h, glass, bronze, 4, 3)
  for (const s of sides) f.box(x + s * (r + 0.16), 0.189, y, 0.344, 0.357, h, stone)
  archHead(f, x, 0.094, y + h, r, r, 0.363, stone, glass, 0.304, 23)
  for (let j = 0; j <= 12; j++) {
    const a = (pi * j) / 12
    const at = (angle, r) => [x + Math.cos(angle) * r, y + h + Math.sin(angle) * r, 0.144]
    beam(f, at(a, 0), at(a, r), 0.061, bronze)
    if (j) for (const d of [0.59, 0.95]) beam(f, at(a, d * r), at(a - pi / 12, d * r), 0.082, bronze)
  }
  f.box(x, 0.281, y + h + r - 0.12, 0.4, 0.49, 0.605, light, 0, 0.62, 0.51)
  for (let i = -8; i <= 8; i++) f.box(x + (w * i) / 17, 0.37, y, 0.082, 0.09, 0.51, stone, 0, 0.127, 0.117)
  f.box(x, 0.359, y + 0.51, w + 0.22, 0.29, 0.104, light)
}

function column(f, x) {
  f.box(x, 0.4, 6.68, 1.5, 1.19, 1.21, stone, LIMESTONE)
  f.round(x, 0.56, 7.94, 0.56, 9.16, stone, 0.493, 20)
  for (const [y, r, h, t] of [
    [7.71, 0.79, 0.24, 0.64],
    [7.93, 0.68, 0.174, 0.64],
    [16.93, 0.62, 0.184, 0.63],
    [17.09, 0.6, 0.63, 0.85],
    [17.68, 0.87, 0.185, 0.83],
  ])
    f.round(x, 0.56, y, r, h, light, t, 16)
  for (let i = -2; i <= 2; i++) {
    const z = 0.56 + Math.sqrt(0.62 ** 2 - (i * 0.257) ** 2)
    f.round(x + i * 0.257, z, 17.04, 0.099, 0.491, light, 0.177, 7)
  }
  f.box(x, 0.53, 17.78, 1.9, 1.55, 0.239, stone)
}

function swag(f, x, y, z, w, drop) {
  const at = (t) => [x + (w * t) / 2, y - drop * (1 - t * t), z + 0.16 * Math.cos(t * 2)]
  for (let j = -7; j < 7; j++) {
    beam(f, at(j / 7), at((j + 1) / 7), 0.177, stone)
    if (j % 2 === 0) {
      const [u, v, p] = at(j / 7)
      f.round(u, p, v - 0.226, 0.068, 0.334, light, 0.167, 7)
    }
  }
}

// Pleated drapery on the two panels and on the allegorical group above the attic.
function relief(f, x, y, z, h, turn) {
  const p = (u, v, d) => [x + turn * u * h, y + v * h, z + d * h]
  const form = [
    [0, 0, 0.186],
    [0.09, 0.03, 0.155],
    [0.33, 0.062, 0.137],
    [0.51, -0.018, 0.099],
    [0.61, -0.049, 0.109],
    [0.708, -0.03, 0.16],
    [0.793, 0, 0.13],
    [0.823, 0.01, 0.047],
    [0.87, 0, 0.035],
    [0.91, 0.01, 0.071],
    [0.96, 0.025, 0.065],
    [1, 0.04, 0.006],
  ]
  const at = ([v, u, r], i) => {
    const a = (i * pi) / 15,
      w = r * (v < 0.79 ? 1 + 0.153 * Math.cos(11 * a + v * 6) : 1)
    return f.p(...p(u + w * Math.cos(a), v, w * Math.sin(a) * 0.77))
  }
  for (let i = 1; i < form.length; i++)
    for (let j = 0; j < 30; j++) {
      const a = form[i - 1],
        b = form[i]
      f.b.quad(at(a, j), at(a, j + 1), at(b, j + 1), at(b, j), i % 2 ? stone : shell)
    }
  for (const s of sides) {
    const elbow = p(0.213 * s, s > 0 ? 0.64 : 0.54, 0.128)
    beam(f, p(0.097 * s, 0.766, 0), elbow, h * 0.066, stone)
    beam(f, elbow, p(0.095 * s, s > 0 ? 0.83 : 0.44, 0.167), h * 0.046, light)
  }
  f.round(x, z + h * 0.058, y + h * 0.908, 0.013 * h, h * 0.032, light, 0.008 * h, 7)
}

function entrance(f) {
  for (let i = 0; i < 10; i++)
    f.box(0, 1.76 + i * 0.265, 0.019, 36.96 - i * 0.027, 1.01, 1.49 - i * 0.145, 0xb3a796, LIMESTONE)
  for (let j = 0; j < 12; j++) f.face(0, 0.038, 1.61 + j * 0.419, 37.23, 0.035, shadow)
  for (const [y, h, d] of [
    [1.53, 0.208, 0.71],
    [6.47, 0.24, 1.41],
    [6.76, 0.33, 1.86],
    [17.87, 0.3, 1.72],
    [18.89, 0.28, 1.66],
    [19.41, 0.38, 2.52],
    [20, 0.233, 2.26],
    [23.69, 0.34, 1.28],
  ])
    f.box(0, d * 0.25, y, 37.42 + d * 0.48, d, h, stone)
  for (let i = -1; i <= 1; i++) {
    const x = i * 5.72
    gallery(f, x, 7.16, 3.79, 6.95)
    f.box(x, 0.155, 1.41, 3.22, 0.35, 4.72, shadow)
    sash(f, x, 0.352, 1.5, 2.69, 4.23, 0x1f2024, bronze, 4, 3)
    f.box(x, 0.62, 5.89, 3.87, 1.28, 0.428, light)
    for (const s of sides) {
      f.box(x + s * 1.58, 0.42, 1.43, 0.297, 0.62, 4.48, stone, LIMESTONE)
      f.box(x + s * 1.54, 0.57, 5.24, 0.34, 0.765, 0.66, shell, 0, 0.518, 1.14)
      f.box(x + s * 0.24, 0.391, 3.06, 0.058, 0.091, 0.779, 0xbf965a)
    }
    f.box(x, 0.286, 7.73, 5.18, 0.252, 0.213, light)
  }
  for (const s of sides) {
    for (const x of [2.86, 8.58, 15.69]) column(f, s * x)
    for (const x of [2.86, 8.58]) {
      f.box(s * x, 1.204, 8.15, 1.26, 0.068, 9.08, 0x692042)
      fascia(f, 'opera', s * x, 1.259, 8.55, 1.02, 8.21, true)
    }
    const x = s * 12.13
    f.box(x, 0.098, 7.87, 3.41, 0.29, 8.78, shadow)
    f.face(x, 0.26, 8.04, 3.07, 8.49, shell)
    f.box(x, 0.48, 7.09, 3.71, 0.99, 0.564, light)
    relief(f, x, 7.64, 0.646, 7.86, -s)
    swag(f, x, 16.31, 0.57, 3.12, 0.704)
    for (const y of [5.81, 6.27]) swag(f, x, y, 0.526, 3.31, 0.714)
    for (const u of [9.33, 15.16]) {
      f.box(s * u, 0.21, 2.38, 1.63, 0.34, 2.35, bronze)
      f.face(s * u, 0.411, 2.51, 1.39, 2.09, u === 9.33 ? 0x803744 : 0x485762)
      fascia(f, 'opera', s * u, 0.439, 3.78, 1.21, 0.519)
    }
    for (let j = 0; j < 22; j++) f.face(17.36 * s, 0.052, 7.26 + j * 0.479, 2.47, 0.034, shadow)
    for (const x of [8.74, 14.82, 17.89]) {
      f.box(s * x, 0.23, 23.48, 0.913, 1.19, 0.971, stone)
      f.round(s * x, 0.211, 24.37, 0.348, 0.79, light, 0.529, 10)
      f.round(s * x, 0.211, 25.14, 0.553, 0.61, stone, 0.087, 10)
    }
    f.box(x, 0.119, 20.46, 6.64, 0.336, 2.64, shadow)
    f.box(x, 0.302, 20.62, 6.27, 0.29, 2.33, shell)
    for (const j of sides) swag(f, x + j * 1.49, 22.41, 0.514, 2.74, 0.92)
    relief(f, s * 2.88, 21.17, 0.679, 5.97, -s)
    relief(f, s * 4.65, 20.56, 0.804, 3.79, s)
    swag(f, s * 3.11, 24.37, 1.41, 5.08, 2.18)
  }
  for (let i = -33; i <= 33; i++) f.box(i * 0.547, 1.01, 19.01, 0.24, 0.431, 0.396, light)
  segmentalCornice(f, 0, 0.147, 23.94, 3.07, 11.04, 0.517, stone, 1.52, shell)
  relief(f, 0, 22.21, 1.42, 7.73, 1)
  for (const s of sides)
    for (let i = 0; i < 6; i++)
      beam(f, [s * 0.66, 24.26, 1.48], [s * (1.44 + i * 0.315), 28.36 - i * 0.412, 1.24], 0.241, light)
}

function flank(g, w, n) {
  const step = w / n
  for (const y of [1.16, 6.79, 17.87, 19.61, 22.37, 23.78]) g.box(0, 0.196, y, w + 0.18, 0.833, 0.297, stone)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * step
    g.box(x - step * 0.5 + 0.25, 0.163, 1.39, 0.52, 0.479, 18.17, stone, LIMESTONE)
    if (!i || i === n - 1) {
      gallery(g, x, 7.45, 3.31, 7.41)
      segmentalCornice(g, x, 0.357, 18.71, 1.27, step, 0.316, stone, 0.817, shell)
    } else {
      g.box(x, 0.041, 7.21, step - 0.93, 0.08, 9.46, 0xc5b8a2, LIMESTONE)
      for (let j = -1; j <= 1; j++) {
        const u = x + j * 1.14
        sash(g, u, 0.123, 8.33, 0.93, 5.86, glass, bronze, 2, 5)
        sash(g, u, 0.136, 14.7, 0.93, 1.42, glass, bronze, 2, 2)
      }
      g.box(x, 0.194, 16.21, 4.03, 0.36, 0.253, light)
    }
    for (const s of sides) {
      g.box(x + s * 1.47, 0.232, 1.3, 0.237, 0.301, 4.19, stone, LIMESTONE)
      g.box(x + s * 1.43, 0.293, 5.11, 0.308, 0.262, 0.405, light, 0, 0.459, 0.481)
      g.box(x + s * 2.03, 0.217, 7.37, 0.263, 0.267, 9.71, stone, LIMESTONE)
      g.box(x + s * 2.03, 0.247, 16.79, 0.271, 0.271, 0.423, stone, 0, 0.533, 0.548)
    }
    g.box(x, 0.28, 7.32, 4.42, 0.81, 0.35, light)
    for (let j = -5; j <= 5; j++) g.round(x + j * 0.354, 0.46, 7.658, 0.091, 0.517, stone, 0.062, 8)
    g.box(x, 0.448, 8.11, 3.98, 0.401, 0.132, light)
    g.box(x, 0.173, 5.49, 3.42, 0.546, 0.336, light)
    sash(
      g,
      x,
      0.174,
      i % 3 === 0 ? 0.174 : 1.69,
      2.57,
      i % 3 === 0 ? 5.27 : 3.74,
      i % 3 === 0 ? bronze : glass,
      bronze,
      4,
      4,
    )
    for (let j = -5; j <= 5; j++) g.box(x + j * 0.464, 0.424, 19.399, 0.19, 0.36, 0.266, stone)
    swag(g, x, 21.95, 0.28, 3.11, 0.714)
    g.face(x, 0.124, 20.57, 2.46, 1.41, shadow)
    g.face(x, 0.162, 20.68, 2.29, 1.17, shell)
  }
}

export function opera(b) {
  const f = new Frame(b, 109.52, -28.41, 0.496)
  f.box(0, -33.41, 0, 37.24, 66.82, 23.95, shell, LIMESTONE)
  entrance(f)
  for (const s of sides) flank(f.shift(s * 18.62, -33.41, (-s * pi) / 2), 66.82, 12)
  flank(f.shift(0, -66.82, pi), 37.24, 7)
  f.slab(0, -33.41, 23.96, 37.21, 66.81, 0xbec1bf, ZINC)
  for (const s of sides) {
    f.box(s * 14.71, -6.52, 23.93, 7.38, 12.49, 3.41, slate, SLATE, 6.31, 10.3)
    f.box(s * 14.71, -6.52, 27.34, 6.21, 10.11, 0.241, 0x676f74)
  }
  f.box(0, -6.46, 23.98, 21.65, 12.53, 2.02, 0xb3bdc3, ZINC, 21.52, 0.19)
  f.round(0, -26, 24, 12.54, 1.98, 0xaab2b3, 10.64, 56)
  f.round(0, -26, 25.98, 10.64, 1.6, 0xb1bcbd, 4.15, 56)
  f.round(0, -26, 27.58, 4.15, 1.493, 0x97a5a9, 3.87, 36)
  for (let i = 0; i < 32; i++) {
    const g = f.shift(0, -26, (i * pi) / 16)
    beam(g, [0, 24, 12.56], [0, 26.07, 10.67], 0.088, shadow)
    beam(g, [0, 26.07, 10.67], [0, 27.67, 4.14], 0.076, 0x77868b)
    g.box(0, 4.04, 27.59, 0.108, 0.172, 1.47, slate)
  }
  f.round(0, -26, 29.07, 4.17, 0.614, 0xbcc5c5, 0.31, 48)
  f.box(0, -52.64, 24, 31.54, 26.56, 2.96, stone, LIMESTONE)
  f.box(0, -52.64, 26.94, 32.02, 27.06, 7.22, slate, SLATE, 22.49, 17.4)
  f.box(0, -52.64, 34.16, 22.55, 17.59, 0.41, 0x999b98, ZINC)
  for (const s of sides) {
    for (let i = -2; i <= 2; i++) {
      f.round(i * 4.87, -52.64 + s * 11.32, 29.13, 0.69, 1.1, stone, 0.61, 10)
      f.round(i * 4.87, -52.64 + s * 11.32, 30.22, 0.75, 0.56, slate, 0.091, 10)
    }
    for (const j of sides)
      beam(f, [s * 16, 26.98, -52.64 + j * 13.52], [s * 11.24, 34.18, -52.64 + j * 8.71], 0.14, 0x81847f)
  }
  for (let i = -3; i <= 3; i++) f.box(i * 2.66, -52.64, 34.47, 2.58, 10.14, 1.32, 0x79878e, 0, 0.19, 10.14)
}
