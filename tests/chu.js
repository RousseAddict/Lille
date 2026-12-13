import assert from 'node:assert/strict'
import { line1, westbound, eastbound, railway, railOverpass } from '../src/chuAxes.js'
import { stops, trackLevel } from '../src/chuMetro.js'
import { chuPlots } from '../src/chuPlots.js'
import { bridges, profile } from '../src/lambret.js'
import { dedicated } from '../src/extension.js'
import { oldBlocks } from '../src/oldBlocks.js'
import { inCity } from '../src/reportData.js'
import { places } from '../src/places.js'
import { distanceToAxis } from '../src/perimeterStreets.js'

const ids = new Set(chuPlots.map(([id]) => id))
assert.equal(ids.size, 162)
for (const id of [...ids, 34363241, 34361109]) assert(dedicated.includes(id))
const fronts = Object.values(oldBlocks)
  .flat()
  .filter(([, x, z]) => x < -2400 && z > 2070 && z < 2310)
assert(new Set(fronts.map(([id]) => id)).size > 130)
for (const point of places.filter((p) => p.z > 2500)) assert(inCity(point), point.file)

function segments(path) {
  return path.slice(1).map(([u, v], i) => {
    const [x, z] = path[i],
      dx = u - x,
      dz = v - z
    return { x, z, dx, dz, l: dx * dx + dz * dz }
  })
}
const track = segments(line1)
const { dist, levels } = profile(line1, trackLevel)
for (let i = 1; i < dist.length; i++) {
  assert(dist[i] > dist[i - 1])
  assert(Math.abs(levels[i] - levels[i - 1]) < 0.055 * (dist[i] - dist[i - 1]), 'Discontinuous guideway')
}
for (const [x, z, , id] of stops) {
  const i = track.findIndex((seg) => distanceToAxis(x, z, seg) < 1)
  assert(i >= 0, id)
  assert.equal(levels[i], 8.48)
  assert.equal(levels[i + 1], 8.48)
}

// Check the entire strip under each deck, including the lane edges.
for (const [points, , , grade] of bridges) {
  const rail = points === railOverpass
  const lower = rail ? segments(railway) : [...segments(eastbound), ...segments(westbound)]
  const { levels } = profile(points, grade)
  let clearance = Infinity
  for (const [i, { x, z, dx, dz, l }] of segments(points).entries()) {
    for (let d = 0; d < Math.sqrt(l); d += 0.5) {
      const t = d / Math.sqrt(l)
      if (lower.some((seg) => distanceToAxis(x + dx * t, z + dz * t, seg) < (rail ? 5.5 : 7.42)))
        clearance = Math.min(
          clearance,
          levels[i] + t * (levels[i + 1] - levels[i]) - 0.84 - (rail ? 0.28 : 0.14),
        )
    }
  }
  assert(
    Number.isFinite(clearance) && clearance > 4,
    'Deck at ' + points[0] + ' has ' + clearance + ' m clearance',
  )
}
