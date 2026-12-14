import { Frame, beam, LIMESTONE, SLATE, SETTS, FLAGS, SOIL, ZINC, tint } from './geometry.js'
import { archHead, sash } from './stonework.js'
import { well, gateFrame } from './vollant.js'
import { effigy, garland, lily } from './carving.js'
import { lamp, travellers } from './street.js'
import { bench } from './promenades.js'

const pi = Math.PI,
  sides = [-1, 1],
  ivory = 0xe2d5bd,
  cream = 0xece1cb,
  stone = 0xd1bea1,
  carving = 0xc8b18c,
  shadow = 0x8a7d69,
  iron = 0x373f40,
  slate = 0x545b69,
  gold = 0xe2b459

// A vault includes the whole intrados, from one impost to the other.
// The two radii can differ, as on the great flared opening to the south.
function vault(f, w, z, d, front, back, spring, top, steps = 25) {
  const p = (a, t, r, h = 0) => f.p(r * Math.cos(a), spring + r * Math.sin(a) + h, t)
  for (let i = 0; i < steps; i++) {
    const a = (pi * i) / steps,
      c = (pi * (i + 1)) / steps
    f.b.quad(
      p(a, z, front),
      p(c, z, front),
      p(c, z - d, back),
      p(a, z - d, back),
      tint(cream, i % 2 ? 0.88 : 0.97),
      LIMESTONE,
      0,
      0,
      0.081,
      d / 4,
    )
    for (let [t, r] of [
      [z, front],
      [z - d, back],
    ]) {
      const up = (a) => f.p(r * Math.cos(a), top, t)
      f.b.quad(
        p(a, t, r),
        p(c, t, r),
        up(c),
        up(a),
        ivory,
        LIMESTONE,
        i * 0.112,
        0,
        0.112,
        (top - spring) / 5,
      )
    }
  }
  for (let side of sides) {
    const face = (x, y, t) => f.p(side * x, y, t)
    f.b.quad(
      face(front, 0, z),
      face(back, 0, z - d),
      face(back, spring, z - d),
      face(front, spring, z),
      stone,
      LIMESTONE,
      0,
      0,
      d / 4,
      spring / 5,
    )
    for (let [t, r] of [
      [z, front],
      [z - d, back],
    ]) {
      f.face((side * (w / 2 + r)) / 2, t, 0, w / 2 - r, top, ivory, LIMESTONE, 0, 0, (w / 2 - r) / 5, top / 5)
    }
    f.b.quad(
      face(w / 2, 0, z),
      face(w / 2, 0, z - d),
      face(w / 2, top, z - d),
      face(w / 2, top, z),
      stone,
      LIMESTONE,
      0,
      0,
      d / 5,
      top / 5,
    )
  }
  f.slab(0, z - d / 2, top, w, d, stone)
}

function crest(f, y, z, r, col) {
  const pt = (angle, size, d) => f.p(Math.cos(angle) * size * r, y + Math.sin(angle) * size * r * 1.23, z + d)
  for (let i = 0; i < 24; i++) {
    const a = (i * pi) / 12,
      b = a + pi / 12
    f.b.tri(pt(a, 0.91, 0.17), pt(b, 0.91, 0.17), f.p(0, y, z + 0.23), col)
    f.b.quad(pt(a, 1.18, 0), pt(b, 1.18, 0), pt(b, 0.91, 0.21), pt(a, 0.91, 0.21), i % 2 ? gold : carving)
  }
  for (let s of sides) {
    garland(f, s * r * 1.36, z, y - 1.1 * r, r * 0.76, 2.32 * r, carving)
  }
  if (col === 0x284880) {
    for (let s of sides) lily(f, s * r * 0.367, y + 0.356 * r, z + 0.264, r * 0.426, gold)
    lily(f, 0, y - 0.437 * r, z + 0.264, r * 0.452, gold)
  } else lily(f, 0, y, z + 0.267, r * 0.88, col === 0x8a2c26 ? cream : gold)
  for (let i = -3; i <= 3; i++)
    f.box(
      r * i * 0.26,
      z + 0.112,
      y + 1.17 * r,
      r * 0.19,
      0.23,
      r * (0.59 - 0.07 * Math.abs(i)),
      gold,
      0,
      r * 0.079,
      0.116,
    )
}

function cornice(f, x, z, y, w, d) {
  for (let i = 0; i < 3; i++)
    f.box(x, z, y + 0.224 * i, w + 0.36 * i, d + 0.304 * i, 0.226, i === 1 ? stone : cream)
  const n = Math.round(w / 0.84)
  for (let i = 0; i < n; i++)
    f.box(x + w * ((i + 0.5) / n - 0.5), z + d / 2, y - 0.261, 0.32, 0.45, 0.29, stone)
}

function south(f) {
  vault(f, 11.25, 5.26, 3.92, 3.81, 2.16, 10.87, 18.16, 39)
  archHead(f, 0, 5.27, 10.87, 3.81, 3.81, 1.59, cream, null, 0.13, 39)
  for (let s of sides) {
    for (let i = 0; i < 22; i++) {
      const y = 0.11 + i * 0.488,
        r = i < 6 ? 1.92 : 1.73
      f.box(s * (3.81 + r / 2), 5.29, y, r, 0.39, 0.465, i % 2 ? ivory : cream)
    }
    f.box(s * 4.88, 5.4, 3.01, 2.18, 0.57, 0.206, stone)
    garland(f, s * 4.09, 5.412, 15.97, 1.41, 1.88, carving)
  }
  // Heraldic panels on the recessed wall, visibly above the open passage.
  f.box(0, 1.49, 5.01, 3.93, 0.425, 5.71, carving, LIMESTONE)
  f.box(0, 1.77, 5.38, 3.29, 0.21, 1.07, stone)
  for (let y of [5.17, 6.53, 9.26]) f.box(0, 1.87, y, 4.11, 0.55, 0.218, cream)
  crest(f, 7.92, 1.775, 0.841, 0x8a2c26)
  crest(f, 10.92, 1.87, 1.04, 0x284880)
  archHead(f, 0, 1.42, 10.79, 1.91, 1.93, 0.194, ivory, carving)
  for (let s of sides) {
    const g = f.shift(s * 9.45, 0)
    // Two freestanding Doric columns framing the statue and relief panel.
    for (let t of sides) {
      const x = t * 2.02
      g.box(x, 5.14, 2.96, 1.58, 1.67, 0.44, stone)
      g.round(x, 5.18, 3.4, 0.814, 0.32, cream, 0.673, 16)
      g.round(x, 5.18, 3.71, 0.671, 9.07, ivory, 0.573, 20, LIMESTONE)
      g.round(x, 5.18, 12.76, 0.61, 0.53, stone, 0.84, 20)
      g.box(x, 5.18, 13.28, 1.71, 1.57, 0.32, cream)
    }
    g.box(0, 4.495, 3.13, 2.29, 0.246, 10.08, 0xba9d78, LIMESTONE)
    for (let t of sides) g.box(t * 1.19, 4.67, 3.14, 0.161, 0.24, 10.11, cream)
    garland(g, 0, 4.74, 6.91, 1.98, 5.99, 0xe0c391)
    g.round(0, 5.12, 3.11, 0.93, 0.33, stone, 1.02, 13)
    effigy(g.shift(0, 5.29, 0.21 * s), 3.44, 3.79, 0xbca887, 'standing', s)
    g.box(0, 5.09, 13.54, 6.53, 1.93, 1.79, ivory, LIMESTONE)
    for (let j = -2; j <= 2; j++) {
      g.box(j * 1.31, 6.09, 13.93, 0.63, 0.22, 1.04, stone)
      for (let k = -1; k <= 1; k++) g.face(j * 1.31 + k * 0.189, 6.212, 14.05, 0.085, 0.829, shadow)
    }
    cornice(g, 0, 5.04, 15.32, 7.19, 2.36)
    g.box(0, 4.73, 15.99, 6.79, 2.88, 1.27, slate, ZINC, 4.49, 1.84)
    g.box(0, 4.73, 17.26, 4.77, 1.98, 0.339, stone)
    crest(g, 18.28, 5.49, 0.584, shadow)
    for (let t of sides)
      for (let j = 0; j < 4; j++) {
        const x = t * (0.72 + j * 0.39)
        beam(g, [x * 0.58, 17.5, 4.81], [x * 1.19, 19.57 - 0.18 * j, 4.93], 0.292, stone)
        garland(g, x, 5.12, 17.54, 0.77, 1.63 - 0.12 * j, ivory)
      }
  }
  cornice(f, 0, 4.55, 18.12, 11.62, 2.44)
}

function north(f) {
  vault(f, 11.25, 5.46, 3.12, 2.09, 1.89, 10.34, 15.77, 31)
  archHead(f, 0, 5.47, 10.34, 2.1, 2.1, 1.2, cream, null, 0.153, 31)
  for (let s of sides) {
    for (let i = 0; i < 21; i++) f.box(s * 3.75, 5.501, 0.05 + i * 0.49, 3.21, 0.27, 0.454, ivory)
    f.box(s * 3.71, 5.57, 4.93, 3.53, 0.38, 0.25, cream)
    const wing = f.shift(s * 9.41, 0)
    for (let j = -1; j <= 1; j++) {
      const g = wing.shift(j * 2.49, 0)
      vault(g, 2.49, 5.37, 3.32, 0.852, 0.852, 2.64, 4.82, 13)
      archHead(g, 0, 5.39, 2.64, 0.851, 0.851, 0.292, stone, null, 0.151, 13)
      for (let t of sides) {
        g.box(t * 1.036, 5.418, 0.16, 0.33, 0.28, 2.38, cream)
        g.box(t * 1.036, 5.51, 2.49, 0.49, 0.35, 0.202, stone)
      }
    }
    wing.face(0, 2.132, 0.07, 7.51, 4.64, 0x403c36)
    wing.box(0, 3.63, 4.79, 7.52, 3.68, 8.01, ivory, LIMESTONE)
    wing.box(0, 5.518, 4.86, 7.59, 0.55, 0.313, cream)
    wing.box(0, 5.52, 5.44, 2.39, 0.27, 4.71, stone)
    sash(wing, 0, 5.69, 5.56, 1.72, 4.27, 0x353a40, cream, 4, 6)
    for (let t of sides) {
      wing.box(t * 1.08, 5.74, 5.32, 0.263, 0.37, 4.94, cream)
      garland(wing, t * 2.41, 5.61, 5.53, 1.28, 4.71, carving)
      wing.box(t * 3.56, 5.61, 5.16, 0.58, 0.48, 6.61, stone, LIMESTONE)
    }
    for (let j = -3; j <= 3; j++) wing.box(j * 1.01, 5.58, 11.11, 0.49, 0.35, 0.77, carving)
    cornice(wing, 0, 3.84, 12.17, 7.58, 3.94)
    for (let j = -6; j <= 6; j++) wing.round(j * 0.554, 5.56, 12.84, 0.118, 0.914, ivory, 0.083, 7)
    wing.box(0, 5.56, 13.75, 7.62, 0.356, 0.159, cream)
    for (let t of sides) {
      wing.box(t * 3.32, 5.54, 12.74, 0.61, 0.72, 1.37, stone)
      wing.round(t * 3.32, 5.54, 14.11, 0.329, 0.643, ivory, 0.086, 10)
    }
    wing.box(0, 4.01, 12.87, 2.59, 2.03, 3.02, cream)
    sash(wing, 0, 5.047, 13.51, 1.51, 2.27, iron, stone, 3, 4)
    for (let t of sides) beam(wing, [t * 1.411, 15.94, 5.18], [0, 16.91, 5.18], 0.24, cream, 0.43)
    f.b.tri(wing.p(-1.3, 15.89, 5.08), wing.p(1.3, 15.89, 5.08), wing.p(0, 16.86, 5.08), stone)
  }
  // Balcony, fanlight and segmental pediment added on the city side.
  f.box(0, 2.52, 5.18, 3.43, 0.27, 3.97, stone, LIMESTONE)
  archHead(f, 0, 2.49, 9.87, 1.77, 1.65, 0.2, shadow, 0x605544)
  for (let j = 0; j <= 12; j++)
    beam(
      f,
      [0, 9.87, 2.62],
      [1.69 * Math.cos((pi * j) / 12), 9.87 + 1.61 * Math.sin((pi * j) / 12), 2.62],
      0.053,
      stone,
    )
  f.box(0, 4.41, 5.06, 4.39, 4.38, 0.412, cream)
  for (let j = -6; j <= 6; j++) f.round(j * 0.328, 6.41, 5.47, 0.091, 0.815, ivory, 0.063, 7)
  f.box(0, 6.41, 6.28, 4.32, 0.371, 0.15, cream)
  f.box(0, 3.83, 14.43, 9.49, 4.16, 1.42, stone, LIMESTONE)
  cornice(f, 0, 4.47, 15.78, 9.63, 3.17)
  for (let i = 0; i < 28; i++) {
    const p = (j, z, r = 0) =>
      f.p((5.13 + r) * Math.cos((j * pi) / 28), 16.48 + (2.64 + r) * Math.sin((j * pi) / 28), z)
    f.b.quad(p(i, 6.21), p(i + 1, 6.21), p(i + 1, 1.87), p(i, 1.87), 0x899198, ZINC, i * 0.13, 0, 0.14, 1.04)
    f.b.quad(p(i, 6.25), p(i + 1, 6.25), p(i + 1, 6.25, 0.26), p(i, 6.25, 0.26), cream)
    f.b.tri(p(i, 6.16), p(i + 1, 6.16), f.p(0, 16.42, 6.16), stone)
  }
  crest(f, 17.56, 6.21, 0.79, shadow)
  for (let s of sides)
    for (let j = 0; j < 3; j++)
      garland(f, s * (1.54 + j * 0.881), 6.21, 16.41, 1.11, 1.91 - 0.37 * j, carving)
}

function crown(f) {
  f.box(0, -0.22, 18.76, 11.95, 6.83, 0.36, stone)
  for (let j = 0; j < 3; j++)
    f.box(0, 0.31, 19.12 + 0.429 * j, 11 - j * 1.17, 4.44 - j * 0.41, 0.439, j === 1 ? ivory : stone)
  f.box(0, 0.26, 20.43, 5.81, 2.49, 1.61, stone, 0, 4.13, 1.93)
  for (let s of sides) {
    effigy(f.shift(s * 3.66, 1.47, s * 0.42), 20.019, 3.73, 0xc4b69c, 'fame', s)
    for (let j = 0; j < 5; j++) garland(f, s * (0.34 + 0.51 * j), 1.75, 20.12, 0.89, 1.92 - 0.13 * j, ivory)
  }
  crest(f, 21.21, 2.34, 1.23, shadow)
  effigy(f.shift(0.64, 1.13), 21.14, 4.26, ivory, 'victory', -1)
  crest(f.shift(0, -1.61, pi), 21.31, 0, 1.21, carving)
}

export function porteParis(b) {
  const f = gateFrame(b)
  vault(f, 11.25, 1.34, 3.68, 1.864, 1.864, 2.63, 18.77)
  for (let s of sides) {
    const wing = f.shift(s * 9.4, 0)
    wing.box(0, 1.16, 0.062, 7.56, 6.51, 13.27, ivory, LIMESTONE)
    wing.box(0, 4.98, 0.04, 7.49, 2.27, 3.02, stone, LIMESTONE)
    wing.box(0, 4.96, 3.03, 7.85, 2.73, 0.23, shadow)
    wing.box(0, 1.14, 13.26, 7.48, 6.51, 1.97, stone, LIMESTONE)
    const turret = f.shift(s * 13.23, -0.14)
    turret.round(0, 0, 0, 1.61, 12.49, stone, 1.61, 24, LIMESTONE)
    for (let h of [0.42, 3.19, 10.88, 12.44]) turret.round(0, 0, h, 1.73, 0.246, cream, 1.82, 24)
    turret.round(0, 0, 12.68, 1.78, 1.55, slate, 0.549, 24, ZINC)
    turret.round(0, 0, 14.23, 0.35, 0.771, stone, 0.061, 12)
    f.box(s * 9.41, -0.19, 12.69, 7.56, 9.79, 5.77, slate, SLATE, 4.98, 0.51)
  }
  south(f)
  north(f.shift(0, 0, pi))
  crown(f)
  surroundings(b, f)
}

function baluster(f, x, z, y) {
  f.box(x, z, y, 0.19, 0.19, 0.163, stone)
  f.round(x, z, y + 0.16, 0.087, 0.27, ivory, 0.149, 6)
  f.round(x, z, y + 0.429, 0.149, 0.312, ivory, 0.076, 6)
  f.box(x, z, y + 0.74, 0.19, 0.19, 0.14, stone)
}

function surroundings(b, f) {
  const { x, z, base, r, segments: n } = well
  const world = new Frame(b),
    g = new Frame(b, x, z, -0.337),
    step = (2 * pi) / n
  const at = (i, rad, h) => g.p(rad * Math.cos(step * i), h, rad * Math.sin(step * i))
  const band = (i, inner, outer, y, col, mat = 0) =>
    b.quad(
      at(i, inner, y),
      at(i + 1, inner, y),
      at(i + 1, outer, y),
      at(i, outer, y),
      col,
      mat,
      i / 4,
      0,
      0.25,
      (outer - inner) / 5,
    )
  // A stone sleeper under the structure and two raised access bridges.
  f.box(0, 0, base, 26.28, 11.12, 3.01, stone, LIMESTONE)
  for (let s of sides) f.round(s * 13.23, -0.14, base, 1.619, 3.02, stone, 1.619, 18, LIMESTONE)
  f.box(0, 3.53, base, 3.91, 40.13, 3.023, shadow, LIMESTONE)
  f.slab(0, 3.53, 0.191, 3.91, 40.59, ivory, SETTS)
  for (let s of sides) {
    const approach = f.shift(0, 0, s < 0 ? pi : 0),
      end = s < 0 ? 15.8 : 22.81
    for (let k of sides) {
      const length = end - 5.33
      approach.box(k * 1.93, 5.33 + length / 2, 0.17, 0.307, length, 0.189, stone)
      approach.box(k * 1.93, 5.33 + length / 2, 1.187, 0.317, length, 0.137, cream)
      const count = Math.floor(length / 0.466)
      for (let j = 0; j < count; j++) baluster(approach, k * 1.93, 5.33 + ((j + 0.5) * length) / count, 0.338)
    }
    approach.slab(0, end + 1.27, 0.094, 4.39, 3.41, ivory, FLAGS)
  }
  for (let i = 0; i < n; i++) {
    band(i, r - 0.29, 23.64, 0.045, 0xb3a294, SETTS)
    band(i, 23.58, 46.18, 0.012, 0xb8ac9c, FLAGS)
    band(i, r - 0.346, r + 0.36, 0.132, stone)
    band(i, 14.58, 14.96, base + 0.055, 0x5b6735)
    band(i, 18.67, 19.17, base + 0.047, 0x4a572d)
    const u = g.shift(0, 0, (i + 0.5) * step)
    const [a, , c] = u.p(r, 0, 0)
    const localX = (a - f.x) * f.c + (c - f.z) * f.s
    if (Math.abs(localX) < 2.65) continue
    const len = r * step + 0.032
    u.box(r, 0, 0.12, 0.471, len, 0.195, stone)
    u.box(r, 0, 1.166, 0.453, len, 0.169, ivory)
    for (let j of [-1, 0, 1]) baluster(u, r, (j * len) / 3, 0.302)
    if (i % 6 === 0) {
      u.box(r, 0, 0.133, 0.66, 0.66, 1.28, shadow)
      u.round(r, 0, 1.41, 0.32, 0.25, iron, 0.172, 10)
      u.round(r, 0, 1.66, 0.164, 0.298, iron, 0.042, 10)
    }
    // Clipped box hedges form scallops around the gravel parterre.
    let p = (t) => at(t, 16.62 + 1.15 * Math.cos((t * pi) / 2), base + 0.116)
    for (let j = 0; j < 2; j++) {
      const a = p(i + j * 0.5),
        c = p(i + j * 0.5 + 0.5)
      beam(world, a, c, 0.274, 0x53632e, 0.191)
    }
  }
  for (let s of sides) {
    for (let k = 0; k < 3; k++) {
      const e = f.shift(s * (4.23 + 2.78 * k), 11.64 - k * 0.99, -s * 0.17 * k)
      for (let j = 0; j < 22; j++) {
        const t = (j) => [
          1.42 * Math.sin((pi * j) / 11) * (1 + 0.18 * Math.cos((pi * j) / 11)),
          base + 0.14,
          (3.79 - 0.52 * k) * Math.cos((pi * j) / 11),
        ]
        beam(e, t(j), t(j + 1), 0.214, 0x516128)
      }
    }
    const benchFrame = g.shift(s * 22.32, 1, (s * pi) / 2)
    bench(benchFrame)
    lamp(g, s * 21.52, 4.87, 0.11, 4.12)
  }
  // Paved forecourt between the ring road and the tree-lined footpaths.
  world.slab(415, 792, -0.003, 89, 38, 0xbeb299, FLAGS)
  const lawn = new Frame(b, 399, 797, -0.22)
  for (let s of sides) {
    const g = lawn.shift(8 * s, 0)
    g.slab(0, 0, 0.058, 20, 19.2, 0xb9ab93, FLAGS)
    g.slab(0, 0, 0.072, 15.27, 14.63, 0x728043, SOIL)
    g.box(0, 6.99, 0.08, 14.25, 0.62, 0.53, 0x586531)
    bench(g.shift(0, -7.94, pi))
  }
  travellers(f.shift(0, 12), 4, 2.52, 9, 599, 0.203, false)
}
