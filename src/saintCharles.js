import { Frame, BRICK, SLATE, CLOCK, SETTS, PANE, beam } from './geometry.js'
import { archHead } from './stonework.js'
import { tile } from './paving.js'

const red = 0x974c38,
  russet = 0x77402f,
  brown = 0x542d20,
  pale = 0xe0d5bf,
  stone = 0xc4b8a1,
  slate = 0x414550,
  iron = 0x363439,
  sides = [-1, 1]

function lancet(g, x, y, w, h) {
  const r = w / 2
  g.face(x, 0.056, y, w, h, 0x313849, PANE)
  for (const s of sides) g.box(x + s * (r + 0.09), 0.117, y, 0.164, 0.205, h, stone)
  for (let i = -1; i <= 1; i++) g.face(x + i * w * 0.25, 0.128, y, 0.046, h, iron)
  for (let k = 1; k < 5; k++) g.face(x, 0.131, y + (h * k) / 5, w, 0.047, iron)
  archHead(g, x, 0.084, y + h, r, r, 0.184, pale, iron, 0.172, 13)
  g.box(x, 0.191, y - 0.186, w + 0.56, 0.398, 0.194, stone)
}

function portal(g) {
  g.box(0, 0.22, 0.096, 5.427, 0.497, 5.348, stone)
  g.b.tri(g.p(-2.715, 5.431, 0.476), g.p(2.715, 5.431, 0.476), g.p(0, 7.038, 0.476), stone)
  for (const s of sides) {
    g.box(s * 2.17, 0.498, 0.124, 0.604, 0.67, 5.22, pale)
    g.box(s * 2.17, 0.519, 0.174, 0.775, 0.69, 1.319, stone)
    for (const y of [1.48, 4.555, 5.15]) g.box(s * 2.17, 0.514, y, 0.872, 0.771, 0.173, pale)
    beam(g, [s * 2.91, 5.418, 0.583], [0, 7.21, 0.583], 0.26, pale, 0.724)
    beam(g, [s * 2.86, 5.605, 0.589], [0, 7.39, 0.589], 0.084, slate, 0.758)
    g.box(s * 1.54, 0.543, 0.247, 0.173, 0.289, 3.229, pale)
    g.face(s * 0.657, 0.505, 0.197, 1.301, 3.27, brown)
    for (let j = 0; j < 8; j++) g.face(s * (j + 0.498) * 0.162, 0.532, 0.235, 0.021, 3.02, iron)
    g.face(s * 0.127, 0.543, 1.38, 0.078, 0.461, stone)
  }
  for (let i = 0; i < 3; i++)
    archHead(
      g,
      0,
      0.534 + i * 0.086,
      3.456,
      1.32 + i * 0.129,
      1.32 + i * 0.129,
      0.126,
      i === 1 ? stone : pale,
      i ? null : iron,
      0.124,
    )
  for (let i = -2; i <= 2; i++)
    g.face(0.389 * i, 0.614, 3.463, 0.065, Math.sqrt(1.69 - (0.389 * i) ** 2), stone)
  g.box(0, 0.56, 7.02, 0.237, 0.276, 1.543, pale)
  g.box(0, 0.56, 7.805, 1.119, 0.276, 0.231, pale)
  // Three lights under a stone wheel.
  for (let j = -1; j <= 1; j++) lancet(g, j * 0.706, 8.61, 0.542, 2.61)
  const disc = (x, y, r, z, c) => {
    for (let i = 0; i < 24; i++) {
      const p = (k) => g.p(x + r * Math.cos((k * Math.PI) / 12), y + r * Math.sin((k * Math.PI) / 12), z)
      g.b.tri(g.p(x, y, z), p(i), p(i + 1), c)
    }
  }
  disc(0, 12.39, 1.305, 0.171, pale)
  disc(0, 12.39, 0.353, 0.194, iron)
  for (let j = 0; j < 8; j++)
    disc(0.812 * Math.sin((j * Math.PI) / 4), 12.39 + 0.812 * Math.cos((j * Math.PI) / 4), 0.293, 0.204, iron)
}

function steeple(f) {
  f.box(0, 0, 0, 5.433, 5.712, 20.828, red, BRICK)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * Math.PI) / 2).shift(0, j % 2 ? 2.733 : 2.872)
    const w = j % 2 ? 5.737 : 5.445
    if (!j) portal(g)
    for (const s of sides) {
      g.box(s * (w / 2 - 0.268), 0.094, 0.11, 0.571, 0.384, 14.62, russet, BRICK)
      g.box(s * (w / 2 - 0.274), 0.109, 5.303, 0.531, 0.407, 5.652, red, BRICK)
      for (const y of [5.44, 11.194, 14.699]) g.box(s * (w / 2 - 0.278), 0.167, y, 0.674, 0.572, 0.301, stone)
      lancet(g, s * 0.714, 16.431, 1.001, 1.981)
      for (let i = 0; i < 7; i++) g.face(s * 0.714, 0.238, 16.591 + i * 0.281, 1.05, 0.184, iron)
    }
    for (const y of [13.947, 16.012, 19.47, 20.442]) g.box(0, 0.121, y, w + 0.151, 0.429, 0.148, stone)
    g.face(0, 0.129, 14.267, 1.511, 1.511, 0xffffff, CLOCK)
    for (let i = -3; i <= 3; i++)
      archHead(g, i * 0.772, 0.171, 19.845, 0.316, 0.363, 0.113, stone, russet, 0.156, 7)
  }
  f.box(0, 0, 20.712, 6.24, 6.26, 1.818, slate, SLATE, 4.24, 4.36)
  f.box(0, 0, 22.54, 4.271, 4.371, 8.882, slate, SLATE, 0.357, 0.359)
  for (const s of sides)
    for (const d of sides) {
      f.box(s * 1.665, d * 1.668, 22.53, 0.519, 0.528, 3.91, slate, SLATE, 0.051, 0.053)
    }
  f.round(0, 0, 31.35, 0.247, 0.405, stone, 0.144, 9)
  f.round(0, 0, 31.65, 0.054, 2.53, iron, 0.036, 7)
  f.box(0, 0, 33.24, 1.322, 0.084, 0.113, iron)
}

export function saintCharles(b) {
  // The centre of the porch faces down Rue Surcouf.
  const f = new Frame(b, -2649.11, 636.827, -0.737)
  const g = f.shift(0, -4.793)
  f.box(0, -22.157, 0, 18.214, 34.726, 7.401, red, BRICK)
  f.box(0, -22.251, 7.41, 18.688, 35.107, 5.207, slate, SLATE, 0.227, 35.107)
  f.box(0, -22.21, 12.611, 0.218, 35.291, 0.14, iron)
  for (const s of sides) {
    const a = f.shift(0, -22.251, s === 1 ? 0 : Math.PI).shift(0, 17.464)
    b.tri(
      a.p(-9.16, 7.4, 0.02),
      a.p(9.16, 7.4, 0.02),
      a.p(0, 12.655, 0.02),
      red,
      BRICK,
      [0, 0],
      [3.68, 0],
      [1.84, 1.05],
    )
    for (let k of sides) {
      beam(a, [k * 9.181, 7.405, 0.11], [0, 12.63, 0.11], 0.232, pale, 0.31)
      if (s === 1) lancet(g, k * 6.062, 1.46, 1.452, 3.451)
    }
    const wall = f.shift(9.123 * s, -22.167, (-s * Math.PI) / 2)
    for (let i = -3; i <= 3; i++) {
      const x = i * 4.867
      lancet(wall, x, 1.642, 1.928, 3.737)
      wall.box(x - 2.426, 0.175, 0.073, 0.546, 0.55, 6.63, russet, BRICK)
      wall.box(x - 2.426, 0.175, 6.696, 0.606, 0.579, 0.277, stone)
    }
    for (let y of [1.197, 5.264, 7.085]) {
      wall.box(0, 0.105, y, 34.729, 0.285, 0.147, pale)
      g.box(0, 0.076, y, 18.361, 0.256, 0.148, stone)
    }
  }
  steeple(f.shift(0, -2.868))
  tile(f, 0, 1.032, 0.113, 14.361, 6.484, 0xae9f8a, SETTS)
  for (let j = 0; j < 3; j++)
    f.box(0, 1.069 - j * 0.274, 0.123 + j * 0.093, 5.7 - j * 0.292, 0.657, 0.097, stone)
}
