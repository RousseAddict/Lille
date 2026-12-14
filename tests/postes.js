import { Ray, Vector3 } from 'three'
import { postesStreets } from '../scripts/survey.mjs'
import { postesFront, coveredLane } from '../src/postesHouses.js'
import { surveyedBuilding } from '../src/salengroBuildings.js'
import assert from 'node:assert/strict'
import { Batch, POLISHED_STEEL, SLATE } from '../src/geometry.js'
import { dedicated } from '../src/extension.js'
import { postesPlots } from '../src/postesPlots.js'
import { labre, solidarite, postesBlocks } from '../src/rueDesPostes.js'
import { axes } from '../src/streetAxes.js'
import { south } from '../src/routes.js'
import { orbitFloor } from '../src/paving.js'
import { places } from '../src/places.js'

const ids = [34370487, ...postesPlots.map(([id]) => id)]
assert.equal(new Set(ids).size, ids.length)
assert.equal(postesPlots.length, 737)
for (const id of ids) assert.equal(dedicated.filter((n) => n === id).length, 1, 'Postes replacement ' + id)
for (const [id, h, rise, , , ...rings] of postesPlots) {
  assert(h > 0 && rise >= 0 && rings.length)
  for (const [k, [mask, ...ring]] of rings.entries()) {
    assert(
      mask.length === ring.length && ring.length >= 3 && /^[0123]+$/.test(mask),
      'Postes wall mask ' + id,
    )
    const area = ring.reduce((s, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      assert(Math.hypot(x - u, z - v) > 0.01)
      return s + x * v - z * u
    }, 0)
    assert(k ? area > 0 : area < 0, 'Postes winding ' + id)
  }
}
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
const start = places.findIndex((p) => p.file === 'postesdorez')
const end = places.findIndex((p) => p.file === 'postesseb')
assert.equal(end - start + 1, 15)
for (const p of places.slice(start, end + 1)) {
  for (const { x, z, y, pitch, d, angle } of [p, p.portrait]) {
    const l = d * Math.cos(pitch)
    assert(
      orbitFloor(x + l * Math.sin(angle), z + l * Math.cos(angle)) <= y + d * Math.sin(pitch) + 0.025,
      'Obstructed view ' + p.file,
    )
  }
}

// A covered court intersects its building footprint. Check the actual
// triangles at walking height, including any piers at either entrance.
const legs = postesStreets.flatMap(({ name, points }) =>
  points.slice(1).map(([x, z], i) => {
    const [u, v] = points[i]
    const origin = new Vector3(u, 1.7, v),
      delta = new Vector3(x - u, 0, z - v)
    const length = delta.length()
    return {
      name,
      ray: new Ray(origin, delta.normalize()),
      length,
      minX: Math.min(u, x),
      maxX: Math.max(u, x),
      minZ: Math.min(z, v),
      maxZ: Math.max(z, v),
    }
  }),
)
const a = new Vector3(),
  c = new Vector3(),
  d = new Vector3(),
  hit = new Vector3()
let passages = 0
for (const lot of postesPlots) {
  const b = new Batch(),
    clearances = coveredLane(b, lot)
  if (clearances) {
    assert.equal(clearances.size, 2)
    passages++
  }
  surveyedBuilding(b, lot, postesFront, clearances)
  const { positions: p, indices } = b
  const [, ...ring] = lot[5]
  const xs = ring.map((q) => q[0]),
    zs = ring.map((q) => q[1])
  const left = Math.min(...xs) - 2,
    right = Math.max(...xs) + 2,
    top = Math.min(...zs) - 2,
    bottom = Math.max(...zs) + 2
  for (const leg of legs) {
    if (leg.minX > right || leg.maxX < left || leg.minZ > bottom || leg.maxZ < top) continue
    const { ray, length, name } = leg
    for (let i = 0; i < indices.length; i += 3) {
      a.fromArray(p, 3 * indices[i])
      c.fromArray(p, 3 * indices[i + 1])
      d.fromArray(p, 3 * indices[i + 2])
      if (ray.intersectTriangle(a, c, d, false, hit) && hit.distanceTo(ray.origin) < length) {
        assert.fail('Blocked lane ' + name + ' at ' + lot[0] + ' ' + hit.x + ', ' + hit.z)
      }
    }
  }
}
assert.equal(passages, 19)
