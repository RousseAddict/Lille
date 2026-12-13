import { BRICK, PANE, ZINC } from './geometry.js'

const cream = 0xe0dbcd,
  steel = 0x484d52,
  shades = [0x6f7e88, 0x627786, 0x8c9a9b, 0x667984]

// Narrow gable ends and the two long elevations have different bay counts.
// Keep the silhouettes at distance, including the recessed attic on the slabs.
export function residenceFront(f, id, h, details) {
  const w = f.w,
    tower = h > 29,
    stepped = id === 11202958,
    fernig = id === 34378837,
    offices = id === 17604663 || id === 34367170 || id === 34367174,
    narrow = tower && w < 14,
    n = narrow ? 1 : Math.max(1, Math.round(w / (offices ? 2.2 : stepped ? 3.86 : 3.12))),
    dx = w / n,
    floors = Math.max(2, Math.round(h / (offices ? 3.33 : 2.93))),
    dy = h / floors,
    brick = tower || fernig || id % 3 === 0,
    colour = tower ? 0xb5694b : stepped ? 0xcebc9f : fernig ? 0xa6654b : brick ? 0xb57659 : 0xe1d9c8
  f.box(0, 0.04, 0, w, 0.19, h, colour, brick ? BRICK : 0)
  f.box(0, 0.16, h - 0.29, w + 0.21, 0.51, 0.32, steel, ZINC)
  f.box(0, 0.14, 0, w, 0.28, 0.49, 0x817a72)
  if (tower && w > 28) {
    f.box(0, -2.12, h, w - 2.9, 3.43, 1.56, 0x969191, ZINC)
    f.box(0, -2.05, h + 1.56, w - 2.32, 3.94, 0.16, steel)
  }
  for (let k = 0; k < floors; k++) {
    const floor = k * dy
    if (offices || stepped || (tower && k % 4 === 0)) f.box(0, 0.147, floor + 0.08, w, 0.28, 0.153, cream)
    for (let i = 0; i < n; i++) {
      const x = dx * (i + 0.5) - w / 2,
        door = k === 0 && !narrow && i % 8 === Math.floor(Math.min(n, 8) / 2),
        balcony = !offices && !tower && w > 9 && k > 0 && (stepped || i % 4 === 1),
        y = floor + (door || balcony ? 0.24 : 0.87),
        width = Math.min(2.43, dx * (offices ? 0.81 : balcony ? 0.71 : 0.564)),
        height = dy - (door || balcony ? 0.58 : 1.31),
        tint = shades[(id + i * 5 + k * 3 + Math.floor(k * i * 0.54)) % 4]
      f.face(x, 0.151, y - 0.096, width + 0.19, height + 0.196, steel)
      f.face(x, 0.17, y, width, height, tint, PANE)
      f.face(x, 0.191, y, 0.072, height, cream)
      if (door) f.box(x, 0.52, y + height + 0.06, width + 0.79, 1.17, 0.174, steel)
      if (balcony) {
        f.box(x, 0.68, floor + 0.09, dx - 0.16, 1.36, 0.17, cream)
        f.box(x, 1.31, floor + 0.19, dx - 0.16, 0.084, 0.876, stepped ? 0x738286 : cream)
        for (const s of [-1, 1]) f.box(x + s * (dx / 2 - 0.105), 0.77, floor + 0.24, 0.093, 1.1, 0.98, cream)
      }
      details.push(() => {
        f.box(x, 0.242, y - 0.094, width + 0.24, 0.23, 0.092, cream)
        f.face(x, 0.198, y + height * 0.77, width, 0.047, cream)
        if ((k * 7 + i + id) % 9 === 0) f.face(x, 0.205, y + height * 0.71, width, height * 0.29, 0xc3bcae)
        if (balcony) f.box(x, 1.33, floor + 1.22, dx - 0.11, 0.097, 0.073, steel)
      })
    }
  }
}

// Walk the four outward-facing elevations in local coordinates.
export function wing(f, x, z, w, d, y, h, color, facade, roof = 0x898882) {
  const g = f.shift(x, z)
  g.box(0, 0, y, w, d, h, color, 0, w, d, roof)
  for (const [u, v, a, length] of [
    [0, d / 2, 0, w],
    [0, -d / 2, Math.PI, w],
    [w / 2, 0, -Math.PI / 2, d],
    [-w / 2, 0, Math.PI / 2, d],
  ]) {
    const wall = g.shift(u, v, a)
    wall.w = length
    facade(wall, y, h)
  }
  return g
}
