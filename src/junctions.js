import { Frame, ROAD, FLAGS, CLAY, SETTS } from './geometry.js'
import { routes, tile } from './paving.js'
import { boulevards, solferino, lanes } from './routes.js'

// Register the earlier swept streets that predate the shared road graph.
export function centralStreets() {
  const list = []
  function add(name, points, r, w, mat = ROAD, kerb = 0.17) {
    list.push({ name, points, radii: [r, w, mat], kerb })
  }
  add('nationale', routes.nationale, 4.34, 13.83)
  // Three lateral entrances and Rue Masséna meet Rue Nationale at Place de Strasbourg.
  for (const point of [
    [-586, 311],
    [-511, 428],
    [-688, 284],
  ]) {
    add('strasbourg' + point.join(','), [[-590, 363], point], 3.04, 3.04, ROAD, 0.107)
  }
  add('solferino', routes.solferino, 5, 12.6, ROAD, 0.272)
  for (const points of solferino) add('solferino', points, 3.43, 12.24, ROAD, 0.265)
  for (const [name, points] of Object.entries(boulevards)) add(name, points, 8, 14.96, ROAD, 0.376)
  for (const [name, points] of Object.entries(lanes)) {
    const wide = ['gand', 'chaussee', 'monnaie', 'angleterre'].includes(name)
    add(name, points, wide ? 2.24 : 1.41, wide ? 7.29 : 4.93, SETTS)
  }
  add('royale', routes.royale, 2.74, 8.41, CLAY)
  add('esquermoise', routes.esquermoise, 2.49, 9.7, SETTS)
  add('debris', routes.debris, 2.16, 6.4, SETTS)
  add('station', routes.station, 2.75, 8.27, CLAY)
  add('thiers', routes.thiers, 3.86, 9.78, SETTS)
  // The access roads on the three sides of Place de la République are
  // swept in two independent models, along the museum's local axes.
  const square = new Frame(null, -168.3, 640.5, -0.854)
  function point(x, z) {
    const [u, , v] = square.p(x, 0, z)
    return [u, v]
  }
  for (const z of [-81, 101]) add('republique' + z, [point(-49.5, z), point(49.5, z)], 5.3, 5.3, ROAD, 0.062)
  for (const s of [-1, 1])
    add('republiqueEntree' + s, [point(41.5 * s, 7), point(98.5 * s, 7)], 4.5, 4.5, ROAD, 0.062)
  add('republiqueOuest', [point(-49, -171.5), point(-49, 170)], 4.5, 4.5, ROAD, 0.062)
  add(
    'gare',
    [
      [457, 138],
      [486, 163],
    ],
    4.68,
    4.68,
    ROAD,
    0.086,
  )

  return list
}

// Tile the lines in metres. Adjacent districts can meet in the middle of an
// edge or have slightly different survey points for the same T junction.
function spatialIndex() {
  const cells = new Map()
  return (a, visit, insert = true) => {
    const reach = a.w + 1
    const left = Math.floor((Math.min(a.origin.x, a.end.x) - reach) / 32)
    const right = Math.floor((Math.max(a.origin.x, a.end.x) + reach) / 32)
    const top = Math.floor((Math.min(a.origin.z, a.end.z) - reach) / 32)
    const bottom = Math.floor((Math.max(a.origin.z, a.end.z) + reach) / 32)
    const seen = new Set()
    for (let x = left; x <= right; x++)
      for (let z = top; z <= bottom; z++) {
        const key = x * 1024 + z
        if (!cells.has(key)) cells.set(key, [])
        const list = cells.get(key)
        for (const other of list)
          if (!seen.has(other)) {
            seen.add(other)
            visit(other)
          }
        if (insert) list.push(a)
      }
  }
}

// In a's frame, intersect the road strip with the footprint of the second
// street's pavements. The bounds are projections onto both of b's axes.
// This keeps even the far shoulder clear on an oblique approach.
function overlap(a, b) {
  const dx = b.origin.x - a.origin.x,
    dz = b.origin.z - a.origin.z
  const cos = a.c * b.c + a.s * b.s,
    sin = a.s * b.c - a.c * b.s
  let lo = 0,
    hi = a.d
  function clip(c, offset, min, max) {
    if (Math.abs(c) < 1e-6) return min <= offset && offset <= max
    const u = (min - offset) / c,
      v = (max - offset) / c
    lo = Math.max(lo, Math.min(u, v))
    hi = Math.min(hi, Math.max(u, v))
    return hi > lo
  }
  const pad = Math.abs(sin) * a.r + 0.6
  const width = b.w + Math.abs(cos) * a.r + 0.21
  if (!clip(cos, -dx * b.c - dz * b.s, -pad, b.d + pad)) return
  if (!clip(sin, dx * b.s - dz * b.c, -width, width)) return
  const extent = Math.abs(sin) * b.w + 0.6
  const x = dx * a.c + dz * a.s
  lo = Math.max(lo, x + Math.min(0, b.d * cos) - extent)
  hi = Math.min(hi, x + Math.max(0, b.d * cos) + extent)
  // Pavers and asphalt use separate heights so the two surfaces never
  // flicker where they meet. Asphalt carries through the junction.
  if (hi - lo > 0.01)
    a.repairs.push({ lo, hi, y: Math.max(a.kerb, b.kerb) + (a.mat === ROAD ? 0.018 : 0.012) })
}

function finishSurface(b, edge) {
  if (!edge.repairs.length) return
  const { origin, angle, r, mat, d } = edge
  const f = new Frame(b, origin.x, origin.z, angle)
  const color = mat === CLAY ? 0x89604d : mat === SETTS ? 0x94887b : 0x605e5c
  const merged = []
  for (const span of edge.repairs.sort((a, b) => a.lo - b.lo)) {
    const prev = merged.at(-1)
    if (prev && prev.hi + 2.5 >= span.lo) {
      prev.hi = Math.max(prev.hi, span.hi)
      prev.y = Math.max(prev.y, span.y)
    } else merged.push(span)
  }
  for (const { lo, hi, y } of merged) {
    const start = lo < 0.6 ? -0.09 : lo,
      end = hi > d - 0.6 ? d + 0.09 : hi
    // UVs use a common origin so overlapping arms share one road texture.
    function strip(a, c, y0, y1) {
      const p = f.p(a, y0, -r),
        q = f.p(c, y1, -r),
        s = f.p(c, y1, r),
        t = f.p(a, y0, r)
      const uv = ([x, , z]) => [x, z]
      b.tri(p, q, s, color, mat, uv(p), uv(q), uv(s))
      b.tri(p, s, t, color, mat, uv(p), uv(s), uv(t))
    }
    strip(start, end, y, y)
    if (start > 0) strip(Math.max(0, start - 1.22), start, 0.023, y)
    if (end < d) strip(end, Math.min(d, end + 1.22), y, 0.023)
  }
}

function drawCrosswalk(b, { x, z, y, r, angle, length }) {
  const f = new Frame(b, x, z, angle)
  const count = Math.max(3, Math.floor((r * 2) / 0.85)),
    step = (2 * r - 0.39) / count
  for (let i = 0; i < count; i++)
    tile(f, 0, (i + 0.5 - count / 2) * step, y, length, step * 0.49, 0xe6e0d4, FLAGS)
}

// Defer the individual district passes until the final road heights are known.
export function crosswalk(f, offset, r, y, length = 2.63) {
  const [x, , z] = f.p(offset, 0, 0)
  const mark = { x, z, r, y, angle: f.a, length }
  if (f.b.roads) (f.b.roads.walks ??= []).push(mark)
  else drawCrosswalk(f.b, mark)
}

function crosswalksOverlap(a, b) {
  const dx = a.x - b.x,
    dz = a.z - b.z
  const c = Math.abs(Math.cos(a.angle - b.angle)),
    s = Math.abs(Math.sin(a.angle - b.angle))
  for (const [u, v] of [
    [a, b],
    [b, a],
  ]) {
    const cos = Math.cos(u.angle),
      sin = Math.sin(u.angle)
    if (Math.abs(dx * cos + dz * sin) > u.length / 2 + (v.length * c) / 2 + v.r * s + 0.96) return false
    if (Math.abs(dx * sin - dz * cos) > u.r + v.r * c + (v.length * s) / 2 + 0.4) return false
  }
  return true
}

function paintCrossings(b, marks, nearby) {
  const accepted = spatialIndex()
  for (const mark of marks.sort((a, b) => b.y - a.y)) {
    const box = { origin: mark, end: mark, w: mark.r + 2 }
    let clear = true
    accepted(
      box,
      (other) => {
        if (crosswalksOverlap(mark, other.origin)) clear = false
      },
      false,
    )
    if (!clear) continue
    nearby(
      box,
      (a) => {
        const dx = mark.x - a.origin.x,
          dz = mark.z - a.origin.z
        const along = dx * a.c + dz * a.s,
          across = Math.abs(dx * a.s - dz * a.c)
        const cos = Math.abs(Math.cos(mark.angle - a.angle))
        if (along >= 0 && along <= a.d && across < a.r + 0.85 && cos < 0.73) clear = false
        if (across > a.r + mark.r) return
        for (const { lo, hi, y } of a.repairs)
          if (along > lo - mark.r && along < hi + mark.r) mark.y = Math.max(mark.y, y + 0.017)
      },
      false,
    )
    if (clear) {
      accepted(box, () => {})
      drawCrosswalk(b, mark)
    }
  }
}

export function stitch(b, edges, marks = []) {
  const nearby = spatialIndex()
  for (const [a] of edges) {
    a.s = Math.sin(a.angle)
    a.c = Math.cos(a.angle)
    a.repairs = []
    // Keep the western approach clear of the Sacré-Coeur forecourt.
    if (a.name === 'solferino' && a.end.x === -802) a.repairs.push({ lo: a.d - 26, hi: a.d, y: 0.29 })
    // The octagonal pavement apron overlaps both entrances to Place de Strasbourg.
    if (a.name === 'nationale') {
      if (a.origin.x === -617) a.repairs.push({ lo: 0, hi: 11, y: 0.123 })
      if (a.end.x === -563) a.repairs.push({ lo: a.d - 11, hi: a.d, y: 0.123 })
      if (a.origin.x === -563) a.repairs.push({ lo: 0, hi: a.d, y: 0.123 })
    }
    nearby(a, (other) => {
      // The surveyed local and park networks already clear their own footways.
      if (a.name === other.name || (a.group && other.group)) return
      // Liberté and Vauban run above ordinary approaches. Keep their central
      // reservations and existing paint except where the two meet each other.
      if (a.kerb < 0.35 || other.kerb >= 0.35) overlap(a, other)
      if (other.kerb < 0.35 || a.kerb >= 0.35) overlap(other, a)
    })
  }
  for (const [a] of edges) finishSurface(b, a)
  for (const [a] of edges) {
    if (a.name !== 'nationale' && a.name !== 'solferino') continue
    const junction = a.name === 'nationale' ? [-481, 291] : [-1043, 302]
    for (const end of [a.origin, a.end]) {
      if (end.x !== junction[0] || end.z !== junction[1]) continue
      const t = end === a.origin ? 14 : a.d - 14
      marks.push({
        x: a.origin.x + t * a.c,
        z: a.origin.z + t * a.s,
        r: a.r,
        angle: a.angle,
        y: 0.302,
        length: 3.28,
      })
    }
  }
  paintCrossings(b, marks, nearby)
}
