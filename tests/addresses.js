import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { addressFragment, addressIndex } from '../src/addressSearch.js'
import { addressView, onRoad } from '../src/addressView.js'
import { inCity } from '../src/reportData.js'

const rows = JSON.parse(gunzipSync(readFileSync('public/addresses.bin')))
const { search, resolve } = addressIndex(rows)
const first = (query) => search(query)[0]
const stations = first('37, rue des Stat')
assert.equal(stations.title, '37 Rue des Stations')
assert.equal(stations.locality, '59800 Lille')
assert.deepEqual(first('rue des stations 37'), stations)
assert.deepEqual(first('37 rue des stations 59800 Lille'), stations)
assert.deepEqual(search('37 rue des stations 59000'), [])
assert.deepEqual(search('9999 rue nationale'), [])
assert.deepEqual(search(''), [])
assert.deepEqual(search('37'), [])
assert.equal(first('121 rue pierre mauroy').title, '121 Rue Pierre Mauroy')
assert.equal(first('121bis rue pierre mauroy').title, '121 bis Rue Pierre Mauroy')
assert.equal(first('rue pierre mauroy 121 bis').title, '121 bis Rue Pierre Mauroy')
assert.equal(first('29 rue Bonte-Pollet').title, '29 Rue Bonte Pollet')
assert.equal(first('rue st andre').name, 'Rue Saint André')
assert.equal(first('rue dangleterre').name, "Rue d'Angleterre")
assert.equal(first('bd de la liberte').name, 'Boulevard de la Liberté')
assert.equal(first('rue du 11 novembre 1918').name, 'Rue du 11 novembre 1918')
assert.equal(first('rue de lille lambersart').locality, '59130 Lambersart')
assert.equal(first('rue nationale').number, '')
assert.deepEqual(search('27 rue jean jaures').slice(0, 3).map((hit) => hit.number), ['27', '27', '27'])
assert(search('rue').length <= 6)
for (const query of ['Rue Nationale', '37 rue des stations', '23 bis rue de gand', 'rue d’angleterre']) {
  const hit = first(query)
  const hash = '#' + addressFragment(hit)
  assert.deepEqual(resolve(hash), hit)
  assert.equal(resolve(hash.replace(/at=.*/, 'at=5000,0')), null)
}
assert.equal(resolve('#address=Unknown&at=0,0'), null)
assert.equal(resolve('#address=%ff'), null)
assert.equal(resolve('#grand'), null)
for (const aspect of [0.46, 1.6]) {
  const pose = addressView(stations, aspect)
  const reach = pose.d * Math.cos(pose.pitch)
  const foot = onRoad(stations.name, pose.x + reach * Math.sin(pose.angle), pose.z + reach * Math.cos(pose.angle))
  assert(foot.distance < 0.01, 'the eye stays above the road')
  assert(pose.d >= 10 && pose.pitch < 0.7)
}
assert(addressView({ ...stations, name: 'Unmapped' }, 1).pitch > 1)
let count = 0
for (const [name, , x, z, houses] of rows) {
  assert(inCity({ x, z, y: 0 }))
  assert(search(name).some((hit) => hit.name === name && !hit.number), name)
  for (const [number, x, z] of houses) {
    const pose = addressView({ name, number, x, z }, 1.6)
    assert(inCity(pose) && pose.d >= 10 && Number.isFinite(pose.pitch + pose.angle), number + ' ' + name)
    count++
  }
}
assert(count > 49000)
console.log('Address lookup, shared links and camera targets passed for', count, 'address records')
