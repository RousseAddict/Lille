import assert from 'node:assert/strict'
import { oldStreets } from '../src/oldStreets.js'
import { modules, FLEMISH, ASHLAR } from '../src/frontage.js'
import { oldBlocks } from '../src/oldBlocks.js'
import { blocks } from '../src/blocks.js'
import { avenues } from '../src/avenues.js'
import { dedicated } from '../src/extension.js'
import * as plots from '../src/surveyPlots.js'
import { Batch, Frame, MIRROR } from '../src/geometry.js'
import { mirrorWing } from '../src/mirrorWing.js'

const saved = Object.values(plots).flat()
const ids = [21052668, 34404908, 34404999, 34399367, 34399366, ...saved.map(([id]) => id)]
const retained = new Set(
  [blocks, avenues, oldBlocks]
    .flatMap((b) => Object.values(b))
    .flat()
    .map((row) => row[0]),
)
assert.equal(new Set(ids).size, ids.length)
assert(saved.length >= 300)
for (const id of ids) {
  assert.equal(dedicated.filter((n) => n === id).length, 1, 'unreplaced cadastral volume ' + id)
  assert(!retained.has(id), 'duplicate street elevation ' + id)
}
for (const [id, h, rise, , , ...rings] of saved) {
  assert(rings.length && h > 0 && rise >= 0)
  for (const [k, [mask, ...points]] of rings.entries()) {
    assert(mask.length === points.length && points.length >= 3 && /^[012]+$/.test(mask), 'wall mask ' + id)
    const area = points.reduce((sum, [x, z], j) => {
      const [u, v] = points[(j + 1) % points.length]
      assert(Math.hypot(x - u, z - v) > 0.01, 'collapsed edge ' + id)
      return sum + x * v - z * u
    }, 0)
    assert(k ? area > 0 : area < 0, 'outward winding ' + id)
  }
}
// Heights are sent through a Float32Array after the worker has allocated
// the UV grid. Check half-storey boundaries as well as typical heights.
for (const kind of [FLEMISH, ASHLAR]) {
  for (let dm = 24; dm <= 225; dm++)
    assert.deepEqual(modules(8, dm / 10, kind), modules(8, Math.fround(dm / 10), kind))
}
const max = oldStreets.filter((a) => a.name === 'Avenue Adolphe Max')
assert.equal(max.length, 3)
assert(max.every(({ existing, radii }) => !existing && radii[0] >= 3))
assert(max.some(({ points }) => points.some(([x, z]) => x === -788 && z === -1094)))

const b = new Batch()
mirrorWing(new Frame(b))
const panes = []
for (let i = 0; i < b.colors.length; i += 4)
  if (b.colors[i + 3] === MIRROR) panes.push(b.positions.slice((i * 3) / 4, (i * 3) / 4 + 3))
assert(panes.length >= 4, 'missing mirror')
assert(panes.every(([x, y, z]) => z < -118.45 && z > -118.6))
assert(Math.abs(Math.max(...panes.map(([x]) => x)) - Math.min(...panes.map(([x]) => x)) - 70.48) < 0.02)
