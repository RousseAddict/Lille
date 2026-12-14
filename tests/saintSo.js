import assert from 'node:assert/strict'
import { Batch, TREE, MEADOW, SIDINGS } from '../src/geometry.js'
import { saintSauveur } from '../src/saintSauveur.js'
import { dedicated } from '../src/extension.js'
import { perimeterStreets, distanceToAxis, nearbyAxes } from '../src/perimeterStreets.js'
import { saintSoLine, platform } from '../src/saintSoMap.js'
import { track, supports } from '../src/stSoMetro.js'
import { parkQuarter } from '../src/parkQuarter.js'

for (const id of [34379617, 21049502, 34379529, 34379649, 16189456, 34379193]) assert(dedicated.includes(id))
const legs = saintSoLine.slice(1).map(([u, v], j) => {
  const [x, z] = saintSoLine[j],
    dx = u - x,
    dz = v - z
  const slope = (track.levels[j + 1] - track.levels[j]) / (track.dist[j + 1] - track.dist[j])
  assert(Math.abs(slope) < 0.04 && track.levels[j] - 1.37 > 4.5)
  return { x, z, dx, dz, l: dx * dx + dz * dz }
})
const piers = [...supports()]
assert(legs.some((s) => distanceToAxis(platform[0], platform[1], s) < 1))
assert(piers.length > 38)
for (const [x, z] of piers) {
  assert(
    nearbyAxes(x, z).every((s) => distanceToAxis(x, z, s) > s.radius + 1.7),
    'Pier in carriageway',
  )
  assert(legs.some((s) => distanceToAxis(x, z, s) < 0.01))
}
const belfort = perimeterStreets.filter((s) => s.name === 'Boulevard de Belfort').flatMap((s) => s.points)
for (const [x, z] of [
  [1070, 1806],
  [1114, 1788],
  [1096, 1704],
  [1123, 1698],
])
  assert(belfort.some(([u, v]) => x === u && z === v))

const batch = new Batch()
saintSauveur(batch)
const terrain = new Set()
function trees({ positions: p, colors: c }, park) {
  for (let j = 0; j < p.length / 3; j++) {
    const kind = c[j * 4 + 3]
    if (kind === MEADOW || kind === SIDINGS) terrain.add(kind)
    if (kind !== TREE || p[3 * j + 1] >= 0) continue
    const x = (p[3 * j] + p[3 * j + 3]) / 2,
      z = (p[3 * j + 2] + p[3 * j + 5]) / 2
    assert(x < 420 || x > 445 || Math.abs(z - 1153) > 10, 'Tree on the station steps')
    if (park) {
      assert(nearbyAxes(x, z).every((l) => distanceToAxis(x, z, l) > l.radius + 1))
      if (p[3 * j + 7] > 6) assert(legs.every((s) => distanceToAxis(x, z, s) > 5))
    }
    j += 11
  }
}
trees(batch, true)
assert(terrain.has(MEADOW) && terrain.has(SIDINGS))
const promenade = new Batch()
parkQuarter(promenade)
trees(promenade, false)
