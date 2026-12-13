import { Frame, beam, rng, tint, ROAD, FLAGS, SETTS, WATER, PANE, ZINC, PANEL } from './geometry.js'
import { nearbyAxes, distanceToAxis } from './perimeterStreets.js'
import { bodies, tracks } from './portMap.js'
import { path, plaza, tile } from './paving.js'
import { street } from './downtown.js'
import { fascia } from './signs.js'
import { lamp } from './street.js'
const cream = 0xe6e5db,
  steel = 0x69727b,
  dark = 0x2b3035,
  yellow = 0xe7a931,
  red = 0xad4329
const colors = [0x973627, 0x224f6a, 0xbb4b31, 0x356558, 0xac7746, 0x8b9092, 0xd6cdb8, 0x315779, 0x82392e],
  sides = [-1, 1]
function container(f, x, z, y, c, long = true) {
  const w = long ? 12.15 : 6.04
  f.box(x, z, y, w, 2.44, 2.56, c, 43)
  for (const s of sides) {
    f.box(x, z + s * 1.198, y + 2.49, w, 0.093, 0.13, tint(c, 1.24))
    const face = f.shift(x + (s * w) / 2, z, (-s * Math.PI) / 2)
    for (let k = -1; k <= 1; k++) face.box(k * 1.128, 0.046, y + 0.065, 0.065, 0.068, 2.47, steel)
    face.face(0.69, 0.067, y + 1.71, 0.376, 0.26, cream)
  }
}
function barge(g, r) {
  for (const s of sides) {
    const f = g.shift(0, 0, s > 0 ? 0 : Math.PI)
    f.box(0, 4.98, 0.018, 69, 0.38, 2.48, dark)
    f.box(0, 5.12, 1.85, 69, 0.16, 0.42, red)
    f.box(0, 4.93, 2.43, 69, 0.49, 0.185, cream)
    for (let j = 0; j < 5; j++) {
      const angle = ((j + 0.5) * Math.PI) / 10
      const end = f.shift(34.5 + 5 * Math.sin(angle), 5 * Math.cos(angle), -angle)
      end.box(0, 0, 0.02, 1.68, 0.256, 2.52, dark)
      end.box(0, 0, 2.38, 1.68, 0.298, 0.172, cream)
    }
    f.round(34.5, 0, 0.02, 5, 2.31, steel, 5, 24)
    for (let i = -5; i <= 5; i++) f.round(i * 6, 5.17, 1.04, 0.36, 0.886, dark, 0.36, 8)
  }
  g.box(0, 0, 0.032, 69, 9.94, 1.338, steel)
  for (let j = -1; j <= 1; j++)
    for (let k = 0; k < 5; k++) {
      let x = k * 12.32 - 21.6,
        z = j * 2.54
      container(g, x, z, 1.38, colors[Math.floor(9 * r())])
      if (r() > 0.22) container(g, x, z, 3.95, colors[Math.floor(9 * r())])
    }
  g.box(-32.4, 0, 2.31, 8.49, 8.91, 2.7, cream)
  g.box(-30, 0, 5, 4.41, 6.89, 1.872, 0x49606c, PANE)
  g.box(-30, 0, 6.86, 4.86, 7.13, 0.285, cream)
  for (const s of sides)
    for (let i = -2; i <= 2; i++) g.box(-30 + i * 0.96, s * 3.49, 4.93, 0.083, 0.162, 2.05, cream)
  g.round(-30, 0, 7.12, 0.079, 3.26, cream, 0.064, 8)
  g.box(-30, 0, 9.83, 2.11, 0.271, 0.21, steel)
}
function gantry(g, load) {
  // Longitudinal rails, twin trussed girders and a suspended spreader.
  for (const side of sides) {
    const f = g.shift(side * 6.64, 0)
    for (const z of [4.82, 21.47]) {
      f.box(0, z, 0.42, 6.66, 2.14, 1.07, dark)
      f.box(0, z, 1.49, 6.91, 2.23, 1.21, steel)
      for (const d of sides) {
        beam(f, [d * 2.78, 2.58, z], [d * 0.37, 16.28, z], 0.646, cream, 0.68)
        beam(f, [d * 0.42, 15.97, z], [d * 0.42, 21.27, z], 0.64, cream, 0.78)
      }
      f.box(0, z, 2.64, 3.52, 1.64, 1.72, yellow)
      for (let k = 1; k <= 4; k++)
        beam(f, [-2.7 + k * 0.474, 2.5 + 3.08 * k, z], [2.7 - k * 0.474, 2.5 + 3.08 * k, z], 0.213, cream)
      beam(f, [0, 4.33, z], [-6.64 * side, 16.24, z], 0.413, cream)
      f.box(-side * 6.64, z, 17.46, 13.56, 0.68, 0.82, cream)
    }
    for (const h of [20.71, 23.46]) f.box(0, -1.32, h, 0.71, 56.52, 0.61, cream)
    for (let j = 0; j < 18; j++) {
      const z = -29.41 + j * 3.12
      beam(f, [0, j % 2 ? 23.56 : 21.24, z], [0, j % 2 ? 21.24 : 23.56, z + 3.12], 0.298, cream)
      if (j % 2 === 0) f.box(-6.64 * side, z, 23.76, 13.63, 0.203, 0.244, cream)
    }
    for (let i = 0; i <= 40; i++) f.box(0.46 * side, -29 + i * 1.38, 24.02, 0.064, 0.068, 1.03, yellow)
    f.box(0.46 * side, -1.32, 25, 0.08, 56.38, 0.077, yellow)
    f.box(0, 12.85, 15.98, 0.833, 18.76, 1.02, cream)
    beam(f, [0, 3.11, 4.82], [0, 16.43, 21.47], 0.335, cream)
    beam(f, [0, 16.43, 4.82], [0, 3.11, 21.47], 0.335, cream)
    f.box(0, 11.76, 21.28, 1.09, 8.98, 1.99, 0x23536c)
    fascia(f.shift(0, 11.76, (-side * Math.PI) / 2), 'ports', 0, 0.558, 21.51, 8.24, 1.27)
  }
  g.box(0, 23.88, 24.1, 12.86, 4.83, 3.51, cream, PANEL)
  g.box(0, 23.88, 27.61, 13.14, 5.01, 0.26, steel)
  const t = g.shift(0, load)
  t.box(0, 0, 20.31, 13.62, 4.35, 0.89, steel)
  t.box(0, 0, 21.17, 8.33, 3.27, 2.21, yellow)
  t.box(-4.57, 0, 17.46, 2.03, 2.81, 2.95, 0x396273, PANE)
  for (const s of sides)
    for (const d of sides) beam(t, [s * 3.52, 20.32, d * 1.78], [s * 5.65, 12.44, d * 0.99], 0.078, dark)
  t.box(0, 0, 11.93, 12.47, 2.13, 0.53, yellow)
  container(t, 0, 0, 9.35, red)
}
export function sidings(b, lines) {
  for (const line of lines)
    for (let i = 1; i < line.length; i++) {
      const f = street(b, line[i - 1], line[i])
      tile(f, 0, 0, 0.086, f.w + 0.25, 3.43, 0x696661, 21)
      for (const s of sides) f.box(0, s * 0.718, 0.088, f.w + 0.09, 0.079, 0.081, steel)
      for (let x = 0; x < f.w; x += 0.681) tile(f, x - f.w * 0.5, 0, 0.098, 0.215, 2.28, 0x6f6056)
    }
}
export function riverPort(b) {
  const r = rng(390)
  for (const ring of bodies) plaza(b, ring, 0, 0.04, 0x386058, WATER)
  // Aprons and working basin.
  plaza(
    b,
    [
      [-3135, 1333],
      [-3059, 1328],
      [-2973, 1315],
      [-2885, 1293],
      [-2778, 1255],
      [-2666, 1199],
      [-2590, 1152],
      [-2618, 1454],
      [-2716, 1584],
      [-3189, 1637],
    ],
    -0.14,
    0.061,
    0x868884,
    FLAGS,
  )
  sidings(b, tracks)
  depot(b)
  gallery(street(b, [-1816, 341], [-1730, 222]), 19.2, 13.75, 21.1)
  gallery(street(b, [-2307, 833], [-2216, 899]), 22.3, 12.2, 19.5)
  for (const [j, ring] of bodies.entries()) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        c = ring[(i + 1) % ring.length]
      if (j === 3 || j === 4 || (j === 0 && (a[0] < -4100 || a[0] > -1780 || c[0] < a[0] || a[1] < 120)))
        continue
      if ((j === 1 && i === 0) || (j === 2 && i === 9)) continue
      const g = street(b, a, c)
      if (g.w < 1) continue
      g.box(0, 0, 0.028, g.w + 0.28, 0.589, 0.432, 0x9b9283, PANEL)
      if (j === 0 && a[0] > -3136 && a[0] < -2621) {
        for (const v of [4.82, 21.47]) g.box(0, v, 0.12, g.w + 0.925, 0.196, 0.174, steel)
        tile(g, 0, 1, 0.136, g.w + 0.28, 0.22, yellow)
      }
      for (let u = 3; u < g.w; u += 8.9) {
        g.box(u - g.w / 2, -0.355, 0.055, 0.979, 0.454, 0.546, dark)
        g.round(u - g.w / 2, 0.032, 0.46, 0.172, 0.319, dark, 0.227, 9)
      }
    }
  }
  gantry(new Frame(b, -2873, 1288.4, -0.296), -12)
  gantry(new Frame(b, -2642, 1183, -0.566), 9)
  barge(new Frame(b, -2878, 1274, -0.292), r)
  barge(new Frame(b, -2567, 1221, 1.665), r)
  barge(new Frame(b, -3490, 1308, 0.021), r)
  for (const [x, z, a, n, m] of [
    [-2672, 1413, 0.103, 4, 5],
    [-2666, 1451, 0.103, 4, 5],
    [-2670, 1309, 0.116, 4, 4],
    [-2770, 1457, 0.114, 4, 6],
    [-2770, 1493, 0.11, 4, 6],
    [-2759, 1408, 0.09, 4, 4],
    [-2932, 1386, -0.091, 6, 3],
    [-3072, 1381, -0.104, 5, 2],
    [-2751, 1305, -0.409, 3, 2],
    [-2673, 1256, -0.45, 4, 4],
  ]) {
    const yard = new Frame(b, x, z, a)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        let u = (i + 0.5 - n / 2) * 12.42,
          v = (j + 0.5 - m / 2) * 2.71
        tile(yard, u, v, 0.092, 12.31, 2.62, 0x585956, ROAD)
        const levels = 1 + Math.floor(3 * r())
        if (r() < 0.12) continue
        for (let k = 0; k < levels; k++) container(yard, u, v, 0.186 + 2.57 * k, colors[Math.floor(r() * 9)])
      }
  }
  for (const [x, z, a] of [
    [-2813, 1429, 1.698],
    [-2821, 1516, 1.698],
    [-3080, 1358, -0.103],
    [-2710, 1275, -0.411],
  ]) {
    const cab = new Frame(b, x, z, a)
    cab.box(0, 0, 0.545, 16.69, 2.38, 0.64, dark)
    cab.box(6.44, 0, 1.18, 3.39, 2.45, 2.59, cream)
    cab.box(7.11, 0, 2.51, 2.24, 2.49, 1.03, 0x384753, PANE)
    for (const s of sides)
      for (const w of [-7, -5.4, -3.8, 4.86, 7]) cab.round(w, s * 1.079, 0.138, 0.529, 0.98, dark, 0.523, 11)
    container(cab, -1.94, 0, 1.21, colors[Math.floor(r() * 9)])
    lamp(cab, 0, 9, 0.097, 13.6)
  }
}

function crossing(b, points, half, rise) {
  let total = 0
  const frames = points.slice(1).map((end, i) => {
    const f = street(b, points[i], end)
    f.start = total
    total += f.w
    return f
  })
  const height = (d) => 0.21 + rise * Math.min(1, d / (0.28 * total), (total - d) / (0.28 * total))
  for (const f of frames) {
    const w = f.w / 2,
      y = height(f.start),
      h = height(f.start + f.w)
    const stripe = (z, r, dy, col, mat) => {
      f.b.quad(
        f.p(-w, y + dy, z - r),
        f.p(w, h + dy, z - r),
        f.p(w, h + dy, z + r),
        f.p(-w, y + dy, z + r),
        col,
        mat,
        0,
        0,
        2 * w,
        2 * r,
      )
    }
    stripe(0, half, 0, 0x59585a, ROAD)
    stripe(0, 0.062, 0.015, 0xe2dcca)
    for (const s of sides) {
      stripe(s * (half + 0.83), 0.87, 0.13, 0xc2b6a3, FLAGS)
      const z = s * (half + 1.67)
      beam(f, [-w, y - 0.53, z], [w, h - 0.53, z], 1.29, steel, 0.313)
      for (const dy of [0.37, 0.97, 1.28]) beam(f, [-w, y + dy, z], [w, h + dy, z], 0.081, cream)
      for (let x = -w; x < w; x += 1.03) f.box(x, z, y + ((h - y) * (x + w)) / f.w, 0.098, 0.098, 1.29, steel)
    }
  }
}
function depot(b) {
  const r = rng(384)
  for (const [x, z, ang, n] of [
    [-2956, 1409, -0.095, 10],
    [-3070, 1372, -0.141, 6],
    [-2739, 1340, 0.111, 5],
    [-2689, 1266, -0.498, 7],
    [-2758, 1376, 0.111, 5],
    [-3060, 1546, 1.268, 4],
  ]) {
    const lane = new Frame(b, x, z, ang)
    for (let i = -n; i <= n; i++) {
      tile(lane, i * 6.21, 0, 0.078, 6.07, 12.55, 0x696766, ROAD)
      tile(lane, i * 6.21 + 3.12, 0, 0.094, 0.125, 12.37, cream)
      if (r() < 0.53) continue
      const trailer = lane.shift(i * 6.21, 0, Math.PI * 0.5)
      trailer.box(0, 0, 0.46, 11.73, 2.23, 0.69, dark)
      trailer.box(0, 0, 1.15, 11.95, 2.39, 2.81, r() < 0.48 ? cream : 0x315069, PANEL)
      for (const side of sides)
        for (let k = 0; k < 3; k++) trailer.box(3.05 + k, side * 1.05, 0.115, 0.76, 0.349, 0.819, dark)
    }
  }
  for (const [x, z, angle] of [
    [-3007, 1460, -0.1],
    [-3156, 1444, 1.587],
    [-3178, 1553, 1.58],
    [-2811, 1533, 1.676],
    [-2712, 1400, 1.69],
    [-2637, 1338, 1.69],
    [-2860, 1512, 1.71],
  ]) {
    const g = new Frame(b, x, z, angle)
    tile(g, 0, 0, 0.115, 94, 9.33, 0x706e6b, ROAD)
    for (let j = -7; j <= 7; j++) tile(g, j * 6.24, 0, 0.126, 2.84, 0.144, cream)
    for (const s of sides) tile(g, 0, s * 4.3, 0.131, 94, 0.18, yellow)
  }
  for (const [x, z] of [
    [-2977, 1372],
    [-2795, 1313],
    [-2655, 1260],
    [-2672, 1410],
    [-3062, 1485],
  ]) {
    const g = new Frame(b, x, z)
    g.round(0, 0, 0.083, 0.37, 22.4, steel, 0.149, 10)
    g.round(0, 0, 22.38, 1.84, 0.22, steel, 1.74, 12)
    for (let j = 0; j < 8; j++) {
      const q = g.shift(0, 0, (j * Math.PI) / 4)
      q.box(0, 1.63, 22.48, 1.03, 0.37, 0.81, dark)
      q.face(0, 1.83, 22.55, 0.87, 0.65, cream)
    }
  }
  crossing(
    b,
    [
      [-2228, 530],
      [-2216, 556],
      [-2198, 592],
      [-2187, 606],
      [-2176, 617],
      [-2148, 640],
      [-2137, 650],
      [-2112, 669],
      [-2075, 702],
    ],
    3.87,
    4.2,
  )
  crossing(
    b,
    [
      [-1983, 34],
      [-1944, 50],
      [-1924, 57],
      [-1895, 70],
      [-1849, 88],
      [-1804, 105],
    ],
    3.84,
    4.5,
  )
}

// The long roofs at the 2nd and 10th streets bridge working lanes. Leave
// clearance under the deck and keep the supporting legs off the carriageways.
function gallery(f, w, deck, ridge) {
  const n = Math.round(f.w / 10.5),
    dx = f.w / n
  const oxide = 0x833d2b,
    grey = 0x92938f
  f.box(0, 0, deck, f.w, w, 1.08, dark)
  f.box(0, 0, deck + 1.08, f.w, w, ridge - deck - 1.63, grey, PANEL)
  f.box(0, 0, ridge - 0.55, f.w + 0.89, w + 0.78, 1.82, steel, ZINC, f.w + 0.8, 0.18)
  for (const s of sides) {
    const z = s * (w * 0.5 + 0.24)
    const face = f.shift(0, s * (w * 0.5 + 0.01), s < 0 ? Math.PI : 0)
    face.face(0, 0.037, ridge - 2.61, f.w - 0.65, 1.25, 0x30424e, PANE)
    for (let y of [deck + 0.17, deck + 1.54, ridge - 1.09]) f.box(0, z, y, f.w, 0.22, 0.19, cream)
    for (let i = 0; i <= n; i++) {
      const x = (i - n * 0.5) * dx
      f.box(x, z, deck + 0.51, 0.213, 0.25, ridge - deck - 0.89, steel)
      if (i < n) {
        beam(f, [x, deck - 1.44, z], [x + dx / 2, deck + 0.14, z], 0.192, oxide)
        beam(f, [x + dx / 2, deck + 0.14, z], [x + dx, deck - 1.44, z], 0.192, oxide)
      }
      const posX = Math.min(f.w / 2 - 4, Math.max(-f.w / 2 + 5, x))
      const leg = s * (w * 0.5 - 4.21)
      const [u, , v] = f.p(posX, 0, leg)
      if (nearbyAxes(u, v).some((l) => distanceToAxis(u, v, l) < l.radius + 1)) continue
      if (u < -2200 && posX < -f.w / 2 + 19) continue
      f.box(posX, leg, 0.06, 1.63, 1.71, 1.16, grey)
      f.box(posX, leg, 1.21, 0.718, 0.738, deck - 1.1, steel)
      for (const a of sides) beam(f, [posX, deck - 4, leg], [posX + a * 3.69, deck, leg], 0.36, steel)
      for (let h = 1.35; h < 3; h += 0.66) f.box(posX, leg, h, 0.74, 0.77, 0.32, yellow)
    }
    f.box(0, z, deck - 1.58, f.w, 0.294, 0.339, oxide)
    const end = f.shift(s * f.w * 0.5, 0, (-s * Math.PI) / 2)
    end.box(0, 0.093, deck + 2.14, 13.63, 0.23, 2.48, 0x255179)
    fascia(end, 'ports', 0, 0.223, deck + 2.61, 12.7, 1.47)
  }
}
