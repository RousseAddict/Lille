import { Matrix4, Vector3 } from 'three'
import { axes } from './streetAxes.js'

// Index short pieces of the road so panning across a long avenue keeps its
// label in view. Only cells near the camera target need to be projected.
const size = 128,
  key = (x, z) => Math.floor(x / size) * 256 + Math.floor(z / size)
let streets
function streetDistance({ x, z }, a) {
  const dx = x - a.x, dz = z - a.z
  const t = Math.max(-0.5, Math.min(0.5, (dx * a.dx + dz * a.dz) / (a.length * a.length)))
  return Math.hypot(dx - a.dx * t, dz - a.dz * t)
}

export function nearestStreet(point) {
  streets ??= indexAxes()
  let nearest = 32, name = ''
  const cell = key(point.x, point.z)
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      for (const a of streets.get(cell + i * 256 + j) || []) {
        const distance = streetDistance(point, a)
        if (distance < nearest) {
          nearest = distance
          name = a.name
        }
      }
    }
  }
  return name
}

function indexAxes() {
  const cells = new Map()
  for (const [name, lines] of axes)
    for (const line of lines) {
      for (let i = 3; i < line.length; i += 2) {
        const dx = line[i] - line[i - 2],
          dz = line[i + 1] - line[i - 1],
          n = Math.ceil(Math.hypot(dx, dz) / 13)
        for (let j = 0; j < n; j++) {
          const x = line[i - 2] + (dx * (j + 0.5)) / n,
            z = line[i - 1] + (dz * (j + 0.5)) / n
          const k = key(x, z)
          if (!cells.has(k)) cells.set(k, [])
          cells
            .get(k)
            .push({ name, x, z, dx: dx / n, dz: dz / n, rank: line[0], length: Math.hypot(dx, dz) / n })
        }
      }
    }
  return cells
}

// Rasterise the tops of long walls from both bespoke and streamed buildings.
// A two-metre grid avoids raycasting the entire city for each pin during a drag.
function occluders(scene) {
  const heights = new Uint8Array(4352 * 2304)
  function add(mesh) {
    const g = mesh.geometry
    if (!g?.attributes.ink || !g.index) return
    const p = g.attributes.position.array,
      idx = g.index.array
    for (let j = 0; j < idx.length; j += 3) {
      let a = idx[j] * 3,
        b = idx[j + 1] * 3,
        c = idx[j + 2] * 3
      if (p[a + 1] > p[b + 1]) [a, b] = [b, a]
      if (p[a + 1] > p[c + 1]) [a, c] = [c, a]
      const h = Math.min(p[b + 1], p[c + 1])
      if (h < 4 || h - p[a + 1] < 2.8) continue
      const dx = p[b] - p[c],
        dz = p[b + 2] - p[c + 2],
        n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)))
      if (n < 2 || n > 250) continue
      for (let i = 0; i <= n; i++) {
        const x = p[c] + (dx * i) / n,
          z = p[c + 2] + (dz * i) / n,
          k = cell(x, z)
        heights[k] = Math.max(heights[k], h)
      }
    }
  }
  for (const mesh of scene.children) add(mesh)
  // Heights are static even when the corresponding phone tile is evicted.
  scene.addEventListener('childadded', ({ child }) => add(child))
  function cell(x, z) {
    return Math.floor((x + 4608) / 2) + Math.floor((z + 2048) / 2) * 4352
  }
  return (x, z, y, eye) => {
    const dx = eye.x - x,
      dz = eye.z - z,
      n = Math.ceil(Math.hypot(dx, dz) / 1.65)
    for (let i = 2; i < n - 1; i++) {
      const t = i / n,
        h = y + t * (eye.y - y)
      if (h > 126) break
      if (heights[cell(x + t * dx, z + t * dz)] > h + 1) return true
    }
    return false
  }
}
export function streetNames(layer, button, redraw) {
  const matrix = new Matrix4(),
    point = new Vector3(),
    nodes = []
  let blocked
  const nearby = document.getElementById('nearby')
  const set = (on) => {
    nearby.hidden = true
    for (const pin of nodes) pin.hidden = true
    layer.hidden = !on
    button.setAttribute('aria-pressed', String(on))
    button.title = (on ? 'Hide' : 'Show') + ' street names' + (document.body.classList.contains('compact') ? '' : ' (L)')
  }
  try {
    set(localStorage.getItem('lille.names') === 'on')
  } catch {
    set(false)
  }
  button.onclick = () => {
    set(layer.hidden)
    try {
      localStorage.setItem('lille.names', layer.hidden ? 'off' : 'on')
    } catch {}
    redraw()
  }
  return (city, pose) => {
    if (layer.hidden) return
    streets ??= indexAxes()
    blocked ??= occluders(city.scene)
    const camera = city.camera,
      eye = camera.position
    const w = innerWidth,
      h = innerHeight,
      small = w < 660,
      flat = pose.pitch > 1.17
    const range = Math.min(1850, Math.max(96, pose.d * (flat ? 1.07 : 1.64)))
    let nearest = Infinity,
      street = ''
    const scores = [],
      pins = [],
      used = new Set()
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const limit = small ? 5 : Math.min(24, Math.max(6, Math.round((w * h) / 65000)))
    const halfWidth = small ? 3.3 : 3.71
    const compact = document.body.classList.contains('compact')
    const focusBox = document.querySelector(compact ? '#viewPanel' : '.focus').getBoundingClientRect()
    const tools = document.querySelector('aside').getBoundingClientRect()
    const maxY = h - (h < 630 ? 95 : small ? 156 : 142)
    for (let i = Math.floor((pose.x - range) / size); i <= Math.floor((pose.x + range) / size); i++)
      for (let j = Math.floor((pose.z - range) / size); j <= Math.floor((pose.z + range) / size); j++) {
        const bucket = streets.get(i * 256 + j)
        if (!bucket) continue
        for (const a of bucket) {
          const dist = Math.hypot(a.x - pose.x, a.z - pose.z)
          if (dist > range) continue
          // Project onto the actual segment for the location readout. Labels use stable midpoints.
          const distanceToRoad = streetDistance(pose, a)
          if (distanceToRoad < nearest) {
            nearest = distanceToRoad
            street = a.name
          }
          if (pose.d > 630 && a.rank === 0) continue
          const roadHeight =
            a.name === 'Avenue Le Corbusier' ? Math.max(0, Math.min(8.47, (a.x - 560) * 0.073)) : 0
          const y = roadHeight + Math.min(1.5, Math.max(0.36, eye.y * 0.126))
          point.set(a.x, y, a.z).applyMatrix4(matrix)
          if (point.z >= 1 || point.z < 0 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) continue
          const x = ((point.x + 1) * w) / 2,
            z = ((1 - point.y) * h) / 2,
            half = halfWidth * a.name.length + 15
          if (x - half < 8 || x + half > w - 10 || z < (small ? 114 : 143) || z > maxY) continue
          if (x + half > tools.left - 12 && z > tools.top - 18 && z < tools.bottom + 18) continue
          if (x - half < focusBox.right + 12 && z > focusBox.top - 14) continue
          const score =
            dist / Math.max(36, pose.d) +
            Math.abs(point.x) * 0.13 +
            Math.abs(point.y - 0.04) * 0.19 -
            a.rank * 0.044 -
            Math.min(14, a.length) * 0.002
          scores.push({ x, z, half, y, a, score })
        }
      }
    if (nearby.textContent !== street) nearby.textContent = street
    nearby.hidden = nearest >= 100
    scores.sort((a, b) => a.score - b.score)
    for (let p of scores) {
      const { x, z, half, a, y } = p
      if (
        used.has(a.name) ||
        pins.some((q) => Math.abs(x - q.x) < half + q.half + 22 && Math.abs(z - q.z) < (small ? 55 : 68))
      )
        continue
      if (blocked(a.x, a.z, y, eye)) continue
      used.add(a.name)
      let node = nodes[pins.length]
      if (!node) {
        node = document.createElement('span')
        nodes.push(node)
        layer.append(node)
      }
      if (node.textContent !== a.name) node.textContent = a.name
      node.style.transform =
        'translate(' + Math.round(x) + 'px,' + Math.round(z) + 'px) translate(-50%,-100%)'
      node.hidden = false
      pins.push(p)
      if (pins.length === limit) break
    }
    for (let j = pins.length; j < nodes.length; j++) nodes[j].hidden = true
  }
}
