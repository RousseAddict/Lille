import { Frame, beam, BRICK, LIMESTONE, SLATE, ZINC, FLAGS, SOIL, SETTS, GRANITE, rng } from './geometry.js'
import { sash, archHead, segmentalCornice } from './stonework.js'
import { garland, lily } from './carving.js'
import { dormer } from './downtown.js'
import { tile } from './paving.js'
import { tree, bench } from './promenades.js'

const brick = 0xaa6753,
  cream = 0xded3bc,
  pale = 0xefe6ce,
  stone = 0xb7a189,
  iron = 0x373d3e,
  slate = 0x686d75,
  glass = 0x45505a,
  sides = [-1, 1],
  pi = Math.PI

function range(f, w, d, h, n, rise) {
  f.box(0, -d / 2, 0, w, d, h, brick, BRICK)
  f.box(0, -d / 2, h - 0.03, w + 0.27, d + 0.42, rise, slate, SLATE, w - d * 0.53, 0.28)
  f.box(0, -d / 2, h + rise - 0.11, w - d * 0.52, 0.39, 0.162, iron, ZINC)
  for (let s of sides) {
    const g = f.shift(0, s === 1 ? 0 : -d, s === 1 ? 0 : pi)
    g.box(0, 0.023, 0.105, w, 0.24, 0.514, stone, LIMESTONE)
    for (let y of [h / 2 - 0.28, h - 0.47, h - 0.22]) g.box(0, 0.08, y, w + 0.093, 0.461, 0.174, cream)
    for (let j = 0; j < n; j++) {
      const dx = w / n,
        x = (j + 0.5 - n / 2) * dx
      for (let k = 0; k < 2; k++) {
        const y = (h * k) / 2 + 0.521,
          bw = dx * 0.495,
          bh = h * 0.352,
          door = j === 1 && k === 0
        g.box(x, 0.081, y - 0.11, bw + 0.297, 0.181, bh + 0.251, cream)
        if (door) {
          g.face(x, 0.194, 0.17, bw, bh + 0.346, 0x55372a)
          archHead(g, x, 0.179, y + bh, bw / 2, 0.6, 0.17, pale, iron, 0.152, 11)
        } else {
          sash(g, x, 0.181, y, bw, bh, glass, pale, 3, 5)
          for (let t of sides) {
            g.box(x + t * bw * 0.73, 0.139, y, bw * 0.388, 0.141, bh, cream)
            for (let q of [0.14, 0.84]) g.face(x + t * bw * 0.73, 0.227, y + bh * q, bw * 0.328, 0.054, stone)
          }
        }
        g.box(x, 0.123, y + bh, bw + 0.377, 0.293, 0.128, pale)
      }
      if (j % 2 === 1 && j < n - 1) dormer(g.shift(x, -0.76), 0, h + 0.11, 1.31, false)
    }
    const end = f.shift((s * w) / 2, -d / 2, (-s * pi) / 2)
    for (let y of [h / 2 - 0.28, h - 0.221]) end.box(0, 0.01, y, d, 0.41, 0.174, cream)
    for (let j = 0; j < 7; j++) end.box(-d / 2 + 0.317, 0.027, (j * h) / 7, 0.637, 0.149, 0.278, stone)
  }
}

function front(f) {
  // Two orders of pilasters with blind niches on the upper level.
  f.box(0, -6.72, 0, 11.14, 13.54, 11.37, cream, LIMESTONE)
  f.box(0, -6.72, 11.33, 11.21, 13.68, 4.06, slate, SLATE, 1.74, 9.73)
  f.round(0, -13.17, 0, 5.03, 10.61, brick, 5.03, 8, BRICK)
  f.round(0, -13.17, 10.61, 5.21, 3.96, slate, 0.487, 8, SLATE)
  f.box(0, 0.174, 0, 11.32, 0.734, 12.77, cream, LIMESTONE)
  for (let k = 0; k < 2; k++) {
    const y = k === 0 ? 0.388 : 5.78,
      h = k === 0 ? 4.72 : 6.04
    for (let x of [-4.98, -2.31, 2.31, 4.98]) {
      f.box(x, 0.722, y, 0.57, 0.682, h, pale, LIMESTONE)
      for (let t of [0, 0.22, h - 0.46, h - 0.24]) f.box(x, 0.74, y + t, 0.94, 0.922, 0.226, stone)
      for (let s of sides) garland(f, x + s * 0.276, 1.2, y + h - 0.7, 0.342, 0.461, cream)
    }
    for (let j of [-1, 0, 1]) {
      const x = j * 3.599,
        w = j === 0 ? (k === 0 ? 2.27 : 2.83) : 1.253
      const foot = j === 0 && !k ? 0.168 : y + 0.512,
        spring = y + h - 1.6
      const fill = j && k ? stone : iron
      f.box(x, 0.584, foot - 0.093, w + 0.349, 0.292, spring - foot + 0.12, pale)
      f.face(x, 0.741, foot, w, spring - foot, fill)
      if (k === 0 && !j) {
        for (let i = -5; i <= 5; i++) f.box(x + 0.208 * i, 0.77, 0.155, 0.169, 0.09, spring - 0.17, 0x48392e)
        for (let s of sides) f.box(s * 0.142, 0.873, 1.149, 0.052, 0.08, 0.542, stone)
      } else if (!j || !k) sash(f, x, 0.779, foot, w, spring - foot, iron, grey, 4, 6)
      archHead(f, x, 0.748, spring, w / 2, w / 2, 0.181, cream, fill, 0.201, 15)
      if (k && j)
        for (let i = -3; i <= 3; i++)
          beam(
            f,
            [x, spring - 0.03, 0.788],
            [x + 0.47 * Math.sin(i * 0.399), spring + 0.465 * Math.cos(i * 0.399), 0.79],
            0.06,
            cream,
          )
      f.box(x, 0.766, foot - 0.135, w + 0.421, 0.42, 0.143, cream)
    }
  }
  for (let y of [0.106, 5.03, 5.42, 11.89, 12.33]) {
    f.box(0, 0.705, y, 11.44, 1.16, 0.179, stone)
    f.box(0, 0.715, y + 0.175, 11.65, 1.34, 0.175, pale)
  }
  f.box(0, 0.16, 12.59, 5.27, 1.49, 3.93, cream, LIMESTONE)
  for (let s of sides) {
    segmentalCornice(f, s * 3.553, 1.24, 12.81, 0.76, 4.51, 0.237, stone, 0.58, cream)
    f.box(s * 2.16, 1.05, 13.25, 0.51, 0.572, 3.11, pale)
    beam(f, [s * 2.43, 15.32, 1.081], [s * 4.08, 13.86, 1.081], 0.37, cream, 0.54)
    garland(f, s * 1.21, 1.23, 13.35, 1.12, 2.56, stone)
  }
  f.box(0, 0.933, 13.58, 1.44, 0.338, 1.98, 0xb18341)
  lily(f, 0, 14.57, 1.192, 0.874, pale)
  f.box(0, 0.514, 16.35, 5.68, 1.72, 0.34, stone)
  segmentalCornice(f, 0, 1.33, 16.71, 1.134, 5.6, 0.247, cream, 0.514, stone)
  const turret = f.shift(0, -2.11)
  turret.round(0, 0, 14.82, 1.207, 4.54, iron, 1.109, 8)
  for (let j = 0; j < 8; j++) {
    const g = turret.shift(0, 0, ((j + 0.5) * pi) / 4)
    g.box(0.439, 1.073, 16.02, 0.136, 0.163, 3.411, slate)
    for (let i = 0; i < 6; i++) g.face(0, 1.097, 17.06 + i * 0.34, 0.739, 0.082, grey)
  }
  turret.round(0, 0, 19.37, 1.388, 2.23, slate, 0.061, 8, SLATE)
  for (let j = 0; j < 3; j++) f.box(0, 1.63, 0.05 + j * 0.142, 4.69 - j * 0.22, 2.24 - j * 0.46, 0.143, stone)
}
const grey = 0x848583

export function reduit(b) {
  const f = new Frame(b, 566.94, 855.75, pi - 0.277),
    random = rng(585)
  range(f.shift(19.34, 0), 27.49, 8.02, 8.8, 5, 5.47)
  range(f.shift(12.1, -5.15), 13.12, 8.11, 8.78, 3, 5.46)
  range(f.shift(-16.81, 0), 22.63, 13.14, 8.8, 5, 5.47)
  range(f.shift(-33, -0.08), 11.1, 5.8, 8.64, 2, 3.39)
  range(f.shift(-45.07, 10.15), 28.28, 10.21, 8.8, 6, 4.18)
  range(f.shift(-15.87, 18.75, -pi / 2), 20.41, 10.29, 7, 5, 3.45)
  front(f)
  tile(f, 13.5, 13, 0.045, 62.1, 29.7, 0x8d9962, SOIL)
  tile(f, 6, 14, 0.132, 43.36, 29.64, 0xb9ab90, SETTS)
  const garden = f.shift(0, 10.72)
  garden.round(0, 0, 0.134, 6.38, 0.21, grey, 6.38, 56, GRANITE)
  garden.round(0, 0, 0.344, 6.19, 0.05, 0x70803b, 6.19, 56, SOIL)
  for (let i = 0; i < 4; i++) {
    const g = garden.shift(0, 0, (i * pi) / 2)
    g.box(0, 3.21, 0.384, 0.682, 5.16, 0.428, 0x485925, 0, 0.56, 5.13)
    g.round(3.22, 3.22, 0.381, 0.77, 2.27, 0x344d20, 0.063, 10)
  }
  garden.round(0, 0, 0.39, 0.437, 0.533, cream, 0.368, 14)
  garden.round(0, 0, 0.921, 0.071, 14.34, 0xb1b7bb, 0.033, 8)
  garden.round(0, 0, 15.23, 0.082, 0.19, 0xc6a253, 0.048, 7)
  for (let s of sides) {
    bench(garden.shift(8.21 * s, -3.18))
    for (let k = 0; k < 4; k++) tree(garden, 10.83 * s, 4.4 * k - 5.66, 5.17 + random() * 2.84, random)
  }
  // Low stone fence and piers either side of the garden entrance.
  for (let s of sides) {
    f.box(s * 7.56, 28.31, 0.13, 10.82, 0.56, 0.578, stone, LIMESTONE)
    for (let j = 0; j < 52; j++) f.face(s * (2.34 + j * 0.202), 28.36, 0.7, 0.057, 1.77, iron)
    for (let y of [0.92, 2.19]) f.box(s * 7.56, 28.36, y, 10.82, 0.067, 0.094, iron)
    f.box(s * 2.23, 28.31, 0.112, 0.741, 0.8, 2.59, cream, LIMESTONE)
    f.box(s * 2.23, 28.31, 2.701, 0.961, 0.978, 0.25, stone)
  }
}
