// Typed views share the decompressed tile, with no extra copy during upload.
export function tileArrays(buffer) {
  const n = new Uint32Array(buffer)[0]
  return {
    positions: new Float32Array(buffer, 4, 3 * n),
    coords: new Float32Array(buffer, 4 + 12 * n, 2 * n),
    colors: new Uint8Array(buffer, 4 + 20 * n, 4 * n),
    indices: new Uint32Array(buffer, 4 + 24 * n),
  }
}

const MiB = 1024 * 1024
export const standard = {
  budget: 22 * MiB, parallel: 3, radius: 128, shadow: 896, pixels: 650000, ratio: 1.5,
  aerial: 1024, signs: 0.5, atlas: 448, texture: 640, ground: 768, folder: 'standard',
}
export const light = {
  budget: 16 * MiB, parallel: 2, radius: 100, shadow: 640, pixels: 380000, ratio: 1.25,
  aerial: 768, signs: 0.375, atlas: 320, texture: 512, ground: 512, folder: 'light',
}

export function mobileQuality({ deviceMemory, hardwareConcurrency, connection }) {
  return connection?.saveData || deviceMemory <= 4 || hardwareConcurrency <= 4 ? light : standard
}

// Measure only consecutive animation frames. A pause, a hidden tab or a
// single tile upload should not resize the drawing buffer.
export class MobileResolution {
  scale = 1
  last = 0
  elapsed = 0
  frames = 0

  sample(now, animating) {
    const dt = now - this.last
    const continuous = animating && this.last && dt < 250
    this.last = animating ? now : 0
    if (!continuous) {
      this.elapsed = this.frames = 0
      return false
    }
    this.elapsed += dt
    this.frames++
    if (this.elapsed < (this.scale === 1 ? 1800 : 8000)) return false
    const average = this.elapsed / this.frames
    this.elapsed = this.frames = 0
    const next = average > 50 ? 0.8 : average < 36 ? 1 : this.scale
    if (next === this.scale) return false
    this.scale = next
    return true
  }
}

// Cover the target first. The same budget applies in dense streets, during
// flights across town, and at altitude where only large surfaces are needed.
export function nearbyTiles(tiles, x, z, distance, quality = standard) {
  // Keep the façades around the focus. Spend the remaining space on the
  // skyline before adding fine trim several blocks away.
  const detailRadius = distance > 450 ? 0 : quality.radius
  const radius = Math.min(1500, 700 + distance * 0.6)
  const candidates = []
  for (const tile of tiles) {
    const range = Math.hypot(tile.x - x, tile.z - z)
    if (range >= (tile.detail ? detailRadius : radius)) continue
    const detailPenalty = range < 76 ? 110 : 240
    candidates.push({ tile, priority: tile.detail ? range + detailPenalty : range })
  }
  let remaining = quality.budget
  const selected = new Set()
  for (const { tile } of candidates.sort((a, b) => a.priority - b.priority)) {
    if (tile.bytes > remaining) continue
    selected.add(tile)
    remaining -= tile.bytes
  }
  return selected
}

async function readTile(tile, signal) {
  const res = await fetch('./mobile/' + tile.file, { signal })
  if (!res.ok) throw Error('Cannot load ' + tile.file + ' (' + res.status + ')')
  const stream = res.body.pipeThrough(new DecompressionStream('gzip'))
  const bytes = new Uint8Array(tile.bytes)
  const reader = stream.getReader()
  let offset = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    bytes.set(value, offset)
    offset += value.length
  }
  if (offset !== tile.bytes) throw Error('Incomplete tile ' + tile.file)
  return tileArrays(bytes.buffer)
}

export class MobileCity {
  constructor(city, requestDraw, quality = standard) {
    this.city = city
    this.requestDraw = requestDraw
    this.live = new Map()
    this.quality = quality
    this.loading = new Map()
  }

  async start({ x, z, d }) {
    const res = await fetch('./mobile/tiles.json')
    if (!res.ok) throw Error('Mobile model unavailable')
    const { tiles, tall } = await res.json()
    this.tiles = tiles
    this.city.tall.push(...tall)
    this.select(x, z, d)
    // Show the nearest buildings without blocking on the distant skyline.
    await Promise.all(this.queue.splice(0, this.quality.parallel).map((tile) => this.load(tile)))
    this.pump()
  }

  select(x, z, d) {
    this.target = { x, z, d }
    this.wanted = nearbyTiles(this.tiles, x, z, d, this.quality)
    for (const [tile, controller] of this.loading) {
      if (!this.wanted.has(tile)) controller.abort()
    }
    for (const [tile, mesh] of this.live) {
      if (this.wanted.has(tile)) continue
      this.city.scene.remove(mesh)
      mesh.geometry.dispose()
      this.live.delete(tile)
    }
    this.queue = [...this.wanted].filter((tile) => !this.live.has(tile) && !this.loading.has(tile))
  }

  update(x, z, d) {
    const last = this.target
    if (Math.hypot(last.x - x, last.z - z) < 40 && Math.abs(last.d - d) < 70) return
    this.select(x, z, d)
    this.pump()
  }

  async load(tile) {
    const controller = new AbortController()
    this.loading.set(tile, controller)
    try {
      const batch = await readTile(tile, controller.signal)
      // The camera may have left this neighbourhood during the download.
      if (!controller.signal.aborted && this.wanted.has(tile)) {
        this.live.set(tile, this.city.add(batch))
        this.requestDraw()
      }
    } catch (error) {
      if (!controller.signal.aborted) throw error
    } finally {
      this.loading.delete(tile)
      if (controller.signal.aborted && this.wanted.has(tile)) this.queue.unshift(tile)
    }
  }

  pump() {
    while (this.queue.length && this.loading.size < this.quality.parallel) {
      const tile = this.queue.shift()
      this.load(tile)
        .catch((error) => console.warn('Skipping unavailable city tile', error))
        .finally(() => this.pump())
    }
    if (!this.loading.size) {
      this.city.shadowCenter = null
      this.requestDraw()
    }
  }
}
