import { Frame, BRICK, LIMESTONE, SLATE, ZINC, CURTAIN, PANEL, FLAGS, beam, tint, rng } from './geometry.js'
import { street, rails, dormer } from './downtown.js'
import { archHead, sash } from './stonework.js'
import { fascia } from './signs.js'
import { buildings, trim, lead, bays, vents } from './reportArchitecture.js'
import { HOUSE } from './frontage.js'
import { travellers, lamp } from './street.js'
import { tree, bench } from './promenades.js'
import { tile } from './paving.js'

const ash = 0x827b70,
  ochre = 0xc98b59,
  zinc = 0x80868b,
  glass = 0x485966
const sides = [-1, 1]

// Béthanie has a stone basement and two tiers of brick arches over the raised ground floor.
// The five narrow panels of the corner bay turn with the splayed building line.
function bethanieFront(f, h, i) {
  const w = f.w,
    corner = i === 11
  const n = corner ? 1 : Math.round(w / 3.24),
    dx = w / n
  f.face(0, 0, 0, w, h, ochre, BRICK, 0, 0, w / 5, h / 5)
  f.face(0, 0.035, 0, w, 2.59, ash, LIMESTONE, 0, 0, w / 4, 0.6)
  for (let y of [0.15, 2.45, 6.38, 6.67, 10.31, h - 0.54, h - 0.26])
    f.box(0, 0.12, y, w + 0.092, y > 13 ? 0.85 : 0.47, 0.19, y < 7 ? ash : trim)
  for (let j = 0; j < n; j++) {
    const x = dx * (j + 0.5 - n / 2),
      door = i === 9 && j === 1
    const width = dx * (corner ? 0.86 : 0.61)
    f.box(x - dx * 0.48, 0.086, 2.61, 0.19, 0.26, 11.26, ochre, BRICK)
    if (door) {
      f.box(x, 0.18, 0.11, dx - 0.12, 0.33, 5.18, ash, LIMESTONE)
      f.face(x, 0.36, 0.18, width, 4.51, 0x543a2a, PANEL)
      for (let s of sides) {
        f.box(x + s * 0.143, 0.446, 1.01, 0.065, 0.086, 0.86, 0xb89756)
        f.round(x + s * width * 0.58, 0.39, 0.16, 0.176, 4.37, ash, 0.151, 8)
      }
      archHead(f, x, 0.41, 4.59, width / 2, 0.89, 0.253, ash, glass)
      f.box(x, 0.417, 4.11, width, 0.21, 0.47, lead)
      fascia(f, 'bethanie', x, 0.531, 4.17, width * 0.94, 0.33)
    } else {
      for (let [y, height, col] of [
        [0.52, 1.32, ash],
        [2.89, 2.76, ash],
      ]) {
        sash(f, x, 0.144, y, width, height, glass, trim, corner ? 5 : 3, 3)
        archHead(f, x, 0.171, y + height, width / 2, 0.39, 0.17, col, glass, 0.14, 9)
        for (let s of sides) f.box(x + s * (width * 0.5 + 0.082), 0.185, y, 0.17, 0.26, height, col)
        f.box(x, 0.17, y - 0.13, width + 0.34, 0.48, 0.137, col)
      }
    }
    for (let k = 0; k < 2; k++) {
      const y = k ? 10.88 : 7.23,
        hh = k ? 2.47 : 2.09
      const cols = corner ? 3 : 1
      for (let u = 0; u < cols; u++) {
        const cx = x + width * ((u + 0.5) / cols - 0.5),
          sw = width / cols - 0.08
        f.box(cx, 0.075, y - 0.091, sw + 0.227, 0.206, hh + 0.18, 0xe3c391)
        sash(f, cx, 0.211, y, sw, hh, glass, trim, corner ? 2 : 3, 3)
        if (!k) archHead(f, cx, 0.23, y + hh, sw / 2, 0.45, 0.137, 0xe3c391, glass, 0.092, 9)
      }
      f.box(x, 0.221, y - 0.148, width + 0.56, 0.43, 0.146, ash)
      if (k === 0) rails(f, x, 0.445, y, width + 0.09, 0.44, lead)
    }
    if (j % 2 === 0) f.box(x, 0.161, 13.86, 0.37, 0.45, 0.38, trim)
    dormer(f.shift(0, -0.1), x, h + 0.045, Math.min(dx * 0.75, corner ? 2.19 : 1.87), j % 3 === 0 || corner)
  }
  if (corner) for (let s of sides) beam(f, [0, h + 2.85, 0.05], [s * w * 0.61, h + 1.85, 0.05], 0.21, trim)
}

export function bethanie(b) {
  buildings(
    b,
    ['bethanie'],
    (f, h, kind, court, id, i) => {
      if (i >= 9 && i <= 12) bethanieFront(f, h, i)
      else bays(f, h, HOUSE, 0xb16c49, id, 0, 4)
    },
    zinc,
  )
  // The hip lines converge at the chamfer without overhanging the courtyard.
  const eaves = [
    [335.9, 181.8],
    [337.5, 210.3],
    [344.1, 228.6],
    [346.6, 228.8],
    [376.4, 211.2],
  ]
  const ridge = [
    [341.8, 189.1],
    [343, 209],
    [347.6, 220.5],
    [347.6, 220.5],
    [367.3, 209],
  ]
  const p = ([x, z], y) => [x, y, z]
  for (let i = 0; i < 4; i++) {
    let a = eaves[i],
      c = eaves[i + 1],
      u = ridge[i],
      v = ridge[i + 1]
    const near = (a, u) => a.map((n, k) => n + 0.18 * (u[k] - n))
    const g = near(a, u),
      q = near(c, v)
    const roof = (a, c, u, v, y, top) => {
      const w = Math.hypot(c[0] - a[0], c[1] - a[1]) / 4
      if (i === 2) b.tri(p(a, y), p(c, y), p(v, top), 0x747981, SLATE, [0, 0], [w, 0], [w / 2, 0.6])
      else b.quad(p(a, y), p(c, y), p(v, top), p(u, top), 0x747981, SLATE, 0, 0, w, 0.62)
    }
    b.quad(
      p(a, 14.59),
      p(c, 14.59),
      p(q, 16.72),
      p(g, 16.72),
      0x656a74,
      SLATE,
      0,
      0,
      Math.hypot(a[0] - c[0], a[1] - c[1]) / 4,
      0.6,
    )
    roof(g, q, u, v, 16.72, 17.47)
    if (i !== 2) {
      const r = street(b, u, v)
      r.box(0, -1.81, 14.6, r.w, 4.1, 2.89, zinc, ZINC, r.w, 0.14)
      r.box(0, 0, 17.44, r.w, 0.27, 0.091, lead)
    }
  }
  const f = new Frame(b)
  for (const [x, z] of [
    [342, 195],
    [343, 207],
    [351, 219],
    [363, 212],
  ]) {
    f.box(x, z, 15.83, 1.19, 0.84, 2.53, ochre, BRICK)
    f.box(x, z, 18.36, 1.38, 0.98, 0.18, ash)
    for (let s of sides) f.round(x + s * 0.32, z, 18.54, 0.13, 0.43, 0xa55637, 0.13, 8)
  }
  travellers(f.shift(358, 226, -0.55), 7, 17, 1.13, 380, 0.14, false)
}

function curtainWall(f, h, i) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 1.57)),
    dx = w / n,
    floors = 7,
    dy = (h - 6.6) / floors
  f.face(0, 0, 0, w, 6.6, 0xbdbcb1, LIMESTONE, 0, 0, w / 5, 1.3)
  if (w > 3) f.face(0, 0.039, 1.9, w, 3.44, 0x374654, CURTAIN, 0, 0, n, 1)
  for (let j = 0; j < floors; j++) {
    const y = 6.6 + j * dy
    f.face(0, 0, y, w, dy, tint(0x839db1, 0.83 + 0.044 * ((i + j) % 5)), CURTAIN, 0, 0, n, 1)
    f.box(0, 0.074, y, w + 0.035, 0.33, 0.13, lead)
    f.face(0, 0.072, y + 0.14, w, 0.58, 0x677f91, PANEL, 0, 0, n, 0.23)
    f.face(0, 0.094, y + 0.72, w, 0.068, trim)
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5 - n / 2) * dx
      if ((i * 7 + k * 13 + j * 3) % 11 === 0)
        f.face(x, 0.063, y + 1.95, dx - 0.12, dy - 1.97, 0x99a6b1, PANEL)
    }
  }
  for (let k = 0; k < n; k++) f.box(w * (k / n - 0.5), 0.093, 6.47, 0.074, 0.235, h - 6.2, 0x364654)
  for (let y of [6.15, h - 0.25]) f.box(0, 0.081, y, w + 0.05, 0.52, 0.46, 0xc9cdcd)
  f.box(0, -0.061, h + 0.18, w + 0.02, 0.26, 0.55, 0x6f777c)
  f.box(0, -0.06, h + 0.73, w + 0.06, 0.34, 0.073, trim)
  if (i === 6) {
    f.box(0, 0.28, 6.61, 8.22, 0.27, 3.52, lead)
    f.face(0, 0.45, 6.7, 7.7, 3.22, glass, CURTAIN, 0, 0, 6, 1)
    f.box(0, 1.58, 10.11, 9.51, 3.54, 0.165, 0xa4adb1)
    f.box(0, 0.36, 10.54, 9.66, 0.31, 1.13, lead)
    fascia(f, 'arcuriales', 0, 0.532, 10.71, 9, 0.8)
  }
}

function podium(f, h) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 5.7))
  f.face(0, 0, 0, w, h, 0xbebbb2, LIMESTONE, 0, 0, w / 4, h / 4)
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    if (w < 2.24) continue
    for (let y of [1.36, 4.49]) {
      f.face(x, 0.057, y, w / n - 0.34, 1.27, 0x2f383f)
      for (let k = 0; k < 4; k++) f.box(x, 0.137, y + 0.29 * k, w / n - 0.29, 0.16, 0.083, 0x748086)
    }
    f.box(x - (w / n) * 0.47, 0.058, 0.1, 0.32, 0.35, h, trim)
  }
  for (let y of [0.2, 3.16, h - 0.17]) f.box(0, 0.052, y, w + 0.062, 0.45, 0.23, trim)
}

export function arcuriales(b) {
  buildings(
    b,
    ['arcuriales', 'arcurialesParking', 'arcurialesLink'],
    (f, h, kind, court, id, i) => {
      if (kind === 'arcurialesParking') podium(f, h)
      else curtainWall(f, h, i)
    },
    0x979993,
  )
  const f = new Frame(b),
    r = rng(4531)
  // Follow the curved plant enclosure at a constant setback from the railway side.
  const pts = [
    [660, 241],
    [678, 228],
    [697, 225],
    [716, 230],
    [737, 238],
    [752, 254],
    [760, 273],
  ]
  for (let i = 0; i < pts.length - 1; i++) {
    const g = street(b, pts[i], pts[i + 1])
    g.box(0, 0, 30.2, g.w + 0.39, 4.12, 1.37, 0xb5b5ae, PANEL)
    g.box(0, 0, 31.57, g.w + 0.57, 4.49, 0.17, 0xc6c4bc, ZINC)
    for (let s of sides)
      for (let k = 0; k < 4; k++) g.face(0, s * 2.074, 30.36 + k * 0.21, g.w - 0.2, 0.104, lead)
    if (i % 2 === 0) vents(g, 0, 0, 31.74, 4)
    else for (let j = -1; j <= 1; j++) g.box(j * 5, 0, 31.74, 3.77, 2.24, 0.81, glass, CURTAIN, 3.68, 0.3)
  }
  // Guard the exposed edges of the parking deck, leaving both stairways open.
  const deck = [
    [646.2, 266.5],
    [655.1, 272.9],
    [662.7, 269],
    [668.2, 264.4],
    [672.9, 258.5],
    [676.5, 251.1],
    [678.8, 238.7],
  ]
  for (let i = 1; i < deck.length; i++) {
    const g = street(b, deck[i - 1], deck[i])
    g.box(0, -0.13, 6.6, g.w + 0.05, 0.34, 0.68, 0xb8aea0, LIMESTONE)
    g.box(0, -0.13, 7.28, g.w + 0.09, 0.45, 0.122, trim)
  }
  const trackside = street(b, [785.6, 246.3], [659.6, 196.2])
  trackside.box(0, -0.14, 6.6, trackside.w, 0.39, 0.87, 0x8f887d)
  trackside.box(0, -0.14, 7.47, trackside.w, 0.48, 0.12, trim)
  for (let x of [-54, -49, 48, 54, 60]) {
    trackside.box(x, -5.4, 6.6, 3.19, 5.83, 0.33, lead)
    for (let k = -5; k <= 5; k++) trackside.slab(x, -5.4 + k * 0.5, 6.95, 3.08, 0.29, 0x849195)
  }
  const plaza = street(b, [706.6, 240], [738.2, 252.9])
  tile(plaza, -3.52, 4.88, 6.64, 22.1, 6.23, 0xc5bba9, FLAGS)
  for (let x of [-10, 1, 9]) {
    plaza.box(x, 6.21, 6.66, 4.31, 1.33, 0.72, trim)
    plaza.box(x, 6.21, 7.38, 4.05, 1.19, 0.76, 0x587532, 0, 3.71, 0.87)
  }
  const court = street(b, [678.8, 238.7], [707.3, 253.3])
  tile(court, 0, 2, 0.091, court.w, 4.7, 0xc2b6a4, FLAGS)
  court.box(0, -3.34, 6.61, 5.6, 5.5, 7.96, 0xc7b9ac, LIMESTONE)
  court.box(0, -3.34, 14.57, 5.86, 5.72, 0.19, trim)
  fascia(court, 'arcuriales45', 0, -0.565, 11.69, 1.62, 1.36)
  for (let s of sides) {
    const g = court.shift(s * 8.23, 0)
    for (let j = 0; j < 36; j++) g.box(0, 11 - j * 0.31, 0, 3.8, 0.316, 0.184 * (j + 1), 0x918a7f)
    for (let x of [-1.87, 0, 1.87]) {
      beam(g, [x, 1.1, 11.12], [x, 7.57, 0.12], 0.074, lead)
      for (let j = 0; j < 36; j += 6) g.box(x, 11 - j * 0.31, 0.184 * j, 0.077, 0.077, 1.13, lead)
    }
    court.box(s * 4, -2, 6.64, 1.61, 2.87, 0.53, trim)
    court.box(s * 4, -2, 7.17, 1.5, 2.7, 1.23, 0x547036, 0, 1.12, 2.13)
  }
  const end = street(b, [646.2, 266.5], [655.1, 272.9])
  end.face(0, 0.28, 0.11, 7.2, 4.51, 0x272c32)
  end.box(0, 0.34, 4.53, 9.71, 0.53, 1.14, 0x173f73)
  fascia(end, 'parkGare', 0, 0.621, 4.69, 8.86, 0.8)
  for (let j = -1; j <= 1; j++) end.box(j * 3.45, 0.64, 0.11, 0.124, 0.39, 4.47, trim)
  for (let [x, z] of [
    [676, 271],
    [684, 276],
    [670, 277],
  ]) {
    tree(f, x, z, 6.3, r)
    bench(f.shift(x + 2.3, z, 0.56))
  }
  lamp(f, 677, 277, 0.1, 5.9)
  travellers(court.shift(0, 5), 9, 9, 4, 688, 0.12, false)
}
