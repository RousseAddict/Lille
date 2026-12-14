import { checkLanes, checkPlots, checkCameras } from './lanes.js'
import { postesStreets } from '../scripts/survey.mjs'
import { postesFront } from '../src/postesHouses.js'
import assert from 'node:assert/strict'
import { Batch, POLISHED_STEEL, SLATE } from '../src/geometry.js'
import { postesPlots } from '../src/postesPlots.js'
import { labre, solidarite, postesBlocks } from '../src/rueDesPostes.js'
import { axes } from '../src/streetAxes.js'
import { south } from '../src/routes.js'

assert.equal(postesPlots.length, 737)
checkPlots('Postes', postesPlots, [34370487])
const segments = (paths) =>
  paths.flatMap((p) => p.slice(1).map((q, i) => [q.join(), p[i].join()].sort().join('/'))).sort()
const source = axes.find(([name]) => name === 'Rue des Postes')[1]
assert.deepEqual(
  segments([south.postesNord, south.postes]),
  segments(
    source.map(([, ...xy]) => Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(2 * i, 2 * i + 2))),
  ),
)
const circle = axes.find(([name]) => name === 'Place de la Solidarite')[1]
for (const pt of [south.postesNord.at(-1), south.postes[0]])
  assert(circle.some(([, x, z]) => pt[0] === x && pt[1] === z))
const church = new Batch(),
  island = new Batch()
labre(church)
solidarite(island)
assert(church.colors.some((v, i) => i % 4 === 3 && v === SLATE))
assert(church.positions.some((v, i) => i % 3 === 1 && v > 26))
assert(island.colors.filter((v, i) => i % 4 === 3 && v === POLISHED_STEEL).length > 7000)
assert(postesBlocks.length > 10)
checkCameras('postesdorez', 'postesseb', 15)
checkLanes(postesStreets, postesPlots, postesFront, 19)
