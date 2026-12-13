// Count precisely the meshes sent to the renderer, including streamed tiles.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { places } from '../src/places.js'
import { axes } from '../src/streetAxes.js'
import { deesse } from '../src/deesse.js'
import { landmarks } from '../src/landmarks.js'
import { paving } from '../src/paving.js'
import { downtown } from '../src/downtown.js'
import { quarters } from '../src/quarters.js'
import { civicDistrict } from '../src/civic.js'
import { districts } from '../src/districts.js'
import { district } from '../src/stations.js'
function bytes(path) {
  const s = statSync(path)
  if (!s.isDirectory()) return s.size
  return readdirSync(path).reduce((n, name) => n + bytes(join(path, name)), 0)
}
let triangles = 2 // terrain quad
function count(batch) {
  triangles += batch.indices.length / 3
}
count(landmarks())
count(deesse())
count(paving())
for (const build of [downtown, quarters, civicDistrict, districts, district])
  for (const batch of build()) count(batch)
const complete = Promise.withResolvers()
globalThis.fetch = async () => new Response(readFileSync('public/assets/lille.bin'))
globalThis.postMessage = ({ batch, error, done }) => {
  if (error) complete.reject(Error(error))
  else if (done) complete.resolve()
  else count(batch)
}
await import('../src/worker.js')
await complete.promise
console.log({ triangles, views: places.length, streets: axes.length })
for (const path of ['src', 'public', 'dist', 'Lille.html', 'Lille-website.zip', '.']) {
  if (path === 'Lille-website.zip' && !existsSync(path)) continue
  const n = bytes(path)
  console.log(path, n, 'bytes', (n / 1e6).toFixed(2), 'MB')
}
