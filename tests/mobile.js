import { standard, light, ultra, mobileQuality } from '../src/profiles.js'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'
import { Vector3 } from 'three'
import { deesse } from '../src/deesse.js'
import { places } from '../src/places.js'
import { profileTiles, tileArrays, MobileCity, MobileResolution, nearbyTiles } from '../src/mobile.js'

assert.equal(mobileQuality({}), standard)
assert.equal(mobileQuality({ deviceMemory: 2 }), ultra)
assert.equal(mobileQuality({ hardwareConcurrency: 2 }), ultra)
assert.equal(mobileQuality({ deviceMemory: 8, hardwareConcurrency: 8 }), standard)
assert.equal(mobileQuality({ deviceMemory: 4 }), light)
assert.equal(mobileQuality({ hardwareConcurrency: 4 }), standard)
assert.equal(mobileQuality({ hardwareConcurrency: 4, deviceMemory: 8 }), standard)
assert.equal(mobileQuality({ hardwareConcurrency: 4, deviceMemory: 4 }), light)
assert.equal(mobileQuality({ hardwareConcurrency: 4, deviceMemory: 2 }), ultra)
assert.equal(mobileQuality({ hardwareConcurrency: 4, connection: { saveData: true } }), light)
assert.equal(mobileQuality({ connection: { saveData: true } }), light)

const resolution = new MobileResolution()
let time = 100, changes = 0
const tick = (dt, active = true) => {
  time += dt
  if (resolution.sample(time, active)) changes++
}
for (let i = 0; i < 10; i++) {
  tick(2000)
  tick(70)
  tick(60, false)
}
assert.equal(changes, 0, 'idle gaps and short pans are ignored')
for (let i = 0; i < 70; i++) tick(65)
assert.equal(changes, 1, 'sustained slow animation lowers the pixel count once')
assert.equal(resolution.scale, 0.8)
tick(500)
for (let i = 0; i < 260; i++) tick(33)
assert.equal(resolution.scale, 1, 'a sustained recovery restores the original resolution')
assert.equal(changes, 2)

const slow = new MobileResolution(ultra)
for (let i = 1; i <= 40; i++) slow.sample(i * 50, true)
assert.equal(slow.scale, 1, 'normal pacing on a 20 fps device')
for (let i = 1; i <= 25; i++) slow.sample(2000 + i * 110, true)
assert.equal(slow.scale, 0.8)
assert.equal(slow.struggling, false)
for (let i = 26; i <= 100; i++) slow.sample(2000 + i * 110, true)
assert.equal(slow.struggling, true, 'prolonged slow animation after lowering resolution')

const dir = 'dist/mobile/'
const manifest = readFileSync(dir + 'tiles.json')
const { tiles } = JSON.parse(manifest)
// Compare the shipped mesh with the complete monument. The ordinary
// area threshold can silently remove a face or hand while keeping the gown.
const centre = tiles.find((tile) => !tile.detail && tile.x === 0 && tile.z === 0)
assert(centre)
for (const tile of [...tiles, ...tiles.filter(t => t.ultra).map(t => ({ ...t, ...t.ultra }))]) {
  const bytes = gunzipSync(readFileSync(dir + tile.file))
  assert.equal(bytes.length, tile.bytes)
  const { positions, indices } = tileArrays(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
  )
  if (tile === centre) {
    assert(positions.some((x, i) => i % 3 === 0 && Math.abs(x - 71.75) < 4 &&
      positions[i + 1] > 74 && Math.abs(positions[i + 2] + 59.4) < 4), 'the belfry spire is in the base mesh')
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
  for (const tile of nearbyTiles(tiles, x, z, d, light)) {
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

for (const quality of [standard, light, ultra]) {
  const selectedTiles = profileTiles(tiles, quality)
  const folder = dir + quality.folder + '/'
  let pixels = 0
  for (const file of readdirSync(folder)) {
    const { width, height } = await sharp(folder + file).metadata()
    if (file === 'architecture.webp') assert.deepEqual([width, height], [3 * quality.atlas, 2 * quality.atlas])
    if (file === 'aerial.webp') assert.deepEqual([width, height], [quality.aerial, quality.aerial])
    pixels += width * height
  }
  assert(pixels <= (quality === ultra ? 2_300_000 : quality === light ? 4_000_000 : 7_100_000), 'decoded mobile texture budget')
  let peak = 0
  for (const { x, z, d, file } of places) {
    assert(existsSync(dir + file + '.webp'))
    const selection = nearbyTiles(selectedTiles, x, z, d, quality)
    assert([...selection].some((t) => !t.detail && Math.hypot(t.x - x, t.z - z) < 200), file)
    for (const t of selectedTiles) {
      if (t.detail && d > 450) continue
      if (Math.hypot(t.x - x, t.z - z) < (t.detail ? 70 : 182)) {
        assert(selection.has(t), quality.folder + ' missing a nearby tile at ' + file)
      }
    }
    const bytes = [...selection].reduce((sum, tile) => sum + tile.bytes, 0)
    assert(bytes <= quality.budget, file)
    peak = Math.max(peak, bytes)
  }
  console.log('Mobile city verified', { profile: quality.folder, tiles: tiles.length, views: places.length, pixels, peak })
}

// Leave a neighbourhood and immediately return while its downloads are in flight.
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
const original = globalThis.fetch
try {
  globalThis.fetch = async (url, { signal } = {}) => {
    await new Promise((resolve) => setTimeout(resolve, 1))
    signal?.throwIfAborted()
    return new Response(readFileSync('dist/' + url))
  }
  for (const quality of [standard, light, ultra]) {
    const loader = new MobileCity(city, () => {}, quality)
    const origin = places[0]
    await loader.start(origin)
    assert.equal(loader.loading.size, quality.parallel)
    const pending = [...loader.loading.values()]
    const destination = places.find((p) => p.file === 'port')
    loader.update(destination.x, destination.z, destination.d)
    assert(pending.every((c) => c.signal.aborted))
    assert(disposed > 0)
    loader.update(origin.x, origin.z, origin.d)
    while (loader.loading.size) {
      assert(loader.loading.size <= quality.parallel)
      await new Promise((done) => setTimeout(done, 5))
    }
    assert.equal(live.size, loader.wanted.size)
    assert.deepEqual(new Set(loader.live.keys()), loader.wanted)
    live.clear()
    disposed = 0
  }
} finally {
  globalThis.fetch = original
}
