import { BRICK, PANEL, PANE, ZINC } from './geometry.js'
import { residenceFront } from './concorde.js'

const concrete = 0xdedacf,
  frame = 0x414954
const glass = [0x6e8795, 0x8a9ea6, 0x536978, 0x7d94a1, 0x829399]

export function palaisFront(f, id, h, details) {
  const red = f.z > 0 && id % 3 === 1,
    offices = f.z < 0 || f.x > 708 || id % 4 === 0
  if (!offices) return residenceFront(f, id, h, details)
  const w = f.w,
    n = Math.max(1, Math.round(w / (red ? 2.75 : 1.65))),
    dx = w / n,
    floors = Math.max(1, Math.round(h / 3.38)),
    dy = h / floors,
    skin = red ? 0x96503d : id % 2 ? 0xadc1c9 : 0xa9a8a4,
    pier = red ? 0.48 : 0.11
  f.box(0, 0.044, 0, w, 0.16, h, skin, red ? BRICK : PANEL)
  f.box(0, 0.103, h - 0.32, w + 0.13, 0.42, 0.34, frame, ZINC)
  for (let k = 0; k < floors; k++) {
    const y = k * dy,
      sill = k === 0 ? 0.22 : red ? 0.77 : 0.51,
      ht = dy - sill - 0.31
    if (k === 0 || k === floors - 1 || !red) f.box(0, 0.175, y + dy - 0.19, w, 0.34, 0.189, frame)
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * dx,
        door = !k && i === Math.floor(n / 2) && w > 7,
        col = glass[(id + i * 11 + k * 7 + Math.floor((i * k) / 4)) % glass.length]
      f.face(x, 0.138, y + sill - 0.06, dx - pier + 0.058, ht + 0.16, frame)
      f.face(x, 0.157, y + sill, dx - pier - 0.062, ht, col, PANE)
      if (door) {
        f.box(x, 0.8, y + dy - 0.53, Math.min(4.7, w), 1.89, 0.18, frame)
        f.face(x, 0.19, y + sill, 0.114, ht, concrete)
      }
      details.push(() => {
        f.face(x, 0.19, y + sill + 0.72 * ht, dx - pier, 0.058, concrete)
        if (red) f.face(x, 0.185, y + sill, 0.059, ht, concrete)
        if ((id + 3 * i + 4 * k) % 13 === 0)
          f.face(x, 0.2, y + sill + 0.59 * ht, dx - pier - 0.08, 0.4 * ht, 0xd7d0c4)
        if (red) f.box(x, 0.23, y + sill - 0.094, dx - pier + 0.13, 0.27, 0.086, concrete)
      })
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = i * dx - w / 2
    f.box(x, 0.178, 0, pier, 0.29, h, red ? skin : frame, red ? BRICK : 0)
  }
}
