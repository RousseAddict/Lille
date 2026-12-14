import assert from 'node:assert/strict'
import { Batch, SLATE, CLOCK, PANE, WATER, BRICK } from '../src/geometry.js'
import { boisStreets } from '../src/boisBlancsMap.js'
import { boisFront } from '../src/boisBlocks.js'
import { boisLandmarks, boisPlots } from '../src/boisPlots.js'
import { jardin, leBlan, lafont } from '../src/euraTechnologies.js'
import { saintCharles } from '../src/saintCharles.js'
import { mairieBois, piscine } from '../src/boisBlancs.js'
import { checkLanes, checkPlots, checkCameras } from './lanes.js'

assert.equal(boisPlots.length, 1430)
assert.equal(boisLandmarks.length, 11)
checkPlots('Bois-Blancs', boisPlots, boisLandmarks)
checkLanes(boisStreets, boisPlots, boisFront, 11)
checkCameras('boisblancs', 'marxdormoy', 20)

// Join the surveyed sections in either direction from the port bridge.
// Every section must be consumed once, with no gaps or stray branches.
const parts = boisStreets.filter(({ name }) => name === 'Avenue de Dunkerque').map(({ points }) => points)
assert.equal(parts.length, 31)
let end = '-2228,530'
while (parts.length) {
  const options = parts.filter((p) => p[0].join() === end || p.at(-1).join() === end)
  assert.equal(options.length, 1, 'Avenue de Dunkerque at ' + end)
  const p = options[0]
  end = (p[0].join() === end ? p.at(-1) : p[0]).join()
  parts.splice(parts.indexOf(p), 1)
}
assert.equal(end, '-3132,-314')

for (const [model, height, ...materials] of [
  [leBlan, 37, BRICK, SLATE, PANE],
  [lafont, 21, PANE, BRICK],
  [jardin, 0, WATER],
  [saintCharles, 25, CLOCK, SLATE, BRICK],
  [mairieBois, 18, PANE, BRICK],
  [piscine, 16, PANE],
]) {
  const batch = new Batch()
  model(batch)
  assert(
    batch.positions.some((v, i) => i % 3 === 1 && v > height),
    model.name,
  )
  for (const mat of materials)
    assert(
      batch.colors.some((v, i) => i % 4 === 3 && v === mat),
      model.name + ' material ' + mat,
    )
}
