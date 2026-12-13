import { Frame, beam, rng, tint, BRICK, SLATE, LIMESTONE, FLAGS, PANE, CURTAIN, ZINC } from './geometry.js'
import { sash, archHead } from './stonework.js'
import { bench, tree } from './promenades.js'
import { street } from './downtown.js'
import { travellers, lamp } from './street.js'
import { fascia } from './signs.js'
import { plaza, tile } from './paving.js'

const stone = 0xe3d6bf,
  iron = 0x393e46,
  aluminium = 0xb9c1c4,
  glass = 0x577083,
  red = 0x994b36
const sides = [-1, 1]

function barrack(b, a, c, depth, h, rise, bays, levels) {
  const f = street(b, a, c),
    w = f.w
  f.box(0, -depth / 2, 0, w, depth, h, 0xae6149, BRICK)
  const hip = Math.min(w, depth) * 0.34
  f.box(0, -depth / 2, h, w + 0.48, depth + 0.48, rise, 0x4b4e57, SLATE, w - hip * 2, depth - hip * 2)
  for (const s of sides) {
    const g = f.shift(0, ((s - 1) * depth) / 2, s < 0 ? Math.PI : 0)
    elevation(g, w, bays, s > 0)
    elevation(f.shift((s * w) / 2, -depth / 2, (-s * Math.PI) / 2), depth, Math.round(depth / 3.55), false)
    f.box(s * (w / 2 - hip), -depth / 2, h + 1, 1.32, 0.96, rise, red, BRICK)
    f.box(s * (w / 2 - hip), -depth / 2, h + rise + 0.93, 1.5, 1.13, 0.26, stone)
  }
  function elevation(g, width, n, entry) {
    g.box(0, 0.03, 0, width, 0.24, 1.03, 0x847970, LIMESTONE)
    for (const y of [1.04, h - 0.37, h - 0.14]) g.box(0, 0.08, y, width + 0.36, 0.36, 0.16, stone)
    const floor = (h - 1.33) / levels
    for (let j = 0; j < levels; j++) {
      const y = 1.05 + j * floor
      if (j) g.box(0, 0.054, y - 0.12, width, 0.23, 0.14, stone)
      for (let i = 0; i < n; i++) {
        const x = width * ((i + 0.5) / n - 0.5),
          door = entry && !j && 2 * i === n - 1
        const ww = door ? 2.4 : 1.61,
          hh = floor * 0.68 + (door ? 0.78 : 0),
          base = y + (door ? -0.62 : 0.16)
        g.face(x, 0.053, base - 0.07, ww + 0.32, hh + 0.1, 0x5d463e)
        sash(g, x, 0.064, base, ww, hh, door ? iron : 0x38424b, stone, 4, 5)
        archHead(g, x, 0.07, base + hh, ww / 2, 0.26, 0.2, stone, iron, 0.17, 7)
        for (const s of sides) g.box(x + s * (ww / 2 + 0.08), 0.107, base, 0.15, 0.16, hh, 0xd8c5a7)
        if (!door) g.box(x, 0.14, base - 0.12, ww + 0.43, 0.34, 0.13, stone)
        else
          for (let k = 0; k < 3; k++)
            g.box(x, 0.71 - k * 0.15, 0, 3.6 - k * 0.1, 1.46 - k * 0.31, 0.25 + 0.1 * k, 0xb0aaa0)
      }
    }
  }
}

function perimeter(b, outline, y, h, color, kind, detail) {
  plaza(b, outline, 0, y + h, color, kind === BRICK ? ZINC : 0)
  for (const [i, p] of outline.entries()) {
    const g = street(b, p, outline[(i + 1) % outline.length])
    g.face(0, 0, y, g.w, h, color, kind, 0, 0, g.w / 5, h / 5)
    detail(g, g.w, i)
  }
}

function laboratories(b) {
  perimeter(
    b,
    [
      [508.7, -158.2],
      [525.6, -118.8],
      [536.3, -119.6],
      [535.9, -123.3],
      [541.5, -123.8],
      [536.4, -174.7],
      [525.7, -173.1],
      [527.2, -157.4],
      [523, -155.6],
      [517.8, -166.1],
    ],
    0,
    21,
    0xbe653d,
    0,
    (g, w) => {
      const n = Math.max(1, Math.round(w / 3.55))
      for (let i = 1; i < n * 3; i++) g.face((i / (n * 3) - 0.5) * w, 0.012, 0, 0.025, 21, 0x85452b)
      for (let j = 0; j < 6; j++) {
        const y = j * 3.44
        g.face(0, 0.018, y + 0.58, w, 0.032, 0x85452b)
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * w
          g.face(x, 0.036, y + 0.72, 1.91, 2.07, 0x663923)
          sash(g, x, 0.053, y + 0.77, 1.69, 1.93, 0x373f42, iron, 2, 1)
          g.box(x, 0.14, y + 0.69, 1.96, 0.31, 0.1, 0xe19960)
          g.box(x - 0.89, 0.12, y + 0.79, 0.08, 0.31, 2, 0xe39256)
        }
      }
      g.box(0, 0.04, 20.85, w, 0.17, 0.18, aluminium)
    },
  )
}

// The hotel straddles the low podium. Its south gable encloses an external steel stair.
function mama(b) {
  const f = new Frame(b, 581.35, -174, -0.094),
    random = rng(107)
  f.box(0, 0, 7.8, 16.4, 44.5, 17.5, 0xe1d8c5, LIMESTONE)
  f.box(0, 0, 25.3, 16.45, 44.55, 7.75, 0x707478, ZINC, 0.11, 44.55)
  for (const side of sides) {
    const g = f.shift(side * 8.2, 0, (-side * Math.PI) / 2)
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 15; i++) {
        const x = (i - 7) * 2.96,
          y = 7.84 + j * 2.901
        g.face(x, 0.023, y, 2.938, 2.875, tint(0xe4dbc9, 0.88 + random() * 0.12))
        const u = x + (random() - 0.5) * 1.18
        g.face(u, 0.056, y + 0.23, 0.94, 2.35, 0x353639)
        g.face(u, 0.08, y + 0.29, 0.81, 2.18, glass, PANE)
        g.box(u - 0.4, 0.14, y + 0.26, 0.083, 0.31, 2.32, stone)
        if (random() > 0.51) g.face(u + 0.31, 0.105, y + 0.31, 0.24, 2.12, 0xcabfa6)
      }
    const front = f.shift(0, side * 22.27, side > 0 ? 0 : Math.PI)
    const shade = side > 0 ? 0x343842 : 0xd0cabb
    b.tri(front.p(-8.2, 25.27, 0), front.p(8.2, 25.27, 0), front.p(0, 33.06, 0), shade)
    front.face(0, 0.03, 7.76, 16.4, 17.55, shade)
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.98
      front.box(x, 0.145, 7.86, 0.09, 0.16, 24.93 - Math.abs(x) * 0.94, side > 0 ? 0x61646a : 0xb3ab99)
    }
    for (let j = 0; j < 6; j++) {
      const y = 7.84 + j * 2.9
      if (side > 0) {
        front.box(0, 0.14, y, 16.3, 0.32, 0.16, 0x656467)
        beam(front, [-4, y + 0.02, 0.19], [4, y + 2.84, 0.19], 0.15, 0x555760)
      } else for (const x of [-5, 0, 5]) front.face(x, 0.26, y + 0.41, 1.13, 1.99, glass, PANE)
    }
    if (side > 0) {
      fascia(front, 'mama', 0, 0.29, 24.51, 7.2, 2.29)
      fascia(front, 'shelter', 0, 0.3, 23.52, 7, 0.86)
    }
    beam(f, [side * 8.29, 25.32, 22.47], [0, 33.18, 22.47], 0.23, aluminium)
  }
}

// Alternating glass and ceramic strips continue across the stepped office fronts.
function ribbon(g, w, y, h) {
  const n = Math.round(w / 1.54)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    if ((i * 7 + Math.floor(y)) % 11 < 6) {
      g.face(x, 0.06, y, w / n - 0.085, h, glass, PANE)
      g.box(x - w / n / 2, 0.131, y, 0.076, 0.25, h, aluminium)
      g.face(x, 0.12, y + h - 0.52, w / n, 0.47, 0x83929a)
    } else if (i % 2) g.face(x, 0.064, y, 0.094, h, 0xd4af86)
  }
  g.box(0, 0.11, y - 0.12, w, 0.3, 0.125, aluminium)
}
function swam(b) {
  const outline = [
    [520, -196],
    [528, -185],
    [544, -187],
    [546, -162.3],
    [565, -164.2],
    [566, -152.5],
    [582, -153.7],
    [581, -166.3],
    [598, -167.5],
    [605.6, -159.3],
    [608.3, -131.8],
    [591, -130.3],
    [593.7, -100.5],
    [624, -121.5],
    [637.1, -151.5],
    [582, -208],
    [556, -194],
    [543, -219],
    [531, -211],
    [535, -206],
  ]
  perimeter(b, outline, 0, 8, red, BRICK, (g, w, i) => {
    if (i === 12 || i === 13) return
    if (i >= 14) {
      // Recessed openings in the brick screen on the Parc Matisse side.
      for (let k = 0; k < Math.floor(w / 0.72) - 1; k++)
        for (let j = 0; j < 10; j++)
          g.face(-w / 2 + 0.53 + 0.72 * k + (j % 2) * 0.31, 0.024, 0.62 + j * 0.68, 0.32, 0.29, 0x572e24)
    } else {
      g.face(0, 0.02, 0.2, w - 0.42, 6.98, glass, CURTAIN, 0, 0, Math.round(w / 1.7), 2)
      for (let x = 0.2; x < w; x += 2.16) g.box(x - w / 2, 0.08, 0.16, 0.115, 0.21, 7.12, aluminium)
    }
    g.box(0, 0.1, 7.78, w, 0.3, 0.21, 0x864130)
  })
  const flank = [
    [605.7, -159.3],
    [608.3, -131.8],
    [593.7, -100.5],
    [624, -121.5],
    [637.1, -151.5],
    [594, -195.5],
    [596, -169],
  ]
  perimeter(b, flank, 8, 11.4, red, BRICK, (g, w, i) => {
    if (i === 2 || i === 1) return
    for (let j = 0; j < 3; j++) ribbon(g, w, 8.1 + 3.77 * j, 3.63)
    g.box(0, 0.02, 19.4, w, 0.14, 0.58, aluminium)
  })
  const p = street(b, outline[12], outline[13]),
    w = p.w
  for (const [y, h, width, depth, x, z] of [
    [0.08, 5.63, w, 14, 0, 0],
    [5.71, 4.23, w, 14, 0, 0],
    [9.94, 5.14, w, 14, 0, 0],
    [15.08, 4.54, w, 14, 0, 0],
    [19.62, 4.5, 18.4, 12, 7.75, -5.66],
  ]) {
    p.box(x, z - depth / 2, y, width, depth, h, 0x8196a5, CURTAIN)
    p.box(x, z - depth / 2, y + h - 0.32, width + 0.48, depth + 0.46, 0.4, aluminium)
    const n = Math.round(width / 1.52)
    for (let k = 0; k <= n; k++) {
      const u = x + (k / n - 0.5) * width
      p.box(u, z + 0.18, y, 0.084, 0.27, h - 0.25, aluminium)
      p.face(u + 0.36, z + 0.053, y + 0.21, 0.61, h - 0.7, k % 4 === 1 ? 0x94a6b3 : glass, PANE)
    }
  }
  p.box(0, 0.9, 5.43, w + 0.25, 2.55, 0.27, iron)
  for (const x of [-16, -10, -4, 4, 10, 16]) p.box(x, 1.74, 0.13, 0.21, 0.21, 5.4, aluminium)
  p.box(0, 1.38, 4.34, 4.21, 1.92, 1.29, 0x27262a)
  fascia(p, 'nu', 0, 2.36, 4.39, 2.39, 1.26)
  fascia(p, 'panorama', 7.75, -5.18, 22.18, 16.6, 1.63)
  for (let i = -18; i <= 18; i++) p.box(i, 0.18, 19.68, 0.045, 0.068, 1.18, iron)
  p.box(0, 0.18, 20.83, w, 0.083, 0.066, iron)
  for (let k = -7; k < 8; k++) {
    p.round(k * 2.2, -2.32, 19.7, 0.059, 0.92, iron)
    p.round(k * 2.2, -2.32, 20.62, 0.64, 0.077, 0xcfad83)
  }
  travellers(p.shift(0, -2.4), 13, 33, 3, 226, 19.71, false)
  const west = new Frame(b, 551.3, -176.2, -0.091)
  west.box(0, 0, 7.98, 13.9, 25.5, 14.12, red, BRICK)
  west.box(0, -3, 22.1, 11, 16, 0.38, aluminium)
  for (let j = 0; j < 3; j++) {
    const y = 8.17 + j * 4.48
    west.face(j === 1 ? -1.82 : 0, 12.8, y, 9.36, 2.95, 0x64392e)
    sash(west, j === 1 ? -1.82 : 0, 12.86, y + 0.06, 8.88, 2.82, glass, aluminium, 6, 1)
    for (const s of sides) ribbon(west.shift(s * 6.95, 0, (-s * Math.PI) / 2), 25.5, y, 4.28)
  }
  const edge = street(b, outline[16], outline[17])
  edge.box(0, -7.9, 8, edge.w, 15.8, 7.2, red, BRICK)
  for (const y of [8, 11.61]) ribbon(edge, edge.w, y, 3.53)
  mama(b)
}
export function souham(b) {
  plaza(
    b,
    [
      [520, -140],
      [538, -98],
      [554, -73],
      [629, -124],
      [622, -155],
      [555, -176],
    ],
    -0.1,
    0.087,
    0xb5afa1,
    FLAGS,
  )
  laboratories(b)
  barrack(b, [544.7, -88.6], [568.8, -90.9], 22.91, 11.7, 3.4, 7, 2)
  barrack(b, [575, -95.6], [589.4, -96.4], 42.1, 15.3, 4.3, 5, 4)
  swam(b)
  const f = new Frame(b, 557, -89.5, -0.094)
  tile(f, 0, 4.52, 0.126, 20.2, 8.92, 0xbba99b, FLAGS)
  for (const s of sides) {
    const x = s * 6.43
    f.box(x, 8.6, 0.14, 8.1, 0.36, 0.43, 0x9b8370)
    f.box(x, 8.6, 1.64, 8.1, 0.087, 0.12, iron)
    for (let j = -18; j <= 18; j++) f.box(x + j * 0.218, 8.6, 0.55, 0.04, 0.047, 1.36, iron)
    f.box(s * 2.44, 8.6, 0, 0.46, 0.47, 2.2, red, BRICK)
    f.box(s * 2.44, 8.6, 2.2, 0.61, 0.64, 0.19, stone)
  }
  const plazaFrame = new Frame(b, 560, -136, -0.1),
    random = rng(118)
  for (const [x, z] of [
    [-12, -7],
    [-10, 8],
    [5, 14],
    [2, -6],
  ]) {
    plazaFrame.round(x, z, 0.09, 1.8, 0.29, 0x9b9184)
    tree(plazaFrame, x, z, 6 + random() * 3, random)
    bench(plazaFrame.shift(x, z + 2.33))
  }
  lamp(plazaFrame, 4, 4, 0, 5.4)
  travellers(plazaFrame, 19, 19, 28, 210, 0.09, false)
  travellers(f.shift(0, 10.5), 7, 10, 2, 921, 0.16, false)
}
