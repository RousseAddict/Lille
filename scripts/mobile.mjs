import { standard, light, ultra } from '../src/profiles.js'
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
import { aerialTiles, architectureTiles } from '../src/atlases.js'

import { HOUSE } from '../src/frontage.js'
import { reliefBatch } from '../src/streetRelief.js'
const out = 'dist/mobile/'
mkdirSync(out, { recursive: true })

// Resize before download. Decoding a 4096² WebP just to draw it into a smaller
// canvas costs up to 64 MiB of temporary RGBA storage per image.
const input = (name) => sharp('public/assets/' + name + '.webp')
const previews = new Set(places.map((place) => place.file))
const sheets = new Set([...aerialTiles, ...architectureTiles(1)].map(([name]) => name))
async function atlas(path, width, height, tiles, scale = 1) {
  const layers = []
  for (const [name, x, y, w, h] of tiles) {
    const image = await input(name).resize(w * scale, h * scale, { fit: 'fill' }).png().toBuffer()
    layers.push({ input: image, left: x * scale, top: y * scale })
  }
  await sharp({ create: { width, height, channels: 4, background: '#00000000' } })
    .composite(layers).webp({ quality: 85 }).toFile(path)
}
for (const { folder, aerial, atlas: width } of [standard, light, ultra]) {
  const dir = out + folder + '/'
  mkdirSync(dir, { recursive: true })
  await atlas(dir + 'aerial.webp', aerial, aerial, aerialTiles, aerial / 4096)
  await atlas(dir + 'architecture.webp', 3 * width, 2 * width, architectureTiles(width))
}
for (const file of readdirSync('public/assets')) {
  if (!file.endsWith('.webp')) continue
  const name = file.slice(0, -5)
  if (sheets.has(name)) continue
  if (previews.has(name) || name === 'poster') {
    await input(name).resize({ width: name === 'poster' ? 1024 : 180, withoutEnlargement: true })
      .webp({ quality: 80 }).toFile(out + file)
    continue
  }
  for (const { folder, texture, ground } of [standard, light, ultra]) {
    const width = /^(city|old|stations)$/.test(name) ? ground : texture
    await input(name).resize({ width, withoutEnlargement: true }).webp({ quality: 83 }).toFile(out + folder + '/' + file)
  }
}

const tiles = new Map()
const tall = []

// Batch emits disjoint triangles and quads. Keep each face intact, including
// its UV seam. Large surfaces stay visible beyond the close-up detail cells.
function faceArea(p, a, b, c) {
  const x = p[a] - p[b],
    y = p[a + 1] - p[b + 1],
    z = p[a + 2] - p[b + 2]
  const u = p[c] - p[b],
    v = p[c + 1] - p[b + 1],
    w = p[c + 2] - p[b + 2]
  return Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u)
}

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
    const area = faceArea(p, a, b, c)
    const kind = colors[4 * start + 3]
    // Railings and carved stone can be thinner than the normal cutoff.
    // Stream them with the close-up tiles, keeping distant tiles light.
    if (!preserveFaces && !batch.fineDetails && area < 0.06 && kind !== LETTERS && kind !== CLOCK) continue
    // Small faces high on the skyline include the spire and the belfry
    // openings. They have to travel with the tower even from a distance.
    const detail = !preserveFaces && area < 8 && kind !== TREE &&
      Math.max(p[a + 1], p[b + 1], p[c + 1]) < 30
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

// Dense façade tiles can each cost half of Ultra's entire budget. Drop
// small trim from those tiles while retaining signs, windows and roofs.
function simplified(tile) {
  const result = { parts: [], vertices: 0, indices: 0 }
  for (const { batch, faces } of tile.parts) {
    const p = batch.positions, kept = []
    for (const face of faces) {
      const start = face < 0 ? ~face : face
      const a = start * 3, b = a + 3, c = b + 3
      const kind = batch.colors[start * 4 + 3]
      if (kind !== LETTERS && kind !== CLOCK && faceArea(p, a, b, c) < 0.5) continue
      kept.push(face)
      result.vertices += face < 0 ? 4 : 3
      result.indices += face < 0 ? 6 : 3
    }
    if (kept.length) result.parts.push({ batch, faces: kept })
  }
  return result
}
function save(tile) {
  const buffer = pack(tile)
  const bytes = gzipSync(new Uint8Array(buffer), { level: 3 })
  const file = createHash('sha256').update(bytes).digest('hex').slice(0, 16) + '.bin'
  writeFileSync(out + file, bytes)
  return { file, bytes: buffer.byteLength }
}
const manifest = []
for (const tile of tiles.values()) {
  const { x, z, detail } = tile
  const entry = { x, z, detail, ...save(tile) }
  if (detail && entry.bytes > 1200000) {
    const simple = simplified(tile)
    if (simple.vertices && simple.vertices < tile.vertices * 0.8) entry.ultra = save(simple)
  }
  manifest.push(entry)
  tile.parts = null
}
writeFileSync(out + 'tiles.json', JSON.stringify({ tiles: manifest, tall }))
console.log('Built', tiles.size, 'mobile tiles')
