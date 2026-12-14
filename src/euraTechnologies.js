import { Frame, BRICK, SLATE, ZINC, PANE, FLAGS, MEADOW, WATER, SOIL, rng, tint, beam } from './geometry.js'
import { millOrigin } from './boisBlancsMap.js'
import { archHead, sash } from './stonework.js'
import { tile } from './paving.js'
import { fascia } from './signs.js'
import { bench, tree } from './promenades.js'
import { travellers } from './street.js'

const red = 0xb76647,
  burnt = 0x73372b,
  clay = 0xb66747,
  sand = 0xd4bda0,
  stone = 0xb6a895,
  iron = 0x33343a,
  blue = 0x354354,
  slate = 0x313947,
  zinc = 0x69696a,
  bronze = 0x704031
const panes = [0x587b92, 0x566c82, 0x435362, 0x788995, 0x567181, 0x43585d]
const sides = [-1, 1],
  half = Math.PI * 0.5

function dentils(f, w, y) {
  const count = Math.ceil(w / 0.52),
    d = w / count
  f.box(0, 0.099, y, w, 0.325, 0.17, burnt)
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * d - w / 2
    f.face(x, 0.04, y - 0.32, d * 0.615, 0.336, burnt)
    f.box(x, 0.111, y - 0.277, d * 0.463, 0.234, 0.316, clay)
  }
  f.box(0, 0.143, y + 0.181, w + 0.057, 0.392, 0.144, stone)
  f.box(0, 0.131, y + 0.325, w + 0.099, 0.425, 0.102, iron)
}

// The original full-height window openings sit behind projecting brick piers.
function millWall(f, w, bays, h, levels, base = 0) {
  const d = w / bays,
    plinth = levels === 5 ? 3.23 : (h - base - 0.88) / levels
  const pitch = (h - base - plinth - 0.916) / (levels - 1)
  f.face(0, 0.018, base, w, h - base, red, BRICK, 0, 0, w / 5, (h - base) / 5)
  f.box(0, 0.069, base + plinth - 0.188, w, 0.37, 0.217, sand)
  for (let i = 0; i <= bays; i++) {
    const x = (i - bays / 2) * d
    f.box(x, 0.073, base + 0.059, 0.259, 0.234, h - base - 0.656, red, BRICK)
    if (i === bays) continue
    const centre = x + d * 0.5
    for (let k = 0; k < levels; k++) {
      const a = k === 0 ? plinth : pitch
      const y = base + (k === 0 ? 0.234 : plinth + (k - 1) * pitch + 0.508)
      const height = k === 0 ? a - 0.73 : a - 0.966
      const width = d * (k === 0 ? 0.753 : 0.648)
      f.face(centre, 0.049, y - 0.096, width + 0.204, height + 0.194, burnt)
      f.face(centre, 0.066, y, width, height, iron)
      sash(
        f,
        centre,
        0.082,
        y + 0.077,
        width - 0.176,
        height - 0.165,
        panes[(k * 2 + 7 * i) % 6],
        iron,
        2,
        k === 0 ? 2 : 3,
      )
      if (k > 0 && (i + 5 * k) % 9 === 0)
        f.face(centre, 0.141, y + height * 0.567, width - 0.17, height * 0.41, 0x98958b)
      f.box(centre, 0.114, y - 0.108, width + 0.183, 0.231, 0.109, 0x715143)
      f.face(centre, 0.077, y + height, width + 0.289, 0.093, 0xa07357)
      if (k === 0 && levels === 5 && i % 3 === 2) {
        f.face(centre, 0.154, y, width * 0.54, height * 0.842, blue, PANE)
        f.face(centre, 0.179, y, 0.053, height * 0.842, sand)
        for (const s of sides) f.face(centre + s * 0.122, 0.186, y + 0.83, 0.035, 0.44, stone)
      }
    }
  }
  dentils(f, w, h - 0.355)
}

function donjon(f, w, d, y, top, crest) {
  f.box(0, 0, 0, w, d, y, 0xa15741, BRICK)
  for (let i = 0; i < 4; i++) {
    const width = i % 2 ? d : w
    const g = f.shift(0, 0, i * half).shift(0, (i % 2 ? w : d) / 2)
    for (const s of sides) g.box(s * (width * 0.5 - 0.229), 0.131, 0.11, 0.448, 0.278, y - 0.11, clay, BRICK)
    const belt = y - 5.81
    for (const level of [3, 7.49, 12.13, 16.73, 20.96, belt, belt + 0.32, y - 0.645, y - 0.12]) {
      if (level >= y) continue
      g.box(0, 0.121, level, width + 0.217, 0.364, level === belt ? 0.247 : 0.127, sand)
    }
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * 1.393
      const base = belt + 1.955
      g.face(x, 0.112, base, 0.767, 2.31, iron)
      for (let l = 0; l < 9; l++) g.face(x, 0.183, base + 0.12 + 0.24 * l, 0.74, 0.076, zinc)
      archHead(g, x, 0.094, base + 2.31, 0.395, 0.398, 0.146, sand, iron, 0.152, 9)
      for (const s of sides) g.box(x + s * 0.476, 0.149, base, 0.124, 0.195, 2.327, sand)
      if (width > 6) {
        g.face(x, 0.104, belt - 2.394, 0.732, 1.434, blue, PANE)
        archHead(g, x, 0.127, belt - 0.957, 0.375, 0.371, 0.162, clay, iron, 0.168, 11)
      }
    }
    const count = Math.round(width / 1.147)
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) / count - 0.5) * width
      g.box(x, 0.175, belt - 1.268, 0.278, 0.276, 1.222, burnt, 0, 0.334, 0.441)
      g.box(x, 0.219, belt - 0.428, 0.429, 0.516, 0.229, clay)
      g.box(x, 0.095, y - 0.047, 0.597, 0.418, 0.751, clay, BRICK)
      g.box(x, 0.092, y + 0.704, 0.678, 0.503, 0.103, sand)
    }
    if (!i && crest) {
      g.box(0, 0.181, 19.496, 5.731, 0.088, 1.16, sand)
      fascia(g, 'leblan', 0, 0.238, 19.64, 5.31, 0.856)
    }
  }
  f.box(0, 0, y, w - 0.32, d - 0.31, top - y, slate, SLATE, w * 0.396, d * 0.671)
  f.box(0, 0, top, w * 0.403, d * 0.685, 0.166, zinc)
  for (const s of sides) f.round(0, s * d * 0.324, top, 0.059, 1.87, iron, 0.014, 6)
  if (crest) f.round(0, 0, top, 0.046, 3.159, iron, 0.023, 7)
}

export function leBlan(b) {
  const f = new Frame(b, ...millOrigin)
  // Garden front and its projecting end bays, including the open archway
  // between the end wall of the mill and the base of the stair tower.
  f.box(39.11, -18.125, 0, 73.1, 36.25, 20.94, red, BRICK, 73.1, 36.25, zinc)
  f.box(37.54, -0.67, 0, 68.17, 3.796, 20.96, red, BRICK)
  millWall(f.shift(37.54, 1.234), 68.17, 20, 20.96, 5)
  millWall(f.shift(1.876, 0), 3.75, 1, 20.94, 5)
  f.box(75.588, -3.102, 0, 8.19, 10.935, 21.05, clay, BRICK)
  millWall(f.shift(75.588, 2.37), 8.19, 2, 21.05, 5)
  f.box(82.42, -4.224, 7.34, 5.59, 8.43, 13.849, red, BRICK)
  millWall(f.shift(82.42, 0), 5.59, 2, 21.189, 3, 7.34)
  // The red steel canopy runs along the setback above the last five bays.
  for (let j = 0; j <= 5; j++) {
    const x = 57.44 + 4.37 * j
    f.box(x, -0.25, 20.964, 0.125, 0.151, 2.184, iron)
    beam(f, [x, 21.044, -0.25], [x, 22.926, -3.06], 0.116, iron)
    if (j < 5) {
      f.box(x + 2.185, -1.91, 22.966, 4.342, 3.672, 0.173, 0x9f2a22)
      f.box(x + 2.185, -0.092, 22.72, 4.36, 0.096, 0.395, 0xa93127)
    }
  }
  f.box(82.39, -4.21, 21.19, 5.483, 8.46, 6.384, red, BRICK)
  f.box(82.39, -4.21, 27.574, 5.638, 8.621, 6.14, slate, SLATE, 3.644, 5.278)
  const upper = f.shift(82.39, 0.024)
  for (const y of [21.48, 22.92, 27.319]) upper.box(0, 0.114, y, 5.728, 0.257, 0.159, sand)
  for (const x of [-1.178, 1.178]) {
    upper.face(x, 0.047, 21.636, 0.584, 0.726, blue, PANE)
    archHead(upper, x, 0.068, 22.362, 0.292, 0.25, 0.085, sand, blue)
  }
  upper.face(0, 0.072, 24.149, 0.594, 1.927, blue, PANE)
  archHead(upper, 0, 0.082, 26.076, 0.297, 0.303, 0.149, sand, blue)
  for (const s of sides) upper.box(s * 0.375, 0.118, 24.137, 0.134, 0.206, 1.973, sand)
  for (let i = -2; i <= 2; i++) upper.box(i * 1.144, 0.134, 27.551, 0.534, 0.443, 0.731, clay, BRICK)
  f.box(82.421, -4.1, 7.19, 5.52, 8.741, 0.189, iron)
  for (let i = 0; i < 4; i++) f.box(82.41, -0.908 - 2 * i, 7.142, 2.956, 0.083, 0.063, 0xffe9b8)
  const tower = f.shift(88.819, -3.714)
  donjon(tower, 7.57, 8.756, 28.6, 37.9, true)
  millWall(tower.shift(0, 4.398), 7.517, 2, 18.964, 4)
  donjon(f.shift(87.74, -13.152), 9.165, 10.115, 27.93, 34.28, false)
  f.box(89.347, -26.857, 0, 13.99, 18.394, 8.31, red, BRICK)
  millWall(f.shift(96.354, -26.857, -half), 18.396, 5, 8.31, 2)
  const wing = f.shift(89.347, -36.065, Math.PI)
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.638
    wing.face(x, 0.058, 0.241, 2.192, 7.333, burnt)
    sash(wing, x, 0.099, 0.482, 1.878, 6.823, blue, iron, 3, 5)
    wing.box(x, 0.115, 7.521, 2.318, 0.298, 0.117, sand)
  }
  dentils(wing, 13.98, 8.17)
  for (const [x, z, w, d, y] of [
    [39.11, -18.125, 73.11, 36.26, 20.969],
    [75.588, -3.102, 8.212, 10.945, 21.067],
    [89.347, -26.857, 14.064, 18.431, 8.335],
    [82.42, -4.224, 5.62, 8.54, 21.208],
  ]) {
    tile(f, x, z, y, w, d, 0x55575b, ZINC)
  }
  millWall(f.shift(87.74, -18.236, Math.PI), 9.14, 3, 20.55, 3, 8.31)
  millWall(f.shift(2.54, -18.103, half), 36.22, 10, 20.96, 5)
  millWall(f.shift(75.673, -22.4, -half), 27.65, 8, 20.94, 5)
  millWall(f.shift(66.71, -36.278, Math.PI), 17.825, 5, 20.94, 5)
  millWall(f.shift(39.551, -36.277, Math.PI), 36.39, 10, 20.94, 5)
  f.box(28, -18.53, 20.964, 43.39, 29.722, 2.19, 0x525357, ZINC)
  for (let j = -2; j <= 2; j++) {
    f.box(27.54, -18.416 + j * 5.69, 23.16, 41.46, 5.551, 0.617, 0xbcc2c3, 0, 41.46, 3.14)
  }
  for (let i = 0; i < 18; i++) f.box(6.913 + 2.42 * i, -18.7, 23.776, 0.053, 28.443, 0.068, stone)
  f.box(57.226, -18.22, 20.964, 13.429, 28.229, 1.089, iron)
  for (let i = 0; i < 9; i++) f.box(52.1 + i * 1.34, -19, 22.055, 0.715, 24.07, 0.517, zinc)
}

// A glazed atrium links Le Blan and Lafont. Its transverse trusses are
// visible from the entrance square through the end screen.
export function lafont(b) {
  const f = new Frame(b, ...millOrigin)
  f.box(36.34, -105.08, 0, 66.48, 40.423, 16.51, red, BRICK, 66.48, 40.423, zinc)
  tile(f, 36.34, -105.08, 16.533, 66.49, 40.43, zinc, ZINC)
  millWall(f.shift(36.34, -125.295, Math.PI), 66.48, 18, 16.51, 4)
  millWall(f.shift(69.592, -105.08, -half), 40.412, 11, 16.51, 4)
  millWall(f.shift(58.312, -84.843), 22.498, 6, 16.51, 4)
  millWall(f.shift(3.095, -105.08, half), 40.409, 11, 16.51, 4)
  for (const x of [10.344, 61.92]) {
    f.box(x, -124.75, 0, 6.316, 7.682, 17.75, red, BRICK)
    millWall(f.shift(x, -128.61, Math.PI), 6.29, 2, 17.75, 4)
  }
  for (let i = 0; i < 9; i++) {
    f.box(36, -122.32 + i * 4.24, 16.566, 45.12, 3.999, 0.754, i % 2 ? 0x7a7471 : 0x53595e, ZINC, 45.12, 1.11)
  }
  f.box(14, -60.68, 0, 22.29, 48.762, 17.23, red, BRICK, 22.29, 48.762, zinc)
  tile(f, 14, -60.68, 17.25, 22.31, 48.78, zinc, ZINC)
  millWall(f.shift(2.844, -60.65, half), 48.71, 12, 17.23, 4)
  for (const z of [-82.41, -38.278]) {
    f.box(41.486, z, 0, 32.771, 5.325, 16.323, red, BRICK)
    tile(f, 41.486, z, 16.351, 32.79, 5.341, zinc, ZINC)
    millWall(f.shift(57.913, z, -half), 5.307, 2, 16.33, 4)
  }
  f.box(52.128, -63.517, 0, 11.562, 33.14, 14.54, red, BRICK)
  const lobby = f.shift(58.039, -63.53, -half)
  lobby.face(0, 0, 0.036, 32.971, 14.331, 0x495765, PANE)
  for (let i = -5; i <= 5; i++) lobby.box(i * 2.957, 0.22, 0, 0.121, 0.613, 14.65, iron)
  for (let i = 0; i < 4; i++) lobby.box(0, 0.269, 3.27 + i * 3.368, 33.27, 0.46, 0.168, iron)
  for (const s of sides) {
    const g = lobby.shift(s * 13, 0)
    g.box(0, 0.684, 0.01, 6.81, 1.585, 16.227, red, BRICK)
    for (let j = -1; j <= 1; j++) {
      const x = j * 1.972
      g.face(x, 1.497, 0.11, 1.542, 7.175, iron)
      sash(g, x, 1.533, 0.291, 1.219, 6.849, blue, iron, 2, 6)
      archHead(g, x, 1.496, 7.279, 0.775, 0.934, 0.213, clay, blue, 0.249)
    }
    millWall(g.shift(0, 1.487), 6.796, 2, 16.229, 2, 8.535)
    g.box(s * 3.71, 1, 0, 1.447, 1.882, 17.52, red, BRICK)
    dentils(g.shift(s * 3.71, 1.96), 1.42, 16.56)
  }
  lobby.box(0, 2.066, 4.236, 16.38, 4.46, 0.254, iron)
  for (let i = -1; i <= 1; i++) sash(lobby, i * 3.42, 0.614, 0.17, 3.266, 3.47, blue, iron, 2, 2)
  fascia(lobby, 'euratech', 0, 0.824, 4.78, 14.91, 1.41)
  f.box(35.816, -59.839, 15.312, 21.511, 39.977, 4.693, 0x47535c, PANE)
  for (let j = -6; j <= 6; j++) {
    const z = -59.88 + j * 3.202
    for (let s of sides) beam(f, [35.81, 21.72, z], [35.81 + s * 11.18, 19.927, z], 0.148, stone)
    f.box(35.86, z, 20.012, 21.64, 0.137, 0.145, zinc)
    f.box(46.657, z, 14.54, 0.236, 0.222, 5.683, iron)
  }
  for (let s of sides) {
    const p = (x, z) => f.p(35.81 + s * x, 21.67 - x * 0.164, z)
    b.quad(p(0, -79.814), p(10.79, -79.814), p(10.79, -39.94), p(0, -39.94), 0x8b9aa1, PANE)
    for (let i = 1; i <= 7; i++)
      f.box(35.81 + s * 1.493 * i, -59.86, 21.736 - 0.245 * i, 0.062, 40.076, 0.055, zinc)
  }
}

function parvis(f) {
  const random = rng(440)
  tile(f, 82.84, -84.33, 0.109, 51.51, 89.92, 0xc6bcaf, FLAGS)
  tile(f, 98.61, -14.625, 0.112, 18.39, 46.92, 0xc6bcaf, FLAGS)
  for (let i = -5; i <= 5; i++) {
    const x = 92.71 + i * 2.62
    tile(f, x, -83.62, 0.123, 0.098, 89.85, 0x716863)
  }
  for (let i = 0; i < 19; i++) tile(f, 91, -126.7 + 4.773 * i, 0.121, 31.78, 0.088, 0x968773)
  for (let x of [85.37, 87.03]) {
    for (const z of [-95.62, -50.65]) tile(f, x, z, 0.145, 0.163, z < -70 ? 58.793 : 18.379, iron)
  }
  for (let i = 0; i < 9; i++) {
    const z = -120.122 + i * 9.34
    if (Math.abs(z + 63) < 8) continue
    tile(f, 104.3, z, 0.155, 3.52, 4.83, 0x756547, SOIL)
    tree(f, 104.3, z, 6.69 + random() * 3.44, random)
    if (i % 2 === 0) {
      const g = f.shift(99.93, z, half)
      g.box(0, 0, 0.121, 4.23, 0.838, 0.462, bronze)
      for (let j = -3; j <= 3; j++) g.box(0, j * 0.113, 0.581, 4.24, 0.084, 0.072, 0xaa7754)
    }
    for (let j = 0; j < 4; j++) {
      const g = f.shift(81.738, z + j * 1.27)
      for (const s of sides) g.round(s * 0.468, 0, 0.116, 0.039, 0.811, bronze, 0.039, 6)
      g.box(0, 0, 0.89, 0.987, 0.069, 0.072, bronze)
    }
  }
  travellers(f.shift(70.77, -68, half), 11, 31.327, 7.42, 67, 0.12, false)
  travellers(f.shift(94.32, -92, half), 14, 61.5, 7.78, 91, 0.12, false)
}

function walk(f, x, z, w, d) {
  tile(f, x, z, 0.134, w, d, 0x98846e, FLAGS)
  const vertical = d > w
  const len = Math.max(d, w),
    n = Math.round(len / 1.469)
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) / n - 0.5) * len
    tile(
      f,
      x + (vertical ? 0 : s),
      z + (vertical ? s : 0),
      0.147,
      vertical ? w : len / n - 0.043,
      vertical ? len / n - 0.043 : d,
      i % 4 ? 0xc1b5a0 : 0xb8aa92,
      FLAGS,
    )
  }
}
export function jardin(b) {
  const f = new Frame(b, ...millOrigin),
    random = rng(9753)
  parvis(f)
  tile(f, 48, 4, 0.116, 115.34, 20.31, 0xb7a89a, FLAGS)
  for (let k = 0; k < 31; k++) tile(f, 2 + k * 3.14, 6.121, 0.12, 0.075, 7.127, stone)
  tile(f, 52.113, 47.445, 0.076, 100.233, 66.241, 0x839058, MEADOW)
  tile(f, 52, 126.484, 0.047, 100.604, 92.12, 0x66754b, MEADOW)
  tile(f, -2.81, 97.89, 0.08, 7.6, 168.78, 0xbeb3a2, FLAGS)
  tile(f, 100, 95.07, 0.081, 4.86, 164.18, 0xbeb3a2, FLAGS)
  walk(f, 48, 80.965, 98.351, 3.98)
  walk(f, 37.51, 96.256, 2.23, 163.51)
  walk(f, 79.04, 92.756, 1.79, 157.12)
  walk(f, 52.09, 127.09, 1.794, 88.292)
  walk(f, 67.298, 127.09, 1.572, 88.292)
  walk(f, 16.964, 122.74, 38.47, 2.411)
  // Shallow reed beds are separated by narrow boardwalks and a stone terrace.
  for (const [x, w] of [
    [8.94, 11.68],
    [24.94, 19.496],
    [44.627, 12.39],
    [59.75, 12.82],
    [72.82, 9.27],
    [88.99, 17.225],
  ]) {
    const z0 = x < 35 ? 124 : 83.17,
      z1 = 171.38 - x * 0.081
    const mid = (z1 + z0) * 0.5,
      len = z1 - z0
    f.box(x, mid, 0.052, w + 0.18, len + 0.28, 0.044, 0x6c6655)
    tile(f, x, mid, 0.099, w - 0.11, len - 0.22, 0x375349, WATER)
    for (let j = 0; j < Math.floor(w * len * 0.104); j++) {
      const offset = random() - 0.5
      const a = x + offset * (w - 0.763),
        d = mid + (random() - 0.5) * (len - 1.16)
      if (Math.abs(offset) < 0.214 && Math.sin(d * 0.164 + x) > 0.046) continue
      const col = tint(j % 3 ? 0x6a7837 : 0x908542, 0.77 + random() * 0.465)
      f.round(a, d, 0.084, 0.483 + random() * 0.74, 0.14 + random() * 0.51, col, 0.34, 5)
      for (let k = 0; k < 2; k++) {
        const u = a + random() - 0.5,
          v = d + random() - 0.5
        b.tri(
          f.p(u - 0.092, 0.135, v),
          f.p(u + 0.081, 0.135, v),
          f.p(u + 0.18, 0.658 + random() * 0.571, v + 0.17),
          col,
        )
      }
    }
  }
  for (const [x, z] of [
    [28, 144],
    [59.5, 134.11],
    [71.34, 147],
  ]) {
    f.box(x, z, 0.118, 8.281, 6.412, 0.174, bronze)
    for (let j = -12; j <= 12; j++) tile(f, x + j * 0.329, z, 0.302, 0.31, 6.41, 0x965f46)
    bench(f.shift(x, z - 2.384))
  }
  tile(f, 16.54, 102.84, 0.128, 29.332, 33.328, 0x77814a, MEADOW)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      tile(f, 16.6 + i * 8.118, 103.12 + j * 8.43, 0.163, 7.87, 8.17, 0xb4ad9f, FLAGS)
  for (const x of [-4.93, 94.42]) {
    for (let j = 0; j < 16; j++) {
      const z = 19 + j * 9.45
      if (Math.abs(z - 81) < 5) continue
      tree(f, x, z, 5.48 + random() * 4.06, random)
      if (j % 3 === 1) bench(f.shift(x + (x < 0 ? 2.53 : -2.56), z, x < 0 ? -half : half))
    }
  }
  // A raised strip keeps the trees and their roots above the basins.
  tile(f, 63.06, 113.54, 0.182, 51.09, 6.93, 0x707e44, MEADOW)
  for (let i = 0; i < 8; i++)
    tree(f, 41 + i * 6.325, 111.42 + random() * 4.13, 5.59 + random() * 4.68, random)
  for (const [x, w] of [
    [18.7, 34.7],
    [57.98, 37.42],
    [86.82, 12.84],
  ]) {
    tile(f, x, 85.46, 0.162, w, 4.09, 0x848342, SOIL)
    for (let i = 0; i < 9 * w; i++) {
      const a = x + (random() - 0.5) * w,
        d = 85.46 + (random() - 0.5) * 3.84
      const colour = tint(i % 3 ? 0x9a8b47 : 0x85803c, 0.86 + random() * 0.41)
      for (const s of sides)
        b.tri(
          f.p(a - 0.182, 0.17, d),
          f.p(a + 0.183, 0.17, d + 0.182),
          f.p(a + s * 0.35, 0.625 + random() * 0.48, d + 0.27),
          colour,
        )
    }
  }
  travellers(f.shift(37.52, 54, half), 6, 43, 1.35, 32, 0.145, false)
  travellers(f.shift(53, 81), 8, 73, 1.85, 342, 0.135, false)
}
