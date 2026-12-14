import { tint } from './geometry.js'
import { surface, sweep } from './deesse.js'

const sides = [-1, 1],
  pi = Math.PI

// Local dimensions are fractions of the standing height. The turned head,
// bent limbs and folds all share the same stone axis as the plinth.
export function effigy(f, y, h, stone, pose = 'standing', side = 1) {
  const seated = pose === 'victory' || pose === 'fame'
  const P = ([x, v, z]) => [side * x * h, y + v * h, z * h]
  const tube = (points, col = stone, n = 7) =>
    sweep(
      f,
      points.map((p) => [...P(p), p[3] * h]),
      col,
      n,
      0,
    )
  const oval = (x, v, z, w, d, r, col = stone, n = 9, m = 6) =>
    surface(
      f,
      n,
      m,
      (u, t) => {
        const a = u * pi * 2,
          c = Math.sin(t * pi)
        return P([x + w * c * Math.cos(a), v - d * Math.cos(t * pi), z + r * c * Math.sin(a)])
      },
      col,
      0,
    )
  const dark = tint(stone, 0.74),
    light = tint(stone, 1.08)
  const waist = seated ? 0.29 : 0.52
  const ring = [
    [waist - 0.09, 0.127, 0.076],
    [waist - 0.032, 0.111, 0.091],
    [waist + 0.054, 0.087, 0.079],
    [waist + 0.14, 0.132, 0.096],
    [waist + 0.208, 0.151, 0.088],
    [waist + 0.23, 0.11, 0.067],
    [waist + 0.255, 0.046, 0.051],
  ]
  surface(
    f,
    16,
    ring.length - 1,
    (u, v, i, j) => {
      const [t, w, r] = ring[j],
        a = 2 * pi * u
      return P([w * Math.cos(a) + 0.017 * Math.sin(t * 10), t, r * Math.sin(a) + 0.014])
    },
    stone,
    0,
  )
  for (let s of sides) {
    const foot = s > 0 ? 0.15 : -0.083
    const k = seated ? 0.202 : 0.275
    tube([
      [0.058 * s, waist - 0.053, 0.02, 0.075],
      [0.074 * s, k + 0.035, seated ? 0.21 : 0.035 + s * 0.034, 0.068],
      [s * 0.092, k - 0.086, 0.054, 0.048],
      [foot, 0.035, s * 0.052 + 0.072, 0.028],
    ])
    oval(foot, 0.03, 0.117 + s * 0.052, 0.041, 0.03, 0.081)
  }
  // A fluted mantle falls behind the feet and drapes across one knee.
  surface(
    f,
    28,
    6,
    (u, t) => {
      const a = u * 2 * pi,
        r = 1 + 0.11 * Math.cos(10 * a + 4 * t)
      return P([
        Math.cos(a) * (0.183 - 0.076 * t) * r - 0.034 * (1 - t),
        0.012 + t * (waist + 0.045) + Math.max(0, Math.sin(a)) * (1 - t) * (0.119 + 0.106 * Math.cos(a)),
        (0.135 - 0.04 * t) * Math.sin(a) * r - 0.057 * (1 - t),
      ])
    },
    tint(stone, 0.94),
    0,
  )
  for (let i = -1; i < 2; i++)
    tube(
      [
        [-0.094, waist + 0.231, 0.044, 0.021],
        [0.026, waist + 0.117 + i * 0.02, 0.109, 0.017],
        [0.105, waist - 0.002 + i * 0.022, 0.059, 0.013],
      ],
      light,
      5,
    )
  const neck = waist + 0.262
  oval(0, neck, 0.019, 0.052, 0.068, 0.052)
  oval(0.008, neck + 0.092, 0.038, 0.071, 0.098, 0.083, light, 12, 8)
  oval(0.023, neck + 0.08, 0.115, 0.014, 0.022, 0.019)
  for (let s of sides) {
    oval(0.01 + s * 0.029, neck + 0.104, 0.108, 0.022, 0.007, 0.011, dark, 7, 4)
    oval(0.008 + s * 0.067, neck + 0.088, 0.032, 0.016, 0.027, 0.013)
  }
  oval(0.015, neck + 0.15, 0.016, 0.082, 0.062, 0.09, stone)
  for (let i = 0; i < 8; i++)
    oval(
      0.016 + 0.069 * Math.cos(0.8 * i),
      neck + 0.101 + 0.023 * Math.sin(i),
      -0.012 + 0.067 * Math.sin(0.8 * i),
      0.026,
      0.044,
      0.028,
      dark,
      7,
      4,
    )
  const up = pose === 'victory',
    flute = pose === 'fame'
  for (let s of sides) {
    let hand = s < 0 ? [-0.168, waist - 0.081, 0.126] : [0.037, waist + 0.053, 0.15]
    let elbow = [s * 0.172, waist + 0.063, 0.053]
    if (s === 1 && up) {
      hand = [0.247, 0.96, 0.047]
      elbow = [0.194, 0.707, 0.061]
    }
    if (s === 1 && flute) {
      hand = [0.165, 0.641, 0.214]
      elbow = [0.21, 0.476, 0.08]
    }
    if (pose === 'standing' && s === -1) hand = [-0.15, 0.682, 0.144]
    tube(
      [
        [s * 0.106, waist + 0.195, 0.009, 0.061],
        [...elbow, 0.042],
        [...hand, 0.026],
      ],
      stone,
      8,
    )
    oval(...hand, 0.035, 0.046, 0.039, light)
  }
  if (seated) {
    for (let k = 0; k < 7; k++) {
      let t = k / 6
      tube(
        [
          [-0.073, 0.466, -0.05, 0.046],
          [-0.196, 0.529 - 0.119 * t, -0.09, 0.041],
          [-0.414 + 0.106 * t, 0.831 - 0.542 * t, -0.126, 0.004],
        ],
        tint(stone, 0.85 + 0.024 * k),
        6,
      )
    }
    if (flute)
      tube(
        [
          [0.038, 0.635, 0.11, 0.018],
          [0.421, 0.716, 0.389, 0.013],
          [0.484, 0.73, 0.43, 0.054],
        ],
        0xd1a457,
      )
    else
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6
        oval(
          0.247 + 0.105 * Math.cos(a),
          1.066 + 0.108 * Math.sin(a),
          0.046,
          0.039,
          0.034,
          0.029,
          0xd9b05b,
          6,
          4,
        )
      }
  }
}

// Alternating leaves are carved into a narrow panel between the columns.
export function garland(f, x, z, y, w, h, col) {
  for (let k = 0; k < 6; k++) {
    const cy = y + ((k + 0.44) * h) / 6,
      r = w * (0.21 + 0.041 * k)
    for (let s of sides) {
      const p = (u, v, d) => f.p(x + s * u, cy + v, z + d)
      const a = p(0, -0.11 * h, 0),
        c = p(0, 0.055 * h, 0.23 * w),
        e = p(r, 0.088 * h, 0)
      f.b.tri(a, p(0.74 * r, -0.034 * h, 0.061 * w), c, col)
      f.b.tri(e, p(0.74 * r, -0.034 * h, 0.061 * w), c, tint(col, 0.78))
      f.b.tri(e, p(0.01, 0.102 * h, 0), c, col)
    }
  }
}

// Raised petals of the fleurs-de-lis used on the shields and the belfry pier.
export function lily(f, x, y, z, r, col) {
  const petal = (sign, points) =>
    sweep(
      f,
      points.map(([u, v, w]) => [x + r * u * sign, y + r * v, z + 0.066 * r, r * w]),
      col,
      8,
      0,
    )
  petal(1, [
    [0, -0.88, 0.007],
    [0, -0.63, 0.121],
    [0, -0.26, 0.064],
    [0, 0.06, 0.152],
    [0, 0.429, 0.247],
    [0, 0.693, 0.166],
    [0, 1, 0.008],
  ])
  for (let s of sides) {
    petal(s, [
      [0.104, -0.36, 0.049],
      [0.223, -0.044, 0.076],
      [0.412, 0.18, 0.146],
      [0.59, 0.213, 0.142],
      [0.713, 0.083, 0.099],
      [0.693, -0.109, 0.057],
      [0.572, -0.193, 0.008],
    ])
    petal(s, [
      [0.121, -0.37, 0.057],
      [0.247, -0.519, 0.083],
      [0.409, -0.56, 0.062],
      [0.528, -0.471, 0.008],
    ])
  }
  f.box(x, z + 0.081 * r, y - 0.371 * r, r * 0.684, 0.22 * r, 0.115 * r, col)
}
