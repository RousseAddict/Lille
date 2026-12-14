import { Ray, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { Batch } from '../src/geometry.js'
import { coveredLane } from '../src/coveredLanes.js'
import { surveyedBuilding } from '../src/salengroBuildings.js'
import { dedicated } from '../src/extension.js'
import { orbitFloor } from '../src/paving.js'
import { places } from '../src/places.js'

export function checkPlots(district, plots, landmarks) {
  const ids = [...landmarks, ...plots.map(([id]) => id)]
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids)
    assert.equal(dedicated.filter((n) => n === id).length, 1, district + ' replacement ' + id)
  for (const [id, h, rise, , , ...rings] of plots) {
    assert(h > 0 && rise >= 0 && rings.length)
    for (const [k, [mask, ...ring]] of rings.entries()) {
      assert(
        mask.length === ring.length && ring.length >= 3 && /^[0123]+$/.test(mask),
        district + ' wall mask ' + id,
      )
      const area = ring.reduce((s, [x, z], i) => {
        const [u, v] = ring[(i + 1) % ring.length]
        assert(Math.hypot(x - u, z - v) > 0.01)
        return s + x * v - z * u
      }, 0)
      assert(k ? area > 0 : area < 0, district + ' winding ' + id)
    }
  }
}

export function checkCameras(first, last, count) {
  const start = places.findIndex((p) => p.file === first)
  const end = places.findIndex((p) => p.file === last)
  assert(start >= 0)
  assert.equal(end - start + 1, count)
  for (const p of places.slice(start, end + 1)) {
    for (const { x, z, y, pitch, d, angle } of [p, p.portrait]) {
      const l = d * Math.cos(pitch)
      assert(
        orbitFloor(x + l * Math.sin(angle), z + l * Math.cos(angle)) <= y + d * Math.sin(pitch) + 0.025,
        'Obstructed view ' + p.file,
      )
    }
  }
}

export function checkLanes(streets, plots, front, expected) {
  // A covered court intersects its building footprint. Check the actual
  // triangles at walking height, including any piers at either entrance.
  const legs = streets.flatMap(({ name, points }) =>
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
  for (const lot of plots) {
    const b = new Batch(),
      clearances = coveredLane(b, lot)
    if (clearances) {
      assert.equal(clearances.size, 2)
      passages++
    }
    surveyedBuilding(b, lot, front, clearances)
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
  assert.equal(passages, expected)
}
