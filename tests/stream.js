import './junctions.js'
import { checkTile, verifyClearance } from './clearance.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { StreetRelief } from '../src/streetRelief.js'
import { nearbyAxes, distanceToAxis } from '../src/perimeterStreets.js'
import { HOUSE, FLATS, OFFICE, DEPOT, STRIP, modules } from '../src/frontage.js'
import { TERRACE, WORKSHOP } from '../src/geometry.js'

// Use the production decoder on the real archive. Count the façades emitted
// on both sides of the old signed-decimetre limit, then exercise tile eviction.
async function verifyStreaming() {
  const surroundings = new Map()
  const live = new Set()
  const city = {
    scene: {
      remove(mesh) {
        assert(live.delete(mesh))
      },
    },
    add(batch) {
      assert(batch.positions.every(Number.isFinite))
      assert(batch.coords.every(Number.isFinite))
      const mesh = {
        geometry: {
          dispose() {
            released++
          },
        },
      }
      live.add(mesh)
      built++
      return mesh
    },
  }
  const overlay = new StreetRelief(city, false)
  let released = 0,
    built = 0,
    sites = 0,
    campus = 0,
    saintSo = 0,
    west = 0,
    east = 0,
    edges = 0,
    homes = 0,
    sheds = 0
  const previousFetch = globalThis.fetch,
    previousPost = globalThis.postMessage
  const done = Promise.withResolvers()
  try {
    globalThis.fetch = async () => new Response(readFileSync('public/assets/lille.bin'))
    globalThis.postMessage = ({ batch, fronts, fixtures, error, done: finished }) => {
      if (error) return done.reject(Error(error))
      if (finished) return done.resolve()
      assert(batch.positions.every(Number.isFinite))
      assert(batch.coords.every(Number.isFinite))
      assert.equal(fronts.length % 10, 0)
      assert.equal(fixtures.length % 4, 0)
      for (let i = 0; i < fronts.length; i += 10) {
        const x = fronts[i],
          z = fronts[i + 1]
        assert(Math.abs(x) < 5100 && z > -3200 && z < 4350)
        if (x < -3277) west++
        if (z > 3277 && x < -1200) campus++
        if (x > 3277) east++
        const kind = fronts[i + 8]
        if (kind >= HOUSE) {
          const w = Math.hypot(fronts[i + 2] - x, fronts[i + 3] - z)
          const [count, levels] = modules(w, fronts[i + 4], kind)
          assert.equal(count, fronts[i + 6])
          assert.equal(levels, fronts[i + 7])
          if (x > 0) saintSo++
          if (x < 0) surroundings.set(kind, (surroundings.get(kind) || 0) + 1)
        }
        if (kind === WORKSHOP || kind === DEPOT) sheds++
        else if ((kind >= TERRACE && kind < TERRACE + 3) || kind === HOUSE || kind === FLATS) homes++
        edges++
      }
      for (let i = 0; i < fixtures.length; i += 4) {
        const x = fixtures[i],
          z = fixtures[i + 1],
          margin = fixtures[i + 3] < 3 ? 1 : 0.23
        assert(
          nearbyAxes(x, z).every((line) => distanceToAxis(x, z, line) >= line.radius + margin),
          'Roadside object in lane at ' + x + ',' + z,
        )
        sites++
      }
      checkTile(batch)
      overlay.index(fronts, fixtures)
    }
    await import('../src/worker.js')
    await done.promise
    verifyClearance()
  } finally {
    globalThis.fetch = previousFetch
    if (previousPost === undefined) delete globalThis.postMessage
    else globalThis.postMessage = previousPost
  }
  for (const k of [HOUSE, FLATS, OFFICE, DEPOT, STRIP])
    assert(surroundings.get(k) > 250, 'Missing campus walls ' + k)
  assert(saintSo > 2000, 'Detail around Saint-Sauveur and Porte de Valenciennes')
  assert(campus > 0 && west > 0 && east > 0 && sites > 1500 && sheds > 0 && homes > 0)
  for (const [x, z] of [
    [-1680, 3540],
    [-2887, 1330],
    [1740, 415],
    [2005, 512],
    [1760, 820],
    [2139, 1090],
  ]) {
    overlay.update(x, z, 12)
    assert(live.size > 0 && live.size <= 49)
    const before = built
    overlay.update(x, z, 12)
    assert.equal(built, before)
  }
  overlay.update(0, 0, 450)
  assert.equal(live.size, 0)
  assert.equal(released, built)
  console.log('Streaming audit', { edges, homes, sheds, sites, released })
}
await verifyStreaming()
