import { registerRoads } from './clearance.js'
import assert from 'node:assert/strict'
import { ROAD, SETTS, CLAY, SOIL, ARCS, FLAGS } from '../src/geometry.js'
import { paving } from '../src/paving.js'
import { districts } from '../src/districts.js'
import { district } from '../src/stations.js'
import { downtown } from '../src/downtown.js'
import { quarters } from '../src/quarters.js'
import { civicDistrict } from '../src/civic.js'
import { graph, streetNetwork } from '../src/crossings.js'

// Measure the actual meshes. The graph alone cannot tell when a pavement
// from an unrelated district draws above another street.
const surfaces = new Map(),
  stripes = [],
  standalone = []
const cell = (x) => Math.floor(x / 12)
function insert(map, entry, left, top, right, bottom) {
  for (let i = cell(left); i <= cell(right); i++)
    for (let j = cell(top); j <= cell(bottom); j++) {
      const key = i * 1024 + j
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(entry)
    }
}
function at(map, x, z) {
  return map.get(cell(x) * 1024 + cell(z)) ?? []
}

// The Faidherbe and station models don't use districts' shared axes. Read
// the centre of each swept band directly from its two end sections.
function examine({ positions: p, indices: idx, colors: c, coords: uv }, source) {
  for (let j = 0; j < idx.length; j += 3) {
    const a = idx[j],
      b = idx[j + 1],
      d = idx[j + 2],
      mat = c[a * 4 + 3],
      y = p[a * 3 + 1]
    if (
      y < 0 ||
      y > 0.45 ||
      p[b * 3 + 1] !== y ||
      p[d * 3 + 1] !== y ||
      ![ROAD, SETTS, CLAY, SOIL, ARCS, FLAGS].includes(mat)
    )
      continue
    const x = p[a * 3],
      z = p[a * 3 + 2],
      u = p[b * 3],
      v = p[b * 3 + 2],
      s = p[d * 3],
      q = p[d * 3 + 2]
    const quad = b === a + 1 && d === a + 2 && idx[j + 3] === a && idx[j + 4] === d && idx[j + 5] === a + 3
    if (quad && ((source === district && mat === ROAD) || (source === downtown && mat === SETTS))) {
      const length = Math.abs(uv[b * 2] - uv[a * 2]),
        width = Math.abs(uv[d * 2 + 1] - uv[a * 2 + 1])
      if (length >= 3 && width >= 3 && width < 14) {
        const points = [
          [(x + p[(d + 1) * 3]) / 2, (z + p[(d + 1) * 3 + 2]) / 2],
          [(u + s) / 2, (v + q) / 2],
        ]
        standalone.push({ name: source.name, points, radii: [width / 2, width / 2, mat] })
      }
    }
    if (mat === FLAGS) {
      const du = Math.max(uv[a * 2], uv[b * 2], uv[d * 2]) - Math.min(uv[a * 2], uv[b * 2], uv[d * 2])
      const dv =
        Math.max(uv[a * 2 + 1], uv[b * 2 + 1], uv[d * 2 + 1]) -
        Math.min(uv[a * 2 + 1], uv[b * 2 + 1], uv[d * 2 + 1])
      // Thin strips are kerbs, markings, or steps. Only pale pedestrian
      // stripes count as paint; the métro stair treads have similar sizes.
      if (Math.min(du, dv) < 0.58) {
        if (quad && du > 2.5 && du < 4.2 && dv > 0.27 && dv < 0.58 && c[a * 4] > 170)
          stripes.push({ x: (x + s) / 2, z: (z + q) / 2, y, w: du, c: (u - x) / du, s: (v - z) / du })
        continue
      }
    }
    const area = (u - x) * (q - z) - (v - z) * (s - x)
    if (Math.abs(area) < 0.0001) continue
    insert(
      surfaces,
      { x, z, u, v, s, q, y, mat, area },
      Math.min(x, u, s),
      Math.min(z, v, q),
      Math.max(x, u, s),
      Math.max(z, v, q),
    )
  }
}
function surfaceAt(X, Z) {
  let best
  for (const tri of at(surfaces, X, Z)) {
    if (best && tri.y <= best.y) continue
    const { x, z, u, v, s, q, area } = tri
    const a = ((X - x) * (q - z) - (Z - z) * (s - x)) / area
    if (a < -0.00001 || a > 1.00001) continue
    const b = ((u - x) * (Z - z) - (v - z) * (X - x)) / area
    if (b >= -0.00001 && a + b <= 1.00001) best = tri
  }
  return best
}
function check() {
  const roads = []
  examine(paving())
  for (const mesh of districts(roads)) examine(mesh)
  for (const source of [quarters, downtown, district, civicDistrict])
    for (const mesh of source()) examine(mesh, source)
  const { nodes, edges } = streetNetwork(roads)
  const stations = graph(standalone).edges
  assert(edges.length > 10000 && stations.length >= 37)
  registerRoads(nodes, [...edges, ...stations])
  const errors = []
  let samples = 0
  for (const [arm] of [...edges, ...stations]) {
    const {
      d,
      origin: { x, z },
      r,
      angle,
      name,
    } = arm
    const c = Math.cos(angle),
      s = Math.sin(angle),
      n = Math.ceil(d)
    // At most one metre between probes, including on short surveyed bends.
    // The median of some boulevards is planted; the traffic lanes must be clear.
    for (let i = 0; i < n; i++)
      for (const side of [-0.92, -0.46, 0, 0.46, 0.92]) {
        const t = (d * (i + 0.5)) / n,
          u = x + t * c - side * r * s,
          v = z + t * s + side * r * c
        const top = surfaceAt(u, v)
        samples++
        if (!top || top.mat === FLAGS || (side !== 0 && top.mat === SOIL))
          errors.push(name + ' at ' + u.toFixed(1) + ',' + v.toFixed(1))
      }
  }
  assert.equal(errors.length, 0, 'Blocked surface samples: ' + errors.slice(0, 12).join(' / '))
  const painted = new Map()
  let visible = 0
  for (const a of stripes) {
    if (surfaceAt(a.x, a.z)?.y >= a.y) continue
    for (const other of at(painted, a.x, a.z)) {
      const dx = a.x - other.x,
        dz = a.z - other.z
      if (Math.abs(dx * a.c + dz * a.s) < a.w * 0.92 && Math.abs(-dx * a.s + dz * a.c) < 0.4)
        assert.fail('Overlapping crossing stripes at ' + a.x + ',' + a.z)
    }
    insert(painted, a, a.x - 4.2, a.z - 4.2, a.x + 4.2, a.z + 4.2)
    visible++
  }
  assert(visible > 10000)
  const joins = [...nodes.values()].filter((n) => n.arms.length >= 3).length
  console.log('Road audit', {
    segments: edges.length + stations.length,
    joins,
    samples,
    visibleStripes: visible,
  })
}
check()
surfaces.clear()
