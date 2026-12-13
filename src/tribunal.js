import { ShapeUtils, Vector2 } from 'three'
import { Frame, CURTAIN, PANE, TINTED_GLASS, ZINC, PANEL, FLAGS, SOIL, beam } from './geometry.js'
import { street } from './downtown.js'
import { plaza, tile } from './paving.js'
import { travellers } from './street.js'
import { fascia } from './signs.js'

// IGN footprint 21052732, starting at the chamfer facing Rue des Bateliers.
// Heights are separate for the garden, soffit, office deck and central lantern.
const outline = [
  [281, -1179.7],
  [299.4, -1196.8],
  [285.7, -1265.4],
  [234.7, -1260.8],
  [216.2, -1226.4],
  [223.9, -1194.1],
]
const centre = [258.7, -1221.7],
  garden = 5.72,
  soffit = 13.41,
  deck = 26.87
const ash = 0xbfc1bb,
  silver = 0xcdcec7,
  frame = 0x38444a,
  iron = 0x26313a,
  concrete = 0xc0b6a6
const hues = [0x8daab5, 0xb06a55, 0x768e96, 0xb9a3a3, 0xa67477, 0xbab691]
const pi = Math.PI
const at = (a, r) => [centre[0] + Math.cos(a) * r, centre[1] + Math.sin(a) * r]
const circle = (r) => Array.from({ length: 96 }, (_, i) => at((i * pi) / 48, r))
const scale = (points, t) =>
  points.map(([x, z]) => [centre[0] + t * (x - centre[0]), centre[1] + t * (z - centre[1])])
function sides(b, profile, draw) {
  profile.forEach((p, i) => draw(street(b, p, profile[(i + 1) % profile.length]), i))
}

// Cut a real, open well through the three office floors. The curving
// triangular core meets the perimeter only at the three radial bridges.
function ring(b, outer, inner, y, col, mat = 0) {
  const vec = (points) => points.map((p) => new Vector2(...p))
  const shape = vec(outer),
    voids = vec(inner)
  const uv = [...outer, ...inner]
  const vertices = uv.map(([x, z]) => [x, y, z])
  for (const [a, c, d] of ShapeUtils.triangulateShape(shape, [voids]))
    b.tri(vertices[a], vertices[c], vertices[d], col, mat, uv[a], uv[c], uv[d])
}

// Keep a constant-width maintenance walk between the hexagonal parapet
// and the circular light well. Round the bends at the six outer corners.
function roofWalk(b) {
  const faces = outline.map((p, i) => street(b, p, outline[(i + 1) % outline.length]))
  const distances = circle(1).map(([x, z]) => {
    const [u, v] = centre
    const radius = faces.reduce((r, f) => {
      const dot = (z - v) * f.c - (x - u) * f.s
      return dot > 0 ? Math.min(r, ((f.z - v) * f.c - (f.x - u) * f.s) / dot) : r
    }, Infinity)
    return 27.1 + (radius * 0.952 - 27.1) * 0.49
  })
  const smooth = distances.map(
    (_, i) => [-3, -2, -1, 0, 1, 2, 3].reduce((t, k) => t + distances[(i + k + 96) % 96], 0) / 7,
  )
  const edge = (d) => smooth.map((v, i) => at((i * pi) / 48, v + d))
  ring(b, edge(0.84), edge(-0.84), deck + 0.069, 0xd5cdbc, FLAGS)
}

function offices(b) {
  const atrium = circle(26.24),
    top = deck - 0.5
  ring(b, outline, atrium, soffit, 0x797b76)
  ring(b, outline, atrium, deck, 0xd2d0c5)
  ring(b, scale(outline, 0.952), circle(27.1), deck + 0.044, 0x83904a, SOIL)
  roofWalk(b)
  sides(b, outline, (g, i) => {
    const n = Math.round(g.w / 1.366)
    g.face(0, 0, soffit, g.w, top - soffit, hues[i], TINTED_GLASS, 0, 0, n, 3)
    for (let j = 0; j < n; j++) {
      const x = g.w * (j / n - 0.5)
      g.box(x, 0.028, soffit, 0.058, 0.102, top - soffit, frame)
      if (j % 3 === 0) g.box(x, -0.18, deck, 0.054, 0.068, 0.56, silver)
    }
    for (let j = 0; j < 4; j++)
      g.box(0, 0.041, soffit + (j * (top - soffit)) / 3, g.w, 0.146, j === 0 ? 0.24 : 0.071, frame)
    g.box(0, -0.04, top, g.w + 0.04, 0.28, 0.52, ash)
    g.box(0, -0.03, top + 0.15, g.w, 0.34, 0.053, iron)
    g.box(0, -0.19, deck + 0.57, g.w, 0.069, 0.063, silver)
    const columns = Math.max(2, Math.round(g.w / 8.54))
    for (let j = 0; j < columns; j++) {
      const x = g.w * ((j + 0.5) / columns - 0.5)
      for (const z of [-2.62, -8.76]) {
        g.round(x, z, garden - 0.36, 0.617, soffit - garden + 0.36, 0xc9c5bc, 0.617, 14)
        g.round(x, z, soffit - 0.42, 0.71, 0.42, 0xabaaa6, 0.96, 14)
        g.round(x, z, garden, 0.72, 0.22, 0x9a948c, 0.69, 14)
      }
      g.box(x, -6.34, soffit - 0.27, 0.67, 12, 0.281, 0x868782)
    }
  })
  sides(b, atrium, (g, i) => {
    g.face(0, 0, soffit, g.w, top - soffit, 0x8599a0, CURTAIN, i, 0, 1, 3)
    g.face(0, 0, top, g.w, 1.43, silver)
    g.box(0, 0.064, soffit, 0.071, 0.131, deck - soffit, frame)
  })
}

// The sides bow outwards, while the three tips align with the narrow
// strips of roof that separate the crescent-shaped light wells.
function rotor() {
  const corners = [
    [-24, 0],
    [13, 20.4],
    [14.7, -19.7],
  ]
  const result = []
  corners.forEach(([x, z], i) => {
    const [u, v] = corners[(i + 1) % 3],
      [p, q] = corners[(i + 2) % 3]
    for (let k = 0; k < 27; k++) {
      const t = k / 27,
        s = 1 - t
      result.push([
        centre[0] + x * s * s + u * t * t - 1.68 * p * s * t,
        centre[1] + z * s * s + v * t * t - 1.68 * q * s * t,
      ])
    }
  })
  return result
}
function lantern(b) {
  const core = rotor(),
    cap = scale(core, 0.545),
    y = 31.58
  plaza(b, core, 0, y, 0xa3a49f, ZINC)
  sides(b, core, (g, i) => {
    g.face(0, 0, garden, g.w, y - garden, 0x738993, CURTAIN, i, 0, 1, 6)
    g.box(0, 0.045, garden, 0.069, 0.1, y - garden, frame)
    g.face(0, 0.059, 29.34, g.w, 2.85, silver)
    g.box(0, 0.045, 32.19, g.w + 0.048, 0.18, 0.131, ash)
    g.face(0, 0.068, 29.36, 0.028, 2.79, 0x8e9495)
    g.face(0, 0.071, 28.88, g.w, 0.31, 0x8f9354)
  })
  for (const angle of [pi, 1.003, -0.93]) {
    const g = new Frame(b, ...centre, angle)
    g.box(25.53, 0, garden, 9.99, 5.51, deck - garden + 0.33, 0xd1d0c8, PANEL)
    g.box(25.53, 0, deck + 0.34, 10.1, 5.68, 0.179, 0xeeeeea)
    for (const s of [-1, 1]) {
      g.box(25.53, s * 2.68, deck + 1.42, 10.1, 0.055, 0.063, silver)
      for (let j = 0; j <= 6; j++) g.box(20.55 + j * 1.66, s * 2.68, deck + 0.5, 0.051, 0.051, 0.92, silver)
    }
    for (let j = 0; j < 4; j++)
      g.box(30.69 + j * 0.28, 0, deck + 0.056, 0.29, 2.04, 0.361 - j * 0.084, concrete)
    g.box(25.33, 0, deck + 0.52, 6.34, 3.28, 1.94, 0xa6abae, PANEL)
    g.box(25.33, 0, deck + 2.46, 6.49, 3.44, 0.143, 0xdad6ce)
    for (const s of [-1, 1]) {
      g.box(26 + s * 1.83, 0, deck + 2.62, 1.34, 1.43, 0.29, frame)
      g.box(26 + s * 1.83, 0, deck + 2.91, 1.12, 1.21, 0.059, 0xbccbd2)
    }
    for (let j = -2; j <= 2; j++) {
      const hvac = g.shift(-12.48, j * 2.22)
      hvac.box(0, 0, y, 2.51, 1.94, 0.96, silver, PANEL)
      hvac.round(0, 0, y + 0.96, 0.76, 0.135, frame, 0.72, 14)
      for (let l = -2; l <= 2; l++) hvac.box(0.201 * l, 0, y + 1.101, 0.048, 1.02, 0.051, 0x8d9496)
    }
  }
  sides(b, cap, (g, i) => {
    g.face(0, 0, y, g.w, 2.1, frame)
    g.box(0, 0, 33.67, g.w + 0.043, 0.13, 0.116, silver)
    if (i % 3 === 0) g.box(0, 0, y, 0.131, 0.153, 2.1, ash)
  })
  plaza(b, cap, 0, 33.68, 0xa9bfc8, PANE)
  // End each skylight bar exactly on the rounded triangular frame.
  const world = new Frame(b)
  for (let k = -8; k <= 8; k++) {
    const z = centre[1] + k * 1.27
    const cuts = []
    cap.forEach(([x, v], i) => {
      const [u, w] = cap[(i + 1) % cap.length]
      if (v > z !== w > z) cuts.push(x + ((u - x) * (z - v)) / (w - v))
    })
    if (cuts.length === 2) beam(world, [cuts[0], 33.71, z], [cuts[1], 33.71, z], 0.071, 0x859394)
  }
}

function plinth(b) {
  const base = scale(outline, 1.096)
  plaza(b, base, 0, garden, 0x798347, SOIL)
  sides(b, base, (g, i) => {
    g.face(0, 0, 0.05, g.w, garden - 0.05, i === 0 ? 0x98988e : 0x997667, PANEL, 0, 0, g.w / 3.71, 2)
    g.box(0, -0.063, garden - 0.16, g.w + 0.115, 0.41, 0.21, concrete)
    for (let j = 1; j < g.w; j += 0.42)
      g.face(j - g.w / 2, 0.023, 0.18, 0.081, garden - 0.39, i === 0 ? 0x6c6864 : 0x805b51)
  })
  const hub = new Frame(b, ...centre)
  plaza(b, circle(22.36), 0, soffit, 0x87999b, PANE)
  for (let i = 0; i < 72; i++) {
    const f = hub.shift(0, 0, (i * pi) / 36)
    f.box(18.1, 0, soffit + 0.018, 8.54, 0.091, 0.08, ash)
  }
  ring(b, circle(25.69), circle(22.32), garden + 0.054, 0xbeb7a8, FLAGS)
  sides(b, circle(22.36), (g) => {
    g.face(0, 0, garden, g.w, soffit - garden, 0x829297, CURTAIN, 0, 0, 1, 2)
    g.box(0, 0.058, garden, 0.12, 0.185, soffit - garden, ash)
  })
  const f = street(b, base[0], base[1])
  const w = f.w
  f.box(0, 0.61, 0.12, w, 1.08, 5.31, iron)
  for (let j = -7; j <= 7; j++) {
    const door = Math.abs(j) <= 2,
      x = j * 1.72
    f.face(x, 1.181, 0.19, 1.692, 5.11, door ? 0x76949a : 0x577681, CURTAIN, 0, 0, 1, 2)
    f.box(x + 0.857, 1.226, 0.19, 0.092, 0.16, 5.2, silver)
    f.box(x, 1.243, 3.03, 1.72, 0.19, 0.116, ash)
    if (door) {
      f.box(x, 1.29, 0.17, 0.071, 0.14, 2.84, frame)
      f.box(x, 1.37, 1.13, 0.59, 0.07, 0.076, silver)
    }
  }
  f.box(0, 1.93, 5.4, w + 0.6, 4.69, 0.51, concrete)
  f.box(0, 4.12, 4.82, 12.68, 0.54, 1.14, frame)
  fascia(f, 'tribunalLille', 0, 4.41, 5, 11.8, 0.76)
  for (const s of [-1, 1]) {
    f.box(s * (w / 2 - 0.23), 1.97, 0.12, 0.569, 4.43, 5.33, concrete)
    for (let i = 0; i < 5; i++) f.round(s * (3.81 + i * 2.17), 8.13, 0.135, 0.124, 0.764, frame, 0.117, 10)
  }
  tile(f, 0, 9, 0.125, w + 3, 18, 0xcac2b8, FLAGS)
  travellers(f.shift(0, 7.17), 27, 21.2, 9, 2026, 0.15, false)
}

export function tribunal(b) {
  plinth(b)
  offices(b)
  lantern(b)
}
