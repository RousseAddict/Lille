import { Frame, PANE, LIMESTONE, MEADOW, FLAGS, beam, rng } from './geometry.js'
import { street } from './downtown.js'
import { cap } from './pavilions.js'
import { sash } from './stonework.js'
import { fascia } from './signs.js'
import { plaza } from './paving.js'
import { travellers } from './street.js'

// Outer wall and curved second skin are separate BD TOPO footprints.
// Clockwise in plan so the local positive z always faces the street.
const rim = [
  [-1315, 2363.7],
  [-1314.9, 2397.6],
  [-1314.1, 2400.2],
  [-1312.5, 2401.9],
  [-1308.9, 2402.3],
  [-1305.9, 2401.6],
  [-1300.5, 2397.6],
  [-1248.5, 2404],
  [-1172.9, 2412.9],
  [-1090.8, 2422.6],
  [-1094, 2417.7],
  [-1089.1, 2401.6],
  [-1087.3, 2400.9],
  [-1088.5, 2378.1],
  [-1093, 2321.3],
  [-1106.8, 2316.9],
  [-1107.1, 2312.3],
  [-1120.8, 2314],
  [-1176.6, 2325.4],
  [-1234.7, 2337.7],
  [-1292.8, 2355.3],
  [-1314.2, 2361.9],
]
const bone = 0xe0ddd3,
  chalk = 0xeeeae0,
  iron = 0x323b43,
  zinc = 0x829095
const roof = 22.5

// Interpolate cross-sections of the branching ETFE canopy, including
// the raised centre. Each panel arches between a pair of steel ribs.
function canopy(b, stations) {
  function strip([x, z], [u, v], rise, phase) {
    const at = (t, d) => [x + t * (u - x), roof + 0.28 + d, v * t + z * (1 - t)]
    const n = 12
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n
      return at(t, Math.sin(t * Math.PI) * (rise + phase * 0.374))
    })
  }
  let previous
  for (let j = 1; j < stations.length; j++) {
    const from = stations[j - 1],
      to = stations[j]
    const n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 3.51)
    for (let k = previous ? 1 : 0; k <= 2 * n; k++) {
      const [x, z, u, v, h] = from.map((a, i) => a + ((to[i] - a) * k) / (2 * n))
      const row = strip([x, z], [u, v], h, k % 2)
      for (let i = 0; i < row.length - 1; i++) {
        const a = row[i],
          c = row[i + 1]
        if (!previous) continue
        const p = previous[i],
          q = previous[i + 1]
        b.quad(p, a, c, q, (i + k) % 3 ? 0xc5d2d3 : 0xbacbd1, PANE)
        const lip = (point, dx) => [point[0] + dx, point[1] + 0.043, point[2]]
        if (k % 2 === 0) b.quad(lip(a, -0.081), lip(a, 0.081), lip(c, 0.081), lip(c, -0.081), chalk)
        if (i % 3 === 0) b.quad(p, a, [a[0], a[1] + 0.098, a[2]], [p[0], p[1] + 0.098, p[2]], bone)
      }
      for (const i of [0, row.length - 1])
        if (previous) {
          const p = previous[i],
            a = row[i]
          b.quad(p, a, [a[0], roof, a[2]], [p[0], roof, p[2]], zinc)
        }
      previous = row
    }
  }
}

function mesh(f, r) {
  const w = f.w,
    n = Math.ceil(w / 3.19),
    dx = w / n
  const p = (j, k) => [j * dx - w / 2, 6.19 + k * 3.429, 2.48 + 1.13 * Math.sin(j * 0.266 + k * 0.532)]
  for (let j = 0; j < n; j++) {
    for (let k = 0; k < 5; k++) {
      const a = p(j, k),
        c = p(j + 1, k),
        d = p(j + 1, k + 1),
        e = p(j, k + 1)
      beam(f, a, c, 0.155, bone)
      beam(f, a, e, 0.134, chalk)
      if (r() > 0.5) beam(f, a, d, 0.163, chalk)
      else beam(f, c, e, 0.163, chalk)
      if (k === 4) beam(f, e, d, 0.187, bone)
    }
    if (j % 3 === 0) f.box((j + 0.48) * dx - w / 2, 0.52, 4.8, 0.417, 1.07, 17.52, bone)
  }
  f.box(0, 1.356, 5.991, w, 3.013, 0.21, zinc)
}

function frontage(f, south, r) {
  const n = Math.max(1, Math.round(f.w / 3.31)),
    dx = f.w / n
  f.face(0, 0.04, 0.15, f.w, roof - 0.15, iron)
  for (let k = 0; k < 4; k++) {
    const y = 0.193 + k * 5.515
    f.box(0, 0.277, y + 4.572, f.w + 0.022, 0.713, 0.912, bone)
    for (let j = 0; j < n; j++) {
      const x = dx * (j + 0.5 - n / 2)
      sash(f, x, 0.083, y + 0.129, dx - 0.139, 4.313, k ? 0x53616a : 0x344553, zinc, 3, 2)
      f.box(x - dx * 0.5, 0.082, y, 0.121, 0.216, 4.63, iron)
      if (!south && k > 0) {
        const h = 1.71 * r() + 0.32
        f.box(x, 0.304, y + 4.628 - h, dx + 0.022, 0.578, h, chalk)
      }
    }
  }
  if (south) mesh(f, r)
  if (f.w < 10) return
  const x = south ? f.w / 2 - 6.31 : 0
  f.box(x, 0.143, 0.176, 9.955, 0.382, 5.568, iron)
  for (const s of [-1, 1]) sash(f, x + s * 2.26, 0.374, 0.195, 4.324, 3.74, 0x4c5d66, bone, 4, 2)
  f.box(x, 1.76, 5.592, 11.479, 3.825, 0.232, bone)
  fascia(f, 'lillenium', x, 0.396, 4.175, 8.68, 1.135)
}

export function lillenium(b) {
  const r = rng(16189685)
  plaza(
    b,
    [
      [-1319, 2360],
      [-1101, 2307],
      [-1067, 2322],
      [-1061, 2445],
      [-1321, 2414],
    ],
    0.128,
    0.052,
    0xbfb2a1,
    FLAGS,
  )
  for (const [i, a] of rim.entries()) {
    const f = street(b, a, rim[(i + 1) % rim.length])
    f.face(0, 0, 0.027, f.w, roof, bone, LIMESTONE, 0, 0, f.w / 5, roof / 5)
    f.box(0, 0.029, roof - 0.224, f.w, 0.41, 0.526, chalk)
    if (i >= 6 && i <= 8) frontage(f, true, r)
    else if (i >= 10 && i <= 14) frontage(f, false, r)
    else if (f.w > 12) {
      f.face(0, 0.041, 0.17, f.w, roof - 0.45, 0xbdbeb6, LIMESTONE, 0, 0, f.w / 4, roof / 5)
      for (let x = -f.w / 2 + 0.78; x < f.w / 2; x += 2.94)
        f.box(x, 0.076, 0.19, 0.177, 0.718, roof - 0.421, chalk)
      for (const y of [5.1, 10.74, 16.153]) f.face(0, 0.122, y, f.w, 0.684, zinc)
      if (i === 18) {
        f.box(0, 0.427, 13.72, 25.72, 0.635, 4.75, iron)
        fascia(f, 'lillenium', 0, 0.765, 14.162, 23.08, 3.647)
      }
    }
  }
  cap(b, [rim], roof, 0x858b65, MEADOW)
  canopy(b, [
    [-1295, 2375, -1295, 2387, 0.515],
    [-1283, 2370, -1282, 2391, 1.276],
    [-1229, 2360, -1229, 2393, 2.864],
    [-1180, 2351, -1180, 2393, 3.188],
    [-1165, 2352, -1165, 2394, 3.18],
    [-1149, 2361, -1149, 2395, 2.776],
    [-1130, 2362, -1130, 2396, 2.541],
    [-1114, 2352, -1114, 2399, 1.966],
  ])
  canopy(b, [
    [-1114, 2352, -1114, 2375.5, 1.81],
    [-1109, 2339, -1107, 2360, 1.46],
    [-1104, 2321, -1093.7, 2325, 0.28],
  ])
  canopy(b, [
    [-1114, 2375.5, -1114, 2399, 1.81],
    [-1106, 2372, -1104, 2403, 1.26],
    [-1104, 2388, -1097, 2413, 0.94],
    [-1090, 2405, -1092, 2418, 0.32],
  ])
  for (const [x, z] of [
    [-1302, 2381],
    [-1278, 2364],
    [-1245, 2354],
    [-1212, 2347],
    [-1190, 2340],
    [-1161, 2337],
    [-1135, 2331],
    [-1149, 2407],
    [-1195, 2402],
    [-1233, 2398],
  ]) {
    const f = new Frame(b, x, z, 0.124)
    f.box(0, 0, roof + 0.016, 8.28, 6.373, 0.264, zinc)
    f.box(0, 0, roof + 0.276, 6.716, 4.742, 1.695, bone)
    for (let i = -1; i < 2; i++) f.round(i * 1.97, 0, roof + 1.99, 0.822, 0.23, iron, 0.794, 9)
  }
  travellers(new Frame(b, -1082, 2390, 1.522), 17, 39, 3.781, 145, 0.072, false)
}
