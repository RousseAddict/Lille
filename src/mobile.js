import { standard, ultra } from './profiles.js'
import { inflate } from './inflate.js'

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

// Measure only consecutive animation frames. A pause, a hidden tab or a
// single tile upload should not resize the drawing buffer.
export class MobileResolution {
  constructor(quality = standard) {
    this.frameTime = quality === ultra ? 50 : 33
  }
  struggling = false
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
    // Step down only after a second, eight-second window at reduced resolution.
    this.struggling = this.scale < 1 && average > 90
    const next = average > this.frameTime * 1.5 ? 0.8 : average < this.frameTime * 1.1 ? 1 : this.scale
    if (next === this.scale) return false
    this.scale = next
    return true
  }
}

export function profileTiles(tiles, quality) {
  if (quality !== ultra) return tiles
  return tiles.map(t => t.ultra ? { ...t, ...t.ultra } : t)
}

// Cover the target first. The same budget applies in dense streets, during
// flights across town, and at altitude where only large surfaces are needed.
export function nearbyTiles(tiles, x, z, distance, quality = standard) {
  // Keep the façades around the focus. Spend the remaining space on the
  // skyline before adding fine trim several blocks away.
  const detailRadius = distance > 450 ? 0 : quality.radius
  const radius = quality === ultra ? Math.min(800, 420 + distance * 0.4) : Math.min(1500, 700 + distance * 0.6)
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
  return tileArrays(await inflate(res, tile.bytes))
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
    this.tiles = profileTiles(tiles, this.quality)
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
