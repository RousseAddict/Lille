import { beam, PANE, PANEL, FLAGS, ZINC, rng, tint } from './geometry.js'
import { street } from './downtown.js'
import { wing } from './concorde.js'
import { tile } from './paving.js'
import { travellers, lamp } from './street.js'
import { bench } from './promenades.js'
import { fascia } from './signs.js'

const alloy = 0xa8b2b6,
  dark = 0x343c43,
  red = 0x821634
const copper = [0xad7567, 0xa16858, 0xba8980, 0x775552, 0x895746, 0xbf9a8a, 0xb07b6e, 0xa07c78]
const glazing = [0x7398a6, 0x678697, 0x73919f, 0x597486]

// Interleave short and long sheets. The vertical seams cross the floor
// lines while the narrow horizontal lights sit in deep, dark reveals.
function skin(g, y, h, rand, hotel) {
  const n = Math.ceil(g.w / 0.515),
    dx = g.w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * dx - g.w / 2
    let v = 0
    while (v < h) {
      const l = Math.min(h - v, (v ? 2.4 : 0.4) + rand() * 3.1)
      g.face(x, 0.041, y + v, dx - 0.012, l - 0.006, copper[Math.floor(rand() * copper.length)])
      v += l
    }
  }
  const side = g.w < 22
  if (hotel && side && g.w > 20) {
    g.box(0, 0.107, y, 7.6, 0.144, h, alloy, PANEL)
    for (let i = 0; i < 9; i++) g.face(0, 0.19, y + (i * h) / 9, 7.59, 0.089, 0xced1d1)
    g.box(-4.89, 0.19, y, 1.87, 0.29, h, 0xc0a28d)
    fascia(g, 'crowneTower', -4.89, 0.35, y + h * 0.31, 1.48, h * 0.63, true)
  }
  const rows = hotel ? 9 : 2,
    cols = hotel ? (side ? 2 : 5) : Math.max(1, Math.round(g.w / 4.1)),
    step = hotel && side ? 14.9 : g.w / (cols + (hotel ? 1.08 : 0))
  for (let k = 0; k < rows; k++)
    for (let j = 0; j < cols; j++) {
      const x = step * (j - (cols - 1) / 2),
        v = y + ((k + 0.29) * h) / rows,
        w = side ? 2.16 : 3.02
      g.face(x, 0.055, v - 0.09, w + 0.17, 1.31, dark)
      g.face(x, 0.076, v, w, 1.04, glazing[(k * 3 + j) % 4], PANE)
      g.box(x, 0.155, v + 1.01, w + 0.24, 0.29, 0.21, 0x4a302a)
      g.box(x, 0.129, v - 0.12, w + 0.18, 0.233, 0.116, 0x987468)
      if (hotel) g.face(x, 0.103, v, 0.065, 1.04, dark)
    }
  g.box(0, 0.112, y + h - 0.184, g.w + 0.16, 0.289, 0.186, dark, ZINC)
}

function curtain(g, y, h, rand) {
  const n = Math.round(g.w / 1.64),
    dx = g.w / n,
    floors = Math.max(1, Math.round(h / 3.46)),
    dy = h / floors
  for (let k = 0; k < floors; k++) {
    const v = y + k * dy
    g.box(0, 0.157, v, g.w, 0.32, 0.44, 0x805c55, PANEL)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * dx - g.w / 2
      g.face(x, 0.061, v + 0.44, dx - 0.03, dy - 0.46, glazing[(k + j * 3) % 4], PANE)
      const w = j % 4 === k % 4 ? 0.44 : 0.148
      g.box(x + (dx - w) / 2, 0.139, v + 0.43, w, 0.292, dy - 0.45, copper[Math.floor(rand() * 8)])
      g.face(x, 0.091, v + 0.87 * dy, dx, 0.056, alloy)
      if (rand() > 0.78) g.face(x, 0.079, v + 0.63 * dy, dx, 0.34 * dy, 0xa7a8a2)
    }
  }
}

function lobby(g, y, h) {
  const n = Math.round(g.w / 1.66),
    dx = g.w / n
  for (let j = 0; j < n; j++) {
    const x = dx * (j + 0.5) - g.w / 2
    g.face(x, 0.061, y, dx, h, tint(0x536876, 0.9 + (j % 5) / 20), PANE)
    g.box(x + dx / 2, 0.094, y, 0.093, 0.235, h, alloy)
    if (j % 4 === 0) g.round(x, 0.37, y, 0.34, h, 0xd9d8cf, 0.31, 10)
  }
  for (const v of [0, 3.39, 6.98]) g.box(0, 0.136, y + v, g.w, 0.26, 0.2, alloy)
}

// The long shared plinth follows the measured alignment of the east curb.
// From north to south there are two office towers, then the hotel by the bridge.
export function leeds(b) {
  const front = street(b, [805, -401], [875, -287]),
    f = front.shift(-front.w / 2, 0),
    rand = rng(335)
  tile(f, 45, 1, 0.095, 191, 30, 0xb7b4ad, FLAGS)
  wing(f, 59.5, -10.7, 149, 20.23, 0, 7.2, dark, lobby)
  for (const [a, c, h] of [
    [0, 31, 36.3],
    [31, 45, 18],
    [45, 75, 37],
    [75, 97, 17],
    [97, 134, 36.7],
  ]) {
    const hotel = a === 97,
      low = h < 20
    const tower = wing(f, (a + c) / 2, -10.6, c - a, 21.2, 7.2, h - 7.2, 0x6f4e46, (g, y, d) => {
      if (low || hotel) skin(g, y, d, rand, hotel)
      else curtain(g, y, d, rand)
    })
    tower.box(0, 0, h, c - a - 0.48, 20.7, 0.19, alloy, ZINC)
    if (low) continue
    tower.box(-1, -1, h + 0.19, 12, 7.6, 1.94, alloy, PANEL)
    for (let j = -2; j <= 2; j++) {
      tower.round(j * 2.1, -1, h + 2.13, 0.972, 0.14, dark, 0.92, 16)
      for (let i = -2; i <= 2; i++) tower.box(j * 2.1 + i * 0.24, -1, h + 2.27, 0.08, 1.47, 0.05, alloy)
    }
    if (hotel) for (const s of [-1, 1]) tower.box(s * 17.3, 10.91, 7.2, 0.73, 1.64, h - 6.62, 0x956359, PANEL)
  }
  const door = f.shift(105, 0)
  for (const s of [-1, 1]) {
    door.round(s * 4.34, 3.79, 0.1, 0.115, 3.57, alloy)
    door.round(s * 6.92, 4.17, 0.1, 0.067, 7.9, dark)
    door.face(s * 6.92 + 0.69, 4.184, 4.78, 1.36, 3.18, red)
    fascia(door, 'crowne', s * 6.92 + 0.69, 4.21, 4.89, 0.76, 2.93, true)
    door.box(s * 1.3, 0.034, 0.17, 2.45, 0.42, 3.14, dark)
    door.face(s * 1.3, 0.26, 0.26, 2.24, 2.91, 0x628799, PANE)
    door.box(s * 1.3, 0.332, 0.26, 0.088, 0.11, 2.92, alloy)
    beam(door, [s * 4.31, 6.15, 0.08], [s * 4.31, 4.32, 4.85], 0.062, alloy)
  }
  door.box(0, 2.16, 3.42, 12.15, 5.36, 0.32, alloy)
  door.box(0, 2.16, 3.74, 12.3, 5.48, 0.78, red)
  fascia(door, 'crowne', 0, 4.919, 3.77, 10.4, 0.72)
  for (let i = -1; i <= 1; i++) {
    const g = door.shift(5 * i, 1.8)
    for (let j = 0; j < 3; j++) g.box(0, (j - 1) * 1.06, 3.39, 3.31, 0.29, 0.032, 0xf3d5ae)
  }
  f.box(120, 0.023, 2.64, 3.35, 0.17, 0.57, 0x193355)
  fascia(f, 'leeds', 120, 0.118, 2.67, 3.16, 0.48)
  for (let i = -12; i < 132; i += 18) {
    lamp(f, i, 6.13, 0.16, 8)
    if (i < 89) bench(f.shift(i + 3, 2.8))
  }
  travellers(f.shift(108, 3.7), 15, 33, 3.62, 336, 0.16)
  travellers(f.shift(31, 3.1), 22, 96, 3.9, 334, 0.17)
}
