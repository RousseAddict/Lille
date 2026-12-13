import { Batch, Frame, BRICK, PANEL, CURTAIN, PANE, FLAGS, ZINC, ROAD, SOIL, tint, rng } from './geometry.js'
import { chuPlots } from './chuPlots.js'
import { cap } from './pavilions.js'
import { street } from './downtown.js'
import { tile } from './paving.js'
import { fascia } from './signs.js'
import { lamp, travellers } from './street.js'
import { bench, tree } from './promenades.js'
import { nearbyAxes, distanceToAxis } from './perimeterStreets.js'
import { parked } from './streetsWest.js'

const white = 0xe5e3dc,
  metal = 0x42494c,
  stone = 0xc7bfb1,
  blue = 0x2f5971
const skins = {
  huriez: 0x9d4b35,
  calmette: 0xaf6347,
  cardio: 0xa3927c,
  salengro: 0xd9d8cf,
  maternity: 0xd8c5b4,
  labs: 0xa56c53,
  logistics: 0xaaa49b,
  clinic: 0xd1c4ad,
  parking: 0x93938e,
}

function face(g, h, kind, id) {
  const w = g.w,
    brick = kind === 'huriez' || kind === 'calmette' || kind === 'labs'
  const c = tint(skins[kind], 0.93 + (id % 9) * 0.012)
  g.face(0, 0, 0, w, h, c, brick ? BRICK : PANEL, 0, 0, w / 5, h / 5)
  if (w < 1.24 || h < 2.35) return
  const old = kind === 'huriez',
    clinic = kind === 'clinic' || kind === 'logistics',
    garage = kind === 'parking'
  const ribbon = kind === 'cardio' || kind === 'maternity' || kind === 'calmette'
  const levels = Math.max(1, Math.round(h / (old ? 3.73 : 3.48))),
    dy = h / levels
  const n = Math.max(1, Math.round(w / (old ? 3.13 : 2.61))),
    dx = w / n
  const tallBay = (old || kind === 'salengro') && w < 6.5
  if (tallBay) {
    g.face(
      0,
      0.048,
      0.55,
      w * 0.71,
      h - 0.85,
      old ? 0x6a7c84 : 0x6288a4,
      CURTAIN,
      0,
      0,
      Math.max(2, n),
      levels * 2,
    )
    for (let s of [-1, 1]) g.box(s * w * 0.38, 0.141, 0.16, 0.24, 0.36, h, white)
  } else
    for (let j = 0; j < levels; j++) {
      const y = j * dy
      const pane = tint(0x768c98, 0.79 + ((id + 3 * j) % 7) * 0.046)
      if (garage) {
        g.face(0, 0.044, y + 0.69, w, dy - 0.97, metal, CURTAIN, 0, 0, n * 2, 1)
      } else if (ribbon || clinic) {
        g.face(0, 0.044, y + 0.84, w, dy - 1.14, pane, CURTAIN, 0, 0, n * 2, 1)
        if (w > 4) g.face(0, 0.09, y + 0.73, w, 0.128, white)
        if (ribbon) g.box(0, 0.164, y + dy - 0.32, w, 0.58, 0.24, white)
      } else {
        const width = dx * (old ? 0.81 : brick ? 0.72 : 0.58)
        for (let k = 0; k < n; k++) {
          const x = (k + 0.5 - n / 2) * dx
          const wall = old ? 0xe0d5c0 : white
          g.face(x, 0.041, y + 0.8, width + 0.24, dy - 1.05, wall)
          g.face(
            x,
            0.087,
            y + 0.92,
            width,
            dy - 1.31,
            tint(pane, 0.86 + 0.046 * ((j * k + id + k) % 7)),
            PANE,
          )
          g.face(x, 0.13, y + 0.91, 0.09, dy - 1.3, wall)
          if (old) g.face(x, 0.14, y + dy - 0.98, width, 0.095, wall)
          if ((k * 3 + j * 7 + id) % 13 === 0) g.face(x, 0.15, y + dy - 1.06, width, 0.68, white)
        }
        if (old) g.box(0, 0.15, y + 0.62, w, 0.47, 0.16, stone)
      }
    }
  if (ribbon || garage || clinic) {
    const step = garage ? 2 : kind === 'cardio' ? 3 : 4
    for (let k = 0; k <= n; k += step) g.box(k * dx - w / 2, 0.14, 0, 0.23, 0.32, h, garage ? metal : white)
  }
  if (w > 4) g.box(0, 0.024, h - 0.26, w + 0.15, 0.51, 0.43, old ? stone : metal)
}
function building(b, [id, h, kind, ...rings]) {
  cap(b, rings, h, kind === 'parking' ? 0x757575 : 0x99958e, ZINC)
  let longest
  for (const ring of rings)
    ring.forEach((p, i) => {
      const g = street(b, p, ring[(i + 1) % ring.length])
      face(g, h, kind, id)
      if (!longest || g.w > longest.w) longest = g
    })
  if (longest.w > 22 && h > 6 && kind !== 'salengro' && kind !== 'maternity') {
    const w = Math.min(26, longest.w * 0.46)
    longest.box(0, -5.2, h, w, 5.7, 1.58, 0x8e9390, PANEL)
    longest.box(0, -5.2, h + 1.58, w + 0.4, 6, 0.16, white)
    for (let x = -w * 0.4; x < w * 0.44; x += 3.7) {
      longest.box(x, -5.2, h + 1.74, 2.9, 3.91, 0.69, 0xb4b4ac)
      longest.round(x, -5.2, h + 2.43, 1.16, 0.19, metal, 1.16, 10)
    }
  }
}
function entrance(g, key, w, colour = blue) {
  const h = key === 'huriez' ? 7 : 4.9
  tile(g, 0, 5.2, 0.112, w + 5, 11, 0xc6bcb0, FLAGS)
  g.box(0, 0.21, 0.16, w, 1.65, h, 0x3c555c, CURTAIN)
  g.box(0, 3.3, h - 0.43, w + 1.7, 7.19, 0.45, white)
  g.box(0, 6.54, h, w + 0.35, 0.57, 1.66, colour)
  fascia(g, key, 0, 6.857, h + 0.164, w - 0.42, 1.36)
  for (let s of [-1, 1]) {
    g.box(s * (w / 2 - 0.32), 3.37, 0.14, 0.69, 6.72, h, colour === white ? white : stone)
    g.box(s * 0.24 * w, 1.25, 0, 0.18, 0.27, h - 0.35, white)
    g.face(s * 0.15 * w, 1.12, 0.24, 0.26 * w, 3.32, 0x26373c, CURTAIN, 0, 0, 2, 1)
    lamp(g, s * (w * 0.5 + 1.4), 6.93, 0.13, 5.4)
  }
  travellers(g.shift(0, 6.8), 10, w - 1.5, 6.5, Math.floor(g.z), 0.155, false)
}
function carPark(f, n, m, y, seed) {
  const r = rng(seed),
    cars = [0xcacbc8, 0x414654, 0x919aa6, 0xad473b, 0x575751]
  tile(f, 0, 0, y, n * 2.6, m * 15, 0x85817e, ROAD)
  for (let i = 0; i < m; i++)
    for (let s of [-1, 1]) {
      const g = f.shift(0, (i + 0.5 - m / 2) * 15 + 4.95 * s, (s * Math.PI) / 2)
      for (let j = 0; j < n; j++) {
        const z = (j + 0.5 - n / 2) * 2.56
        tile(g, 0, z - 1.28, y + 0.023, 4.91, 0.084, white)
        if (r() < 0.34) parked(g.shift(0, z), cars[Math.floor(r() * 5)], y + 0.049)
      }
    }
}

// Huriez has four radiating groups of wards around an open courtyard.
function huriez(b) {
  const g = new Frame(b, -2037, 2917, 0.018)
  tile(g, 0, 0, 0.09, 91, 52, 0x7b904e, SOIL)
  for (let i = 0; i < 4; i++)
    tile(g.shift(0, 0, (i * Math.PI) / 4), 0, 0, 0.107 + i * 0.002, i === 0 ? 90 : 55, 3.9, 0xcabfaf, FLAGS)
  const r = rng(1936)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    tree(g, 37 * Math.cos(a), 18 * Math.sin(a), 8 + r() * 6, r)
  }
  g.round(0, 0, 0.109, 6.7, 0.52, stone, 6.7, 36)
  g.round(0, 0, 0.63, 5.92, 0.16, 0x62818a, 5.92, 36)
  for (let s of [-1, 1]) {
    const t = new Frame(b, s < 0 ? -2127 : -1948, s < 0 ? 2971 : 2967, -s * 0.11)
    const h = s < 0 ? 47.1 : 46.1
    t.round(0, 0, h, 5.2, 2.29, 0xaf9780, 5.2, 20)
    t.round(0, 0, h + 2.29, 5.51, 0.37, stone, 5.51, 20)
    t.round(0, 0, h + 2.66, 0.11, 5.76, metal, 0.057, 8)
  }
  const portico = new Frame(b, -2043, 3004.5, 0.014)
  portico.box(0, -4.24, 0, 19, 9.44, 8.9, 0x9e4e36, BRICK)
  for (let s of [-1, 1]) {
    portico.box(s * 10, 1, 0, 4, 2.3, 26.1, 0x9e4e36, BRICK)
    portico.box(s * 10, 1, 26.1, 4.35, 2.6, 0.51, stone)
    for (let k = 0; k < 6; k++)
      portico.face(s * 10, 2.18, 2.7 + 3.63 * k, 2.47, 2.23, 0x6b767d, CURTAIN, 0, 0, 2, 1)
  }
  entrance(portico, 'huriez', 15, white)
}

// Partition the buildings spatially for frustum culling and bounded
// working memory during the desktop build.
export function* wards() {
  const sectors = new Map()
  for (let plot of chuPlots) {
    const [x, z] = plot[3][0],
      key = Math.floor(x / 240) * 32 + Math.floor(z / 240)
    if (!sectors.has(key)) sectors.set(key, [])
    sectors.get(key).push(plot)
  }
  for (const plots of sectors.values()) {
    const b = new Batch()
    for (const plot of plots) building(b, plot)
    yield b.finish()
  }
}

export function hospital(b) {
  huriez(b)
  southWards(b)
  entrance(new Frame(b, -2240.2, 3332, Math.PI / 2), 'salengro', 16, white)
  entrance(new Frame(b, -2229, 3548.4, 0.007), 'maternite', 17.2, 0x693551)
  entrance(new Frame(b, -1834, 3443.7, Math.PI + 0.008), 'calmette', 14)
  entrance(new Frame(b, -1977.7, 3226, -Math.PI / 2), 'cardiologie', 16)
  entrance(new Frame(b, -2284, 2741, Math.PI), 'centreOscar', 15)
  const g = new Frame(b, -2070, 2628, -0.44)
  g.box(0, 0, 0.1, 8.5, 0.81, 2.84, blue)
  fascia(g, 'chu', 0, 0.43, 1.07, 7.7, 1.09)
  const r = rng(1974)
  for (const [x, z, w, a] of [
    [-2231, 2839, 17, 0.05],
    [-1846, 2855, 17, 1.18],
    [-1973, 3378, 18, 0.013],
    [-2263, 3385, 13, 1.64],
    [-2036, 3101, 9, 0.018],
  ]) {
    const f = new Frame(b, x, z, a)
    for (let i = -w; i < w; i++) {
      const u = i * 6.38
      const [px, , pz] = f.p(u, 0, 0)
      if (nearbyAxes(px, pz).some((seg) => distanceToAxis(px, pz, seg) < seg.radius + 1.4)) continue
      tree(f, u, 0, 5.92 + 4.3 * r(), r)
      if (i % 5 === 0) bench(f.shift(u + 1.73, 1.6))
    }
  }
  carPark(new Frame(b, -2247, 2885, 0.008), 39, 6, 0.085, 24)
  carPark(new Frame(b, -1924, 3189, 0.012), 21, 6, 3.84, 544)
  carPark(new Frame(b, -1920, 3648, 0.08), 26, 4, 0.094, 373)
  carPark(new Frame(b, -2344, 3344, 0.32), 26, 7, 0.089, 934)
  carPark(new Frame(b, -2398, 3296, 0.32), 14, 6, 0.092, 234)
  carPark(new Frame(b, -2381, 3406, 0.47), 13, 6, 0.093, 517)
  carPark(new Frame(b, -2314, 3432, 0.47), 12, 5, 0.092, 594)
  carPark(new Frame(b, -2314, 3487, 0.47), 11, 3, 0.09, 594)
}

// The footprint at Salengro includes the whole low podium. Only the
// inpatient wings and stair towers rise to the surveyed maximum height.
function upperWing(f, width, depth, base, levels, skin, glazing) {
  const dy = 3.64,
    h = dy * levels
  f.box(0, 0, base, width, depth, h, skin, PANEL)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(0, 0, (j * Math.PI) / 2),
      w = j % 2 ? depth : width,
      d = (j % 2 ? width : depth) / 2
    const n = Math.max(2, Math.round(w / 3.21))
    for (let k = 0; k < levels; k++) {
      const y = base + k * dy
      g.face(0, d + 0.03, y + 0.94, w - 0.45, 2.16, glazing, CURTAIN, 0, 0, 2 * n, 1)
      g.box(0, d + 0.18, y + 0.68, w, 0.47, 0.245, white)
    }
    for (let i = 0; i <= n; i++) g.box(w * (i / n - 0.5), d + 0.08, base, 0.26, 0.35, h, white)
  }
  f.box(0, 0, base + h, width + 0.87, depth + 0.87, 0.4, white, 0, width + 0.87, depth + 0.87, 0x898789)
  f.box(0, 0, base + h + 0.4, width * 0.68, depth * 0.57, 1.54, 0x989998, PANEL)
  for (let i = 0; i < 5; i++) f.box(width * (i - 2) * 0.108, 0, base + h + 1.94, 2.3, 2.88, 0.66, stone)
}
function southWards(b) {
  const f = new Frame(b, -2216, 3327, 0.012)
  upperWing(f.shift(0, 0, Math.PI / 2), 121, 27, 13.1, 7, 0xaba193, 0x526778)
  upperWing(f.shift(-5, 57), 35, 26, 13.1, 4, white, 0x698696)
  upperWing(f.shift(-11, -99), 52, 24, 13.1, 3, 0xa49480, 0x476270)
  for (let z of [-44, -13, 18, 43]) {
    f.box(-15, z, 13.1, 4.1, 6.64, 25.7, white)
    f.shift(-17.1, z, Math.PI / 2).face(0, 0.018, 13.2, 4.9, 25.38, 0x69869d, CURTAIN, 0, 0, 3, 8)
  }
  const g = new Frame(b, -2122, 3302, 0.79)
  upperWing(g, 48, 24, 10.8, 4, white, 0x476e89)
  for (let s of [-1, 1]) {
    g.round(s * 23, 0, 10.8, 11.7, 14.6, 0xc9cac5, 11.7, 32)
    for (let j = 0; j < 4; j++) g.round(s * 23, 0, 11.69 + j * 3.64, 11.8, 1.93, 0x537186, 11.8, 32, CURTAIN)
    g.round(s * 23, 0, 25.4, 12.2, 0.48, white, 12.2, 32)
  }
  const m = new Frame(b, -2110, 3539, 0.46)
  upperWing(m.shift(0, -18, Math.PI / 2), 48, 21, 14.6, 4, 0xddcfbd, 0x61849c)
  upperWing(new Frame(b, -2210, 3485, 0.007), 65, 21, 14.6, 3, 0xb8a080, 0x657985)
  const a = new Frame(b, -2176, 3525, 0.014)
  upperWing(a.shift(0, 0, Math.PI / 2), 119, 11, 14.6, 2, white, 0x7394ad)
  for (let i = 0; i < 7; i++) a.box(-17, 21 - 7 * i, 14.6, 7.15, 3.5, 1.41, stone, PANEL)
  for (const [x, z, w, d] of [
    [-2196, 3321, 15, 18],
    [-2167, 3348, 23, 20],
    [-2209, 3541, 14, 10],
  ]) {
    const g = new Frame(b, x, z)
    const y = z < 3500 ? 13.12 : 14.62
    g.box(0, 0, y, w, d, 0.98, 0x81949f, CURTAIN, w - 1, d - 1)
    for (let i = -3; i <= 3; i++) g.box((i * (w - 1)) / 7, 0, y + 0.97, 0.18, d - 0.74, 0.11, white)
  }
}
