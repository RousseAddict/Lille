import { Batch, Frame, WORKSHOP, TERRACE, BRICK, PANE, ROAD } from './geometry.js'
import { nearbyAxes } from './perimeterStreets.js'
import { balcony, curtain, dormer } from './downtown.js'
import { lamp, pedestrian } from './street.js'
import { parked } from './streetsWest.js'
import { tile } from './paving.js'
import { HOUSE, FLEMISH, ASHLAR, DEPOT, joinery } from './frontage.js'
const paint = [0xbabbbd, 0x3a444e, 0x314263, 0x863532, 0x516764, 0x616167, 0xe8e7df]
const step = 80,
  key = (x, z) => Math.floor(x / step) * 256 + Math.floor(z / step)
const cream = 0xded1b9,
  iron = 0x394043
// The worker sends exposed wall candidates as ten floats per edge. Index once,
// then only build cornices, ironwork and dormers for the nearby 80 m cells.
export class StreetRelief {
  constructor(city, small) {
    this.city = city
    this.radius = small ? 120 : 175
    this.cells = new Map()
    this.active = new Map()
    this.last = null
  }
  index(rows, fixtures = []) {
    for (let i = 0; i < fixtures.length; i += 4) {
      const k = key(fixtures[i], fixtures[i + 1])
      if (!this.cells.has(k)) this.cells.set(k, [])
      const cell = this.cells.get(k)
      if (!cell.fixtures) cell.fixtures = []
      cell.fixtures.push(fixtures.slice(i, i + 4))
    }
    for (let i = 0; i < rows.length; i += 10) {
      const x = (rows[i] + rows[i + 2]) * 0.5,
        z = (rows[i + 1] + rows[i + 3]) * 0.5
      const k = key(x, z)
      if (!this.cells.has(k)) this.cells.set(k, [])
      this.cells.get(k).push(rows, i)
    }
  }
  update(x, z, height) {
    const k = height > 210 ? null : key(x, z)
    if (this.last === k) return
    this.last = k
    const needed = new Set()
    if (k !== null) {
      const reach = Math.ceil(this.radius / step)
      for (let a = -reach; a <= reach; a++)
        for (let c = -reach; c <= reach; c++) {
          const id = k + a * 256 + c
          if (!this.cells.has(id) || Math.hypot(a, c) > this.radius / step + 0.82) continue
          needed.add(id)
        }
    }
    for (const [id, mesh] of this.active)
      if (!needed.has(id)) {
        if (mesh) {
          this.city.scene.remove(mesh)
          mesh.geometry.dispose()
        }
        this.active.delete(id)
      }
    for (const id of needed) {
      if (this.active.has(id)) continue
      const batch = reliefBatch(this.cells.get(id))
      this.active.set(id, batch.indices.length ? this.city.add(batch) : null)
    }
  }
}
export function reliefBatch(cell) {
  const b = new Batch()
  for (const [x, z, a, kind] of cell.fixtures ?? []) {
    const f = new Frame(b, x, z, a)
    const seed = Math.round(Math.abs(x * 21 + z * 13))
    if (kind < 3) {
      tile(f, 0, 0, 0.131, 5.41, 2.33, 0x786f6a, ROAD)
      parked(f, paint[seed % paint.length], 0.135)
      for (const s of [-1, 1]) f.box(s * 2.59, 0, 0.134, 0.092, 1.96, 0.013, cream)
    } else if (kind === 3) lamp(f, 0, 0, 0.13, 6.24)
    else if (kind === 4)
      pedestrian(f.shift(0, 0, Math.PI * 0.5), 1.62 + (seed % 26) / 100, 0x966753, seed, 0.13)
    else {
      f.round(0, 0, 0.125, 0.083, 1.034, iron, 0.066, 7)
      f.round(0, 0, 1.068, 0.079, 0.077, cream, 0.078, 7)
    }
  }
  for (let i = 0; i < cell.length; i += 2) {
    const row = cell[i],
      offset = cell[i + 1]
    const [x, z, u, v, h, rise, bays, floors, walls, style] = row.subarray(offset, offset + 10)
    const cx = (x + u) / 2,
      cz = (z + v) / 2,
      w = Math.hypot(u - x, v - z),
      nx = (z - v) / w,
      nz = (u - x) / w
    let distance = walls === WORKSHOP ? 42 : 22,
      side = 0,
      shop = false
    for (const seg of nearbyAxes(cx, cz)) {
      const t = Math.min(1, Math.max(0, ((cx - seg.x) * seg.dx + (cz - seg.z) * seg.dz) / seg.l))
      const dx = seg.x + t * seg.dx - cx,
        dz = seg.z + t * seg.dz - cz,
        d = Math.hypot(dx, dz)
      const normal = dx * nx + dz * nz
      if (d > 1.4 && d < distance && Math.abs(normal) > d * 0.76) {
        distance = d
        side = Math.sign(normal)
        shop =
          /Legrand|Caulier|Bouvines|Long Pot|Lannoy|Gambetta|Artois|Nationale|Solférino|Victor Hugo|Vauban|Masséna/.test(
            seg.name,
          )
      }
    }
    if (walls >= HOUSE) {
      const f = new Frame(b, cx, cz, Math.atan2(v - z, u - x))
      const front = style >= 8 ? style >= 16 : side === 1 || (walls === DEPOT && w > 12)
      joinery(f, w, h, walls, bays, floors, style % 8, front)
      if ((walls === HOUSE || walls === FLEMISH || walls === ASHLAR) && front && rise > 1.83 && w > 4) {
        if ((style % 8) % 3) dormer(f, 0, h + 0.05, 1.25, style % 2 === 1)
        if (style % 2 === 0) f.box(w * 0.321, -1.42, h, 0.71, 0.65, rise + 0.63, 0x995842, BRICK)
      }
      continue
    }
    if (!side) continue
    const f = new Frame(b, cx, cz, Math.atan2(v - z, u - x) + (side < 0 ? Math.PI : 0))
    const sx = w / bays,
      sy = h / floors,
      stone = style % 2 ? cream : 0xbcae9a
    f.box(0, 0.147, h - 0.235, w + 0.09, 0.523, 0.254, stone)
    f.box(0, 0.08, 0.09, w, 0.186, 0.379, 0x82776e)
    if (walls === WORKSHOP) {
      for (let j = 0; j < bays; j++) {
        const a = (j + 0.5 - bays / 2) * sx
        f.box(a - sx / 2, 0.09, 0.14, 0.213, 0.283, h - 0.18, iron)
        if (j % 3 === 1 && h > 4.2) {
          f.box(a, 0.081, 0.11, sx * 0.72, 0.22, 3.91, 0x334856)
          for (let y = 0.38; y < 3.67; y += 0.283) f.face(a, 0.211, y, sx * 0.67, 0.203, 0x5c747f)
          f.box(a, 0.66, 4.03, sx * 0.89, 1.46, 0.218, iron)
          for (const s of [-1, 1]) f.box(a + s * sx * 0.347, 0.372, 0.125, 0.128, 0.128, 1.12, 0xe2a73a)
        }
      }
      continue
    }
    if (walls < TERRACE) {
      for (let j = 1; j < floors; j++) f.box(0, 0.073, j * sy - 0.254, w, 0.35, 0.256, stone)
      for (let i = 0; i <= bays; i += 2) f.box(i * sx - w / 2, 0.064, 0.15, 0.14, 0.18, h - 0.15, stone)
      continue
    }
    for (let j = 1; j < floors; j++) {
      f.box(0, 0.12, j * sy - 0.09, w, 0.264, 0.093, stone)
      for (let k = 0; k < bays; k++) {
        const a = (k + 0.5 - bays * 0.5) * sx
        f.box(a, 0.141, j * sy + 0.195, 0.693 * sx, 0.388, 0.128, cream)
        if (style % 2) f.box(a, 0.125, (j + 0.829) * sy, 0.173, 0.231, 0.231, stone, 0, 0.294, 0.22)
        if (j === 1 && style === 6 && k % 2 && w > 5.1) balcony(f, a, j * sy + 0.29, 0.72 * sx, 0.75)
      }
    }
    f.box(0.5 * w - 0.133, 0.177, 0.273, 0.113, 0.106, h - 0.328, iron)
    if (shop && style % 2 === 0 && w > 4.35 && floors > 1) {
      f.box(0, 0.11, 0.25, w - 0.29, 0.33, sy - 0.43, iron)
      for (let j = 0; j < bays; j++)
        f.face((j + 0.5 - bays * 0.5) * sx, 0.286, 0.49, sx - 0.31, sy - 0.84, 0x486372, PANE)
      for (const s of [-1, 1]) f.box(s * (w * 0.5 - 0.197), 0.19, 0.26, 0.173, 0.342, sy - 0.445, stone)
      f.box(0, 0.294, sy - 0.82, w - 0.39, 0.14, 0.464, [0x713229, 0x405447, 0x303a48, 0x4f3028][style / 2])
      for (let j = 0; j < bays; j++) {
        const x = (j + 0.5 - bays * 0.5) * sx
        f.box(x, 0.313, 0.48, 0.049, 0.072, sy - 1.29, iron)
        f.box(x, 0.332, sy - 1.22, sx - 0.24, 0.068, 0.074, iron)
      }
      curtain(f, 0, sy - 0.16, w - 0.22, 0.83, [0x713229, 0x405447, 0x303a48, 0x4f3028][style / 2])
    }
    if (rise > 1.83 && w > 4) {
      const n = Math.max(1, Math.round(w / 5.2))
      if (style % 3)
        for (let j = 0; j < n; j++) dormer(f, ((j + 0.5 - n / 2) * w) / n, h + 0.05, 1.19, style % 2 === 1)
      if (style % 2 === 0) f.box(w * 0.299, -1.53, h, 0.81, 0.68, rise + 0.71, 0x90503a, BRICK)
    }
  }
  return b.finish()
}
