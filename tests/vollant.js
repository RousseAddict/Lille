import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { Batch } from '../src/geometry.js'
import { gateFrame, terrain, well } from '../src/vollant.js'
import { porteParis } from '../src/porteParis.js'
import { beffroi } from '../src/beffroi.js'

function build(draw) {
  const batch = new Batch()
  draw(batch)
  return batch.finish()
}

function firstHit({ positions, indices }, from, to) {
  const origin = new Vector3(...from)
  const ray = new Ray(origin, new Vector3(...to).sub(origin).normalize())
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    hit = new Vector3()
  let distance = Infinity
  for (let i = 0; i < indices.length; i += 3) {
    a.fromArray(positions, indices[i] * 3)
    b.fromArray(positions, indices[i + 1] * 3)
    c.fromArray(positions, indices[i + 2] * 3)
    if (ray.intersectTriangle(a, b, c, false, hit)) distance = Math.min(distance, hit.distanceTo(origin))
  }
  return distance
}

const gate = build(porteParis)
const f = gateFrame()
for (const x of [-0.8, 0, 0.8]) {
  assert(firstHit(gate, f.p(x, 1.67, -7), f.p(x, 1.67, 7)) > 14, 'Clear passage through both façades')
}
assert(firstHit(gate, f.p(0, 6, -7), f.p(0, 6, 7)) < 14, 'Vault above the passage')
for (const z of [-12, 0, 12]) {
  const deck = 3.7 - firstHit(gate, f.p(0, 3.7, z), f.p(0, 0, z))
  assert(Math.abs(deck - 0.191) < 0.001, 'Both bridges meet the passage at the same height')
}
const ground = build(terrain)
function grade(x) {
  return 1 - firstHit(ground, [x, 1, well.z], [x, 0, well.z])
}
assert(Math.abs(grade(well.x + 10) - well.base) < 0.001, 'No city slab across the sunken garden')
assert(Math.abs(grade(well.x + 28) + 0.04) < 0.001, 'Grade outside the retaining wall')

function height(mesh) {
  return mesh.positions.reduce((h, v, i) => (i % 3 === 1 ? Math.max(h, v) : h), 0)
}
assert(height(gate) > 25, 'Victory above the pediment')
assert.equal(height(build(beffroi)), 104, 'Belfry finial')
