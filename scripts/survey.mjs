import { axes } from '../src/streetAxes.js'
import { boisStreets, inBoisBlancs } from '../src/boisBlancsMap.js'
import { insideOldTown, oldStreets } from '../src/oldStreets.js'

export const portStreets = []
export const museumStreets = []
for (const [name, lines] of axes)
  for (const [, ...xy] of lines) {
    const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(2 * i, 2 * i + 2))
    // Keep only the approaches and quays, even on long arterial roads.
    let run
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      if (Math.hypot((x + u) / 2 + 2178, (z + v) / 2 - 610) > 231) {
        run = null
        continue
      }
      if (!run) {
        run = [points[i - 1]]
        portStreets.push({ name, points: run })
      }
      run.push(points[i])
    }
    if (points.some(([x, z]) => Math.hypot(x + 58, z - 730) < 205)) museumStreets.push({ name, points })
  }

const key = (x, z) => x * 2048 + z,
  cell = (v) => Math.floor(v / 24)
function insert(map, x0, z0, x1, z1, value) {
  for (let i = cell(x0); i <= cell(x1); i++)
    for (let j = cell(z0); j <= cell(z1); j++) {
      const k = key(i, j)
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(value)
    }
}
const nearby = (index, x, z) => index.get(key(cell(x), cell(z))) ?? []
function inside(x, z, ring) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [u, v] = ring[j]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) hit = !hit
  }
  return hit
}
function segment([a, b], [u, v]) {
  const dx = u - a,
    dz = v - b
  return { a, b, dx, dz, length: Math.hypot(dx, dz) }
}
function foot(line, x, z) {
  const { a, b, dx, dz, length } = line
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (length * length)))
  return [a + dx * t - x, b + dz * t - z]
}

// Follow both sections of Rue des Postes and the two rings. Sample the
// adjoining streets only while inside the corridor. Some IGN polylines
// continue several hundred metres into the next neighbourhood.
export const postesStreets = []
const main = new Set(['Rue des Postes', 'Place de la Solidarite', 'Place Barthélemy Dorez'])
const spine = []
for (const [name, lines] of axes) {
  if (!main.has(name)) continue
  for (const [, ...xy] of lines) {
    const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(2 * i, 2 * i + 2))
    postesStreets.push({ name, points })
    for (let i = 1; i < points.length; i++) spine.push(segment(points[i - 1], points[i]))
  }
}
function nearPostes(x, z) {
  return (
    Math.hypot(x + 953.5, z - 2094) <= 131 ||
    Math.hypot(x + 680.5, z - 1565.5) <= 104 ||
    spine.some((s) => s.length && Math.hypot(...foot(s, x, z)) <= 73)
  )
}
for (const [name, lines] of axes) {
  if (main.has(name)) continue
  for (const [, ...xy] of lines) {
    let points = []
    function emit() {
      if (points.length > 1) postesStreets.push({ name, points })
      points = []
    }
    for (let i = 2; i < xy.length; i += 2) {
      const x = xy[i - 2],
        z = xy[i - 1],
        dx = xy[i] - x,
        dz = xy[i + 1] - z
      const n = Math.ceil(Math.hypot(dx, dz) / 5)
      const at = (j) => [x + (dx * j) / n, z + (dz * j) / n]
      if (
        Math.max(x, xy[i]) < -1100 ||
        Math.min(x, xy[i]) > -280 ||
        Math.max(z, xy[i + 1]) < 880 ||
        Math.min(z, xy[i + 1]) > 2230
      ) {
        emit()
        continue
      }
      for (let j = 0; j < n; j++) {
        if (name === 'Cité des Quatre Chemins' || nearPostes(...at(j + 0.5))) {
          if (!points.length) points.push(at(j))
        } else if (points.length) {
          if (j > 0) points.push(at(j))
          emit()
        }
      }
      if (points.length && n) points.push(xy.slice(i, i + 2))
    }
    emit()
  }
}

// Index the building fabric, including the structures that are replaced with
// surveyed meshes. Their neighbours still need to recognise the shared wall.
export function streetSurvey(buildings, facades) {
  const segments = new Map(),
    parcels = new Map(),
    drawn = new Map()
  for (const { points } of [
    ...oldStreets,
    ...museumStreets,
    ...postesStreets,
    ...boisStreets,
    ...portStreets,
  ]) {
    for (let j = 1; j < points.length; j++) {
      const l = segment(points[j - 1], points[j])
      if (!l.length) continue
      const [a, b] = points[j - 1],
        [c, d] = points[j]
      insert(segments, Math.min(a, c) - 60, Math.min(b, d) - 60, Math.max(a, c) + 60, Math.max(b, d) + 60, l)
    }
  }
  for (const [id, x, z, u, v] of facades) {
    if (!drawn.has(id)) drawn.set(id, [])
    drawn.get(id).push(segment([x, z], [u, v]))
  }
  for (const { id, geometry } of buildings.values()) {
    for (const poly of geometry.coordinates) {
      const [lon, lat] = poly[0][0]
      if (lon < 3.012 || lon > 3.075 || lat < 50.615 || lat > 50.654) continue
      const rings = poly.map((r) =>
        r.slice(1).map(([x, y]) => [(x - 3.0635) * 70750, (50.63715 - y) * 111240]),
      )
      const xs = rings[0].map((p) => p[0]),
        zs = rings[0].map((p) => p[1])
      insert(parcels, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), { id, rings })
    }
  }
  function partyWall(x, z, id) {
    return nearby(parcels, x, z).some(
      (p) => p.id !== id && inside(x, z, p.rings[0]) && !p.rings.slice(1).some((r) => inside(x, z, r)),
    )
  }
  function streetSide(x, z, nx, nz) {
    for (let l of nearby(segments, x, z)) {
      const [u, v] = foot(l, x, z)
      const d = Math.hypot(u, v)
      if (d < 26 && nx * u + nz * v > d * 0.45) return true
    }
    return false
  }
  function exposed(id, old, a, b, sign, interior) {
    const l = segment(a, b)
    const cx = (a[0] + b[0]) * 0.5,
      cz = (a[1] + b[1]) * 0.5
    const nx = (-l.dz * sign) / l.length,
      nz = (l.dx * sign) / l.length
    if (l.length < 0.55) return 1
    // Account for rounding and for edges split around doorways.
    for (const prev of old) {
      if (
        Math.abs(prev.dx * nx + prev.dz * nz) < prev.length * 0.14 &&
        Math.hypot(...foot(prev, cx, cz)) < 0.58
      )
        return 0
    }
    let occupied = 0
    for (const t of [0.19, 0.5, 0.81])
      if (partyWall(a[0] + t * l.dx + nx * 0.55, a[1] + t * l.dz + nz * 0.55, id)) occupied++
    if (occupied === 3) return 1
    if (!interior && !occupied && streetSide(cx, cz, nx, nz)) return 3
    return 2
  }
  // Two bits per edge, packed in ring order. 0 = separately drawn street
  // elevation, 1 = party wall, 2 = courtyard or side, 3 = full frontage.
  const stats = { plots: 0, edges: [0, 0, 0, 0] }
  function scan(id, x, z, outer, holes) {
    if (!insideOldTown(x, z) && !inBoisBlancs(x, z)) {
      const reach = nearby(segments, x, z)
      const margin = Math.max(...outer.map((p) => Math.hypot(x - p.x / 10, z - p.y / 10)))
      // A long wing can front the street while its centre is outside the
      // spatial index, as at Square Toulouse-Lautrec. Check its ends too.
      const near = (u, v) => nearby(segments, u, v).some((l) => Math.hypot(...foot(l, u, v)) <= 51)
      if (
        !reach.some((l) => Math.hypot(...foot(l, x, z)) <= margin + 51) &&
        !outer.some((p) => near(p.x / 10, p.y / 10))
      )
        return
    }
    stats.plots++
    const words = [],
      old = drawn.get(+id.slice(9)) ?? []
    let cursor = 0
    for (const [k, vertices] of [outer, ...holes].entries()) {
      const ring = vertices.map((p) => [p.x / 10, p.y / 10])
      const area = ring.reduce(
        (s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0],
        0,
      )
      const sign = area > 0 === (k === 0) ? -1 : 1
      for (let j = 0; j < ring.length; j++) {
        const side = exposed(id, old, ring[j], ring[(j + 1) % ring.length], sign, k > 0)
        stats.edges[side]++
        const i = cursor >> 3
        words[i] = (words[i] ?? 0) | (side << ((cursor & 7) * 2))
        cursor++
      }
    }
    return words
  }
  return { scan, stats }
}
