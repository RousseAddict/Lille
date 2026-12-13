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

export const mobileBudget = 40 * 1024 * 1024

// Cover the target first. The same budget applies in dense streets, during
// flights across town, and at altitude where only large surfaces are needed.
export function nearbyTiles(tiles, x, z, distance) {
  const detailRadius = distance > 450 ? 0 : Math.min(200, 125 + distance * 0.4)
  const radius = Math.min(1500, 700 + distance * 0.6)
  const candidates = []
  for (const tile of tiles) {
    const range = Math.hypot(tile.x - x, tile.z - z)
    if (range >= (tile.detail ? detailRadius : radius)) continue
    candidates.push({ tile, priority: range + (tile.detail ? 110 : 0) })
  }
  let remaining = mobileBudget
  const selected = new Set()
  for (const { tile } of candidates.sort((a, b) => a.priority - b.priority)) {
    if (tile.bytes > remaining) continue
    selected.add(tile)
    remaining -= tile.bytes
  }
  return selected
}

async function readTile(tile) {
  const res = await fetch('./mobile/' + tile.file)
  if (!res.ok) throw Error('Cannot load ' + tile.file + ' (' + res.status + ')')
  const stream = res.body.pipeThrough(new DecompressionStream('gzip'))
  const buffer = await new Response(stream).arrayBuffer()
  if (buffer.byteLength !== tile.bytes) throw Error('Incomplete tile ' + tile.file)
  return tileArrays(buffer)
}

export class MobileCity {
  constructor(city, requestDraw) {
    this.city = city
    this.requestDraw = requestDraw
    this.live = new Map()
    this.loading = new Set()
  }

  async start({ x, z, d }) {
    const res = await fetch('./mobile/tiles.json')
    if (!res.ok) throw Error('Mobile model unavailable')
    const { tiles, tall } = await res.json()
    this.tiles = tiles
    this.city.tall.push(...tall)
    this.select(x, z, d)
    // Show the nearest buildings without blocking on the distant skyline.
    await Promise.all(this.queue.splice(0, 4).map((tile) => this.load(tile)))
    this.pump()
  }

  select(x, z, d) {
    this.target = { x, z, d }
    this.wanted = nearbyTiles(this.tiles, x, z, d)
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
    this.loading.add(tile)
    try {
      const batch = await readTile(tile)
      // The camera may have left this neighbourhood during the download.
      if (this.wanted.has(tile)) {
        this.live.set(tile, this.city.add(batch))
        this.requestDraw()
      }
    } finally {
      this.loading.delete(tile)
    }
  }

  pump() {
    while (this.queue.length && this.loading.size < 4) {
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
