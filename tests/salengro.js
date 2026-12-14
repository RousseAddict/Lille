import assert from 'node:assert/strict'
import '../src/paving.js'
import { graph } from '../src/crossings.js'
import { civicStreets, replacedStreet } from '../src/salengroMap.js'
import { perimeterStreets } from '../src/perimeterStreets.js'
import { neighbourhood } from '../src/southernStreets.js'
import { parkStreets } from '../src/parkStreets.js'
import { beffroiResidenceIds, salengroPlots } from '../src/salengroPlots.js'
import { dedicated } from '../src/extension.js'
import { oldBlocks } from '../src/oldBlocks.js'

const ids = [...beffroiResidenceIds, ...salengroPlots.map(([id]) => id)]
assert.equal(beffroiResidenceIds.length, 28)
assert.equal(salengroPlots.length, 179)
assert.equal(new Set(ids).size, 207)
const old = new Set(
  Object.values(oldBlocks)
    .flat()
    .map(([id]) => id),
)
const gilles = [34403179, 34403343, 34403344, 34403345, 34403346, 34403347, 34403348]
for (const id of [...ids, ...gilles]) {
  assert.equal(dedicated.filter((n) => n === id).length, 1, 'automatic volume exclusion ' + id)
  assert(!old.has(id), 'duplicate façade ' + id)
}
for (const [id, , , , , ...rings] of salengroPlots) {
  assert(rings.length)
  for (const [i, [flags, ...points]] of rings.entries()) {
    assert(
      points.length >= 3 && flags.length === points.length && /^[012]+$/.test(flags),
      'edge labels ' + id,
    )
    const area = points.reduce((a, [x, z], j) => {
      const [u, v] = points[(j + 1) % points.length]
      return a + x * v - z * u
    }, 0)
    assert(i === 0 ? area < 0 : area > 0, 'outward winding ' + id)
  }
}

// Shared coordinates are required even when the neighbouring road comes
// from another district. A painted-over gap would pass a surface check.
const retained = perimeterStreets.filter((s) => !replacedStreet(s))
assert(retained.some((s) => s.name === 'Rue Moliere' && s.points[0][0] > 2600))
const { nodes, edges } = graph([...civicStreets, ...retained, ...neighbourhood, ...parkStreets])
for (const [key, count] of Object.entries({
  '319:390': 3,
  '320:397': 4,
  '337:571': 4,
  '356:685': 3,
  '344:840': 3,
  '377.5:887': 2,
  '284:847': 3,
  '450:823': 3,
  '639:766': 4,
})) {
  assert.equal(nodes.get(key)?.arms.length, count, 'approaches at ' + key)
}
assert(!edges.some(([edge]) => edge.name === 'Place Roger Salengro'))
for (const [edge] of edges) {
  const { x, z } = edge.origin
  assert(!(x > 383 && x < 418 && z > 772 && z < 866), 'road on the pedestrian forecourt')
}
const reached = new Set([nodes.get('319:390')])
for (const node of reached) {
  for (const arm of node.arms) {
    if (['Rue Pierre Mauroy', 'Place Simon Vollant', 'papin'].includes(arm.name)) reached.add(arm.end)
  }
}
assert(reached.has(nodes.get('377.5:887')), 'Mauroy to Denis-Papin')
