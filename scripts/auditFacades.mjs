// Sample the first façade seen from both sides of the street, including oblique views down
// passages. Intersect the actual mesh at several heights. A parcel can have a
// custom front and still expose the default city texture on its side street.
import { readFileSync, writeFileSync } from 'node:fs'
import { generate } from '../src/buildings.js'
import { oldStreets } from '../src/oldStreets.js'
import { museumStreets, postesStreets, portStreets } from './survey.mjs'
import { boisStreets } from '../src/boisBlancsMap.js'
import { downtown } from '../src/downtown.js'
import { quarters } from '../src/quarters.js'
import { districts } from '../src/districts.js'
import { civicDistrict } from '../src/civic.js'
import { landmarks } from '../src/landmarks.js'
import { TREE, WALL, TERRACE, GLASS, WORKSHOP } from '../src/geometry.js'

const levels = [2.2, 6.4, 10.3]
const plans = levels.map(() => new Map())
const generic = new Set([WALL, GLASS, TERRACE, TERRACE + 1, TERRACE + 2, WORKSHOP])
const grid = (v) => Math.floor(v / 12)
const key = (x, z) => x * 4096 + z
function section({ positions: p, colors, indices }, automatic = false) {
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    const x = p[3 * a],
      z = p[3 * a + 2]
    const west = x > -3590 && x < -1800 && z > -555 && z < 1310
    if (!west && (x < -1210 || x > 640 || z < -1600 || z > 2340 || (z > 180 && x > 430))) continue
    const kind = colors[4 * a + 3]
    if (kind === TREE) continue
    const y = p[3 * a + 1],
      u = p[3 * b + 1],
      v = p[3 * c + 1]
    const min = Math.min(y, u, v),
      max = Math.max(y, u, v)
    if (min === max || min > levels.at(-1) || max <= levels[0]) continue
    for (let k = 0; k < levels.length; k++) {
      const h = levels[k]
      if (h < min || h >= max) continue
      // Vertex A is isolated from B and C by the cut plane.
      const [A, B, C] = y >= h === u >= h ? [c, a, b] : y >= h === v >= h ? [b, c, a] : [a, b, c]
      const t = (h - p[A * 3 + 1]) / (p[3 * B + 1] - p[A * 3 + 1]),
        s = (h - p[A * 3 + 1]) / (p[3 * C + 1] - p[A * 3 + 1])
      const x0 = p[A * 3] + t * (p[3 * B] - p[A * 3]),
        z0 = p[A * 3 + 2] + t * (p[3 * B + 2] - p[A * 3 + 2])
      const x1 = p[A * 3] + s * (p[3 * C] - p[A * 3]),
        z1 = p[A * 3 + 2] + s * (p[3 * C + 2] - p[A * 3 + 2])
      if (!Number.isFinite(x0 + x1 + z0 + z1) || Math.hypot(x1 - x0, z1 - z0) < 0.005) continue
      const edge = { x: x0, z: z0, dx: x1 - x0, dz: z1 - z0, kind, base: automatic && generic.has(kind) }
      for (let m = grid(Math.min(x0, x1)); m <= grid(Math.max(x0, x1)); m++) {
        for (let n = grid(Math.min(z0, z1)); n <= grid(Math.max(z0, z1)); n++) {
          const cell = key(m, n)
          if (!plans[k].has(cell)) plans[k].set(cell, [])
          plans[k].get(cell).push(edge)
        }
      }
    }
  }
}
function ray(plan, x, z, u, v) {
  let first,
    d = 42
  const x1 = x + d * u,
    z1 = z + d * v
  for (let m = grid(Math.min(x, x1)); m <= grid(Math.max(x, x1)); m++) {
    for (let n = grid(Math.min(z, z1)); n <= grid(Math.max(z, z1)); n++) {
      const cell = plan.get(key(m, n))
      if (!cell) continue
      for (const edge of cell) {
        const { dx, dz } = edge
        const det = u * dz - v * dx
        if (Math.abs(det) < 1e-8) continue
        const range = ((edge.x - x) * dz - (edge.z - z) * dx) / det
        if (range < 0.2 || range > d) continue
        const t = ((edge.x - x) * v - (edge.z - z) * u) / det
        if (t < 0 || t > 1) continue
        first = edge
        d = range
      }
    }
  }
  return first && { x: x + d * u, z: z + d * v, kind: first.kind, base: first.base }
}
for (const build of [downtown, quarters, civicDistrict, districts])
  for (const batch of build()) section(batch)
section(landmarks())
await generate(new Response(readFileSync('public/assets/lille.bin')), ({ batch }) => section(batch, true))
const failed = ['district,section,street,x,z,height,wallX,wallZ,material']
let defects = 0
for (const [district, rows, minSections, minHits] of [
  ['Vieux-Lille', oldStreets, 406, 132000],
  ['Beaux-Arts', museumStreets, 57, 18500],
  ['Postes', postesStreets, 145, 33000],
  ['Pont de Dunkerque', portStreets, 50, 6000],
  ['Bois-Blancs', boisStreets, 408, 95000],
]) {
  const stats = new Map()
  let samples = 0,
    hits = 0,
    distance = 0,
    count = 0
  for (const [index, { name, points }] of rows.entries()) {
    if (!stats.has(name)) stats.set(name, { base: 0, hits: 0 })
    const row = stats.get(name)
    for (let j = 1; j < points.length; j++) {
      const [a, b] = points[j - 1],
        [c, e] = points[j],
        dx = c - a,
        dz = e - b,
        len = Math.hypot(dx, dz)
      const n = Math.ceil(len / 2.5)
      distance += len
      for (let i = 0; i < n; i++) {
        const x = a + (dx * (i + 0.5)) / n,
          z = b + (dz * (i + 0.5)) / n
        for (const side of [-1, 1])
          for (const angle of [-0.58, 0, 0.58]) {
            const yaw = Math.atan2(dz, dx) + (side * Math.PI) / 2 + angle
            for (const [k, plan] of plans.entries()) {
              samples++
              const hit = ray(plan, x, z, Math.cos(yaw), Math.sin(yaw))
              if (!hit) continue
              hits++
              row.hits++
              if (!hit.base) continue
              count++
              row.base++
              failed.push(
                [
                  district,
                  index,
                  JSON.stringify(name),
                  x.toFixed(2),
                  z.toFixed(2),
                  levels[k],
                  hit.x.toFixed(2),
                  hit.z.toFixed(2),
                  hit.kind,
                ].join(','),
              )
            }
          }
      }
    }
  }
  // Fail closed if a missing mesh, axis list or decoder regression
  // causes a whole neighbourhood to disappear from the measurements.
  if (rows.length < minSections || hits < minHits)
    throw new Error(district + ' incomplete façade survey (' + rows.length + ' sections, ' + hits + ' hits)')
  const bad = [...stats].filter(([, r]) => r.base).sort((a, b) => b[1].base - a[1].base)
  console.log(district, {
    streets: stats.size,
    sections: rows.length,
    metres: Math.round(distance),
    samples,
    hits,
    defaultMaterial: count,
    affected: bad.length,
  })
  if (bad.length) console.table(Object.fromEntries(bad.slice(0, 12)))
  defects += count
}
if (process.env.LILLE_FACADE_CSV) writeFileSync(process.env.LILLE_FACADE_CSV, failed.join('\n') + '\n')
if (defects) process.exitCode = 1
