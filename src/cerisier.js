import { BRICK, ZINC, PANE, FLAGS, LIMESTONE, TINTED_GLASS } from './geometry.js'
import { street } from './downtown.js'
import { cap } from './pavilions.js'
import { sash } from './stonework.js'
import { travellers } from './street.js'

// Le Cerisier, 14 avenue du Peuple-Belge. Coldefy's stepped street
// elevation and sections, fitted to the two sides of IGN footprint 21052668.
const a = [46.7, -552.4],
  corner = [59.2, -536.5],
  c = [79.4, -559]
const rear = [
  [70.7, -566.4],
  [60.9, -560.6],
  [62.4, -557.3],
  [56.8, -554.1],
  [55.2, -557.3],
  [53.5, -556.3],
]
const chalk = 0xf7f3e8,
  stone = 0xdad8ce,
  oak = 0x937451,
  bronze = 0x5d5343,
  glass = 0x405460
const toward = (p, t) => p.map((v, j) => corner[j] + (v - corner[j]) * t)
function level(t) {
  if (!t) return [a, corner, c, ...rear]
  const p = toward(a, t),
    q = toward(c, t * 0.82)
  return [a, p, [p[0] + q[0] - corner[0], p[1] + q[1] - corner[1]], q, c, ...rear]
}
function slab(b, ring, h, d) {
  cap(b, [ring], h + d, stone, FLAGS)
  for (let j = 0; j < ring.length; j++) {
    const f = street(b, ring[j], ring[(j + 1) % ring.length])
    f.box(0, 0.027, h, f.w + 0.098, 0.36, d, chalk)
    f.box(0, 0.106, h - 0.064, f.w, 0.156, 0.064, 0xb5b3a7)
  }
}
function screen(f, h, step, offset) {
  const n = Math.ceil(f.w / 1.73)
  for (let j = 0; j < n; j++) {
    const w = f.w / n,
      x = (j + 0.5 - n * 0.5) * w
    f.face(x, offset, h, w - 0.037, 0.848, 0x9caaae, PANE)
    f.box(x - w * 0.5, offset, h, 0.039, 0.054, 0.899, bronze)
  }
  f.box(0, offset, h + 0.873, f.w, 0.063, 0.039, bronze)
  if (step) f.box(0, offset, h - 0.021, f.w, 0.106, 0.079, oak)
}
function restaurant(f, main) {
  const n = main ? 9 : 13,
    dx = f.w / n
  f.face(0, -0.092, 0.103, f.w, 8.17, 0x71868e, TINTED_GLASS, 0, 0, n, 2)
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * dx
    const column = main ? i < 7 || i === n : i === 0 || i > 3
    f.box(x, -0.012, 0.123, 0.129, 0.238, 8.13, bronze)
    if (column) f.box(x, 0.162, 0.159, 0.485, 0.681, 8.079, chalk, LIMESTONE)
    else f.box(x, 0.21, 0.199, 0.051, 0.187, 4.501, stone)
    if (i < n) {
      f.face(x + 0.5 * dx, 0.063, 3.693, dx, 0.27, bronze)
      f.face(x + 0.5 * dx, 0.108, 4.083, dx, 0.061, oak)
      f.face(x + 0.5 * dx, 0.114, 4.439, dx, 0.084, stone)
    }
  }
  const entry = main ? 3.12 * dx : -f.w * 0.5 + 4.51 * dx
  f.box(entry, 0.23, 0.136, 2.42, 0.61, 3.33, bronze)
  sash(f, entry, 0.561, 0.155, 2.263, 3.184, 0x46545b, oak, 2, 1)
  for (let s of [-1, 1]) f.box(entry + s * 0.123, 0.666, 1.02, 0.041, 0.097, 1.153, stone)
  for (let j = -2; j <= 2; j++) {
    const x = entry + j * 0.362
    f.face(x, 0.59, 2.71, 0.051, 0.481, stone)
  }
  for (let x of [-0.131, 0.131]) f.box(entry + x, 0.636, 0.946, 0.048, 0.115, 0.874, oak)
  f.box(entry, 0.594, 3.521, 3.281, 1.413, 0.093, stone)
}
function windows(f, y, h, id) {
  const n = Math.max(1, Math.round(f.w / 1.894)),
    dx = f.w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * dx,
      paired = (i + id) % 4 === 1
    const w = dx - (paired ? 0.55 : 0.354)
    f.face(x, -0.072, y, dx, h, 0x7f7465)
    sash(
      f,
      x,
      -0.047,
      y + 0.086,
      Math.max(0.42, w),
      h - 0.191,
      i % 3 ? glass : 0x4b5b60,
      oak,
      paired ? 2 : 1,
      1,
    )
    f.box(x - dx / 2, 0.086, y, paired ? 0.541 : 0.323, 0.427, h, chalk, LIMESTONE)
    if ((i + id) % 6 === 3) f.face(x, 0.021, y + 0.052, w * 0.819, h - 0.153, 0xb6b3a5)
  }
  f.box(f.w * 0.5, 0.053, y, 0.26, 0.436, h, chalk)
  f.box(0, 0.106, y, f.w, 0.268, 0.097, stone)
}
export function cerisier(b) {
  const whole = level(0)
  restaurant(street(b, a, corner), true)
  restaurant(street(b, corner, c), false)
  for (let j = 2; j < whole.length; j++) {
    const f = street(b, whole[j], whole[(j + 1) % whole.length])
    f.face(0, 0, 0.049, f.w, 21.82, 0xc2b3a5, BRICK, 0, 0, f.w / 5, 4.37)
    if (f.w > 5) for (let k = 0; k < 6; k++) windows(f, k * 3.16 + 2.25, 2.81, k)
  }
  // At the third and fifth upper floors the corner recedes behind the
  // balcony edge. The floor in between projects over the lower terrace.
  const heights = [8.14, 10.961, 13.692, 16.46, 19.21, 21.938]
  const setbacks = [0, 0.354, 0.121, 0.354, 0.354]
  for (const [k, t] of setbacks.entries()) {
    const ring = level(t),
      y = heights[k],
      h = heights[k + 1] - y
    const outside = level([0, 0, 0.121, 0.121, 0.354][k])
    slab(b, outside, y, 0.354)
    for (let i = 0; i < (t ? 4 : 2); i++)
      windows(street(b, ring[i], ring[i + 1]), y + 0.316, h - 0.267, k + i)
    if (k === 1 || k === 3) {
      const d = k === 1 ? 0 : 0.121
      const u = toward(a, d),
        v = toward(c, 0.82 * d),
        p = [u[0] + v[0] - corner[0], u[1] + v[1] - corner[1]]
      screen(street(b, toward(a, t), p), y + 0.359, true, 0.015)
      screen(street(b, p, toward(c, 0.82 * t)), y + 0.359, true, 0.015)
    }
  }
  const top = level(0.354)
  slab(b, top, 21.89, 0.392)
  cap(b, [top], 22.292, 0x898887, ZINC)
  const f = street(b, a, corner)
  for (let x of [-6.7, -3.48]) f.box(x, -5.99, 22.282, 2.51, 2, 0.684, 0x8b8c89, ZINC)
  travellers(f.shift(1.5, 1.49), 5, 15.138, 1.47, 258, 0.169, false)
}
