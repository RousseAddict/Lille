import { BRICK, LIMESTONE, SLATE, TILE, PANE, beam } from './geometry.js'
import { sash, archHead } from './stonework.js'
import { balcony, curtain, dormer } from './downtown.js'
import { terrace } from './promenades.js'
import { plaque } from './streetsWest.js'
import { fascia } from './signs.js'

const cream = 0xeadcc3,
  ivory = 0xfff3da,
  slate = 0x515258,
  iron = 0x363b42,
  glass = 0x35424e
const reds = [0xa94f36, 0x9a4534, 0xaf6347, 0x914737, 0xb55e46, 0x8a4536]
const sides = [-1, 1]
const terraces = [34364379, 34364380, 34364381, 34364368, 34364369, 34364382, 34364383]

// Timber oriels and the small masonry steps below the finial are individual solids.
function oriel(g, x, y, w, h) {
  const f = g.shift(x, 0.19)
  f.box(0, 0.42, y - 0.42, w * 0.7, 0.48, 0.45, cream, 0, w + 0.2, 0.92)
  f.box(0, 0.45, y, w, 0.93, h, cream)
  for (const s of sides) {
    const side = f.shift((s * w) / 2, 0.46, (-s * Math.PI) / 2)
    sash(side, 0, 0.022, y + 0.21, 0.68, h - 0.46, glass, ivory, 2, 3)
  }
  for (let i = -1; i <= 1; i++) {
    const u = i * w * 0.32
    sash(f, u, 0.94, y + 0.23, w * 0.285, h - 0.48, glass, ivory, 2, 3)
    f.box(u + 0.154 * w, 0.95, y + 0.11, 0.082, 0.119, h - 0.23, ivory)
  }
  f.box(0, 0.45, y + h, w + 0.28, 1.19, 0.18, ivory)
}
function peak(f, w, h, red) {
  const g = f.shift(0, 0.26),
    r = w / 2
  f.b.tri(g.p(-r, h, 0), g.p(r, h, 0), g.p(0, h + 4.52, 0), red, BRICK, [0, 0], [w / 5, 0], [w / 10, 0.91])
  for (const s of sides) {
    beam(g, [s * r, h, 0.04], [0, h + 4.54, 0.04], 0.2, cream, 0.33)
    for (let j = 0; j < 4; j++) g.box(s * r * (1 - j / 4), 0, h + j * 1.13 - 0.1, 0.36, 0.43, 0.61, cream)
    sash(g, s * 0.58, 0.054, h + 0.48, 0.92, 1.29, glass, cream, 2, 3)
    archHead(g, s * 0.58, 0.07, h + 1.77, 0.46, 0.42, 0.12, ivory, glass, 0.15, 7)
  }
  g.box(0, 0, h + 4.07, 0.52, 0.63, 0.48, cream)
  g.round(0, 0, h + 4.5, 0.24, 0.91, iron, 0.024, 7)
}
function bar(f, id, w, y) {
  const latin = id === 34396653,
    sign = latin ? 'latina' : id === 34396674 ? 'boucherie' : null
  const color = latin ? 0x8b2050 : [0x344438, 0x842925, 0x3c3031, 0x242e40, 0x563131][id % 5]
  f.box(0, 0.175, 0.16, w - 0.08, 0.32, y - 0.15, color)
  const count = Math.max(2, Math.round(w / 2))
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * w
    sash(f, x, 0.355, 0.36, w / count - 0.22, y - 1.36, glass, iron, 2, 2)
    f.face(x, 0.39, 0.64, w / count - 0.39, 0.24, 0xca965b)
    f.box(x, 0.42, y - 1.36, 0.41, 0.27, 0.116, 0xffde95)
  }
  if (sign) fascia(f, sign, 0, 0.367, y - 0.92, Math.min(w - 0.5, 7.12), 0.78)
  if (latin)
    for (const s of sides)
      for (const [i, light] of [0xdb6089, 0x765dd3, 0xf8c477].entries())
        f.box(s * (w * 0.46 - i * 0.15), 0.41, 0.2, 0.12, 0.16, y - 0.31, light)
  curtain(f.shift(0, 0.21), 0, y - 0.99, w - 0.15, 1.05, color)
  if (w > 6.7 && id % 2 === 1) terrace(f.shift(0, 1.55), Math.min(4, Math.floor((w - 1) / 1.85)), color)
}

// Frontage dimensions, depth behind the street wall and measured eaves are per IGN parcel.
export function maison(f, id, h, top, depth, details, massena = false) {
  const w = f.w
  if (h < 5.4 || h > 18.6 || w > 22 || w < 3.21 || depth < 2) return false
  const row = terraces.indexOf(id)
  const leftBank = f.x < -2008 && f.x > -2133 && Math.sin(f.a) > 0.36 && Math.cos(f.a) < -0.71
  const grand = row >= 0 || leftBank || id === 34364189
  const stone = id === 34364995 || (!grand && id % 9 === 0)
  const brick = stone ? 0xd8cbb4 : reds[id % reds.length]
  const levels = Math.max(2, Math.round(h / (grand ? 4.1 : 3.54))),
    dy = h / levels
  const bays = Math.max(2, Math.round(w / (grand ? 2.18 : 2.54))),
    dx = w / bays
  const gable = leftBank && (row === 1 || row === 5 || (row < 0 && id % 3 === 0))
  const bayWindow = grand && (row === 2 || row === 5 || row === 6 || id % 4 === 0)
  const shop = massena && f.z < 708
  f.face(0, 0.089, 0, w, h, brick, stone ? LIMESTONE : BRICK, 0, 0, w / 5, h / 5)
  f.box(0, 0.079, 0.03, w, 0.21, 0.62, 0x847c74)
  for (let j = 0; j < levels; j++) {
    const y = j * dy
    if (j) f.box(0, 0.13, y - 0.11, w, 0.23, 0.143, cream)
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * dx,
        door = !j && i === (id % 2 ? 0 : bays - 1)
      if (!j && shop) continue
      const base = y + (door ? 0.18 : 0.66),
        height = y + dy - 0.81 - base,
        ww = dx * (grand ? 0.637 : 0.592)
      f.face(x, 0.115, base - 0.055, ww + 0.2, height + 0.17, 0x62483e)
      f.face(x, 0.125, base, ww, height, door ? iron : glass, PANE)
      f.face(x, 0.14, base, 0.066, height, cream)
      f.face(x, 0.15, base + 0.69 * height, ww, 0.084, cream)
      if (!door) f.box(x, 0.13, base - 0.093, ww + 0.36, 0.42, 0.127, cream)
      else f.face(x, 0.14, base + 0.24, ww * 0.72, height * 0.5, 0x4a3930)
    }
  }
  f.box(0, 0.11, h - 0.32, w, 0.39, 0.22, cream)
  f.box(0, 0.13, h - 0.12, w + 0.05, 0.68, 0.155, ivory)
  const d = Math.min(depth, 10),
    rise = Math.min(d * 0.78, 6, top > h + 0.85 ? top - h : 3.06)
  const tiled = !grand && id % 4 === 1
  if (grand || massena) {
    f.box(0, -d * 0.5 + 0.15, h, w, d + 0.26, rise * 0.68, slate, SLATE, w - 0.06, d * 0.67)
    f.box(0, -d * 0.5 + 0.15, h + rise * 0.68, w - 0.06, d * 0.67, rise * 0.32, slate, SLATE, w - 0.13, 0.1)
  } else
    f.box(
      0,
      -d * 0.5 + 0.15,
      h,
      w,
      d + 0.27,
      rise,
      tiled ? 0xc68a69 : slate,
      tiled ? TILE : SLATE,
      w - 0.13,
      0.14,
    )
  details.push(() => {
    if (shop) bar(f, id, w, dy)
    if (id === 34396520 && f.z > 564) plaque(f, 'massena', -w * 0.36, 0.46, dy + 0.35)
    for (let j = shop ? 1 : 0; j < levels; j++) {
      const y = j * dy
      for (let i = 0; i < bays; i++) {
        const x = (i + 0.5 - bays * 0.5) * dx,
          ww = dx * (grand ? 0.637 : 0.592)
        const header = y + dy - 0.8
        for (let s of sides)
          f.face(x + s * (ww + 0.096) * 0.5, 0.157, y + 0.58, 0.1, dy - 1.38, grand ? cream : 0xd5aa8e)
        if (grand || massena || id % 5 === 1)
          archHead(f, x, 0.16, header, ww * 0.5, grand ? 0.381 : 0.18, 0.13, cream, glass, 0.12, 7)
        else f.box(x, 0.18, header, ww + 0.31, 0.18, 0.16, cream)
        f.box(x, 0.223, header + (grand ? 0.29 : 0.07), 0.176, 0.18, 0.29, ivory, 0, 0.274, 0.18)
      }
      if (grand) {
        for (let s of sides)
          for (let k = 0; k < 4; k++)
            f.box(s * (w * 0.5 - 0.146), 0.18, y + 0.66 + k * 0.73, 0.28, 0.23, 0.236, cream)
        if (j === 1 && bayWindow) oriel(f, 0, dy + 0.19, Math.min(w * 0.58, 4.1), dy - 0.51)
        else if (j === 1) balcony(f, 0, y + 0.34, w * 0.77, 0.71)
      }
    }
    if (gable) peak(f, w * 0.83, h - 0.3, brick)
    else if (rise > 2.18 && w > 4.13) {
      const n = Math.max(1, Math.round(w / 4.45))
      for (let i = 0; i < n; i++)
        dormer(f.shift(0, -0.16), ((i + 0.5 - n / 2) * w) / n, h + 0.04, 1.43, grand || id % 3 === 0)
    }
    f.box(w * 0.5 - 0.12, 0.29, 0.16, 0.087, 0.108, h - 0.4, iron)
    f.box(-w * 0.35, -d * 0.41, h + rise * 0.47, 0.73, 1.02, rise * 0.52 + 0.98, brick, BRICK)
  })
  return true
}
