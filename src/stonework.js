import { beam, tint, PANE } from './geometry.js'

// Elliptical head with a recessed soffit and individual voussoirs.
export function archHead(f, x, z, y, rx, ry, edge, stone, fill, depth = 0.21, n = 17) {
  const point = (i, gap, d) => {
    const a = (i * Math.PI) / n
    return f.p(x + (rx + gap) * Math.cos(a), y + (ry + gap) * Math.sin(a), z + d)
  }
  for (let i = 0; i < n; i++) {
    const start = point(i, 0, 0),
      end = point(i + 1, 0, 0)
    if (fill != null) f.b.tri(start, end, f.p(x, y, z), fill)
    const d = i === (n - 1) / 2 ? depth + 0.062 : depth
    f.b.quad(start, end, point(i + 1, 0, d), point(i, 0, d), tint(stone, 0.64))
    f.b.quad(
      point(i, 0, d),
      point(i + 1, 0, d),
      point(i + 1, edge, d),
      point(i, edge, d),
      tint(stone, i % 2 ? 0.94 : 1),
    )
    f.b.quad(point(i, edge, d), point(i + 1, edge, d), point(i + 1, edge, 0), point(i, edge, 0), stone)
  }
}

export function segmentalCornice(f, x, z, y, rise, span, w, col, depth, fill) {
  const at = (t) => [x + (span * t) / 2, y + rise * (1 - t * t), z]
  for (let i = -10; i < 10; i++) {
    const a = at(i / 10),
      b = at((i + 1) / 10)
    beam(f, a, b, w, col, depth)
    if (fill != null) f.b.tri(f.p(...a), f.p(...b), f.p(x, y, z), fill)
  }
}

export function sash(f, x, z, y, w, h, glass, trim, cols = 4, rows = 6) {
  f.face(x, z, y, w, h, glass, PANE)
  for (let i = 1; i < cols; i++)
    f.face(x + w * (i / cols - 0.5), z + 0.023, y, 2 * i === cols ? 0.068 : 0.029, h, trim)
  for (let i = 1; i < rows; i++)
    f.face(x, z + 0.025, y + (h * i) / rows, w, i === rows - 2 ? 0.068 : 0.032, trim)
}
