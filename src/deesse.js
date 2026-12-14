import { Vector3 } from 'three'
import { Batch, Frame, WATER, BRONZE, GRANITE, rng } from './geometry.js'
import { fascia } from './signs.js'

const pi = Math.PI,
  tau = 2 * pi
const dark = 0x262f32,
  metal = 0x485351,
  edge = 0x626d65,
  patina = 0x50605c
const stone = 0xbfb8a9,
  pale = 0xd7cfbf,
  joint = 0x706961
const base = 12.51

// A continuous grid shares the same boundary samples at each seam.
export function surface(f, n, m, point, col = metal, kind = BRONZE) {
  const grid = Array.from({ length: m + 1 }, (_, j) =>
    Array.from({ length: n + 1 }, (_, i) => f.p(...point(i / n, j / m, i, j))),
  )
  // The two UV floats carry the smooth normal on untextured bronze.
  // Store the hemisphere with X, then decode before interpolation.
  const normals =
    kind !== BRONZE
      ? null
      : grid.map((row, j) => {
          const wraps = new Vector3(...row[0]).distanceToSquared(new Vector3(...row[n])) < 1e-9
          return row.map((_, i) => {
            const u = new Vector3(...row[i === 0 && wraps ? n - 1 : Math.max(i - 1, 0)]).sub(
              new Vector3(...row[i === n && wraps ? 1 : Math.min(n, i + 1)]),
            )
            const v = new Vector3(...grid[Math.max(0, j - 1)][i]).sub(
              new Vector3(...grid[Math.min(m, j + 1)][i]),
            )
            const normal = u.cross(v).normalize()
            return [normal.x + (normal.z < 0 ? 6 : 3), normal.y]
          })
        })
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const row = grid[j],
        next = grid[j + 1]
      const start = f.b.coords.length
      f.b.quad(row[i], row[i + 1], next[i + 1], next[i], col, kind)
      if (normals) {
        const a = normals[j],
          c = normals[j + 1]
        let k = start
        for (const [x, y] of [a[i], a[i + 1], c[i + 1], c[i]]) {
          f.b.coords[k++] = x
          f.b.coords[k++] = y
        }
      }
    }
}
function oval(f, x, y, z, rx, ry, rz, col = metal, n = 12, m = 7) {
  surface(
    f,
    n,
    m,
    (u, v) => {
      const c = Math.sin(v * pi)
      return [x + rx * c * Math.cos(u * tau), y - ry * Math.cos(v * pi), z + rz * c * Math.sin(u * tau)]
    },
    col,
  )
}

// Transport each cross-section along a curve so the elbow, wrist and fingers
// meet on a shared ring even where the direction changes sharply.
export function sweep(f, knots, col = metal, sides = 10, kind = BRONZE) {
  const points = knots.map(([x, y, z]) => new Vector3(x, y, z))
  let axis = new Vector3(0, 0, 1)
  const rings = points.map((p, i) => {
    const d = points[Math.min(i + 1, points.length - 1)]
      .clone()
      .sub(points[Math.max(i - 1, 0)])
      .normalize()
    if (Math.abs(axis.dot(d)) > 0.99) axis.set(1, 0, 0)
    axis = axis.clone().addScaledVector(d, -axis.dot(d)).normalize()
    const other = d.clone().cross(axis)
    const r = knots[i][3]
    return Array.from({ length: sides }, (_, j) => {
      const a = (j * tau) / sides
      return p
        .clone()
        .addScaledVector(axis, r * Math.cos(a))
        .addScaledVector(other, r * Math.sin(a))
        .toArray()
    })
  })
  surface(f, sides, rings.length - 1, (_u, _v, i, j) => rings[j][i % sides], col, kind)
  for (const i of [0, rings.length - 1])
    for (let j = 0; j < sides; j++)
      f.b.tri(f.p(...points[i].toArray()), f.p(...rings[i][j]), f.p(...rings[i][(j + 1) % sides]), col, kind)
}

// Y, centre X/Z, width and depth radii, optional depth of the pleats.
function loft(f, profile, shape, col = metal, sides = 64) {
  surface(
    f,
    sides,
    profile.length - 1,
    (u, v, i, j) => {
      const [y, cx, cz, w, d, fold = 0] = profile[j]
      const a = tau * u,
        c = Math.cos(a),
        s = Math.sin(a)
      const radius =
        1 +
        fold *
          (0.66 * Math.cos(14 * a + y * 0.61) +
            0.31 * Math.sin(22 * a - 1.1 * y) +
            0.32 * Math.cos(8 * a + y))
      const p = [cx + w * c * radius, y, cz + d * s * radius]
      return shape ? shape(p, c, s, v, a) : p
    },
    col,
  )
}

function gown(f) {
  // A straight supporting leg and the projecting left knee pull the folds
  // in different directions. The upper tunic overlaps the long skirt.
  loft(
    f,
    [
      [0.008, -0.045, -0.012, 0.376, 0.333, 0.074],
      [0.046, -0.055, -0.011, 0.392, 0.348, 0.089],
      [0.12, -0.058, 0, 0.375, 0.323, 0.092],
      [0.27, -0.049, 0.009, 0.35, 0.308, 0.087],
      [0.47, -0.04, 0.021, 0.338, 0.291, 0.091],
      [0.68, -0.033, 0.025, 0.345, 0.293, 0.078],
      [0.83, -0.024, 0.017, 0.352, 0.297, 0.079],
      [0.93, -0.022, 0.019, 0.355, 0.304, 0.084],
      [1.06, -0.022, 0.017, 0.371, 0.303, 0.076],
      [1.23, -0.028, 0.013, 0.386, 0.303, 0.066],
      [1.4, -0.044, 0.009, 0.391, 0.299, 0.071],
      [1.52, -0.054, 0.006, 0.371, 0.286, 0.073],
      [1.68, -0.06, 0.005, 0.319, 0.257, 0.079],
      [1.81, -0.052, 0.015, 0.293, 0.236, 0.064],
    ],
    ([x, y, z], c, s) => {
      const knee = Math.exp(-(((y - 1.02) / 0.32) ** 2)) * (1 + 0.12 * Math.sin(y * 45))
      const leg = Math.max(0, c * 0.85 + s * 0.53) ** 5
      return [
        x + leg * (0.068 * knee + 0.021),
        y,
        z + leg * (0.236 * knee + 0.183 * Math.max(0, 1 - y)) + 0.051 * s * Math.max(0, 0.9 - y),
      ]
    },
    metal,
    96,
  )
  loft(
    f,
    [
      [1.46, -0.056, 0, 0.424, 0.352, 0.101],
      [1.491, -0.054, 0, 0.432, 0.353, 0.096],
      [1.52, -0.057, 0, 0.416, 0.334, 0.07],
      [1.58, -0.058, 0.004, 0.372, 0.311, 0.071],
      [1.69, -0.054, 0.001, 0.332, 0.271, 0.073],
      [1.79, -0.044, 0.011, 0.31, 0.259, 0.081],
      [1.92, -0.037, 0.016, 0.328, 0.258, 0.071],
      [2.06, -0.02, 0.017, 0.365, 0.283, 0.046],
      [2.14, -0.009, 0.01, 0.381, 0.284, 0.034],
      [2.21, 0.001, 0.009, 0.385, 0.246, 0.04],
      [2.29, 0, 0.002, 0.412, 0.197, 0.053],
      [2.355, 0.002, 0.002, 0.346, 0.155, 0.043],
      [2.393, 0, 0, 0.207, 0.132, 0.052],
      [2.401, 0, 0, 0.085, 0.09, 0],
    ],
    ([x, y, z], c, s, v) => [
      x,
      y + (1 - v) ** 3 * (0.247 * Math.max(0, s) + 0.032 * c + 0.022 * Math.sin(19 * c)) + 0.039 * c * v,
      z,
    ],
    patina,
    80,
  )
  for (const s of [-1, 1]) {
    const foot = f.shift(s === 1 ? 0.232 : -0.205, s === 1 ? 0.346 : 0.258, 0.15 * s)
    oval(foot, 0, 0.045, 0, 0.11, 0.046, 0.202, dark)
    oval(foot, 0, 0.098, -0.021, 0.105, 0.086, 0.17, metal)
    for (let i = -2; i <= 2; i++)
      oval(foot, i * 0.037, 0.083, 0.138 - 0.009 * i * s, 0.021, 0.032, 0.046, edge, 7, 4)
    for (const k of [-1, 1])
      sweep(
        foot,
        [
          [-0.1, 0.098, 0.05 + 0.054 * k, 0.014],
          [0, 0.16, 0.058, 0.018],
          [0.1, 0.094, 0.046 - 0.054 * k, 0.014],
        ],
        metal,
        6,
      )
  }
  // Open mantle hanging behind both shoulders, with a scalloped free hem.
  surface(
    f,
    76,
    22,
    (u, v) => {
      const a = pi * (1.05 * u - 0.025),
        c = Math.cos(a),
        s = Math.sin(a)
      const wave = Math.cos(9 * a + v * 2.7) + 0.46 * Math.sin(15 * a - 5 * v)
      const length = 1.32 + 0.59 * s + 0.151 * Math.cos(5 * a)
      const flare = Math.sin(v * pi * 0.72)
      return [
        0.388 * c + flare * (0.158 * c + 0.093 * wave * c + 0.041 + 0.07 * Math.sin(16 * v) * c),
        2.34 - length * v - 0.059 * s + 0.046 * c,
        -0.05 - 0.19 * s + v * (-0.197 - 0.173 * s) + 0.082 * wave * flare + 0.071 * Math.sin(12 * v) * c,
      ]
    },
    patina,
  )
  // Folds stretched diagonally from the lifted knee to the outer seam.
  for (let i = 0; i < 4; i++) {
    const d = i * 0.032
    sweep(
      f,
      [
        [0.109, 0.861 - d, 0.291, 0.009],
        [0.199, 0.882 - d, 0.344, 0.014],
        [0.284, 0.901 - d, 0.364, 0.011],
        [0.368, 0.942 - d, 0.351, 0.009],
        [0.411, 1.027 - d, 0.271, 0.004],
      ],
      metal,
      7,
    )
  }
  // Fabric gathers at the neckline sweep over the shoulders.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const k = i * 0.023
      sweep(
        f,
        [
          [s * (0.091 + k), 2.366, 0.145, 0.011],
          [s * (0.164 + k), 2.36 + 0.023 * s, 0.153, 0.021],
          [s * (0.235 + k), 2.313 + 0.043 * s, 0.182, 0.022],
          [s * (0.292 + k), 2.222 + 0.053 * s, 0.206, 0.017],
          [s * (0.326 + k), 2.099 + 0.049 * s, 0.152, 0.006],
        ],
        patina,
        7,
      )
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.049
    sweep(
      f,
      [
        [x, 2.367, 0.134, 0.009],
        [x * 1.19, 2.32, 0.177, 0.015],
        [x * 1.41, 2.22 - 0.042 * (1 - Math.abs(i) / 3), 0.227, 0.014],
        [0.021 + x * 1.23, 2.139, 0.278, 0.005],
      ],
      metal,
      6,
    )
  }
}

function gesture(f) {
  const arms = [
    [
      [-0.28, 2.221, 0, 0.124],
      [-0.384, 2.19, 0.015, 0.158],
      [-0.445, 2.085, 0.043, 0.144],
      [-0.525, 1.944, 0.073, 0.124],
      [-0.558, 1.844, 0.098, 0.093],
      [-0.59, 1.769, 0.12, 0.084],
      [-0.633, 1.66, 0.139, 0.091],
      [-0.693, 1.506, 0.159, 0.069],
      [-0.74, 1.379, 0.189, 0.048],
      [-0.772, 1.311, 0.219, 0.06],
    ],
    [
      [0.276, 2.266, 0.012, 0.14],
      [0.39, 2.266, 0.035, 0.158],
      [0.475, 2.211, 0.101, 0.144],
      [0.552, 2.142, 0.203, 0.117],
      [0.625, 2.054, 0.295, 0.086],
      [0.687, 1.988, 0.364, 0.093],
      [0.732, 1.938, 0.423, 0.079],
      [0.799, 1.855, 0.537, 0.051],
      [0.82, 1.785, 0.587, 0.06],
    ],
  ]
  for (const [i, arm] of arms.entries()) {
    sweep(f, arm, metal, 20)
    const sleeve = arm.slice(0, 4).flatMap(([x, y, z, r], k) => {
      const [u, v, w, q] = arm[k + 1]
      return [0, 0.29, 0.65].map((t) => [
        x + t * (u - x),
        y + t * (v - y),
        z + t * (w - z),
        r + t * (q - r) + (t === 0.29 ? 0.024 : 0.012),
      ])
    })
    sweep(f, sleeve, patina, 18)
    oval(f, i ? 0.34 : -0.35, i ? 2.256 : 2.217, 0.044, 0.159, 0.142, 0.133, metal)
  }
  oval(f, 0.82, 1.78, 0.592, 0.067, 0.087, 0.046)
  for (let i = 0; i < 4; i++) {
    const x = 0.87 - i * 0.032
    sweep(
      f,
      [
        [x, 1.774, 0.599, 0.018],
        [x + 0.006, 1.721, 0.602, 0.017],
        [x, 1.685, 0.585, 0.015],
        i === 0 ? [x - 0.004, 1.609, 0.603, 0.011] : [x - 0.012, 1.7, 0.547, 0.012],
      ],
      edge,
      8,
    )
  }
  sweep(
    f,
    [
      [0.769, 1.806, 0.573, 0.025],
      [0.741, 1.747, 0.546, 0.02],
      [0.765, 1.696, 0.548, 0.015],
    ],
    metal,
    8,
  )
  oval(f, -0.773, 1.313, 0.215, 0.073, 0.086, 0.057)
  sweep(
    f,
    [
      [-0.349, 1.335, -0.061, 0.015],
      [-0.776, 1.297, 0.23, 0.024],
      [-1.123, 1.267, 0.501, 0.022],
      [-1.179, 1.262, 0.53, 0.046],
      [-1.336, 1.243, 0.649, 0.038],
      [-1.399, 1.224, 0.697, 0.019],
      [-1.436, 1.072, 0.716, 0.009],
    ],
    dark,
    10,
  )
  for (let i = 0; i < 4; i++) {
    const x = -0.829 + 0.032 * i,
      z = 0.267 - 0.023 * i
    sweep(
      f,
      [
        [x - 0.008, 1.334, z, 0.018],
        [x - 0.006, 1.296, z + 0.032, 0.019],
        [x, 1.262, z + 0.019, 0.016],
        [x + 0.009, 1.262, z - 0.013, 0.011],
      ],
      metal,
      7,
    )
  }
  sweep(
    f,
    [
      [-0.713, 1.369, 0.202, 0.026],
      [-0.733, 1.323, 0.256, 0.021],
      [-0.793, 1.302, 0.26, 0.018],
    ],
    edge,
    8,
  )
}

function portrait(f) {
  loft(
    f,
    [
      [2.267, 0, 0, 0.169, 0.148],
      [2.42, 0.004, 0.017, 0.119, 0.122],
      [2.51, 0.002, 0.026, 0.113, 0.118],
      [2.614, 0, 0.027, 0.117, 0.125],
    ],
    null,
    metal,
    26,
  )
  const head = f.shift(0, 0.027, -0.29)
  loft(
    head,
    [
      [2.481, 0, 0.107, 0.039, 0.042],
      [2.487, 0, 0.089, 0.063, 0.061],
      [2.509, 0, 0.057, 0.096, 0.102],
      [2.549, 0, 0.028, 0.123, 0.123],
      [2.585, 0, 0.016, 0.134, 0.134],
      [2.621, 0, 0.009, 0.145, 0.139],
      [2.666, 0, 0.005, 0.147, 0.136],
      [2.697, 0, 0.001, 0.15, 0.152],
      [2.762, 0, 0, 0.147, 0.142],
      [2.837, 0, -0.025, 0.14, 0.103],
      [2.869, 0, -0.021, 0.017, 0.013],
    ],
    ([x, y, z], c, s) => [x, y + 0.023 * c, z + 0.012 * Math.max(0, s) * Math.cos(5 * c)],
    patina,
    36,
  )
  // Hair swept back to a low knot, ears, eyelids and the bridge of the nose.
  oval(head, 0, 2.682, -0.079, 0.173, 0.177, 0.14, dark, 22, 14)
  oval(head, 0, 2.694, -0.234, 0.11, 0.105, 0.084, metal)
  for (const s of [-1, 1]) {
    oval(head, s * 0.137, 2.611, 0.004, 0.028, 0.052, 0.03, edge)
    for (let i = 0; i < 5; i++) {
      const h = i * 0.019
      sweep(
        head,
        [
          [s * 0.005, 2.758 + h, 0.146 - h * 0.91, 0.012],
          [s * 0.091, 2.723 + h, 0.129 - h * 0.5, 0.021],
          [s * 0.147, 2.652 + h, 0.056, 0.022],
          [s * 0.164, 2.609 + h, -0.031, 0.022],
          [s * 0.125, 2.618 + h, -0.135, 0.026],
          [s * 0.06, 2.67, -0.221, 0.021],
        ],
        i % 2 ? dark : metal,
        8,
      )
    }
    const y = 2.641 + s * 0.002
    oval(head, s * 0.057, y, 0.139, 0.033, 0.012, 0.009, dark)
    oval(head, s * 0.056, y, 0.144, 0.021, 0.008, 0.008, edge)
    sweep(
      head,
      [
        [s * 0.014, y + 0.019, 0.157, 0.008],
        [s * 0.051, y + 0.029, 0.148, 0.012],
        [s * 0.096, y + 0.025, 0.119, 0.007],
      ],
      metal,
      7,
    )
  }
  sweep(
    head,
    [
      [0, 2.674, 0.149, 0.013],
      [0, 2.617, 0.168, 0.015],
      [0, 2.588, 0.188, 0.021],
      [0, 2.579, 0.162, 0.022],
    ],
    edge,
  )
  for (let i = 0; i < 2; i++) oval(head, 0, 2.531 + 0.014 * i, 0.157, 0.041, 0.009, 0.013, i ? metal : edge)
  // Mural crown with round towers, arched openings and individual merlons.
  head.round(0, 0, 2.777, 0.164, 0.102, metal, 0.179, 36, BRONZE)
  for (const y of [2.775, 2.853]) head.round(0, 0, y, 0.182, 0.017, edge, 0.187, 36, BRONZE)
  for (let i = 0; i < 5; i++) {
    const g = head.shift(0, 0, (i * tau) / 5).shift(0, 0.159)
    g.round(0, 0, 2.813, 0.053, 0.137, metal, 0.061, 12, BRONZE)
    g.round(0, 0, 2.928, 0.063, 0.032, edge, 0.068, 12, BRONZE)
    g.face(0, 0.059, 2.842, 0.022, 0.055, dark, BRONZE)
    for (let j = 0; j < 6; j++)
      g.shift(0, 0, (j * pi) / 3).box(0, 0.05, 2.957, 0.037, 0.032, 0.043, patina, BRONZE)
    for (const a of [0.382, 0.622, 0.862])
      head.shift(0, 0, (i * tau) / 5 + a).box(0, 0.167, 2.87, 0.028, 0.03, 0.033, metal, BRONZE)
  }
}

// Radius profile of the granite, including the flared mouldings and drip edges.
function turn(f, profile, n = 80) {
  for (let i = 1; i < profile.length; i++) {
    const [y, r] = profile[i - 1],
      [h, q, c = stone] = profile[i]
    surface(
      f,
      n,
      1,
      (u, v) => {
        const radius = v ? q : r
        return [radius * Math.cos(u * tau), v ? h : y, radius * Math.sin(u * tau)]
      },
      c,
      GRANITE,
    )
  }
}
function pedestal(f) {
  turn(f, [
    [0.53, 2.36],
    [0.91, 2.36, 0x777778],
    [0.939, 2.413, joint],
    [1.02, 2.407],
    [1.06, 2.364, pale],
    [1.063, 1.961],
    [1.11, 1.953, joint],
    [1.146, 1.953],
    [2.025, 1.941],
    [2.038, 2.018, joint],
    [2.121, 2.038],
    [2.148, 1.881, pale],
    [2.201, 1.875],
    [3.35, 1.83],
    [3.4, 1.889],
    [3.505, 1.887, pale],
    [3.532, 1.832],
    [3.54, 1.327, pale],
    [3.61, 1.327],
    [3.658, 1.212],
    [3.945, 1.199],
    [4.209, 1.19],
    [4.263, 1.042],
    [4.313, 0.96],
  ])
  const tablets = [
    [
      ['serment', 1.43],
      ['nationLille', 1.44],
      ['voeuLille', 1.48],
      ['poste', 1.1],
      ['parjures', 1.33],
    ],
    [
      ['habitants', 1.12],
      ['patrie', 1.43],
      ['decret', 0.99],
    ],
    [
      ['lillois', 1.14],
      ['hommage', 1.38],
      ['dateLille', 0.39],
    ],
    [
      ['levee', 1.16],
      ['nuit', 1.26],
      ['octobre', 0.96],
    ],
  ]
  for (let i = 0; i < 4; i++) {
    const g = f.shift(0, 0, (i * pi) / 2)
    g.box(0, 1.725, 2.176, 1.86, 0.344, 1.157, pale, GRANITE)
    g.face(0, 1.932, 2.253, 1.693, 1.016, 0xb3aa9f, GRANITE)
    const corner = g.shift(0, 0, pi / 4)
    corner.box(0, 1.903, 2.151, 0.528, 0.244, 0.119, stone, GRANITE)
    corner.box(0, 1.883, 2.27, 0.391, 0.174, 0.175, pale, GRANITE)
    corner.box(0, 1.871, 2.445, 0.247, 0.135, 0.126, stone, GRANITE)
    for (const s of [-1, 1]) {
      g.box(0.836 * s, 1.928, 2.219, 0.047, 0.056, 1.078, stone, GRANITE)
      g.box(0, 1.928, 2.738 + s * 0.519, 1.724, 0.065, 0.051, stone, GRANITE)
    }
    const text = tablets[i]
    text.forEach(([name, w], j) =>
      fascia(g, name, 0, 1.938, 2.675 + 0.173 * ((text.length - 1) / 2 - j), w, 0.143),
    )
  }
  f.box(0, 1.961, 1.639, 0.334, 0.065, 0.185, dark)
  f.face(0, 1.995, 1.663, 0.291, 0.121, 0xa18856)
  // Recessed flutes end in half-round arches under the capital.
  const count = 24
  const rows = [
    4.29, 4.33, 4.43, 6.49, 6.505, 6.52, 8.61, 8.625, 8.64, 10.695, 10.72, 10.736, 10.75, 10.766, 10.78,
    10.795, 10.809, 10.86,
  ]
  surface(
    f,
    count * 10,
    rows.length - 1,
    (u, v, i, j) => {
      const y = rows[j],
        a = u * tau
      const arc = Math.sqrt(Math.max(0, 1 - (((i % 10) - 5) / 4.45) ** 2))
      const cut = Math.min(0.061 * arc, Math.max(0, 10.71 + 0.106 * arc - y), Math.max(0, y - 4.29))
      const r = 0.96 - (y - 4.29) * 0.019 - cut - ([4, 7].includes(j) ? 0.009 : 0)
      return [r * Math.cos(a), y, r * Math.sin(a)]
    },
    0xb6aea0,
    GRANITE,
  )
  turn(f, [
    [10.86, 0.836],
    [10.916, 0.858],
    [10.939, 0.889, joint],
    [10.962, 0.934],
    [11.031, 0.948, pale],
    [11.063, 1.007],
    [11.087, 1.058, joint],
    [11.127, 1.077],
    [11.177, 1.138, pale],
    [11.245, 1.174],
    [11.331, 1.19],
    [11.347, 1.218, joint],
    [11.426, 1.219],
    [11.446, 1.19, pale],
    [11.664, 1.19],
    [11.689, 1.221, joint],
    [11.739, 1.221, pale],
    [11.762, 1.19],
    [11.826, 1.19],
    [11.828, 0.851],
    [12.063, 0.846],
    [12.094, 0.717],
    [12.312, 0.68, 0x749184],
    [12.351, 0.624, 0x789384],
    [12.413, 0.61, patina],
    [12.51, 0.601, metal],
  ])
  f.round(0, 0, 12.48, 0.603, 0.03, metal, 0.6, 64, BRONZE)
  for (let i = 0; i < 16; i++) {
    const g = f.shift(0, 0, (i * tau) / 16)
    g.box(0, 1.015, 11.826, 0.261, 0.296, 0.167, stone, GRANITE)
    sweep(
      g,
      [
        [0, 11.553, 1.18, 0.056],
        [0, 11.553, 1.193, 0.043],
      ],
      joint,
      12,
      GRANITE,
    )
    if (i % 2) continue
    g.box(0, 1.018, 11.99, 0.087, 0.118, 0.101, dark)
    g.box(0, 1.021, 12.066, 0.314, 0.181, 0.168, dark)
    g.face(0, 1.114, 12.091, 0.275, 0.119, 0x686359)
    g.box(0, 1.031, 12.23, 0.347, 0.237, 0.022, metal)
  }
}

function basin(f) {
  const r = rng(1792)
  turn(
    f,
    [
      [0.022, 8.82],
      [0.412, 8.82, 0x676664],
      [0.453, 8.945, 0x676668],
      [0.501, 8.994, 0x9b9993],
      [0.591, 8.973, 0x999591],
      [0.641, 8.919, 0xb0ada5],
      [0.641, 8.383, 0xb0aea7],
      [0.6, 8.32, 0x999794],
      [0.512, 8.318, 0x726f6e],
    ],
    128,
  )
  f.round(0, 0, 0.49, 8.343, 0.06, 0x70928f, 8.343, 128, WATER)
  for (let i = 0; i < 64; i++) {
    const g = f.shift(0, 0, (tau * i) / 64)
    g.box(0, 8.646, 0.591, 0.018, 0.596, 0.053, 0x686461)
    g.box(0, 8.818, 0.04, 0.017, 0.028, 0.4, 0x524e4e)
  }
  for (let i = 0; i < 38; i++) {
    const g = f.shift(0, 0, (tau * i) / 38)
    const h = 0.58 + r() * 0.47
    g.round(0, 5, 0.557, 0.239, 0.013, 0xc4d7d3, 0.145, 10)
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.091,
        rise = h * (0.68 + r() * 0.39)
      g.round(x, 5, 0.565, 0.021, rise, 0xd5e8e7, 0.016, 5)
      for (let q = 0; q < 4; q++)
        g.round(
          x + (r() - 0.5) * 0.191,
          4.96 + r() * 0.13,
          0.587 + rise * r(),
          0.017,
          0.039,
          0xf1fbfa,
          0.017,
          4,
        )
    }
  }
}

export function deesse() {
  const b = new Batch()
  const f = new Frame(b, -4.9, 25.2, 0.982)
  basin(f)
  pedestal(f)
  const start = b.positions.length
  gown(f)
  gesture(f)
  const headStart = b.positions.length
  portrait(f)
  // Tip the face up and give the crown a shallower profile than the hair.
  for (let k = headStart; k < b.positions.length; k += 3) {
    const y = b.positions[k + 1]
    if (y < 2.45) continue
    const dz = (b.positions[k] - f.x) * -f.s + (b.positions[k + 2] - f.z) * f.c
    b.positions[k + 1] =
      y + 0.05 * Math.min(1, (y - 2.45) * 6) - 0.05 * Math.max(0, (y - 2.77) / 0.23) + dz * 0.065
  }
  for (let k = start + 1; k < b.positions.length; k += 3) b.positions[k] += base
  return b.finish()
}
