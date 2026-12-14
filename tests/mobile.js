import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Vector3 } from 'three'
import { deesse } from '../src/deesse.js'
import { places } from '../src/places.js'
import { tileArrays, MobileCity, mobileBudget, nearbyTiles } from '../src/mobile.js'

const dir = 'dist/mobile/'
const manifest = readFileSync(dir + 'tiles.json')
const { tiles } = JSON.parse(manifest)
// Compare the shipped mesh with the complete monument. The ordinary
// area threshold can silently remove a face or hand while keeping the gown.
const centre = tiles.find((tile) => !tile.detail && tile.x === 0 && tile.z === 0)
assert(centre)
for (const tile of tiles) {
  const bytes = gunzipSync(readFileSync(dir + tile.file))
  assert.equal(bytes.length, tile.bytes)
  const { positions, indices } = tileArrays(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
  )
  if (tile === centre) {
    const monument = deesse()
    const offset = Buffer.from(positions.buffer, positions.byteOffset, positions.byteLength).indexOf(
      Buffer.from(monument.positions.buffer),
    )
    assert(offset >= 0 && offset % 12 === 0, 'Complete Déesse geometry in the central base tile')
    const first = offset / 12
    const start = indices.indexOf(first)
    assert(start >= 0)
    assert(
      monument.indices.every((vertex, i) => indices[start + i] === first + vertex),
      'Every Déesse triangle must survive mobile packing',
    )
  }
  assert(positions.length && positions.every(Number.isFinite))
  assert(indices.length && indices.length % 3 === 0 && indices.every((i) => i < positions.length / 3))
}

// The ordinary size cutoff used to remove balusters, scrolls and iron
// railings. Count small triangles at the real elevations in the tiles that
// the phone selects, so losing the entire detail tile also fails the test.
for (const [file, detail, radius, low, high, minimum] of [
  ['apple', true, 7, 8, 17, 4000],
  ['vollant13', true, 5, 7, 13, 150],
  ['boe', false, 4, 4, 8, 2500],
  ['tourleblan', true, 11, 19, 29, 3000],
  ['saintcharles', true, 8, 10, 30, 2200],
  ['mairiebois', true, 18, 2, 17, 1100],
]) {
  const { x, z, d } = places.find((place) => place.file === file)
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3()
  let fine = 0
  for (const tile of nearbyTiles(tiles, x, z, d)) {
    if (tile.detail !== detail || Math.hypot(x - tile.x, z - tile.z) > (detail ? 70 : 183)) continue
    const data = gunzipSync(readFileSync(dir + tile.file))
    const { positions, indices } = tileArrays(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    )
    for (let i = 0; i < indices.length; i += 3) {
      a.fromArray(positions, 3 * indices[i])
      if (a.y < low || a.y > high || Math.hypot(a.x - x, a.z - z) > radius) continue
      b.fromArray(positions, 3 * indices[i + 1]).sub(a)
      c.fromArray(positions, 3 * indices[i + 2]).sub(a)
      const area = b.cross(c).length()
      if (area > 0 && area < 0.06) fine++
    }
  }
  assert(fine >= minimum, file + ' fine geometry: ' + fine)
}

let peak = 0
for (const { x, z, d, file } of places) {
  assert(existsSync(dir + file + '.webp'))
  const selection = [...nearbyTiles(tiles, x, z, d)]
  assert(
    selection.some((t) => !t.detail && Math.hypot(t.x - x, t.z - z) < 200),
    file,
  )
  if (['grand', 'deesse', 'bronze'].includes(file)) assert(selection.includes(centre), file)
  const bytes = selection.reduce((sum, tile) => sum + tile.bytes, 0)
  assert(bytes <= mobileBudget, file)
  peak = Math.max(peak, bytes)
}

// Simulate a rapid flight while the first four background requests are pending.
const live = new Set()
let disposed = 0
const city = {
  tall: [],
  scene: {
    remove(mesh) {
      assert(live.delete(mesh))
    },
  },
  add(batch) {
    const mesh = {
      geometry: {
        dispose() {
          disposed++
        },
      },
    }
    live.add(mesh)
    return mesh
  },
}
const loader = new MobileCity(city, () => {})
const original = globalThis.fetch
try {
  globalThis.fetch = async (url) => new Response(readFileSync('dist/' + url))
  await loader.start(places[0])
  assert.equal(loader.loading.size, 4)
  const destination = places.find((p) => p.file === 'port')
  loader.update(destination.x, destination.z, destination.d)
  assert(disposed > 0)
  while (loader.loading.size) {
    assert(loader.loading.size <= 4)
    await new Promise((done) => setTimeout(done, 5))
  }
  assert.equal(live.size, loader.wanted.size)
  for (const tile of loader.live.keys()) assert(loader.wanted.has(tile))
} finally {
  globalThis.fetch = original
}
console.log('Mobile city verified', { tiles: tiles.length, views: places.length, peak })
