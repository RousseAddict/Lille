import { Frame, beam, BRICK, LIMESTONE, GRANITE, PANE, ZINC, CURTAIN } from './geometry.js'
import { archHead, sash } from './stonework.js'
import { garland, lily } from './carving.js'
import { surface, sweep } from './deesse.js'

const stone = 0xbbaa96,
  light = 0xdaccb1,
  dark = 0x3a4246,
  concrete = 0xb7afa1,
  grey = 0x878282,
  brick = 0xb56341,
  gold = 0xcfa255,
  pi = Math.PI,
  sides = [-1, 1]

// Sarrabezolles' two elongated relief figures share one fluted corner column.
function giants(f) {
  f.round(0, 0, 0.06, 0.963, 1.03, grey, 0.956, 24, GRANITE)
  f.round(0, 0, 1.08, 0.902, 7.97, concrete, 0.87, 24)
  for (let k = 0; k < 15; k++) {
    const g = f.shift(0, 0, (k * 2 * pi) / 15)
    g.box(0, 0.884, 1.08, 0.204, 0.14, 8.03, stone)
  }
  for (let s of sides) {
    const g = f.shift(0, 0, -s * 0.65).shift(0, 0.956)
    const cord = (pts, r = concrete) => sweep(g, pts, r, 8, 0)
    const shape = (x, y, z, w, h, d, c = concrete) =>
      surface(
        g,
        11,
        7,
        (u, v) => {
          let a = 2 * pi * u,
            t = Math.sin(pi * v)
          return [x + w * t * Math.cos(a), y - h * Math.cos(pi * v), z + d * t * Math.sin(a)]
        },
        c,
        0,
      )
    for (let t of sides) {
      cord([
        [t * 0.13, 3.61, 0, 0.142],
        [t * 0.12, 2.87, 0.052, 0.136],
        [t * 0.114, 1.67, 0.039, 0.091],
        [t * 0.127, 1.361, 0.096, 0.128],
      ])
      shape(t * 0.128, 1.336, 0.135, 0.124, 0.138, 0.163)
    }
    const hem = s > 0 ? 2.06 : 3.55
    g.box(0, 0, hem, 0.688, 0.466, 4.136 - hem, stone, 0, 0.51, 0.41)
    for (let k = -2; k <= 2; k++) g.box(k * 0.124, 0.207, hem, 0.041, 0.083, 4.08 - hem, concrete)
    g.box(0, 0, 4.12, 0.51, 0.41, 1.44, concrete, 0, 0.654, 0.469)
    g.box(0, 0.029, 4.065, 0.56, 0.498, 0.12, grey)
    cord([
      [-s * 0.29, 5.481, 0.044, 0.132],
      [-s * 0.354, 4.663, 0.11, 0.134],
      [-s * 0.239, 4.123, 0.306, 0.087],
    ])
    cord([
      [s * 0.28, 5.45, 0.04, 0.152],
      [s * 0.366, 4.8, 0.136, 0.147],
      [s * 0.242, 5.32, 0.283, 0.093],
    ])
    for (let [x, y] of [
      [s * 0.24, 5.34],
      [-s * 0.24, 4.12],
    ])
      shape(x, y, 0.309, 0.099, 0.143, 0.069, light)
    for (let k = 0; k < 4; k++)
      beam(g, [-0.227, 5.38 - k * 0.119, 0.223], [0.238, 5.256 - k * 0.119, 0.245], 0.062, light)
    shape(0, 5.651, 0.081, 0.146, 0.221, 0.154)
    shape(0, 5.948, 0.151, 0.242, 0.342, 0.259, light)
    shape(0, 6.157, 0.083, 0.281, 0.23, 0.307, stone)
    for (let t of sides) {
      shape(t * 0.099, 6, 0.384, 0.069, 0.028, 0.03, grey)
      beam(g, [t * 0.19, 6.072, 0.346], [0, 6.034, 0.415], 0.044, concrete)
      shape(t * 0.226, 5.99, 0.151, 0.053, 0.144, 0.132)
    }
    shape(0.013, 5.94, 0.416, 0.051, 0.094, 0.062)
    if (s > 0) shape(0, 5.741, 0.307, 0.208, 0.253, 0.111, stone)
    else g.round(0, 0.08, 6.217, 0.298, 0.131, concrete, 0.277, 15)
  }
  lily(f, 0, 6.82, 1.01, 1.32, light)
}

function entrance(f) {
  // Return the stone reveals around the recessed ground floor at the west corner.
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * pi) / 2)
    const left = j === 0,
      right = j === 1
    const x = left ? 1.66 : right ? -1.66 : 0,
      w = left || right ? 12.04 : 15.36
    g.box(x, 6.34, 0.082, w, 2.71, 7.6, grey, GRANITE)
    g.box(0, 6.34, 7.67, 15.36, 2.71, 19.27, brick, BRICK)
    for (let y of [7.53, 10.96, 17.26, 24.96, 26.48]) g.box(0, 7.69, y, 15.59, 0.446, 0.277, light)
    for (let t of [-7.23, -4.36, -1.67, 1.67, 4.36, 7.23]) {
      let foot = (left && t < -4) || (right && t > 4) ? 7.6 : 0.17
      g.box(t, 7.78, foot, 0.592, 0.664, 27.2 - foot, concrete)
      g.box(t, 8.13, foot + 0.23, 0.152, 0.113, 26.56 - foot, light)
      if (Math.abs(t) > 4) g.box(t, 7.88, 27.18, 0.644, 0.744, 2.14, stone, 0, 0.219, 0.297)
    }
    for (let i = -2; i <= 2; i++) {
      for (let y of [8.41, 18.08, 22.06]) {
        const hh = y === 8.41 ? 1.46 : 2.128
        const x = i * 2.88
        for (let s of sides) {
          sash(g, x + s * 0.493, 7.72, y, 0.821, hh, dark, light, 2, 2)
          archHead(g, x + s * 0.493, 7.75, y + hh, 0.407, 0.348, 0.134, stone, dark, 0.096, 7)
        }
        g.box(x, 7.76, y - 0.136, 2.21, 0.362, 0.158, light)
      }
      g.box(i * 2.88, 7.734, 11.34, 2.15, 0.22, 5.52, stone)
      sash(g, i * 2.88, 7.866, 11.62, 1.74, 4.92, dark, light, 3, 5)
      if ((left && i === -2) || (right && i === 2)) {
        garland(g, i * 2.88, 8.05, 7.29, 2.71, 1.12, light)
      } else if (i || j !== 0) {
        sash(g, i * 2.88, 7.719, 1.74, 1.63, 5.54, dark, stone, 3, 6)
        for (let k = -1; k <= 1; k++) g.box(i * 2.88 + k * 0.58, 7.87, 1.56, 0.141, 0.358, 5.93, stone)
      }
    }

    if (j === 0) {
      g.box(0, 7.947, 0.19, 3.59, 0.513, 6.88, stone)
      g.face(0, 8.221, 0.23, 3.11, 5.28, 0x513827)
      for (let k = -5; k <= 5; k++) g.box(k * 0.264, 8.276, 0.224, 0.104, 0.125, 5.29, 0x79543c)
      for (let t of sides) g.box(t * 0.207, 8.414, 1.12, 0.094, 0.16, 1.17, gold)
      g.box(0, 8.2, 5.63, 3.32, 0.25, 0.879, dark)
      g.box(0, 8.47, 6.89, 4.21, 1.42, 0.215, light)
    }
  }
  f.box(0, 0, 26.89, 15.31, 15.31, 0.54, stone, ZINC)
  f.box(0, 0, 0.074, 10.1, 10.1, 7.631, dark, GRANITE)
  giants(f.shift(-7.57, 7.57, pi / 4))
}

function clockFace(f) {
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    const p = (r) => [Math.sin(a) * r, 36.15 + Math.cos(a) * r, 5.858]
    beam(f, p(1.99), p(2.46), i % 3 ? 0.129 : 0.206, light, 0.22)
  }
  for (let [a, len] of [
    [-0.91, 1.38],
    [1.27, 1.98],
  ]) {
    const pt = (r) => [r * Math.sin(a), 36.15 + r * Math.cos(a), 6.092]
    beam(f, pt(-0.358), pt(len), 0.254, dark, 0.152)
    beam(f, pt(-0.307), pt(len), 0.129, light, 0.241)
  }
  f.box(0, 6.213, 35.96, 0.37, 0.31, 0.38, gold)
}

export function beffroi(b) {
  const f = new Frame(b, 444.43, 725.39, pi / 2 - 0.76)
  entrance(f)
  f.box(0, 0, 27.36, 10.59, 10.59, 35.33, brick, BRICK)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * pi) / 2)
    for (let s of sides) {
      for (let i = 0; i < 3; i++) {
        const x = s * (3.51 + i * 0.793)
        g.box(x, 5.36, 24.84, 0.736, 0.948, 37.24, concrete)
        g.box(x, 5.88, 26.88, 0.176, 0.125, 35.23, light)
      }
      g.box(1.02 * s, 5.36, 27.51, 0.24, 0.38, 34.54, stone)
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 2.098
      for (let y of [30.4, 39.41, 48.79, 57.51]) {
        g.box(x, 5.366, y - 0.128, 0.931, 0.308, 2.37, light)
        sash(g, x, 5.549, y, 0.687, 2.071, dark, concrete, 1, 3)
      }
    }
    for (let y of [32.64, 42.14, 51.34, 60.13]) g.box(0, 5.41, y, 6.48, 0.274, 0.138, stone)
    clockFace(g)
  }
  f.box(0, 0, 61.11, 11.74, 11.74, 2.44, stone, 0, 13.04, 13.04)
  f.box(0, 0, 63.54, 13.04, 13.04, 14.98, grey)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * pi) / 2)
    g.box(0, 6.63, 61.09, 8.75, 1.22, 1.79, concrete)
    for (let i = -4; i <= 4; i++) g.box(i * 0.91, 6.97, 60.51, 0.398, 0.583, 1.117, light, 0, 0.412, 0.966)
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.038
      for (let [y, h] of [
        [64.16, 4.69],
        [70.47, 1.62],
        [73.66, 3.51],
      ]) {
        sash(g, x, 6.636, y, 1.64, h, dark, light, 3, Math.round(h))
        if (y > 73) archHead(g, x, 6.695, y + h, 0.79, 0.8, 0.217, light, dark, 0.184, 11)
      }
      g.box(x + 1.01, 6.71, 63.57, 0.36, 0.629, 15.51, stone)
      for (let k = -1; k <= 1; k++) g.box(x + k * 0.44, 6.86, 73.56, 0.113, 0.192, 1.02, concrete)
    }
    for (let s of sides) {
      g.box(s * 5.952, 6.69, 62.81, 1.04, 1.22, 16.26, stone)
      g.box(s * 5.952, 6.69, 79.06, 1.11, 1.24, 2.38, light, 0, 0.343, 0.469)
    }
    for (let y of [63.27, 69.08, 72.4, 73.16, 78.17]) g.box(0, 6.81, y, 13.77, 0.84, 0.421, light)
    for (let s of sides) beam(g, [0, 80.51, 6.99], [s * 4.957, 78.69, 6.99], 0.314, light, 0.58)
  }
  f.box(0, 0, 78.46, 13.76, 13.76, 2.82, stone, 0, 7.22, 7.22)
  f.round(0, 0, 81.27, 3.74, 7.88, brick, 3.51, 8, BRICK)
  for (let j = 0; j < 8; j++) {
    const g = f.shift(0, 0, ((j + 0.5) * pi) / 4)
    g.box(0, 3.407, 81, 0.37, 0.427, 8.16, stone)
    for (let s of sides) g.box(s * 1.32, 3.38, 81.06, 0.381, 0.57, 9.64, light)
    for (let y of [83.06, 85.97]) g.face(0.64, 3.513, y, 0.52, 1.81, grey, PANE)
    for (let y of [89.37, 93.58]) {
      const r = y < 90 ? 2.81 : 2.27
      g.face(0, r, y, 2.1, 3.29, dark, CURTAIN, 0, 0, 2, 2)
      for (let s of sides) g.box(s * r * 0.39, r, y, 0.31, 0.41, 3.64, light)
      for (let k = 0; k < 4; k++) g.face(0, r + 0.112, y + 0.32 + k * 0.432, 1.83, 0.142, stone)
    }
    beam(g, [0, 99.07, 1.532], [0, 101.71, 0.427], 0.104, dark)
  }
  for (let [y, r] of [
    [88.93, 3.88],
    [92.86, 3.31],
    [96.9, 2.81],
    [99.04, 1.73],
  ])
    f.round(0, 0, y, r, 0.523, light, r * 0.96, 8)
  f.round(0, 0, 97.41, 1.54, 1.63, 0x576571, 1.54, 12)
  f.round(0, 0, 99.52, 0.269, 2.85, grey, 0.192, 9)
  f.round(0, 0, 102.36, 0.17, 1.64, gold, 0.051, 9)
}
