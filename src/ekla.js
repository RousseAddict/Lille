import { rng, Frame, CURTAIN, PANEL, SOIL, FLAGS, ROAD, ZINC, PANE, beam } from './geometry.js'
import { cap } from './pavilions.js'
import { reportedPlots } from './reportedPlots.js'
import { street } from './downtown.js'
import { fascia } from './signs.js'
import { buildings, lobby, vents, trim, lead } from './reportArchitecture.js'
import { travellers, lamp } from './street.js'
import { tree, bench } from './promenades.js'
import { path } from './paving.js'

const graphite = 0x303b3d,
  silver = 0xc9d0ca,
  bronze = 0xa57d56

function office(f, h, kind, court, id, i) {
  const w = f.w,
    entry = i === 10
  lobby(f, 4.43, graphite)
  const n = Math.max(1, Math.round(w / 1.47)),
    dx = w / n
  const dy = (h - 4.43) / 7
  for (let j = 0; j < 7; j++) {
    const y = 4.43 + j * dy
    f.face(0, 0, y, w, dy, j % 3 === 0 ? 0x57777d : 0x66898e, CURTAIN, 0, 0, n, 1)
    f.box(0, 0.095, y, w + 0.07, 0.32, 0.31, graphite)
    f.face(0, 0.167, y + 0.31, w, 0.49, 0x426069, PANE)
    f.box(0, 0.139, y + 0.8, w + 0.02, 0.18, 0.068, silver)
    for (let k = 1; k < n; k++) {
      const x = w * (k / n - 0.5)
      if ((j * 7 + k * 5) % 13 === 0)
        f.face(x + dx / 2, 0.042, y + 1.56, dx - 0.07, dy - 1.56, 0x8da09c, PANEL)
    }
  }
  for (let j = 0; j < n; j++)
    f.box(w * (j / n - 0.5), 0.093, 4.36, 0.079, 0.31, h - 4.17, j % 5 ? graphite : silver)
  f.box(0, 0.084, h - 0.17, w + 0.09, 0.49, 0.58, graphite)
  f.box(0, 0.122, h + 0.39, w + 0.11, 0.53, 0.112, silver)
  if (entry) {
    f.box(0, 0.46, 4.41, w, 0.31, 1.44, graphite)
    fascia(f, 'ekla', 0, 0.63, 4.61, 5.21, 0.93)
    for (let x of [-4, 4]) beam(f, [x, 0, 0], [x * 0.69, 4.41, 1.1], 0.32, trim)
  }
}

// Two wings share a party wall, but the residential tower rises ten floors
// above the lower block. The IGN footprint has no surveyed eaves for this lot.
function housing(b, ring, levels) {
  const tower = levels === 17,
    step = 3.01,
    h = 4 + levels * step
  cap(b, [ring], h, 0x979d99, ZINC)
  for (let [i, p] of ring.entries()) {
    const f = street(b, p, ring[(i + 1) % ring.length]),
      w = f.w
    const winter = tower && [0, 5].includes(i)
    lobby(f, 4)
    const n = Math.max(1, Math.round(w / (winter ? 3.46 : 4.46))),
      dx = w / n
    for (let j = 0; j < levels; j++) {
      const y = 4 + j * step,
        col = tower ? (j > levels - 4 ? graphite : 0xe1ded3) : i === 3 && j >= 4 ? silver : graphite
      f.face(0, 0, y, w, step, col, PANEL, 0, 0, w / 3.5, 1)
      for (let k = 0; k < n; k++) {
        const x = (k + 0.5 - n / 2) * dx
        f.face(x, 0.031, y + 0.62, dx * 0.63, 1.62, 0x435762, CURTAIN, 0, 0, 3, 1)
        if (!winter) continue
        f.box(x - dx / 2, 0.83, y, 0.076, 1.78, step, silver)
        f.face(
          x,
          1.73,
          y + 0.1,
          dx - 0.04,
          step - 0.14,
          (k + j) % 4 ? 0x798e98 : 0xb2b8b4,
          CURTAIN,
          0,
          0,
          3,
          1,
        )
        f.face(x, 1.78, y + 0.12, dx - 0.05, 0.84, (k + 2 * j) % 5 ? 0x849394 : bronze, PANE)
      }
      if (winter) {
        f.box(0, 0.82, y, w, 2, 0.11, silver)
        f.box(0, 1.81, y + 0.97, w, 0.088, 0.068, lead)
      } else f.face(0, 0.057, y, w, 0.085, lead)
    }
    f.box(0, winter ? 0.82 : 0, h - 0.04, w + 0.11, winter ? 2 : 0.58, 0.43, silver)
    if (!tower && i === 1) {
      f.box(0, 0.22, 3.14, 8.75, 0.3, 1.41, 0xe86627)
      fascia(f, 'basic', 0, 0.39, 3.38, 7.6, 0.94)
    }
  }
  if (tower) {
    const top = street(b, ring[0], ring[1])
    top.box(0, -8, h, 16, 9, 2.4, 0x506771, CURTAIN)
    top.box(0, -8, h + 2.4, 16.42, 9.47, 0.22, silver)
    vents(top, 0, -8, h + 2.63, 4)
  } else vents(street(b, ring[1], ring[2]), 0, -6.3, h, 5)
}

export function ekla(b) {
  buildings(b, ['chaude'], office, graphite)
  const ring = reportedPlots.find((row) => row[2] === 'dumont')[3]
  housing(b, [ring[0], ring[1], ...ring.slice(4)], 17)
  housing(b, ring.slice(1, 5), 7)
  const f = new Frame(b)
  for (let [x, z] of [
    [1300, 212],
    [1303, 229],
    [1311, 247],
    [1318, 262],
    [1324, 275],
    [1331, 289],
  ]) {
    const g = f.shift(x, z, 1.15)
    g.box(0, 0, 29.9, 12, 8, 1.64, 0x687370, PANEL)
    for (let s of [-1, 1]) vents(g, 0, s * 2.1, 31.54, 5)
  }
  cap(
    b,
    [
      [
        [1281, 165],
        [1354, 188],
        [1420, 306],
        [1399, 314],
        [1309, 326],
        [1278, 268],
        [1264, 192],
      ],
    ],
    0.052,
    0xc0b8a6,
    FLAGS,
  )
  cap(
    b,
    [
      [
        [1326, 232],
        [1343, 238],
        [1375, 294],
        [1353, 299],
      ],
    ],
    0.071,
    0x777f49,
    SOIL,
  )
  path(b, [
    [1320, 218],
    [1325, 235],
    [1356, 301],
    [1393, 292],
  ]).band(-2.2, 2.2, 0.084, 0xb0aca1, FLAGS)
  path(b, [
    [1291, 170],
    [1275, 196],
    [1276, 221],
    [1296, 275],
    [1325, 317],
  ]).band(-1.25, 1.25, 0.086, 0x876759, ROAD)
  for (let j = 0; j < 8; j++) {
    tree(f, 1335 + j * 4, 240 + j * 7, 7 + (j % 3), rng(619 + j))
    if (j % 2 === 0) bench(f.shift(1342 + j * 4, 242 + j * 7, 1.07))
  }
  for (let [x, z] of [
    [1317, 312],
    [1347, 310],
    [1374, 300],
    [1385, 293],
    [1395, 292],
    [1298, 181],
    [1329, 191],
    [1357, 205],
  ]) {
    f.box(x, z, 0.063, 3.24, 3.24, 0.36, 0x9d9785)
    tree(f, x, z, 9, rng(x))
    lamp(f, x + 3.3, z, 0.063, 5)
  }
  travellers(f.shift(1356, 306, -0.2), 22, 47, 6.83, 146, 0.094, false)
}
