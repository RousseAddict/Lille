import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { TILE, SLATE, ZINC, TREE } from '../src/geometry.js'

// A roof over a lane can be a legitimate covered passage, so report those
// separately from junction centres and trunks obstructing a through lane.
const cell = (x, z) => Math.floor(x / 16) * 1024 + Math.floor(z / 16)
const roads = [],
  junctions = [],
  samples = new Map()
function sample(x, z, owner, join = false) {
  const id = cell(x, z)
  if (!samples.has(id)) samples.set(id, [])
  samples.get(id).push({ x, z, owner, join })
}
export function registerRoads(nodes, edges) {
  for (const { x, z, arms } of nodes.values()) {
    if (arms.length < 3) continue
    const junction = { x, z, names: arms.map((arm) => arm.name) }
    junctions.push(junction)
    sample(x, z, junction, true)
  }
  for (const [arm] of edges) {
    const {
      origin: { x, z },
      end: { x: u, z: v },
      d,
      r,
      name,
    } = arm
    const n = Math.ceil(d)
    const route = { name, x, z, u, v, r, n, hits: 0, trunks: 0 }
    roads.push(route)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      sample(x + t * (u - x), z + t * (v - z), route)
    }
  }
}
function visit(x, z, u, v, fn) {
  for (let i = Math.floor(x / 16); i <= Math.floor(u / 16); i++)
    for (let j = Math.floor(z / 16); j <= Math.floor(v / 16); j++) {
      const list = samples.get(i * 1024 + j)
      if (list) for (const s of list) fn(s)
    }
}
export function checkTile({ positions: p, colors: c, indices: idx }) {
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      d = idx[i + 2],
      kind = c[a * 4 + 3]
    const x = p[3 * a],
      z = p[3 * a + 2],
      u = p[3 * b],
      v = p[3 * b + 2],
      q = p[3 * d],
      w = p[3 * d + 2]
    if (kind === TREE) {
      // First pair of vertices on each upright tree quad spans its stem.
      if (p[3 * a + 1] >= 0 || p[3 * b + 1] >= 0) continue
      const cx = (x + u) * 0.5,
        cz = (z + v) * 0.5
      visit(cx - 10, cz - 10, cx + 10, cz + 10, (s) => {
        if (!s.join && !s.trunk && (cx - s.x) ** 2 + (cz - s.z) ** 2 < (s.owner.r * 0.65) ** 2) {
          s.trunk = true
          s.owner.trunks++
        }
      })
    } else if (kind === TILE || kind === SLATE || kind === ZINC) {
      const area = (u - x) * (w - z) - (v - z) * (q - x)
      if (Math.abs(area) < 1e-6) continue
      visit(Math.min(x, u, q), Math.min(z, v, w), Math.max(x, u, q), Math.max(z, v, w), (s) => {
        if (s.covered) return
        const m = ((s.x - x) * (w - z) - (s.z - z) * (q - x)) / area
        const t = ((s.z - z) * (u - x) - (s.x - x) * (v - z)) / area
        if (m < 0 || t < 0 || m + t > 1) return
        s.covered = true
        if (s.join) s.owner.covered = true
        else s.owner.hits++
      })
    }
  }
}
export function verifyClearance() {
  const blocked = junctions.filter((j) => j.covered)
  const trees = roads.filter((l) => l.trunks)
  const covered = roads.filter((l) => l.hits)
  assert(
    !covered.some((l) => l.name === 'Rue Saint-Nicolas'),
    'The elevated link must leave Rue Saint-Nicolas open',
  )
  console.log('Clearance audit', {
    junctions: junctions.length,
    blocked: blocked.length,
    trees: trees.length,
    overhead: covered.length,
  })
  if (process.env.LILLE_AUDIT_CSV) {
    const lat = (z) => (50.63715 - z / 111240).toFixed(7),
      lon = (x) => (3.0635 + x / 70750).toFixed(7)
    const rows = roads.map(({ name, x, z, u, v, n, hits, trunks }) =>
      [name, lat(z), lon(x), lat(v), lon(u), n, hits, trunks].join(';'),
    )
    writeFileSync(
      process.env.LILLE_AUDIT_CSV,
      '\ufeffTracé;Latitude début;Longitude début;Latitude fin;Longitude fin;Sondes sur axe;Sous toiture générée;Près d’un tronc généré\n' +
        rows.join('\n') +
        '\n',
    )
  }
  assert(junctions.length > 1700 && roads.length > 10000)
  assert.deepEqual(blocked, [])
  assert.deepEqual(trees.slice(0, 5), [])
  samples.clear()
}
