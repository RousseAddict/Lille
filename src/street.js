import { rng, beam } from './geometry.js'
const pi = Math.PI,
  sides = [-1, 1],
  iron = 0x394149,
  silver = 0xbcc1c1,
  cream = 0xf4ead6

export function travellers(f, n, w, d, seed, y = 0, luggage = true) {
  const random = rng(seed)
  const clothes = [0x3d4555, 0x1e2227, 0xaa6556, 0x27435f, 0xddd8ce, 0xd0ab78, 0x4e4b4b, 0xb13126]
  for (let i = 0; i < n; i++) {
    const t = f.shift((random() - 0.5) * w, (random() - 0.5) * d, random() * 2 * pi)
    const h = 1.48 + 0.37 * random(),
      c = clothes[Math.floor(random() * clothes.length)]
    if (!luggage) {
      pedestrian(t, h, c, seed + i * 613, y)
      continue
    }
    for (const s of sides) t.box(s * 0.11, s * 0.1, y, 0.16, 0.19, h * 0.49, iron)
    t.box(0, 0, y + h * 0.445, 0.37, 0.33, h * 0.41, c, 0, 0.48, 0.3)
    t.round(0, 0, y + h * 0.855, 0.15, 0.29, random() > 0.6 ? 0x875234 : 0x462e22, 0.13, 6)
    if (random() > 0.78) {
      t.box(0.45, -0.24, y, 0.32, 0.46, 0.68, random() < 0.5 ? 0x883632 : iron)
      t.box(0.45, -0.24, y + 0.68, 0.035, 0.04, 0.25, iron)
    }
  }
}

export function lamp(f, x, z, y = 0, h = 8) {
  f.round(x, z, y, 0.119, h, iron, 0.074, 7)
  for (const s of sides) {
    beam(f, [x, y + h - 0.96, z], [x + s * 0.95, y + h + 0.36, z], 0.067, silver)
    f.box(x + s * 0.96, z, y + h + 0.35, 0.64, 0.29, 0.13, iron)
    f.box(x + s * 0.96, z, y + h + 0.28, 0.62, 0.26, 0.07, cream)
  }
}

// A few variations of the same low-poly figure for the close views of Grand'Place.
export function pedestrian(t, h, coat, seed, base = 0.046) {
  const random = rng(seed)
  const stride = 0.034 + random() * 0.237
  const legs = random() > 0.69 ? 0x37465b : 0x353232
  const skin = [0xe1b69a, 0xa97450, 0x8d5c42, 0xe6b48d][Math.floor(random() * 4)]
  const hair = [0x382d27, 0x201c1b, 0xc09267, 0x8c8178][Math.floor(random() * 4)]
  const hem = random() > 0.74
  function profile(rows, shade, n = 6) {
    let previous
    for (const [y, x, z, rx, rz] of rows) {
      const ring = Array.from({ length: n }, (_, j) =>
        t.p(x + Math.sin((j * 2 * pi) / n) * rx, base + h * y, z + Math.cos((j * 2 * pi) / n) * rz),
      )
      if (previous)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n
          t.b.quad(previous[j], previous[k], ring[k], ring[j], shade)
        }
      previous = ring
    }
  }
  for (const s of sides) {
    const x = s * 0.098,
      z = s * stride
    profile(
      [
        [0.032, x, z, 0.059, 0.067],
        [0.27, x, z * 0.46 + 0.076, 0.071, 0.084],
        [0.51, x, 0, 0.094, 0.106],
      ],
      legs,
    )
    t.box(x, z + 0.038, base, 0.124, 0.228, 0.094, 0x292625, 0, 0.112, 0.169)
    profile(
      [
        [0.474, s * 0.247, -z * 0.71 + 0.06, 0.039, 0.048],
        [0.636, s * 0.237, -z * 0.34, 0.057, 0.073],
        [0.776, s * 0.184, 0, 0.079, 0.078],
        [0.819, s * 0.166, 0, 0.045, 0.039],
      ],
      coat,
      5,
    )
    t.round(s * 0.247, -z * 0.71 + 0.061, base + h * 0.428, 0.036, h * 0.055, skin, 0.048, 5)
  }
  profile(
    [
      [hem ? 0.354 : 0.464, 0, 0, hem ? 0.242 : 0.189, 0.149],
      [0.603, 0, 0.005, 0.176, 0.144],
      [0.773, 0, 0.01, 0.222, 0.159],
      [0.826, 0, 0, 0.176, 0.129],
      [0.848, 0, 0, 0.087, 0.097],
    ],
    coat,
    8,
  )
  profile(
    [
      [0.825, 0, 0.03, 0.059, 0.064],
      [0.865, 0, 0.041, 0.081, 0.081],
      [0.931, 0, 0.027, 0.12, 0.118],
      [0.971, 0, 0.01, 0.093, 0.097],
    ],
    skin,
    7,
  )
  profile(
    [
      [0.903, 0, -0.035, 0.113, 0.101],
      [0.945, 0, 0.012, 0.127, 0.139],
      [0.987, 0, 0.013, 0.079, 0.093],
      [1, 0, 0.009, 0.002, 0.002],
    ],
    hair,
    7,
  )
  if (random() > 0.69)
    profile(
      [
        [0.762, 0, -0.112, 0.124, 0.053],
        [0.91, 0, -0.067, 0.119, 0.069],
      ],
      hair,
    )
}
