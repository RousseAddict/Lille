import { Frame, BRICK, ZINC, CURTAIN, PANEL, SLATE, CLAY, PANE, FLAGS, beam, rng, tint } from './geometry.js'
import { street, dormer } from './downtown.js'
import { fascia } from './signs.js'
import { sash } from './stonework.js'
import { buildings, bays, ridge, vents, trim, lead, slate } from './reportArchitecture.js'
import { HOUSE, FLATS } from './frontage.js'
import { tile } from './paving.js'
import { tree, bench } from './promenades.js'

const sides = [-1, 1],
  marine = 0x2b465f,
  blue = 0x325987,
  white = 0xe4e4da,
  mint = 0x73b0ae,
  glass = 0x537284

function doorway(f, w, name) {
  f.box(0, 0.22, 0.075, w + 0.57, 0.58, 3.23, white)
  f.face(0, 0.527, 0.13, w, 2.47, glass, CURTAIN, 0, 0, 4, 1)
  for (let s of sides) {
    f.box(s * 0.19, 0.58, 0.87, 0.046, 0.095, 0.84, trim)
    f.box(s * (w * 0.5 + 0.49), 0.47, 0.15, 0.174, 0.17, 0.98, lead)
  }
  fascia(f, name, 0, 0.54, 2.69, w + 0.03, 0.456)
}

function shrub(f, x, z, w) {
  f.box(x, z, 0.07, w, 0.93, 0.38, 0x998577)
  f.box(x, z, 0.45, w + 0.12, 0.99, 0.69, 0x54652d, 0, w - 0.18, 0.74)
  for (let k = -1; k <= 1; k++)
    f.box(x + k * w * 0.31, z, 1.09, w * 0.33, 0.69, 0.21, tint(0x62753a, 1 + k * 0.11), 0, w * 0.26, 0.52)
}

function edilysFront(f, h, i) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 3.04)),
    dx = w / n
  f.face(0, 0, 0, w, h, 0xbb7252, BRICK, 0, 0, w / 5, h / 5)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      glazed = (j === 1 && n > 3) || (i === 4 && j === 2)
    const bw = dx * (glazed ? 0.88 : 0.68),
      d = glazed ? 0.43 : 0.135
    f.box(x, d / 2, 0.27, bw, d, h - 0.56, marine, PANEL)
    for (let k = 0; k < 4; k++) {
      const y = (h * k) / 4 + 0.73
      sash(f, x, d + 0.026, y, bw - 0.16, 2.04, glass, white, glazed ? 3 : 2, 2)
      f.box(x, d + 0.046, y - 0.116, bw + 0.15, 0.33, 0.117, trim)
      if (k > 0) {
        f.face(x, d + 0.04, y - 0.84, bw - 0.2, 0.63, glazed ? 0x567592 : 0xa65c42, PANEL)
        for (let dy of [0.14, 0.52]) f.face(x, d + 0.16, y + dy, bw - 0.09, 0.071, marine)
      }
    }
  }
  for (let y of [0.16, 3.09, h - 0.38]) f.box(0, 0.097, y, w + 0.053, 0.45, 0.161, trim)
  f.box(0, 0.14, h - 0.16, w + 0.08, 0.64, 0.22, marine)
  if (i === 19) {
    doorway(f, 4.22, 'edilys')
    for (let s of sides) {
      f.round(s * 2.69, 2.56, 0.1, 0.087, 3.35, marine, 0.087, 10)
      shrub(f, s * 4.41, 1.36, 2.34)
    }
    f.box(0, 1.56, 3.36, 6.15, 3.36, 0.21, marine)
    f.box(0, 1.56, 3.57, 6.07, 3.29, 0.68, glass, PANE, 4.63, 0.63)
    for (let j = -2; j <= 2; j++) beam(f, [j * 1.05, 3.59, 3.23], [j * 0.92, 4.29, 1.84], 0.069, white)
  }
}
export function edilys(b) {
  buildings(
    b,
    ['edilys'],
    (f, h, kind, court, id, i) => {
      if (f.w > 5.4) edilysFront(f, h, i)
      else bays(f, h, FLATS, 0xc9815b, id, 0, 4)
    },
    slate,
  )
  // Two side ranges and two cross ranges wrap the open courtyard.
  for (const [a, c, width] of [
    [[-877.92, 765.31], [-853.04, 804.11], 13.37],
    [[-860.83, 740.01], [-830.68, 789.91], 12.28],
    [[-871.77, 753.36], [-854.05, 742.1], 13.48],
    [[-854.85, 800.52], [-832.9, 786.59], 10.62],
    [[-854, 810.2], [-839.4, 814.1], 9.07],
  ]) {
    const r = ridge(b, a, c, 12.4, width, 3.78, 0x5c6570, SLATE)
    const n = Math.floor((r.w - 4) / 6)
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5 - n / 2) * 6
      for (let s of sides)
        dormer(r.shift(x, s * (width / 2 - 0.91), s === 1 ? 0 : Math.PI), 0, 12.56, 1.57, false)
    }
    r.box(0, 0, 15.49, 1.47, 1.03, 1.28, 0x9b7665, BRICK)
    r.box(0, 0, 16.77, 1.62, 1.26, 0.14, trim)
  }
  const garden = street(b, [-860.49, 767.39], [-848.16, 786.8])
  const r = rng(375)
  tile(garden, 0, 0, 0.076, 23, 11.31, 0xb8a792, FLAGS)
  for (let x of [-7.1, 0.7, 7.56]) {
    tree(garden, x, -1.64, 5.52 + r() * 2.11, r)
    bench(garden.shift(x, 2.9, Math.PI))
    shrub(garden, x, 3.62, 3.67)
  }
}

// A barrel-vaulted glazed porch with exposed white ribs opens into the garden.
function porch(f) {
  doorway(f, 4.41, 'maisonJean')
  tile(f, 0, 4.25, 0.104, 8.75, 8.43, 0xc6b49f, FLAGS)
  tile(f, -7.81, 5.36, 0.097, 7.21, 2.31, 0xc6b49f, FLAGS)
  shrub(f, 2.51, 7.36, 2.39)
  const point = (j, z) => [2.38 * Math.cos((Math.PI * j) / 14), 3.27 + 1.23 * Math.sin((Math.PI * j) / 14), z]
  for (let j = 0; j < 14; j++) {
    const p = (i, z) => f.p(...point(i, z))
    f.b.quad(p(j, 0.19), p(j + 1, 0.19), p(j + 1, 4.32), p(j, 4.32), 0x8da9b7, PANE, 0, 0, 1, 1)
    for (let z of [0.22, 2.25, 4.32]) beam(f, point(j, z), point(j + 1, z), 0.094, white)
    if (j % 2 === 0) beam(f, point(j, 0.15), point(j, 4.35), 0.071, white)
  }
  for (let s of sides) {
    f.round(s * 2.32, 4.09, 0.1, 0.104, 3.24, white, 0.104, 12)
    f.box(s * 2.38, 2.21, 3.14, 0.14, 4.31, 0.2, white)
    shrub(f, s * 3.1, 1.86, 1.26)
  }
}

function jeanFront(f, h, i) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 3.14)),
    dx = w / n
  f.face(0, 0, 0, w, h, 0xc88b63, BRICK, 0, 0, w / 5, h / 5)
  for (let y of [0.19, 3.28, 3.52, h - 0.33]) {
    f.box(0, 0.046, y, w + 0.049, 0.23, 0.133, blue)
  }
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      axis = (j === Math.floor(n / 2) && n >= 3) || i === 1
    const recess = i === 13 || i === 2 || i === 11 || i === 18,
      d = axis ? 0.32 : recess ? 0.15 : 0.101
    const bw = dx * (axis ? 0.86 : recess ? 0.72 : 0.547)
    if (axis || recess) {
      f.box(x, d / 2, 0.13, bw, d, h - 0.38, axis ? marine : white)
      if (axis)
        for (let s of sides) f.box(x + s * (bw / 2 + 0.036), d - 0.08, 0.12, 0.139, 0.48, h - 0.21, white)
    }
    for (let k = 0; k < 5; k++) {
      if (k === 0 && i === 12) continue
      const y = (h * k) / 5 + 0.617
      if (k && (axis || recess)) {
        f.face(x, d + 0.054, y - 0.98, bw - 0.18, 0.887, mint, PANEL)
        f.box(x, d + 0.062, y - 0.21, bw + 0.07, 0.217, 0.134, blue)
      }
      f.face(x, d + 0.021, y - 0.068, bw - 0.074, 2.18, blue)
      sash(f, x, d + 0.061, y, bw - 0.24, 2.04, glass, white, axis ? 3 : 2, 2)
      f.box(x, d + 0.1, y - 0.073, bw + 0.085, 0.33, 0.091, white)
      if (recess && k) {
        f.box(x, d + 0.296, y - 0.066, bw + 0.02, 0.59, 0.101, white)
        for (let y0 of [0.18, 0.61, 0.84]) f.face(x, d + 0.58, y + y0, bw, 0.048, blue)
        for (let s of sides) f.face(x + s * (bw / 2 - 0.037), d + 0.58, y, 0.066, 0.894, blue)
      }
    }
  }
  if (i === 12) porch(f)
  f.box(0, 0.061, h - 0.18, w + 0.05, 0.46, 0.31, white)
}
export function saintJean(b) {
  buildings(
    b,
    ['saintJean', 'annex'],
    (f, h, kind, court, id, i) => {
      if (kind === 'annex') {
        bays(f, h, HOUSE, 0x9c5437, id, 0, 2)
        if (f.w > 8)
          for (let s of sides) f.box(s * (f.w / 2 - 0.28), 0.166, 0.077, 0.49, 0.46, h, 0xaf6644, BRICK)
      } else if (f.w > 2.83) jeanFront(f, h, i)
      else bays(f, h, FLATS, 0xc19375, id, 0, 5)
    },
    0x888c90,
  )
  const f = new Frame(b),
    r = rng(731)
  for (const [a, c, d] of [
    [[-965.96, 823.78], [-951.08, 847.02], 13.48],
    [[-946.14, 826.83], [-926.95, 857.04], 13.53],
    [[-934, 863.5], [-913.9, 857.6], 11.53],
  ]) {
    const g = ridge(b, a, c, 17, d, 3.71, 0x7a8188, ZINC)
    for (let s of sides) {
      for (let k = -1; k <= 1; k++)
        dormer(g.shift(k * 5, s * (d / 2 - 1), s === 1 ? 0 : Math.PI), 0, 17.13, 1.68, false)
    }
    g.box(-2, 0, 20.21, 1.64, 1.26, 1.022, 0xabab9e, PANEL)
  }
  const gardenRoof = ridge(b, [-942.1, 844.3], [-933.98, 858.66], 17, 9.53, 3.04, 0x7a8188, ZINC)
  for (let j of [-4, 0, 4]) dormer(gardenRoof.shift(j, 3.78), 0, 17.13, 1.64, false)
  ridge(b, [-952.63, 858.67], [-942.07, 875.76], 7.7, 9.21, 3.48, 0xc0744e, CLAY)
  ridge(b, [-947.73, 860.88], [-941.4, 856.86], 7.7, 8.45, 2.92, 0xb16948, CLAY)
  for (let [x, z] of [
    [-961, 854],
    [-968, 846],
    [-931, 831],
    [-926, 838],
    [-915, 845],
  ]) {
    tree(f, x, z, 5.3 + r() * 3.66, r)
  }
  bench(f.shift(-959, 856, 0.89))
}

function catelFront(f, h, i) {
  const w = f.w,
    n = Math.round(w / 3.57),
    dx = w / n,
    dy = (h - 3.5) / 6
  const shops = i === 38 || i === 40 || i === 10
  f.face(0, 0, 0, w, h, 0xc49a73, BRICK, 0, 0, w / 5, h / 5)
  const axis = Math.floor(n / 2)
  for (let k = 0; k <= 6; k++) f.box(0, 0.122, 3.26 + dy * k, w + 0.06, 0.367, 0.197, white)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      stair = j === axis,
      balcony = !stair && (j % 3 !== 0 || i === 1)
    if (stair) {
      f.box(x, 0.258, 0.04, dx - 0.05, 0.66, h - 0.04, lead)
      for (let s of sides) f.box(x + s * dx * 0.47, 0.32, 0.079, 0.152, 0.84, h + 0.09, white)
      f.face(x, 0.604, 0.16, dx - 0.42, h - 0.26, glass, CURTAIN, 0, 0, 4, 7)
      for (let k = 0; k < 6; k++) f.face(x, 0.629, 3.19 + dy * k, dx - 0.42, 0.57, 0x708387, PANEL)
      f.box(x, 1.01, 3.04, dx + 0.05, 2.07, 0.19, white)
      f.box(x, 0.651, 2.47, dx - 0.334, 0.22, 0.57, marine)
      if (i === 1) fascia(f, 'catel', x, 0.779, 2.54, dx - 0.62, 0.387)
      continue
    }
    f.box(x - dx * 0.485, 0.145, 0.1, 0.27, 0.51, h - 0.16, trim)
    if (shops) {
      f.face(x, 0.23, 0.25, dx - 0.34, 2.82, glass, CURTAIN, 0, 0, 3, 1)
      f.box(x, 0.35, 2.72, dx, 0.83, 0.53, 0x655447)
    } else {
      f.face(x, 0.09, 0.42, dx - 0.52, 2.67, lead, PANEL)
      sash(f, x, 0.138, 0.84, dx - 0.78, 1.99, glass, white, 3, 2)
    }
    for (let k = 0; k < 6; k++) {
      const y = 3.45 + k * dy
      const bw = dx * (balcony ? 0.843 : 0.69)
      f.face(x, 0.043, y + 0.07, bw, dy - 0.42, lead)
      sash(f, x, 0.076, y + 0.218, bw - 0.17, dy - 0.69, glass, trim, 3, 2)
      if (!balcony) {
        f.box(x, 0.11, y, bw, 0.23, 0.71, trim, PANEL)
        continue
      }
      f.box(x, 0.56, y - 0.083, dx - 0.094, 1.28, 0.146, white)
      f.box(x, 1.145, y + 0.13, dx - 0.19, 0.095, 0.736, (j + k) % 6 === 0 ? 0x949785 : 0x778287, PANEL)
      f.box(x, 1.15, y + 0.964, dx - 0.084, 0.117, 0.079, white)
      for (let s of sides) {
        f.face(x + s * (dx * 0.5 - 0.132), 1.213, y, 0.086, 1.04, trim)
        f.box(x + s * (dx * 0.5 - 0.132), 0.637, y + 0.961, 0.072, 1.103, 0.078, white)
      }
      if ((j + k * 3 + i) % 7 === 1) {
        f.box(x, 1.07, y + 0.86, 1.29, 0.372, 0.23, 0x925335)
        f.box(x, 1.07, y + 1.09, 1.42, 0.41, 0.26, 0x598339, 0, 1.07, 0.28)
      }
    }
  }
}

export function catel(b) {
  buildings(
    b,
    ['catel', 'stair'],
    (f, h, kind, court, id, i) => {
      if (kind === 'stair') f.face(0, 0, 0, f.w, h, glass, CURTAIN, 0, 0, Math.max(1, Math.round(f.w / 2)), 6)
      else if ([1, 3, 10, 27, 38, 40, 45].includes(i)) catelFront(f, h, i)
      else bays(f, h, FLATS, i % 2 ? 0xc59978 : 0xd7bf96, id, 0, 7)
      f.box(0, 0.07, h - 0.22, f.w + 0.041, 0.48, 0.23, trim)
      f.box(0, -0.12, h, f.w + 0.036, 0.19, 0.381, lead)
      f.box(0, -0.12, h + 0.38, f.w + 0.07, 0.294, 0.102, white)
    },
    0x96958d,
  )
  const garden = street(b, [-1017, 716.8], [-993.4, 747.8])
  tile(garden, 0, 2.13, 0.083, garden.w, 4.22, 0xb3a28c, FLAGS)
  tile(garden, 0, 6, 0.085, 3.66, 11.23, 0xb3a28c, FLAGS)
  const random = rng(178)
  for (let s of sides) {
    shrub(garden, s * 9.12, 4.63, 10.75)
    tree(garden, s * 11.85, 6.52, 5.77, random)
    bench(garden.shift(s * 6.49, 3.81, Math.PI))
  }
  for (let [a, c] of [
    [
      [-1045, 688],
      [-1002, 659],
    ],
    [
      [-1037, 689],
      [-1009, 721],
    ],
    [
      [-1011, 713],
      [-985, 748],
    ],
    [
      [-994, 745],
      [-976, 769],
    ],
    [
      [-978, 784],
      [-946, 761],
    ],
  ]) {
    const g = street(b, a, c)
    g.box(0, 0, 20.9, 6.17, 4.41, 1.66, 0xaa9987, PANEL)
    g.box(0, 0, 22.56, 6.38, 4.72, 0.254, white, ZINC)
    for (let k = -1; k <= 1; k++) g.slab(1.63 * k, 0, 22.83, 1.47, 3.43, glass, PANE)
    vents(g, 6.91, 1, 20.9, 3)
    for (let j = 0; j < 3; j++)
      g.box(-6.16 - j * 2.45, -1, 20.9, 1.84, 2.46, 0.87, 0xa1b5c3, PANE, 1.74, 0.28)
  }
}
