import { BRICK, ZINC } from './geometry.js'
import { sash } from './stonework.js'
import { plaque } from './streetsWest.js'
const cream = 0xe3d5bd,
  iron = 0x434649

// The stepped residence faces both the garden and Rue des Stations.
// The stair cores are taller than the wings with continuous balconies.
export function vaillant(f, id, h, details) {
  const deco = id === 34395601,
    school = id === 34398194 || id === 34398192 || id === 34398182
  const flats = id === 34372146 || id === 34372142 || id === 34372139 || id === 34398263
  if (!deco && !school && !flats) return false
  const w = f.w,
    n = Math.max(1, Math.round(w / (school ? 3.72 : 3.17))),
    dx = w / n,
    floors = Math.max(2, Math.round(h / (school ? 3.51 : deco ? 3.36 : 3.08))),
    dy = h / floors
  f.box(0, 0.024, 0, w, 0.225, h, school ? 0xac6049 : deco ? 0xb8704e : 0x9c8271, BRICK)
  const balcony = flats && w > 9 && id !== 34398263
  f.box(0, 0.18, h - 0.21, w + 0.26, 0.71, 0.32, cream)
  if (flats && w > 24) f.box(0, -3.1, h, w * 0.217, 4.46, 1.3, 0xb2a69a, ZINC)
  for (let j = 0; j < floors; j++) {
    const y = j * dy
    f.box(0, 0.177, y, w, balcony ? 1.52 : 0.48, 0.17, cream)
    if (j > 0 && balcony) {
      f.box(0, 0.98, y + 0.13, w, 0.085, 0.83, 0x757879)
      f.box(0, 0.98, y + 1.035, w, 0.068, 0.071, iron)
    }
    for (let i = 0; i < n; i++) {
      const x = dx * (i + 0.5) - w / 2,
        door = j === 0 && i === Math.floor(n / 2)
      const bottom = y + (door || balcony ? 0.25 : 0.792),
        opening = dx * (flats ? 0.78 : 0.621),
        height = y + dy - bottom - 0.37
      f.face(x, 0.163, bottom - 0.122, opening + 0.29, height + 0.22, iron)
      sash(
        f,
        x,
        0.184,
        bottom,
        opening,
        height,
        (i + j) % 3 ? 0x596874 : 0x7b8585,
        cream,
        flats ? 3 : 2,
        school ? 3 : 2,
      )
      if (door && w > 6) f.box(x, 0.66, y + dy - 0.31, dx * 1.36, 1.44, 0.173, cream)
      if (deco && j > 0) {
        f.box(x, 0.376, y - 0.22, dx * 0.69, 0.39, 0.553, cream)
        for (let s of [-1, 1]) f.box(x + s * dx * 0.342, 0.326, y - 0.16, 0.224, 0.47, dy, cream)
        if (j === floors - 1) f.box(x, 0.212, h, dx * 0.701, 0.483, 1.06, cream, 0, 0.51, 0.48)
      }
      details.push(() => {
        if (balcony && j > 0) {
          f.box(x - dx / 2, 0.65, y + 0.14, 0.111, 0.967, dy, cream)
          for (let k = -4; k <= 4; k++) f.face(x + (k * dx) / 9, 1.036, y + 0.19, 0.038, 0.83, cream)
        } else f.box(x, 0.243, bottom - 0.14, opening + 0.38, 0.46, 0.14, cream)
      })
    }
  }
  if (id === 34398263 && w > 40) plaque(f, 'vaillant', w / 2 - 1.32, 0.426, 3.3, 2.27)
  if (id === 34372146 && w > 35 && f.c > 0) plaque(f, 'stationsRue', -w / 2 + 1.3, 0.934, 2.94, 2.04)
  return true
}
