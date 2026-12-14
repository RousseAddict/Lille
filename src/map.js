import { inflate } from './inflate.js'
import { coordinates } from './reportData.js'

const west = -4608, north = -2048, width = 9216, height = 6144
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))

// Keep label work proportional to the visible streets. A long street can
// have several candidates, but only one label survives collision detection.
async function labelIndex(url) {
  const response = await fetch(url)
  if (!response.ok) throw Error('Street names unavailable')
  const axes = JSON.parse(new TextDecoder().decode(await inflate(response)))
  const cells = new Map()
  for (const [name, lines] of axes) for (const line of lines) {
    let gap = 100
    for (let i = 3; i < line.length; i += 2) {
      const dx = line[i] - line[i - 2], dz = line[i + 1] - line[i - 1]
      gap += Math.hypot(dx, dz)
      if (gap < 95) continue
      gap = 0
      const x = line[i] - dx / 2, z = line[i + 1] - dz / 2
      const key = Math.floor(x / 256) * 100 + Math.floor(z / 256)
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key).push({ name, x, z, rank: line[0] })
    }
  }
  return cells
}

export function cityMap(canvas, ctx, interrupt) {
  const $ = id => document.getElementById(id)
  const offline = window.localFiles
  const overview = new Image()
  const cache = new Map()
  const pin = $('addressPin')
  let x = 0, z = 0, scale = 1, target, labels, scheduled = false
  let w, h, ratio, cx, cy
  function schedule() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(draw)
  }
  function streets() {
    if (!labels || scale < 0.55) return
    const visible = []
    for (let i = Math.floor((x - cx / scale) / 256); i <= (x + cx / scale) / 256; i++)
      for (let j = Math.floor((z - cy / scale) / 256); j <= (z + (h - cy) / scale) / 256; j++)
        visible.push(...(labels.get(i * 100 + j) || []))
    const boxes = [], shown = new Set()
    ctx.font = 'bold 13px Arial, sans-serif'
    ctx.lineJoin = 'round'
    ctx.textAlign = 'center'
    ctx.lineWidth = 4
    ctx.strokeStyle = '#211d1ce0'
    ctx.fillStyle = '#fff9e9'
    for (const street of visible.sort((a, b) => b.rank - a.rank)) {
      if (shown.has(street.name)) continue
      const u = cx + (street.x - x) * scale, v = cy + (street.z - z) * scale
      const half = ctx.measureText(street.name).width / 2 + 6
      if (u < half || u > w - half || v < 20 || v > h - 16) continue
      if (boxes.some(b => Math.abs(v - b.v) < 26 && Math.abs(u - b.u) < half + b.half)) continue
      ctx.strokeText(street.name, u, v)
      ctx.fillText(street.name, u, v)
      boxes.push({ u, v, half })
      shown.add(street.name)
    }
  }
  function tiles(left, top) {
    if (offline) return
    if (scale < 0.25) { cache.clear(); return }
    const fine = scale >= 0.8
    const n = fine ? 3 : 1, size = 1024 * scale / n
    const visible = new Set()
    for (let i = Math.max(0, Math.floor(-left / size)); i < Math.min(9 * n, (w - left) / size); i++)
      for (let j = Math.max(0, Math.floor(-top / size)); j < Math.min(6 * n, (h - top) / size); j++) {
        const key = (fine ? 'h-' : 'm-') + i + '-' + j
        visible.add(key)
        let image = cache.get(key)
        if (!image) {
          image = new Image()
          image.onload = schedule
          image.src = './map/' + key + '.jpg'
          cache.set(key, image)
        }
        if (!image.naturalWidth) continue
        const u = Math.round(left + i * size), v = Math.round(top + j * size)
        ctx.drawImage(image, u, v, Math.round(left + (i + 1) * size) - u, Math.round(top + (j + 1) * size) - v)
      }
    for (const [key, image] of cache) {
      if (visible.has(key)) continue
      image.onload = null
      if (!image.complete) image.removeAttribute('src')
      cache.delete(key)
    }
  }
  function draw() {
    scheduled = false
    if (!target || !overview.naturalWidth) return
    x = clamp(x, west, west + width)
    z = clamp(z, north, north + height)
    const left = cx + (west - x) * scale, top = cy + (north - z) * scale
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.fillStyle = '#3d3934'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(overview, left, top, width * scale, height * scale)
    tiles(left, top)
    streets()
    pin.hidden = false
    pin.style.left = cx + (target.x - x) * scale + 'px'
    pin.style.top = cy + (target.z - z) * scale + 'px'
    $('coordinates').textContent = coordinates({ x, z }).map(n => n.toFixed(5)).join(' · ')
  }
  function resize() {
    w = innerWidth
    h = innerHeight
    cx = w / 2
    cy = h / 2
    const panel = $('viewPanel').getBoundingClientRect()
    if (panel.top > 0 && panel.width > w / 2) cy = Math.min(cy, (panel.top + 68) / 2)
    ratio = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1200000 / (w * h)))
    canvas.width = w * ratio
    canvas.height = h * ratio
    schedule()
  }
  function zoom(factor, u = cx, v = cy) {
    interrupt()
    const next = clamp(scale * factor, 0.09, offline ? 2 : 6)
    x += (u - cx) * (1 / scale - 1 / next)
    z += (v - cy) * (1 / scale - 1 / next)
    scale = next
    schedule()
  }
  function pan(dx, dy) {
    interrupt()
    x -= dx / scale
    z -= dy / scale
    schedule()
  }
  let previous
  function gesture(points) {
    const [a, b = a] = points
    if (!a) { previous = null; return }
    const u = (a.clientX + b.clientX) / 2, v = (a.clientY + b.clientY) / 2
    const d = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)
    if (previous && previous.count === points.length) {
      pan(u - previous.u, v - previous.v)
      if (d && previous.d) zoom(d / previous.d, u, v)
    }
    previous = { u, v, d, count: points.length }
  }
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    canvas.addEventListener(type, e => {
      if (e.cancelable) e.preventDefault()
      gesture(Array.from(e.touches))
    }, { passive: false })
  }
  let dragging = false
  canvas.onmousedown = e => { dragging = true; gesture([e]) }
  addEventListener('mousemove', e => { if (dragging) gesture([e]) })
  addEventListener('mouseup', () => { dragging = false; previous = null })
  canvas.ondblclick = e => zoom(2, e.clientX, e.clientY)
  canvas.onwheel = e => {
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY, -250, 250) / 360), e.clientX, e.clientY)
  }
  $('in').onclick = () => zoom(1.6)
  $('out').onclick = () => zoom(1 / 1.6)
  const names = $('names')
  names.onclick = async () => {
    names.disabled = true
    try {
      labels = labels ? null : await labelIndex(offline ? offline.streets : './map/streets.bin')
      names.setAttribute('aria-pressed', String(!!labels))
      schedule()
    } catch {
      names.title = 'Street names unavailable. Tap to retry.'
    } finally {
      names.disabled = false
    }
  }
  overview.onerror = window.lilleDisplay.fallback
  overview.onload = () => {
    $('progress').hidden = true
    schedule()
  }
  overview.src = offline ? offline.overview : './map/overview.jpg'
  resize()
  return {
    resize,
    focus(point) {
      target = point
      x = point.x
      z = point.z
      scale = point.locality !== undefined ? 2 : clamp(310 / point.d, 0.45, 2)
      schedule()
    },
  }
}
