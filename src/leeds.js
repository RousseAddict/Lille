import { beam, PANE, PANEL, FLAGS, ZINC, rng, tint } from './geometry.js'
import { street } from './downtown.js'
import { wing } from './concorde.js'
import { tile } from './paving.js'
import { travellers } from './street.js'
import { bench } from './promenades.js'
import { fascia } from './signs.js'

const alloy = 0xa8b2b6,
  dark = 0x343c43,
  bronze = 0x916f61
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
    for (let i = 0; i < 16; i++) g.face(-4.89, 0.342, y + (i * h) / 16, 1.83, 0.049, 0x8c7d74)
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
  const door = f.shift(96, 0)
  for (const s of [-1, 1]) {
    door.box(s * 1.3, 0.034, 0.17, 2.45, 0.42, 3.14, dark)
    door.face(s * 1.3, 0.26, 0.26, 2.24, 2.91, 0xa6845e, PANE)
    door.box(s * 1.3, 0.332, 0.26, 0.088, 0.11, 2.92, alloy)
    door.box(s * 0.29, 0.43, 0.97, 0.067, 0.105, 0.91, bronze)
    const end = door.shift(9.12 * s, 1.93, (-s * Math.PI) / 2)
    fascia(end, 'hilton', 0, 0.045, 3.59, 2.96, 0.78)
    for (let i = 0; i < 3; i++) {
      const g = door.shift(s * (3.72 + i * 2.08), 0.04)
      g.face(0, 0, 0.14, 2.071, 3.36, s > 0 ? 0x277378 : 0xa48961, PANE)
      g.box(1.026, 0.03, 0.14, 0.049, 0.071, 3.34, alloy)
      g.round(0, 3.17, 0.14, 0.079, 0.83, dark, 0.079, 10)
    }
    door.round(s * 7.39, 3.32, 0.14, 0.086, 3.3, alloy)
  }
  // Glazed lobby and bronze fascia after the change to Hilton. Both
  // short returns carry lettering visible along the station forecourt.
  door.box(0, 1.88, 3.42, 18.22, 4.54, 0.14, bronze)
  door.box(0, 1.88, 3.56, 18.24, 4.56, 0.84, bronze)
  fascia(door, 'hilton', 0, 4.178, 3.59, 3.27, 0.78)
  for (let i = -5; i <= 5; i++) {
    door.round(1.62 * i, 3.27, 3.36, 0.106, 0.077, 0xffe7ba, 0.106, 8)
    door.face(i * 1.62, -0.024, 4.41, 1.57, 2.57, i % 3 ? 0x7d9398 : 0xc8ad82, PANE)
    door.box(i * 1.62 + 0.81, 0.034, 4.41, 0.073, 0.106, 2.57, alloy)
  }
  for (let i = 0; i < 3; i++) {
    const g = door.shift(-3.5 + i * 0.55, 4.18, 0.18)
    beam(g, [0, 4.37, 0], [-0.47, 6.77, 0.21], 0.061, alloy)
    g.face(-0.17, 0.219, 5.47, 0.53, 1.25, [0x283d74, 0xe5dfd0, 0xb43229][i])
  }
  fascia(f, 'hotelDining', 124, 0.01, 3.79, 9.63, 0.61)
  f.box(120, 0.023, 2.64, 3.35, 0.17, 0.57, 0x193355)
  fascia(f, 'leeds', 120, 0.118, 2.67, 3.16, 0.48)
  for (let i = -12; i < 132; i += 18) {
    const post = f.shift(i, 6.13)
    beam(post, [0, 0.16, 0], [0, 8.13, 2.65], 0.11, alloy)
    post.round(0, 0, 0.13, 0.148, 0.39, dark, 0.119, 9)
    post.box(0, 2.77, 8.11, 0.33, 1.24, 0.121, dark)
    post.box(0, 2.77, 8.065, 0.28, 1.03, 0.05, 0xffdfaa)
    if (i < 89) bench(f.shift(i + 3, 2.8))
  }
  travellers(f.shift(108, 3.7), 15, 33, 3.62, 336, 0.16)
  travellers(f.shift(31, 3.1), 22, 96, 3.9, 334, 0.17)
}
