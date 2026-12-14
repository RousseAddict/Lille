import { ShapeUtils, Vector2 } from 'three'
import { Frame, beam, LIMESTONE, PANE, ZINC } from './geometry.js'
import { segmentalCornice } from './stonework.js'

const ashlar = 0xdbcdb9,
  chalk = 0xede2d1,
  buff = 0xc2af95,
  metal = 0x353637,
  black = 0x1a1b20,
  zinc = 0x8d9398
const pi = Math.PI,
  sides = [-1, 1]

// IGN building 34403545. The corner bays follow the tangents on Faidherbe
// and Place du Théâtre. The small projection at the rear abuts 34403549.
const cx = 154.52,
  cz = -9.05,
  radius = 4.68
function arc(t) {
  const a = 3.644 - 1.882 * t
  return [cx + radius * Math.cos(a), cz + radius * Math.sin(a)]
}
const rim = [
  [155.6, -20.8],
  arc(0),
  arc(1 / 3),
  arc(2 / 3),
  arc(1),
  [198.1, 4.2],
  [200.8, -10],
  [214.7, -7.3],
  [216.3, -15.6],
  [204.9, -14.8],
  [201.8, -31.6],
  [159.2, -23.6],
  [157.2, -22.4],
]
function edge(b, i) {
  const [x, z] = rim[i],
    [u, v] = rim[(i + 1) % rim.length]
  const f = new Frame(b, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
  f.w = Math.hypot(u - x, v - z)
  return f
}
function deck(b, h, col) {
  const outline = rim.map((p) => new Vector2(...p))
  const points = rim.map(([x, z]) => [x, h, z])
  for (const [a, c, d] of ShapeUtils.triangulateShape(outline, []))
    b.tri(points[a], points[c], points[d], col)
}

// Horizontal stone courses follow the rounded corner continuously. Extend
// each outer return to its mitre where the two planes diverge.
function ledge(f, y, h, depth, col) {
  f.box(0, depth * 0.38, y, f.w + depth * f.turn, depth, h, col)
}
function consoleBlock(f, x, y) {
  f.box(x, 0.16, y, 0.29, 0.31, 0.48, buff, 0, 0.395, 0.63)
  f.box(x, 0.23, y + 0.43, 0.421, 0.657, 0.1, chalk)
  for (let k = -1; k <= 1; k++)
    beam(f, [x + 0.091 * k, y + 0.07, 0.32], [x + 0.091 * k, y + 0.421, 0.476], 0.043, chalk)
}
function stoneRail(f, w, y) {
  f.box(0, 0.344, y, w + 0.19, 0.235, 0.108, buff)
  f.box(0, 0.345, y + 0.674, w + 0.23, 0.253, 0.127, chalk)
  const count = Math.max(4, Math.round(w / 0.226))
  for (let j = 0; j < count; j++) {
    const x = ((j + 0.5) / count - 0.5) * w
    f.round(x, 0.351, y + 0.108, 0.07, 0.193, chalk, 0.098, 6)
    f.round(x, 0.351, y + 0.301, 0.098, 0.229, ashlar, 0.039, 6)
    f.round(x, 0.351, y + 0.53, 0.039, 0.144, chalk, 0.087, 6)
  }
}
function guard(f, w, y) {
  for (let h of [0.04, 0.493, 0.625]) f.box(0, 0.483, y + h, w + 0.08, 0.069, 0.054, metal)
  const n = Math.ceil(w / 0.146)
  for (let i = 0; i <= n; i++) {
    const x = w * (i / n - 0.5)
    f.face(x, 0.486, y, 0.037, 0.625, black)
    if (i % 2) for (let s of sides) f.face(x + s * 0.045, 0.487, y + 0.291, 0.066, 0.074, metal)
  }
  for (let s of sides) f.box((s * w) / 2, 0.268, y + 0.619, 0.055, 0.442, 0.051, black)
}
function upperBay(f, w, i, corner) {
  const trim = corner ? 0xaa9175 : 0xb3aa97
  for (let floor = 0; floor < 3; floor++) {
    const y = [8.92, 12.38, 15.8][floor],
      h = 2.43 - 0.053 * floor
    const pane = [0x51575a, 0x424540, 0x506067, 0x65655c][(i + floor * 3) % 4]
    f.face(0, 0.013, y, w + 0.21, h + 0.126, 0x736b62)
    f.face(0, 0.044, y + 0.045, w, h, pane, PANE)
    for (let s of sides) {
      f.box(s * (w / 2 + 0.082), 0.09, y, 0.176, 0.193, h + 0.126, ashlar)
      f.box(s * (w / 2 - 0.034), 0.063, y, 0.06, 0.081, h, trim)
    }
    f.box(0, 0.075, y, 0.061, 0.084, h, trim)
    f.face(0, 0.119, y + h * 0.716, w, 0.089, trim)
    f.box(0, 0.119, y + h + 0.033, w + 0.303, 0.292, 0.13, chalk)
    if (corner) segmentalCornice(f, 0, 0.244, y + h + 0.132, 0.111, w + 0.36, 0.095, buff, 0.202, ashlar)
    f.box(0, 0.132, y - 0.18, w + 0.483, 0.727, 0.185, chalk)
    if (!floor) stoneRail(f, w, y)
    else {
      guard(f, w + 0.159, y)
      for (let s of sides) consoleBlock(f, s * (w / 2 - 0.051), y - 0.69)
      f.box(0, 0.158, y - 0.329, w + 0.373, 0.524, 0.164, buff)
    }
  }
}
function dormer(f, w) {
  f.box(0, -0.497, 19.45, w, 0.98, 2.009, zinc, ZINC)
  f.face(0, 0.013, 19.598, w - 0.222, 1.641, 0x424a52, PANE)
  for (let x of [-0.424, 0, 0.424]) f.face(x * w, 0.04, 19.584, 0.075, 1.72, 0xb6b6b2)
  f.face(0, 0.041, 20.74, w - 0.126, 0.064, 0xb6b6b2)
  f.box(0, -0.456, 21.393, w + 0.19, 1.32, 0.137, metal)
  f.box(0, -0.484, 21.53, w + 0.197, 1.332, 0.089, zinc)
}
function upper(f, i, bays) {
  const corner = i > 0 && i < 4
  f.turn = corner ? 0.63 : i === 10 ? 0.47 : 0.19
  f.box(0, -0.531, 7.46, f.w, 1.057, 11.883, ashlar, LIMESTONE)
  for (let [y, h, d, c] of [
    [7.43, 0.17, 0.324, chalk],
    [7.61, 0.58, 0.185, buff],
    [8.19, 0.187, 0.463, ashlar],
    [8.377, 0.171, 0.672, chalk],
    [8.549, 0.209, 0.342, buff],
    [8.756, 0.132, 0.669, chalk],
    [18.567, 0.104, 0.288, buff],
    [18.665, 0.132, 0.426, chalk],
    [19.041, 0.185, 0.674, buff],
    [19.223, 0.196, 0.818, chalk],
  ])
    ledge(f, y, h, d, c)
  const pitch = f.w / bays
  for (let k = 0; k < bays; k++) {
    const g = f.shift((k + 0.5 - bays / 2) * pitch, 0)
    g.face(0, 0.177, 7.707, pitch - 0.44, 0.38, ashlar)
    upperBay(g, corner ? (i === 2 ? 2.025 : 1.49) : Math.min(1.667, pitch * 0.554), k + i, corner)
    for (let s of sides) consoleBlock(g, s * 0.695, 7.733)
    for (let j = -1; j <= 1; j++) g.box((j * pitch) / 3, 0.307, 18.806, 0.23, 0.47, 0.239, ashlar)
    if (!corner) dormer(g, Math.min(1.661, pitch * 0.681))
  }
  for (let s of sides) {
    f.box(s * (f.w / 2 - 0.144), 0.047, 8.85, 0.288, 0.171, 9.696, ashlar, LIMESTONE)
    f.box(s * (f.w / 2 - 0.144), 0.121, 18.335, 0.42, 0.248, 0.245, chalk)
  }
  // Recessed zinc attic behind the dormers.
  f.box(0, -2.78, 19.31, f.w, 5.6, 3.63, zinc, ZINC, f.w, 4.27)
  for (let k = 1; k < bays; k++)
    beam(f, [k * pitch - f.w / 2, 19.34, 0.052], [k * pitch - f.w / 2, 22.945, -0.618], 0.044, metal)
}

function cupola(b) {
  const f = new Frame(b, cx, cz)
  f.round(0, 0, 19.375, 4.22, 2.958, zinc, 4.068, 48, ZINC)
  f.round(0, 0, 22.328, 4.177, 0.178, metal, 4.194, 48)
  const section = [
    [4.16, 22.505],
    [4.092, 23.106],
    [3.94, 23.66],
    [3.721, 24.213],
    [3.36, 24.75],
    [2.96, 25.206],
    [2.48, 25.661],
    [1.86, 26.036],
    [1.11, 26.365],
  ]
  for (let i = 1; i < section.length; i++) {
    const [r, y] = section[i - 1],
      [r2, y2] = section[i]
    f.round(0, 0, y, r, y2 - y, 0x898e92, r2, 48, ZINC)
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8
      const p = (d, h) => [Math.cos(a) * d, h, Math.sin(a) * d]
      beam(f, p(r, y), p(r2, y2), 0.068, 0xb3b8ba)
    }
  }
  f.round(0, 0, 26.365, 1.14, 0.165, metal, 1.33, 32)
  f.round(0, 0, 26.53, 1.081, 0.557, 0x4d5356, 1.081, 32)
  for (let j = 0; j < 18; j++)
    f.round(Math.cos((j * pi) / 9) * 1.1, Math.sin((j * pi) / 9) * 1.1, 26.53, 0.067, 0.56, buff, 0.066, 6)
  f.round(0, 0, 27.086, 1.39, 0.172, buff, 1.349, 32)
  f.round(0, 0, 27.258, 1.35, 0.355, zinc, 0.263, 32)
  for (let i of [1, 2, 3]) {
    const g = edge(b, i)
    if (i !== 2) {
      dormer(g, 1.508)
      segmentalCornice(g, 0, 0.11, 21.61, 0.31, 1.77, 0.112, metal, 0.224, zinc)
      continue
    }
    g.box(0, -0.79, 19.409, 3.02, 1.766, 2.178, ashlar, LIMESTONE)
    g.face(0, 0.111, 19.493, 1.899, 1.94, 0x535655, PANE)
    g.box(0, 0.159, 19.493, 0.076, 0.085, 1.94, buff)
    g.box(0, 0.151, 20.88, 1.92, 0.073, 0.073, buff)
    for (let s of sides) {
      g.box(s * 1.265, 0.132, 19.459, 0.492, 0.409, 2.022, chalk)
      g.box(s * 1.265, 0.206, 21.191, 0.613, 0.588, 0.178, buff)
    }
    g.box(0, 0.207, 21.389, 3.478, 0.52, 0.21, chalk)
    segmentalCornice(g, 0, 0.242, 21.6, 1.245, 3.404, 0.164, buff, 0.35, ashlar)
    segmentalCornice(g, 0, 0.314, 21.63, 1.431, 3.762, 0.169, chalk, 0.581)
  }
}

// The entrance is recessed between two stone piers. Leave the clear parts
// of the shopfront open so that parallax works through both levels.
function shop(f, i, n) {
  const pitch = f.w / n
  for (let k = 0; k < n; k++) {
    const g = f.shift((k + 0.5 - n / 2) * pitch, 0),
      w = pitch - 0.866
    const open = i < 4 || (i === 4 && k < 4),
      door = i === 2
    const trim = i > 4 ? metal : black
    for (let s of sides) {
      const x = s * (pitch / 2 - 0.189)
      g.box(x, -0.254, 0.035, 0.462, 0.657, 7.425, buff, LIMESTONE)
      for (let j = 0; j < 12; j++) g.box(x, 0.078, 0.118 + j * 0.611, 0.465, 0.154, 0.586, ashlar, LIMESTONE)
      g.box((s * w) / 2, -0.156, 0.116, 0.086, 0.259, 7.311, trim)
    }
    g.box(0, -0.137, 3.643, w, 0.252, 0.816, trim)
    for (let y of [0.126, 3.584, 4.45, 7.349]) g.box(0, -0.132, y, w, 0.277, 0.104, trim)
    if (!open) {
      for (let y of [0.258, 4.557])
        g.face(0, -0.196, y, w, y < 1 ? 3.325 : 2.785, y > 1 ? 0x576169 : 0x383d3e, PANE)
    } else if (!door) {
      g.box(0, -0.665, 0.151, w, 0.98, 0.219, 0xc2b9a8)
      g.box(0, -0.379, 4.46, w, 0.151, 0.052, metal)
      for (let j = -4; j <= 4; j++) g.face((w * j) / 10, -0.38, 4.514, 0.013, 0.202, metal)
      g.box(0, -0.381, 4.708, w, 0.033, 0.024, metal)
    }
    if (pitch > 4 || door) {
      g.box(0, -0.084, 0.16, door ? 0.111 : 0.077, 0.156, 3.513, trim)
      if (!door) g.box(0, -0.089, 4.482, 0.076, 0.143, 2.968, trim)
      else for (let s of sides) g.box(0.104 * s, 0.053, 1.088, 0.043, 0.085, 0.71, 0xb5b4b0)
    }
  }
}

function showroom(b) {
  const f = edge(b, 2)
  // Mezzanine ends behind the central void. The panels and spill light
  // at the back are visible from the opposite footway.
  const wing = edge(b, 4)
  wing.box(2, -9.35, 0.09, 0.39, 18.5, 7.38, chalk)
  for (let i of [0, 4]) {
    const g = edge(b, i)
    const w = i ? 21 : 8,
      x = i ? -10.545 : 0
    g.box(x, -3.487, 3.78, w, 6.721, 0.352, 0xdbd3c6)
    if (i) g.box(x + 3.15, -7.002, 0.093, w - 6.3, 0.221, 7.396, ashlar)
    for (let j = 0; j < (i ? 5 : 2); j++) {
      const u = x - w / 2 + (j + 0.5) * 4.1
      for (let y of [0.19, 4.132]) {
        if (i && j > 1) g.box(u, -6.81, y + 0.651, 3.516, 0.211, 1.956, 0xf6f3ec)
        g.box(u, -3.615, y, 2.806, 1.235, 0.745, 0xcc985f)
        g.box(u, -3.615, y + 0.746, 2.866, 1.276, 0.073, 0xf3c48e)
        for (let k = -1; k <= 1; k++) {
          g.box(u + k * 0.86, -3.604, y + 0.81, 0.085, 0.15, 0.21, metal)
          g.box(u + k * 0.86, -3.603, y + 0.969, 0.564, 0.061, 0.34, black)
          g.face(u + k * 0.86, -3.564, y + 0.988, 0.521, 0.286, 0x7d9db5)
        }
      }
      g.round(u - 1.914, -3.102, 0.14, 0.156, 7.349, chalk, 0.156, 10)
      for (let y of [3.75, 7.424]) g.slab(u, -2.41, y, 2.956, 0.22, 0xfffaeb)
    }
  }
  f.box(0, -9.96, 0.169, 14.012, 0.225, 7.31, ashlar)
  for (let k = 0; k < 23; k++)
    f.box(-2.635 + k * 0.231, -8.58, 0.138, 0.236, 1.791, (k + 1) * 0.173, 0xc7bdae)
  for (let y of [0.22, 1.19]) beam(f, [-2.72, y, -7.617], [2.756, y + 3.979, -7.617], 0.079, metal)
  for (let k = 0; k <= 6; k++) f.box(-2.72 + k * 0.912, -7.617, 0.22 + k * 0.663, 0.048, 0.067, 0.97, metal)
  f.box(0, -6.468, 7.224, 5.822, 4.401, 0.228, chalk)
  for (let n = 0; n < 10; n++)
    f.round(
      1.852 * Math.cos((n * pi) / 5),
      -6.46 + 1.577 * Math.sin((n * pi) / 5),
      7.145,
      0.103,
      0.079,
      0xfffaee,
      0.103,
      8,
    )
}

function roofscape(b) {
  deck(b, 21.386, 0x76797b)
  for (let i of [4, 10]) {
    const g = edge(b, i)
    const edgeSign = i === 4 ? 1 : -1
    g.box(0, -5.039, 21.38, g.w, 0.374, 1.632, zinc, ZINC)
    for (let k = 0; k < 5; k++) {
      const u = edgeSign * (k * 6.12 - 6.856)
      g.box(u, -6.912, 21.385, 4.147, 2.656, 0.606, buff)
      g.box(u, -6.912, 21.983, 4.231, 2.715, 0.675, 0x9aa7ad, 0, 4.231, 0.25)
      for (let j = -2; j <= 2; j++)
        for (let s of sides)
          beam(g, [u + 0.972 * j, 22.648, -6.912], [u + 0.972 * j, 21.969, -6.912 + s * 1.372], 0.073, chalk)
    }
  }
  for (let i of [5, 6, 7, 8, 9]) {
    const g = edge(b, i)
    g.box(0, -0.761, 0, g.w, 1.514, 21.721, buff, LIMESTONE)
    g.box(0, -0.238, 21.63, g.w, 0.544, 0.192, zinc)
    if (i === 5 || i === 9) {
      g.box(0, -2.913, 21.398, g.w, 5.615, 1.468, zinc, ZINC)
    }
    for (let j = 0; j < Math.floor(g.w / 2.9); j++)
      for (let y of [4.73, 8.446, 12.086, 15.723, 19.137]) {
        const x = -g.w / 2 + 1.627 + j * 2.9
        g.face(x, 0.023, y, 1.184, 1.78, 0x46545a, PANE)
        g.box(x, 0.073, y - 0.078, 1.419, 0.208, 0.118, chalk)
      }
  }
  const f = new Frame(b, 186.6, -13)
  for (let j = 0; j < 5; j++) {
    const x = j * 4.624 - 9.252
    f.box(x, 0, 21.385, 3.147, 4.423, 0.916, 0x96928c)
    f.box(x, 0, 22.3, 3.284, 4.531, 0.137, ashlar)
    for (let s of sides) f.round(x, s, 22.427, 0.812, 0.106, metal, 0.784, 12)
  }
  cupola(b)
}

function badge(f) {
  f.box(0, 0.212, 2.127, 0.784, 0.124, 0.78, black)
  // Two small cutouts in relief on each black plaque, including the leaf.
  function shape(path) {
    const contour = path.map(([x, y]) => new Vector2(x, y))
    const world = path.map(([x, y]) => f.p(x * 0.469, 2.5 + y * 0.469, 0.281))
    for (let [a, b, c] of ShapeUtils.triangulateShape(contour, []))
      f.b.tri(world[a], world[b], world[c], 0xfffdfa)
  }
  shape([
    [0.4, 0.248],
    [0.325, 0.171],
    [0.292, 0.08],
    [0.296, -0.003],
    [0.353, -0.1],
    [0.445, -0.143],
    [0.379, -0.295],
    [0.28, -0.421],
    [0.219, -0.462],
    [0.147, -0.464],
    [0.019, -0.411],
    [-0.051, -0.414],
    [-0.18, -0.464],
    [-0.253, -0.45],
    [-0.361, -0.327],
    [-0.44, -0.148],
    [-0.475, 0.018],
    [-0.46, 0.167],
    [-0.391, 0.267],
    [-0.275, 0.342],
    [-0.177, 0.351],
    [-0.017, 0.306],
    [0.152, 0.356],
    [0.255, 0.354],
    [0.348, 0.305],
  ])
  shape([
    [-0.014, 0.37],
    [-0.006, 0.448],
    [0.042, 0.546],
    [0.136, 0.61],
    [0.217, 0.633],
    [0.211, 0.549],
    [0.163, 0.448],
    [0.074, 0.388],
  ])
}
function lamp(f) {
  const dark = 0x3b3a38
  f.box(0, 0.164, 6.992, 0.33, 0.249, 0.798, dark)
  beam(f, [0, 7.71, 0.155], [0, 7.226, 1.453], 0.097, dark)
  beam(f, [0, 7.06, 0.164], [0, 7.43, 0.882], 0.076, dark)
  f.round(0, 1.451, 7.0, 0.047, 0.325, dark, 0.056, 8)
  f.round(0, 1.451, 6.79, 0.339, 0.263, dark, 0.073, 8)
  f.round(0, 1.451, 6.292, 0.165, 0.498, 0xffefd6, 0.284, 8)
  for (let i = 0; i < 4; i++) {
    const g = f.shift(0, 1.451, (i * pi) / 2)
    beam(g, [0, 6.286, 0.169], [0, 6.793, 0.295], 0.034, dark)
  }
  f.round(0, 1.451, 6.078, 0.046, 0.214, dark, 0.192, 8)
}

export function appleDetails(b) {
  const g = edge(b, 2)
  g.box(0, -0.175, 4.691, 1.99, 0.063, 0.043, black)
  for (let i = -5; i <= 5; i++) g.box(0.18 * i, -0.175, 4.538, 0.021, 0.041, 0.163, metal)
  for (let s of sides) {
    badge(g.shift((s * g.w) / 2, 0, (-s * 1.882) / 6))
    const side = edge(b, s === 1 ? 4 : 0)
    lamp(side.shift(s * (5.44 - side.w / 2), 0))
  }
}

export function appleStore(b) {
  deck(b, 0.161, 0xd1c9ba)
  deck(b, 7.455, chalk)
  for (let [i, bays, shops] of [
    [0, 4, 2],
    [1, 1, 1],
    [2, 1, 1],
    [3, 1, 1],
    [4, 15, 8],
    [10, 14, 7],
    [11, 1, 1],
    [12, 1, 1],
  ]) {
    const f = edge(b, i)
    shop(f, i, shops)
    upper(f, i, bays)
  }
  showroom(b)
  roofscape(b)
}
