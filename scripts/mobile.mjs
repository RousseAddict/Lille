import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import sharp from 'sharp'
import { civicDistrict } from '../src/civic.js'
import { districts } from '../src/districts.js'
import { downtown } from '../src/downtown.js'
import { deesse } from '../src/deesse.js'
import { landmarks } from '../src/landmarks.js'
import { paving } from '../src/paving.js'
import { quarters } from '../src/quarters.js'
import { district } from '../src/stations.js'
import { generate } from '../src/buildings.js'
import { LETTERS, CLOCK, TREE } from '../src/geometry.js'
import { places } from '../src/places.js'
import { tileArrays } from '../src/mobile.js'

import { HOUSE } from '../src/frontage.js'
import { reliefBatch } from '../src/streetRelief.js'
const out = 'dist/mobile/'
mkdirSync(out, { recursive: true })

// Resize before download. Decoding a 4096² WebP just to draw it into a smaller
// canvas costs up to 64 MiB of temporary RGBA storage per image.
const previews = new Set(places.map((place) => place.file))
for (const file of readdirSync('public/assets')) {
  if (!file.endsWith('.webp')) continue
  const name = file.slice(0, -5)
  const size = previews.has(name) ? 180 : /^(city|old|stations|poster)$/.test(name) ? 1024 : 768
  await sharp('public/assets/' + file)
    .resize({ width: size, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out + file)
}

const tiles = new Map()
const tall = []

// Batch emits disjoint triangles and quads. Keep each face intact, including
// its UV seam. Large surfaces stay visible beyond the close-up detail cells.
function partition(batch, preserveFaces = false) {
  const { positions: p, indices, colors } = batch
  const parts = new Map()
  for (let i = 0; i < indices.length; ) {
    const start = indices[i]
    const quad = indices[i + 3] === start
    i += quad ? 6 : 3
    const a = start * 3,
      b = a + 3,
      c = b + 3
    const x = p[a] - p[b],
      y = p[a + 1] - p[b + 1],
      z = p[a + 2] - p[b + 2]
    const u = p[c] - p[b],
      v = p[c + 1] - p[b + 1],
      w = p[c + 2] - p[b + 2]
    const area = Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u)
    const kind = colors[4 * start + 3]
    // Railings and carved stone can be thinner than the normal cutoff.
    // Stream them with the close-up tiles, keeping distant tiles light.
    if (!preserveFaces && !batch.fineDetails && area < 0.06 && kind !== LETTERS && kind !== CLOCK) continue
    const detail = !preserveFaces && area < 8 && kind !== TREE
    const size = detail ? 96 : 256
    const cx = Math.round((p[a] + p[c]) / (2 * size)) * size
    const cz = Math.round((p[a + 2] + p[c + 2]) / (2 * size)) * size
    const key = [size, cx, cz].join('_')
    if (!tiles.has(key)) tiles.set(key, { x: cx, z: cz, detail, parts: [], vertices: 0, indices: 0 })
    const tile = tiles.get(key)
    if (!parts.has(tile)) {
      const faces = []
      tile.parts.push({ batch, faces })
      parts.set(tile, faces)
    }
    parts.get(tile).push(quad ? ~start : start)
    tile.vertices += quad ? 4 : 3
    tile.indices += quad ? 6 : 3
  }
}

partition(paving())
partition(landmarks())
// Keep the whole fountain and bronze in the central base tile. A tiny
// triangle here can be a finger, part of the face or the seam at a joint.
partition(deesse(), true)
for (const build of [downtown, quarters, civicDistrict, districts, district])
  for (const batch of build()) partition(batch, batch.preserveFaces)
await generate(new Response(readFileSync('public/assets/lille.bin')), ({ batch, tall: towers, fronts }) => {
  // Bake the new relief into 96 m close-up tiles. The distant wall keeps
  // its complete window grid even when no detail tiles are loaded.
  const cell = []
  for (let i = 0; i < fronts.length; i += 10) if (fronts[i + 8] >= HOUSE) cell.push(fronts, i)
  if (cell.length) partition(reliefBatch(cell))
  partition(batch, true)
  tall.push(...towers)
})

function pack({ vertices, indices, parts }) {
  const buffer = new ArrayBuffer(4 + 24 * vertices + 4 * indices)
  new Uint32Array(buffer)[0] = vertices
  const dest = tileArrays(buffer)
  let next = 0,
    index = 0
  for (const { batch, faces } of parts) {
    for (const face of faces) {
      const start = face < 0 ? ~face : face
      const end = start + (face < 0 ? 4 : 3)
      dest.positions.set(batch.positions.subarray(3 * start, 3 * end), 3 * next)
      dest.coords.set(batch.coords.subarray(2 * start, 2 * end), 2 * next)
      dest.colors.set(batch.colors.subarray(4 * start, 4 * end), 4 * next)
      dest.indices[index++] = next
      dest.indices[index++] = next + 1
      dest.indices[index++] = next + 2
      if (face < 0) {
        dest.indices[index++] = next
        dest.indices[index++] = next + 2
        dest.indices[index++] = next + 3
      }
      next += end - start
    }
  }
  return buffer
}

const manifest = []
for (const tile of tiles.values()) {
  const buffer = pack(tile)
  const bytes = gzipSync(new Uint8Array(buffer), { level: 3 })
  const file = createHash('sha256').update(bytes).digest('hex').slice(0, 16) + '.bin'
  const { x, z, detail } = tile
  writeFileSync(out + file, bytes)
  manifest.push({ x, z, detail, file, bytes: buffer.byteLength })
  tile.parts = null
}
writeFileSync(out + 'tiles.json', JSON.stringify({ tiles: manifest, tall }))
console.log('Built', tiles.size, 'mobile tiles')
