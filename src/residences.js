import { BRICK, LIMESTONE, PANEL, ZINC, CURTAIN, PANE, beam, tint } from './geometry.js'
import { street, rails, dormer } from './downtown.js'
import { sash } from './stonework.js'
import { HOUSE, FLATS } from './frontage.js'
import { fascia } from './signs.js'
import { buildings, bays, lobby, ridge, vents, lead, trim, slate } from './reportArchitecture.js'

const white = 0xece9dd,
  brick = 0xc57a54,
  glass = 0x526a78,
  zinc = 0xadb2b2
const sides = [-1, 1]

function courmontStreet(f, h, corner, creche) {
  const w = f.w,
    n = Math.round(w / 3.42),
    dx = w / n
  const foot = 3.96
  f.face(0, 0, 0, w, h, brick, BRICK, 0, 0, w / 5, h / 5)
  f.face(0, 0.02, 0, w, foot, 0xbba893, LIMESTONE, 0, 0, w / 4, 1)
  for (let y of [0.32, foot - 0.26, foot + 0.13, 10.89, h - 0.69, h - 0.27])
    f.box(0, 0.108, y, w + 0.09, 0.42, 0.184, trim)
  for (let j = 0; j < n; j++) {
    const x = dx * (j + 0.5 - n / 2),
      pop = corner || j % 4 === 1
    const d = pop ? 0.76 : 0.15
    if (pop) {
      f.box(x, d / 2, foot, dx * 0.88, d, h - foot - 0.47, trim, LIMESTONE)
      f.box(x, d / 2, foot - 0.16, dx * 0.91, d + 0.09, 0.26, white)
      f.box(x, d / 2, h - 0.53, dx * 0.99, d + 0.33, 0.47, slate, ZINC, dx * 0.85, d - 0.28)
    }
    for (let k = 0; k < 3; k++) {
      const y = foot + k * 3.48 + 0.53
      const bw = dx * (pop ? 0.713 : 0.52)
      f.box(x, d - 0.102, y - 0.064, bw + 0.324, 0.227, 2.52, pop ? lead : white)
      sash(f, x, d + 0.034, y, bw, 2.25, glass, trim, pop ? 3 : 2, 3)
      f.box(x, d + 0.062, y - 0.168, bw + 0.52, 0.39, 0.156, white)
      if (pop) rails(f, x, d + 0.18, y, bw + 0.085, 0.76, lead)
      else f.box(x, d + 0.06, y + 2.21, bw + 0.37, 0.27, 0.19, trim)
    }
    const door = j === Math.floor(n / 2),
      xw = dx * (creche ? 0.86 : 0.628)
    f.box(x, 0.098, 0.11, xw + 0.19, 0.217, 3.09, creche ? 0x426266 : lead)
    sash(f, x, 0.233, door ? 0.21 : 0.63, xw, door ? 2.78 : 2.36, glass, white, 3, 2)
    if (door) {
      f.box(x, 1.12, 3.09, xw + 0.71, 2.33, 0.148, lead)
      for (let s of sides) beam(f, [x + s, 3.17, 2.17], [x + s, 3.95, 0.14], 0.05, lead)
    }
    if (!corner && j % 2 === 0) dormer(f.shift(0, -0.63), x, h + 0.22, 1.79, false)
  }
  if (creche) {
    f.box(0, 0.313, 3.19, 10.83, 0.32, 0.89, 0x286566)
    fascia(f, 'lilleMomes', 0, 0.492, 3.27, 6.42, 0.71)
    for (let s of sides)
      for (let k = 0; k < 3; k++)
        f.box(s * (3.56 + k * 0.6), 0.497, 3.41, 0.39, 0.076, 0.41, [0xc75738, 0x8ab868, 0xf1b747][k])
  }
}

export function courmont(b) {
  buildings(
    b,
    ['courmont'],
    (f, h, kind, court, id, i) => {
      if (i < 3) courmontStreet(f, h, i === 1, i === 0)
      else bays(f, h, HOUSE, 0xb77251, id, 0, 4)
    },
    slate,
  )
  buildings(
    b,
    ['thumesnil'],
    (f, h, kind, court, id, i) => {
      if (i === 17 || i === 18 || i === 21) {
        const n = Math.round(f.w / 3.2)
        bays(f, h, FLATS, 0xc9906a, id, 0, 5)
        for (let j = 0; j < n; j++) {
          const x = f.w * ((j + 0.5) / n - 0.5)
          if (j % 3 === 1) {
            for (let k = 1; k < 5; k++) {
              const y = (h * k) / 5 + 0.21
              f.box(x, 0.44, y, 2.72, 1.04, 0.19, trim)
              rails(f, x, 0.94, y + 0.17, 2.66, 0.91, lead)
            }
          } else f.box(x - (f.w / n) * 0.46, 0.116, 0.27, 0.26, 0.57, h - 0.32, brick, BRICK)
        }
        for (let y of [0.34, 3.58, 13.45, h - 0.34]) f.box(0, 0.16, y, f.w, 0.53, 0.19, white)
      } else bays(f, h, FLATS, 0xc8b59d, id, 0, 5)
    },
    slate,
  )
  for (let [a, c] of [
    [
      [198, 1861.3],
      [253.4, 1857.8],
    ],
    [
      [248.1, 1858.4],
      [245.9, 1902.4],
    ],
  ]) {
    const g = ridge(b, a, c, 16.9, 10.97, 3.35, 0x797f84)
    for (let x = -g.w / 2 + 4; x < g.w / 2 - 3; x += 5.91)
      dormer(g.shift(x, -4.68, Math.PI), 0, 17.13, 1.78, false)
    for (let x of [-12, 0, 12]) g.box(x, 0.38, 18.7, 1.16, 0.91, 2.44, brick, BRICK)
  }
  const south = ridge(b, [205.1, 1940.7], [246.1, 1939.9], 14.4, 14.41, 4.29, 0x79818a)
  const east = ridge(b, [239, 1944.5], [243.3, 1903.1], 14.4, 13.6, 4.29, 0x79818a)
  for (const roof of [south, east]) {
    for (let x of [-14, -4, 10]) {
      roof.box(x, -1.46, 16.64, 1.24, 0.86, 2.66, brick, BRICK)
      roof.box(x, -1.46, 19.3, 1.46, 1.02, 0.138, trim)
      for (let s of sides) roof.round(x + 0.31 * s, -1.46, 19.44, 0.14, 0.338, lead, 0.14, 8)
    }
    for (let x of [-9, 0, 6]) dormer(roof.shift(x, -5.91, Math.PI), 0, 14.57, 1.66, false)
  }
}

// The two attic levels in rue Deconynck sit inside a single zinc slope.
// Place the roof windows in that plane, with recessed terraces between them.
function artsRoof(f, h) {
  const w = f.w
  f.box(0, -4.09, h, w, 8.24, 5, zinc, ZINC, w, 2.86)
  const p = (x, y) => f.p(x, h + y, 0.056 - 0.538 * y)
  for (let i = 0; i <= 48; i++) {
    const x = w * (i / 48 - 0.5)
    beam(f, [x, h, 0.071], [x, h + 5, -2.619], 0.041, 0x80878d)
  }
  for (let j = 0; j < 12; j++) {
    const x = w * ((j + 0.5) / 12 - 0.5)
    if (j % 5 === 3) {
      f.box(x, -1.11, h + 0.15, 4.72, 2.27, 2.71, brick, BRICK)
      sash(f, x, 0.047, h + 0.26, 4.42, 2.35, glass, lead, 4, 1)
      f.box(x, 0.31, h + 0.029, 4.79, 0.96, 0.21, lead)
      rails(f, x, 0.76, h + 0.24, 4.71, 0.94, lead)
      f.box(x, -0.93, h + 2.85, 4.92, 2.6, 0.13, lead)
    }
    for (let y of [1.21, 3.38]) {
      if (Math.abs((j % 5) - 3) <= 1 && y < 3) continue
      const panel = (a, d, col, mat) =>
        f.b.quad(p(x - a, y - d), p(x + a, y - d), p(x + a, y + d), p(x - a, y + d), col, mat, 0, 0, 1, 1)
      panel(0.54, 0.64, lead, 0)
      f.b.quad(
        ...[
          [-0.47, -0.52],
          [0.47, -0.52],
          [0.47, 0.52],
          [-0.47, 0.52],
        ].map(([a, d]) => {
          const t = y + d
          return f.p(x + a, h + t, 0.095 - 0.538 * t)
        }),
        glass,
        PANE,
        0,
        0,
        1,
        1,
      )
    }
  }
  f.box(0, -2.66, h + 4.93, w, 0.24, 0.157, trim)
  vents(f, 3, -4.23, h + 5, 3)
}

export function arts(b) {
  buildings(
    b,
    ['arts'],
    (f, h, kind, court, id, i) => {
      if (i !== 0) {
        bays(f, h, FLATS, i % 3 ? white : 0xba6e4c, id, 0, 4)
        return
      }
      const w = f.w
      f.face(0, 0, 0, w, h, white, LIMESTONE, 0, 0, w / 7, 2)
      const n = 12,
        dx = w / n
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5),
          slot = j === 2 || j === 9,
          orange = j === 6
        if (slot) {
          f.face(x, 0.09, 0, dx - 0.14, h, glass, CURTAIN, 0, 0, 3, 4)
          for (let k = 0; k < 4; k++) f.face(x, 0.14, 3.33 * k + 2.27, dx - 0.15, 0.92, 0x77868b, PANEL)
          continue
        }
        if (orange) f.face(x, 0.05, 0, dx, h, brick, BRICK, 0, 0, dx / 5, h / 5)
        for (let k = 0; k < 4; k++) {
          const y = k * 3.1 + 0.26,
            bw = dx * (k === 0 || j >= 5 ? 0.772 : 0.565)
          f.box(x, 0.103, y, bw, 0.22, 2.88, lead)
          sash(f, x, 0.237, y + 0.12, bw - 0.14, 2.61, glass, 0x788184, bw > 2 ? 3 : 2, 2)
          f.box(x, 0.21, y - 0.074, bw + 0.14, 0.37, 0.14, white)
          if (k > 0 && orange) rails(f, x, 0.45, y + 0.07, bw, 0.78, lead)
        }
        f.face(x, 0.14, 12.62, dx - 0.16, 0.65, glass, PANE)
      }
      f.box(-w * 0.378, 0.38, 0.064, dx * 1.87, 0.47, 3.13, 0x909394, PANEL)
      for (let i = 0; i < 25; i++) f.face(-w * 0.378 + (i - 12) * 0.212, 0.636, 0.17, 0.034, 2.93, lead)
      f.box(0, 0.154, 12.38, w, 0.41, 0.096, lead)
      f.box(0, 0.046, h - 0.14, w, 0.48, 0.21, slate)
      artsRoof(f, h)
    },
    zinc,
  )
  // An adjoining lower hall runs up to the party wall on the north side.
  buildings(
    b,
    ['deconynck'],
    (f, h, kind, court, id, i) => {
      if (i === 0 || i === 2) {
        const n = 8,
          dx = f.w / n
        f.face(0, 0, 0, f.w, h, 0xb3987c, BRICK, 0, 0, f.w / 5, h / 5)
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5 - n / 2) * dx
          f.box(x - dx * 0.46, 0.086, 0.18, 0.44, 0.52, h, trim)
          f.face(x, 0.08, 0.32, dx - 0.74, h - 0.96, glass, CURTAIN, 0, 0, 3, 3)
          f.box(x, 0.131, 3.72, dx - 0.53, 0.27, 0.56, lead)
        }
      } else bays(f, h, HOUSE, 0xaa7658, id, 0, 2)
    },
    slate,
  )
  for (let j = 0; j < 2; j++) {
    const g = ridge(
      b,
      [-574.1 + 10 * j, 556.91 - 3.48 * j],
      [-559.81 + 10 * j, 588.8 - 4.34 * j],
      7.5,
      10.93,
      4.03,
      0x8d9090,
    )
    g.box(0, 0, 11.13, 25.93, 1.79, 0.73, lead)
    for (let k = -6; k <= 6; k++) g.box(k * 1.91, 0, 11.86, 1.81, 1.7, 0.52, glass, PANE, 1.81, 0.31)
  }
  ridge(b, [-547.1, 589.1], [-538.8, 607.9], 13.4, 8.67, 4.25, zinc)
  ridge(b, [-536, 607.3], [-529.4, 621.7], 13.4, 8.08, 3.84, zinc)
  ridge(b, [-531, 619.8], [-508.5, 610.9], 13.4, 9.44, 3.82, zinc)
}

function loggias(f, h, entry) {
  const n = Math.round(f.w / 4.48),
    dx = f.w / n
  if (entry) {
    lobby(f, 3.8)
    fascia(f, 'aiglon', 0, 0.322, 3.27, 4.25, 0.42)
  } else bays(f, 3.8, FLATS, 0xa46a57, 423, 0, 1)
  const d = entry ? 1.73 : 1.03
  f.face(0, 0, 3.8, f.w, h - 3.8, brick, BRICK, 0, 0, f.w / 5, 2.7)
  for (let j = 0; j <= n; j++) {
    const x = dx * (j - n / 2)
    f.box(x, 0.45 * d, 3.68, 0.394, d, 13.77, 0xad5940, BRICK)
    if (j === n) continue
    for (let k = 0; k < 4; k++) {
      const y = 3.8 + k * 3.4,
        c = x + dx / 2
      f.box(c, 0.073, y, dx - 0.56, 0.161, 2.84, lead)
      sash(f, c, 0.168, y + 0.13, dx - 0.74, 2.58, glass, trim, 4, 2)
      f.box(c, d * 0.46, y - 0.14, dx + 0.014, d + 0.34, 0.228, trim)
      f.box(c, d, y + 0.08, dx - 0.31, 0.142, 0.74, entry ? 0x71818a : 0xb98966, PANEL)
      f.box(c, d, y + 1.008, dx - 0.22, 0.089, 0.073, lead)
      for (let s of [-1, 0, 1]) f.face(c + s * (dx / 2 - 0.211), d + 0.08, y + 0.08, 0.069, 0.96, white)
      if ((k + j) % 3 === 0) {
        f.box(c, d - 0.19, y + 0.79, 1.69, 0.44, 0.22, 0x87462d)
        f.box(c, d - 0.19, y + 1.01, 1.7, 0.45, 0.37, 0x627338, 0, 1.47, 0.32)
      }
    }
  }
  f.box(0, d * 0.48, h - 0.26, f.w + 0.03, d + 0.43, 0.32, white)
}
export function aiglon(b) {
  buildings(
    b,
    ['aiglon'],
    (f, h, kind, court, id, i) => {
      if ([3, 15, 19, 22].includes(i)) loggias(f, h, i === 22)
      else bays(f, h, FLATS, tint(0xce895f, i % 2 ? 0.94 : 1), id, 0, 5)
      f.box(0, -0.053, h, f.w + 0.04, 0.21, 0.47, 0xb19886)
      f.box(0, -0.053, h + 0.47, f.w + 0.07, 0.28, 0.094, white)
    },
    0x928e87,
  )
  for (let [a, c] of [
    [
      [-681, 710.1],
      [-648, 712.4],
    ],
    [
      [-632, 695.5],
      [-630, 669.6],
    ],
    [
      [-648, 712],
      [-633, 699],
    ],
  ]) {
    const g = street(b, a, c)
    vents(g, -3, 1.52, 17.4, 2)
    g.box(2, -0.77, 17.4, 4.8, 4.17, 1.71, trim, PANEL)
    g.box(2, -0.77, 19.11, 5.12, 4.56, 0.23, slate, ZINC)
    for (let j = 0; j < 4; j++) g.slab(0.57 + j, -0.77, 19.35, 0.74, 2.93, glass, PANE)
  }
}
