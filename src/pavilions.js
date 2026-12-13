import { ShapeUtils, Vector2 } from 'three'
import { BRICK, CURTAIN, PANEL, PANE, ZINC, tint } from './geometry.js'
import { street } from './downtown.js'

const metal = 0x495563,
  alabaster = 0xd9d7cf
const colours = {
  limestone: 0xd5c7ae,
  brick: 0xa65f49,
  ribbon: 0xd2cbbf,
  terrace: 0xb8755e,
  rail: 0x998b78,
  tower: 0x867d74,
  slab: 0xc1afa1,
  duez: 0xd1cbbd,
  region: 0x484f4d,
  office: 0xc3c8c9,
  gallery: 0x597482,
}

// Rings are wound so that +Z in every edge frame faces the street or court.
export function cap(b, rings, h, col, mat = ZINC) {
  const [rim, ...holes] = rings.map((r) => r.map((p) => new Vector2(...p)))
  const uv = rings.flat(),
    at = uv.map(([x, z]) => [x, h, z])
  for (const [i, j, k] of ShapeUtils.triangulateShape(rim, holes))
    b.tri(at[i], at[j], at[k], col, mat, uv[i], uv[j], uv[k])
}

function elevation(f, id, h, kind) {
  const w = f.w,
    masonry = kind === 'brick' || kind === 'terrace',
    glass = kind === 'office' || kind === 'gallery',
    frame = colours[kind],
    colour = tint(frame, 0.96 + (id % 7) / 100)
  f.face(0, 0, 0, w, h, colour, masonry ? BRICK : PANEL, 0, 0, w / 5, h / 5)
  if (w < 0.72) return
  f.box(0, 0.005, h - 0.19, w + 0.08, 0.38, 0.48, glass ? alabaster : metal)
  if (w < 1.45 || h < 2.5) return
  if (kind === 'rail') {
    const n = Math.max(1, Math.round(w / 4.75))
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      f.box(x - w / (2 * n), 0.085, 0, 0.19, 0.27, h, metal)
      f.face(x, 0.05, h * 0.65, (w / n) * 0.81, h * 0.27, 0x637885, CURTAIN, 0, 0, 4, 1)
      if (i % 3 === 1) f.face(x, 0.056, 0.12, (w / n) * 0.73, h * 0.56, metal, PANEL)
    }
    return
  }
  const duez = kind === 'duez',
    regional = kind === 'region',
    balcony = kind === 'terrace' || kind === 'slab',
    n = Math.max(1, Math.round(w / (masonry ? 3.36 : duez ? 3.05 : regional ? 1.42 : 2.51))),
    dx = w / n,
    floors = floorCount(kind, h),
    dy = h / floors,
    mullion = glass ? 0.085 : pierRatio(kind, masonry)
  if (kind === 'gallery') {
    f.face(0, 0.041, 0, w, h, 0x698798, CURTAIN, 0, 0, n, floors)
    return
  }
  for (let j = 0; j < floors; j++) {
    const y = j * dy,
      sill = !j ? 0.22 : glass ? 0.31 : balcony ? 0.53 : 0.82
    const windowH = dy - sill - (masonry ? 0.49 : 0.32)
    if (!masonry || !j)
      f.box(0, 0.105, y + dy - 0.27, w, 0.48, 0.226, glass || paleBands(kind) ? alabaster : metal)
    if (regional && j < 2) {
      f.face(0, 0.045, y, w, dy, 0x394755, CURTAIN, 0, 0, n, 1)
      continue
    }
    if (glass || kind === 'ribbon' || kind === 'tower') {
      f.face(0, 0.06, y + sill, w, windowH, kind === 'tower' ? 0x415365 : 0x728a98, CURTAIN, 0, 0, n * 2, 1)
      if (glass) f.face(0, 0.115, y + dy - 0.77, w, 0.14, alabaster)
      continue
    }
    for (let k = 0; k < n; k++) {
      const x = dx * (k + 0.5 - n / 2),
        cw = dx * (1 - mullion),
        cold = (k + j * 7 + id) % 9
      const colour = regional
        ? [0x344646, 0x476061, 0x688790, 0x8ea2a2, 0xb2b8ac][
            (j * 3 + k * 5 + Math.floor((k * j) / 3) + k) % 5
          ]
        : tint(0x728b9b, 0.73 + cold * 0.045)
      f.face(x, 0.058, y + sill - 0.078, cw + 0.15, windowH + 0.156, metal)
      f.face(x, 0.094, y + sill, cw, windowH, colour, PANE)
      if (!regional) {
        f.face(x, 0.123, y + sill, 0.08, windowH, alabaster)
        f.face(x, 0.129, y + sill + 0.73 * windowH, cw, 0.077, alabaster)
        if (cold === 1) f.face(x, 0.141, y + sill + 0.58 * windowH, cw, 0.42 * windowH, 0xbbb7ab)
      }
      if (balcony && j && w > 7 && (k + id) % 3 !== 0) {
        f.box(x, 0.52, y + 0.04, dx, 1.33, 0.185, alabaster)
        f.face(x, 1.18, y + 0.21, dx, 0.87, 0x60808c, PANE)
        f.box(x, 1.18, y + 1.07, dx, 0.078, 0.086, metal)
      }
    }
  }
  for (let k = 0; k <= n; k++) {
    const x = dx * (k - n / 2)
    if (masonry || (kind === 'tower' && k % 3)) continue
    f.box(
      x,
      0.158,
      0,
      duez ? 0.35 : glass ? 0.1 : 0.19,
      duez ? 0.68 : 0.39,
      h,
      duez ? alabaster : regional ? 0x353c39 : colour,
    )
  }
  if (w > 13 && h > 6 && !regional) {
    f.box(0, 0.95, dy - 0.46, Math.min(w * 0.56, 6.5), 2.4, 0.19, metal)
    f.face(0, 0.18, 0.15, 3.1, dy - 0.64, 0x3c5361, CURTAIN, 0, 0, 3, 1)
  }
}

function floorCount(kind, h) {
  return kind === 'duez' ? 9 : Math.max(1, Math.round(h / (kind === 'region' ? 3.92 : 3.28)))
}
function pierRatio(kind, masonry) {
  return masonry ? 0.38 : kind === 'region' ? 0.08 : kind === 'duez' ? 0.18 : 0.25
}
function paleBands(kind) {
  return kind === 'duez' || kind === 'limestone' || kind === 'slab'
}

export function pavilion(b, [id, h, kind, ...rings]) {
  cap(b, rings, h, kind === 'gallery' ? 0x6c8e9d : 0x979895)
  let longest
  for (const ring of rings)
    ring.forEach((p, i) => {
      const f = street(b, p, ring[(i + 1) % ring.length])
      elevation(f, id, h, kind)
      if (!longest || longest.w < f.w) longest = f
    })
  if (kind === 'gallery') {
    const n = Math.ceil(longest.w / 3.3)
    for (let i = 0; i < n; i++)
      longest.box(longest.w * ((i + 0.5) / n - 0.5), -8, h, 0.24, 16, 0.33, alabaster)
  } else if (h > 8 && longest.w > 14) {
    const w = Math.min(longest.w * 0.46, 16)
    longest.box(0, -3.28, h, w, 3.96, 1.31, 0x858483, PANEL)
    longest.box(0, -3.28, h + 1.31, w + 0.32, 4.2, 0.18, metal)
    for (let i = 0; i < 3; i++)
      longest.round(w * (i - 1) * 0.29, -3.28, h + 1.49, 0.82, 0.37, 0xb0aeaa, 0.82, 12)
  }
}
