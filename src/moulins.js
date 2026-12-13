import { wing } from './concorde.js'
import { Frame, beam, BRICK, FLAGS, PANE, ZINC, SOIL, rng } from './geometry.js'
import { street } from './downtown.js'
import { sash } from './stonework.js'
import { fascia } from './signs.js'
import { plaque } from './streetsWest.js'
import { bench, tree } from './promenades.js'
import { lamp, travellers } from './street.js'
import { tile } from './paving.js'

const white = 0xf6f4ec,
  steel = 0x515962,
  zinc = 0xa1a7ac,
  glazing = 0x708991
const campus = new Set([
  34373420, 34373423, 34373424, 34373425, 34376382, 34376410, 34376411, 34376413, 20186831,
])
const infill = [0xa14931, 0xa4a7a6, 0x677f9a, 0xb45231, 0x8b959b, 0x866046, 0x8d9bad, 0x9c3e2f]

// The entrance faces the parvis. Its coloured metal panels stop below
// the deep brick lintel and long strips of steel-framed glazing.
export function facultyFront(f, id, h) {
  if (!campus.has(id)) return false
  const w = f.w,
    hall = id === 34376410 && w > 20,
    library = id === 34373423 && f.x < 390,
    panels = hall || library || id === 34376382,
    base = panels ? 5.23 : 0.18
  f.box(0, 0.05, base, w, 0.39, h - base, 0xa45940, BRICK)
  f.box(0, 0.1, h - 0.14, w + 0.18, 0.52, 0.32, steel, ZINC)
  if (panels) {
    const n = Math.round(w / 1.35),
      dx = w / n
    f.face(0, 0.073, 0, w, base, steel)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * dx - w / 2
      if (Math.abs(x) < w * 0.22) {
        sash(f, x, 0.114, 0.14, dx - 0.06, 5, 0x648089, zinc, 1, 2)
        f.box(x + dx / 2, 0.16, 0, 0.068, 0.084, 5.22, zinc)
        if (Math.abs(x) < dx * 1.4) f.box(x, 0.215, 1.13, 0.071, 0.09, 0.7, white)
      } else
        for (let j = 0; j < 2; j++)
          f.face(x, 0.109, j * 2.58 + 0.08, dx - 0.037, 2.54, infill[(id + i + j * 3) % infill.length])
    }
    f.box(0, 0.71, 5.02, w, 1.7, 0.225, steel)
    if (hall || library) {
      const width = hall ? 13.5 : 7.8
      f.box(0, 1.51, 4.73, width + 0.66, 0.22, 0.74, 0x263445)
      fascia(f, hall ? 'faculte' : 'buDroit', 0, 1.65, 4.81, width, 0.57)
    }
  }
  const floors = Math.max(1, Math.round((h - base) / 4.3)),
    n = Math.max(1, Math.round(w / 6.7)),
    dx = w / n
  for (let j = 0; j < floors; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * dx - w / 2,
        y = base + ((h - base) * (j + 0.27)) / floors,
        d = dx * 0.752
      f.face(x, 0.264, y - 0.12, d + 0.26, 2.28, 0x443631)
      sash(
        f,
        x,
        0.296,
        y,
        d,
        2.03,
        i % 3 === 0 ? 0x647780 : glazing,
        0xbcb8a9,
        Math.max(2, Math.round(d / 1.04)),
        2,
      )
      f.box(x, 0.34, y - 0.13, d + 0.2, 0.31, 0.146, 0xd3cabe)
    }
  for (let x = -w / 2 + 0.17; x < w / 2; x += 23) f.round(x, 0.36, 0.15, 0.074, h - 0.18, steel, 0.074, 6)
  return true
}

function gallery(b) {
  const g = street(b, [357, 1958.6], [379.6, 1935.5]),
    w = g.w
  g.box(0, 0, 6.74, w, 3.36, 0.58, zinc, ZINC)
  g.box(0, 0, 10.33, w, 3.48, 0.26, white, ZINC)
  for (const a of [0, Math.PI]) {
    const f = g.shift(0, 0, a)
    sash(f, 0, 1.48, 7.25, w, 3.12, 0x65818c, zinc, 24, 1)
    for (let i = 0; i < 8; i++) {
      const x = (i / 8 - 0.5) * w
      f.box(x, 1.56, 7.25, 0.118, 0.19, 3.12, white)
      beam(f, [x, i % 2 ? 10.36 : 7.29, 1.58], [x + w / 8, i % 2 ? 7.29 : 10.36, 1.58], 0.108, white)
    }
    f.box(0, 1.71, 7.73, w, 0.043, 0.045, zinc)
    f.box(0, 1.73, 10.42, w, 0.07, 0.12, steel)
  }
}

export function deliot(b) {
  gallery(b)
  const f = new Frame(b, 349, 1941, -0.421),
    r = rng(913)
  tile(f, 0, 0, 0.092, 48, 26, 0xc0b7a6, FLAGS)
  for (let i = -2; i <= 2; i++) {
    const x = i * 8.9
    tile(f, x, -2, 0.098, 0.39, 21, 0x8d8780, FLAGS)
    if (Math.abs(i) === 2) {
      f.round(x, -4.32, 0.104, 1.15, 0.065, 0x675346, 1.15, 12, SOIL)
      tree(f, x, -4.32, 5.2 + r() * 1.95, r)
      bench(f.shift(x + 2.3, -4.21))
    }
  }
  lamp(f, -13.5, -3, 0.12, 6)
  lamp(f, 18.3, 1.2, 0.12, 6)
  travellers(f.shift(1, -1.6), 17, 26, 8, 137, 0.15, false)
  const sign = f.shift(-13, 3.4, Math.PI)
  sign.box(0, 0, 0.15, 1.86, 0.28, 2.77, 0x303c4d)
  fascia(sign, 'univLille', 0, 0.16, 2.16, 1.65, 0.41)
  for (let i = 0; i < 6; i++) sign.face(-0.13, 0.165, 1.8 - i * 0.16, 1.12 - i * 0.056, 0.049, white)
  sign.face(0, 0.16, 0.28, 1.85, 0.24, 0xc24236)
}

function balcony(f, x, y, w) {
  f.box(x, 0.746, y, w, 1.49, 0.178, white)
  f.box(x, 1.47, y + 0.184, w, 0.084, 0.95, 0xc1c7c7)
  for (let s of [-1, 1]) f.box(x + s * (w * 0.5 - 0.05), 0.8, y + 0.174, 0.092, 1.31, 1, 0xcbd1d1)
  const posts = Math.round(w / 0.144)
  for (let i = 0; i <= posts; i++) f.face(x + w * (i / posts - 0.5), 1.53, y + 0.16, 0.044, 1.04, white)
  f.box(x, 1.48, y + 1.17, w, 0.11, 0.071, white)
}

function apartments(f, y, h) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 4.18)),
    dx = w / n,
    levels = Math.round(h / 3.1)
  for (let j = 0; j < levels; j++) {
    const base = y + (j * h) / levels
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * dx - w / 2,
        terrace = base > 0 && (i % 3 === 0 || i % 4 === 1),
        wide = i % 3 !== 2
      const opening = wide ? dx * 0.58 : dx * 0.31
      f.face(x, 0.041, base + 0.2, opening + 0.24, 2.41, steel)
      sash(f, x, 0.064, base + 0.29, opening, 2.23, wide ? glazing : 0x607279, white, wide ? 2 : 1, 1)
      if (terrace) balcony(f, x, base + 0.05, dx - 0.19)
      else f.box(x, 0.118, base + 0.18, opening + 0.26, 0.246, 0.11, 0xadb1b2)
    }
  }
  f.box(0, 0.011, y + h - 0.06, w, 0.18, 0.26, zinc)
}
function offices(f, y, h) {
  const w = f.w,
    n = Math.round(w / 2.94)
  f.face(0, 0.054, y, w, 4.02, steel)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    sash(f, x, 0.087, y + 0.19, w / n - 0.19, 3.6, 0x4c636d, steel, 2, 2)
    for (let j = 0; j < 5; j++) {
      const base = y + 4.6 + (j * (h - 4.1)) / 5
      f.face(x, 0.04, base - 0.07, 1.23, 2.23, 0xd5d0c6)
      sash(f, x, 0.073, base, 1.052, 2.04, 0x67747a, white, 1, 1)
      f.box(x, 0.15, base - 0.075, 1.27, 0.268, 0.119, white)
    }
  }
  f.box(0, 0.11, y + 4.01, w, 0.39, 0.16, 0xcfc9bb)
}
export function novalille(b) {
  // Step up from the planted courtyards towards the white street pavilions.
  const axis = street(b, [704.8, 2009.9], [832.7, 1955.3]),
    f = axis.shift(-axis.w / 2, 0),
    r = rng(736)
  tile(f, 84, -26, 0.071, 150, 54, 0x9b9b8a, FLAGS)
  const g = f.shift(0, 0, 0.186)
  wing(g, 6.86, -21.25, 13.72, 42.5, 0, 20.05, 0xb7aa94, offices)
  plaque(g, 'rueAlain', 2.3, 0.15, 2.91, 1.86)
  for (const [x, z, w, d, h] of [
    [52, -6.8, 76, 13.6, 12],
    [30, -27.9, 17, 28.6, 9.3],
    [81, -29.8, 18, 32.4, 12.2],
    [92.7, -52.4, 41.4, 12.8, 9.3],
    [106.1, -30, 14, 32, 12],
    [117, -7.35, 43, 13.3, 9.27],
    [129.6, -31.2, 17.7, 34.4, 12.3],
  ])
    wing(f, x, z, w, d, 0, h, 0xebe9e2, apartments, 0x849459)
  for (const [x, z, w, d, y, h] of [
    [28, -7, 15.1, 11.7, 12, 9.41],
    [58, -7.5, 15.6, 11.9, 12, 6.27],
    [80.7, -25, 14, 15, 12.2, 9.22],
    [104.4, -7, 14.3, 11.8, 9.27, 9.23],
    [129.3, -19.6, 14.5, 10.5, 12.3, 6.3],
  ]) {
    wing(f, x, z, w, d, y, h, white, apartments)
    f.box(x, -0.1 + z, y + h, 4.31, 3.22, 0.78, zinc, ZINC)
  }
  const end = street(b, [807.3, 1890.2], [841.1, 1951.5])
  wing(end, 0, -6.55, end.w, 13.1, 0, 15.4, 0xe8e4da, apartments, 0x839052)
  for (let x of [46, 60, 69, 93, 117]) {
    const lane = x === 93
    tile(f, x, -28, 0.112, lane ? 4.5 : 5.2, 26, lane ? 0xbfb6a9 : 0x799048, lane ? FLAGS : SOIL)
    if (!lane) for (let i = 0; i < 3; i++) tree(f, x, -18 - i * 9, 4 + r() * 3, r)
  }
  travellers(f.shift(62, 2.24), 9, 63, 1.62, 761, 0.18, false)
  for (const x of [18, 43, 79, 99, 132]) lamp(f, x, 3.23, 0.18, 5.7)
}
