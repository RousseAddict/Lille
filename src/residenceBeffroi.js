import { BRICK, LIMESTONE, ZINC, PANE, tint } from './geometry.js'
import { street } from './downtown.js'
import { sash } from './stonework.js'

const white = 0xe2decc,
  post = 0xf0e9d9,
  metal = 0x39464b,
  tile = 0xa05643,
  glass = 0x4d5e66

// The two folded wings have deep continuous loggias. The contrast between
// the thin white floor edges and the dark recessed brickwork carries at city scale.
function wing(b, start, end, bays, cores) {
  const f = street(b, start, end),
    w = f.w,
    dx = w / bays,
    depth = 6.84,
    h = 25.65
  f.box(0, -depth / 2, 3.68, w, depth, h - 3.68, tile, BRICK)
  f.box(0, -depth / 2, 0.123, w - 1.8, depth - 1.84, 3.61, metal)
  for (const s of [-1, 1]) {
    const g = f.shift(0, s > 0 ? 0 : -depth, s > 0 ? 0 : Math.PI),
      d = s > 0 ? 1.72 : 1.09
    g.box(0, 0.58, 3.46, w, 2.01, 0.4, white)
    for (let j = 0; j < bays; j++) {
      const x = (j + 0.5) * dx - w / 2
      g.box(x - dx * 0.46, 0.55, 0.127, 0.39, 0.451, 3.37, white, LIMESTONE)
      sash(g, x, -0.898, 0.261, dx - 0.15, 3.01, glass, white, 3, 2)
      g.face(x, -0.809, 2.54, dx - 0.08, 0.66, j % 3 === 1 ? 0x694738 : 0x29383d)
    }
    for (let level = 0; level < 7; level++) {
      const y = 3.76 + 3.1 * level
      g.box(0, d * 0.46, y, w, d + 0.26, 0.211, white)
      g.face(0, d + 0.026, y + 0.16, w, 0.106, post)
      g.face(0, d - 0.153, y + 0.27, w, 0.63, 0x596268, PANE)
      g.box(0, d - 0.108, y + 0.94, w, 0.094, 0.071, post)
      g.face(0, d - 0.082, y + 0.39, w, 0.051, white)
      for (let j = 0; j < bays; j++) {
        const x = (j + 0.5) * dx - w / 2,
          k = s > 0 ? j : bays - 1 - j
        const core = cores.includes(k)
        if (core) {
          g.box(x, 0.45, y, dx - 0.18, 1.33, 3.11, 0x954938, BRICK)
          sash(g, x, 1.14, y + 0.45, dx * 0.48, 1.91, metal, white, 2, 2)
          for (let side of [-1, 1]) g.box(x + side * (dx / 2 - 0.14), d - 0.038, y, 0.235, 0.27, 3.12, post)
          continue
        }
        const shade = (level * 5 + j * 3) % 11
        sash(g, x, 0.073, y + 0.22, dx - 0.53, 2.64, tint(glass, 0.85 + 0.037 * shade), metal, 3, 1)
        if (shade === 1 || shade === 7) g.face(x, 0.107, y + 1.71, dx - 0.51, 1.13, 0xb2a690)
        g.face(x, d - 0.051, y + 0.22, 0.049, 0.744, white)
        if (j % 2 === 0) g.box(x - dx / 2, 0.66, y + 0.21, 0.122, 1.41, 2.91, white)
        if (shade === 4) {
          g.box(x, d - 0.25, y + 0.73, 1.19, 0.361, 0.34, 0x8f5d45)
          g.box(x, d - 0.25, y + 1.062, 1.31, 0.422, 0.295, 0x506031)
        }
      }
    }
    g.box(0, 0.62, 25.43, w, 2.34, 0.286, white)
    g.box(0, 0.31, 25.71, w, 0.274, 0.44, white)
  }
  for (const s of [-1, 1]) {
    const g = f.shift((w / 2) * s, -depth / 2, (-s * Math.PI) / 2)
    g.box(0, 0.07, 0.123, depth, 0.25, h - 0.12, white, LIMESTONE)
    g.box(0, 0.21, 3.42, depth + 0.15, 0.37, 0.32, white)
    for (let i = 0; i < 7; i++) {
      const y = 4 + i * 3.1
      for (let sign of [-1, 1]) {
        g.box(2.71 * sign, 0.158, y - 0.267, 3.72, 0.428, 0.23, white)
        g.face(2.61 * sign, 0.259, y, 2.32, 2.66, tile, BRICK)
        sash(g, sign * 2.37, 0.287, y + 0.19, 1.32, 2.29, glass, white, 2, 1)
        g.face(2.62 * sign, 0.42, y, 3.74, 0.802, metal)
        g.face(2.62 * sign, 0.44, y + 0.803, 3.74, 0.086, post)
      }
    }
    g.box(0, 0.157, 25.48, depth + 2.52, 0.409, 0.274, post)
  }
  f.slab(0, -depth / 2, h + 0.061, w, depth, 0x9e9b92, ZINC)
  for (let j of cores) {
    const g = f.shift((j + 0.5) * dx - w / 2, -3.41)
    g.box(0, 0, h, 3.24, 2.86, 1.45, 0xbeb7a4)
    g.box(0, 0, h + 1.45, 3.43, 3.1, 0.17, metal)
    g.round(-0.44, 0.31, h + 1.61, 0.31, 0.42, metal, 0.35, 10)
  }
  for (let j = 1; j < bays; j += 4) {
    f.box(j * dx - w / 2, -4.11, h, 0.83, 1.12, 0.72, white)
    f.box(j * dx - w / 2, -4.11, h + 0.72, 0.92, 1.16, 0.15, metal)
  }
}
export function residenceBeffroi(b) {
  wing(b, [361.4, 587.9], [387.25, 740.2], 42, [4, 14, 24, 34, 40])
  wing(b, [446.6, 560.2], [361.4, 587.9], 24, [5, 14, 21])
  wing(b, [468.1, 690.6], [439.3, 607.5], 24, [3, 12, 21])
  wing(b, [433.5, 610.3], [407.4, 618], 7, [4])
}
