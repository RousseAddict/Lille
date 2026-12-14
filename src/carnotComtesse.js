import { rng, Frame, beam, SLATE, BRICK, SOIL, FLAGS, SETTS, CURTAIN, ROAD } from './geometry.js'
import { street, dormer } from './downtown.js'
import { cap } from './pavilions.js'
import { tile, path } from './paving.js'
import { bench, tree } from './promenades.js'
import { lamp, travellers } from './street.js'
import { archHead, sash } from './stonework.js'
import { hospice } from './elevations.js'
import { fascia } from './signs.js'
import { buildings, bays, trim, lead, slate, ridge } from './reportArchitecture.js'
import { INFIRMARY } from './frontage.js'

const chalk = 0xf1e5cd,
  ochre = 0xe7af5c,
  red = 0xb45336
const sides = [-1, 1]

function garden(b) {
  const frame = new Frame(b)
  const lawn = [
    [129, -263],
    [150, -289],
    [170, -295],
    [185, -277],
    [198, -242],
    [171, -230],
  ]
  cap(b, [lawn], 0.037, 0x707f42, SOIL)
  for (const points of [
    [
      [136, -264],
      [150, -254],
      [162, -252],
      [174, -255],
      [193, -262],
    ],
    [
      [152, -291],
      [160, -278],
      [150, -254],
      [145, -248],
    ],
    [
      [170, -296],
      [169, -282],
      [174, -259],
      [174, -242],
      [178, -234],
    ],
    [
      [135, -278],
      [156, -274],
      [169, -282],
    ],
    [
      [177, -234],
      [193, -239],
      [209, -245],
    ],
  ])
    path(b, points).band(-1.04, 1.04, 0.069, 0xc6b79f, FLAGS)
  frame.round(180, -259, 0.067, 6.37, 0.028, 0xcdbda1, 6.37, 26, FLAGS)
  frame.round(180, -259, 0.095, 4.25, 0.18, 0x938875, 4.25, 26)
  frame.round(180, -259, 0.275, 4, 0.19, 0x73823f, 4, 26, SOIL)
  for (let [x, z, h] of [
    [180, -259, 10],
    [163, -264, 11],
    [166, -242, 9],
    [146, -267, 7],
    [159, -284, 8],
    [182, -269, 6],
    [192, -251, 6],
  ])
    tree(frame, x, z, h, rng(x))
  for (let x of [154, 165]) bench(frame.shift(x, -249, 0.08))
  travellers(frame.shift(163, -253, 0.08), 6, 14, 1.3, 77, 0.08, false)
}

export function carnot(b) {
  buildings(b, ['college', 'gym'], (f, h, kind) => {
    if (kind === 'college') {
      bays(f, h, INFIRMARY, 0xa65743, 9, 0, 5)
      for (let y of [4.02, 12.18, 19.87]) f.box(0, 0.14, y, f.w + 0.03, 0.52, 0.23, chalk)
      for (let x = -f.w / 2; x < f.w / 2; x += 6.72) f.box(x, 0.12, 0.1, 0.21, 0.32, h - 0.07, trim)
    } else {
      f.face(0, 0, 0, f.w, h, 0xbb8866, BRICK, 0, 0, f.w / 5, h / 5)
      f.face(0, 0.028, 3.31, f.w, 3.38, 0x719195, CURTAIN, 0, 0, Math.max(1, Math.round(f.w / 1.52)), 3)
      for (let x = 0; x < f.w; x += 3.01) f.box(x - f.w / 2, 0.07, 0.06, 0.21, 0.31, h, trim)
      f.box(0, 0.09, h - 0.42, f.w, 0.41, 0.52, lead)
    }
  })
  const f = street(b, [181.1, -281.5], [235, -303.3])
  const gym = street(b, [232.1, -326.6], [257.9, -262.5])
  for (let i = -3; i <= 3; i++) {
    gym.box(i * 8.23, -5.1, 7.3, 5.3, 4.55, 0.32, lead)
    gym.box(i * 8.23, -5.1, 7.62, 5.06, 4.31, 0.67, 0x709497, CURTAIN, 4.89, 1.7)
    gym.box(i * 8.23, -5.1, 8.29, 5.18, 1.84, 0.075, trim)
  }
  f.box(0, -9.31, 20.31, 58, 18.56, 1.38, slate, SLATE, 56, 0.14)
  for (let j = -3; j <= 3; j++) f.box(7 * j, -8.66, 21.36, 2.57, 2.82, 0.42, 0x8499a2)
  f.box(0, 1.13, 3.57, 17.6, 2.7, 0.26, lead)
  f.face(0, 0.18, 0.17, 10.63, 3.4, 0x4d626a, CURTAIN, 0, 0, 8, 2)
  f.box(0, 2.38, 3.63, 8.16, 0.16, 0.93, 0x254757)
  fascia(f, 'collegeCarnot', 0, 2.47, 3.78, 7.54, 0.63)
  // Paved school court. The sprint lanes follow the Carnot fence.
  tile(f, 1, 20, 0.041, 62, 41, 0xcebfaa, SETTS)
  tile(f, 2, 17.7, 0.064, 48, 25.6, 0x847e76, ROAD)
  tile(f, 3, 17.7, 0.084, 31.4, 17.28, 0xb57455, 0)
  for (let s of sides) {
    tile(f, 3, 17.7 + 7.5 * s, 0.096, 28, 0.097, chalk, 0)
    tile(f, 3 + s * 14, 17.7, 0.096, 0.095, 15, chalk, 0)
    for (let t of sides) tile(f, 3 + s * 11.1, 17.7 + 2.41 * t, 0.098, 5.8, 0.093, chalk, 0)
    const hoop = f.shift(3 + s * 14.6, 17.7, (s * Math.PI) / 2)
    hoop.box(0, 0, 0.08, 0.11, 0.13, 3.62, lead)
    hoop.box(0, 0.57, 3.14, 1.8, 0.093, 1.03, chalk)
    hoop.round(0, 0.86, 3.21, 0.23, 0.059, red, 0.22, 12)
  }
  tile(f, 3, 17.7, 0.097, 0.105, 15, chalk, 0)
  for (let j = 0; j < 32; j++) {
    const pt = (i) =>
      f.p(3 + 1.82 * Math.cos((i * Math.PI) / 16), 0.099, 17.7 + 1.82 * Math.sin((i * Math.PI) / 16))
    const side = (i) =>
      f.p(3 + 1.74 * Math.cos((i * Math.PI) / 16), 0.099, 17.7 + 1.74 * Math.sin((i * Math.PI) / 16))
    b.quad(pt(j), pt(j + 1), side(j + 1), side(j), chalk)
  }
  tile(f, 6, 39, 0.155, 50, 4.21, 0xab5a43, 0)
  for (let j = -2; j <= 2; j++) tile(f, 6, 39 + j, 0.179, 50, 0.063, chalk, 0)
  for (let x of [-18, 29]) tile(f, x, 39, 0.18, 0.12, 4, chalk, 0)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      tile(f, -17 + i * 0.46, 26 + j * 0.46, 0.12, 0.46, 0.46, (i + j) % 2 ? lead : chalk, 0)
  for (let [g, l] of [
    [f.shift(-29.6, 20, -Math.PI / 2), 39],
    [f.shift(2, 41.15), 60],
  ]) {
    for (let j = -l / 2; j <= l / 2; j += 2.5) g.box(j, 0, 0.07, 0.092, 0.092, 2.3, lead)
    for (let y of [0.25, 1.28, 2.29]) g.box(0, 0, y, l, 0.065, 0.073, lead)
  }
  for (let x of [-25, -8, 9, 25]) {
    lamp(f, x, 34, 0.1, 5.45)
    bench(f.shift(x, 32.9, Math.PI))
  }
  travellers(f.shift(-4, 15), 16, 34, 18, 881, 0.11, false)
  garden(b)
}

function cloister(f, h, kind, court, id, i) {
  const w = f.w
  const chapel = (court === 1 && i === 3) || (court === 2 && i === 6)
  f.face(0, 0, 0, w, h, red, BRICK, 0, 0, w / 5, h / 5)
  for (let y of [0, 4.99, 9.42, h - 0.34])
    f.box(0, 0.059, y, w + 0.043, 0.31, y ? 0.25 : 0.83, y ? ochre : slate)
  if (!court && i === 2) {
    hospice(f)
    return
  }
  if (w < 2.25) return
  const n = Math.max(1, Math.round(w / (chapel ? 5.14 : 3.16))),
    dx = w / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      span = Math.min(2.42, dx * 0.65)
    f.box(x - dx * 0.48, 0.092, 0.64, 0.16, 0.28, h - 0.75, ochre)
    for (let k = 0; k < (chapel ? 1 : 2); k++) {
      const y = k ? 5.63 : 1.32,
        height = chapel ? 7.52 : 3.16
      f.box(x, 0.11, y - 0.17, span + 0.36, 0.29, height + 0.34, ochre)
      sash(f, x, 0.27, y, span, height, 0x3e5157, ochre, chapel ? 5 : 4, chapel ? 10 : 6)
      if (chapel || (!k && court === 1))
        archHead(f, x, 0.284, y + height, span / 2, chapel ? 1.17 : 0.52, 0.186, ochre, 0x404841, 0.129, 9)
      else f.box(x, 0.17, y + 1.91, span + 0.27, 0.238, 0.132, ochre)
    }
    f.face(x, 0.08, 10.22, span * 0.49, 1.47, 0x34383c)
    for (let s of sides) f.box(x + span * 0.27 * s, 0.105, 10.07, 0.105, 0.15, 1.82, ochre)
  }
}

export function comtesse(b) {
  buildings(b, ['comtesse'], cloister, slate)
  // Salle des malades, chapel and the wings around both irregular courts.
  for (let [a, c, d, h] of [
    [[-51, -451], [-5, -421], 10, 4.7],
    [[-4, -420], [16, -458], 12, 5.15],
    [[-51, -453], [-28, -474], 9.1, 4.52],
    [[-32, -473], [13, -491], 7.9, 3.89],
    [[13, -490], [20, -488], 9.6, 3.85],
    [[21.2, -490], [17.8, -456], 10.9, 4.2],
    [[-42, -469], [24, -456], 11.96, 6.35],
  ]) {
    const g = ridge(b, a, c, 12.7, d, h, 0x767d87, SLATE)
    if (h < 6 && g.w > 20)
      for (let x = -g.w / 2 + 6; x < g.w / 2 - 3; x += 7.6)
        dormer(g.shift(0, d * 0.41), x, 12.75, 1.51, false)
  }
  ridge(b, [-14.6, -424.1], [-4, -418.5], 12.7, 8.9, 4.19, slate, SLATE)
  ridge(b, [10.2, -434.8], [19.48, -428.9], 12.7, 9.88, 4.12, slate, SLATE)
  const herb = new Frame(b, -16.4, -445, 0.54)
  for (let s of sides)
    for (let j = 0; j < 3; j++) {
      const x = s * 4.13,
        z = 3.29 * j - 3.29
      herb.box(x, z, 0.072, 6.18, 2.57, 0.24, 0xb39676)
      herb.box(x, z, 0.312, 5.95, 2.36, 0.32, 0x68773f, SOIL)
      for (let k = -2; k <= 2; k++) herb.round(x + k, z, 0.63, 0.44, 0.38 + (k % 2) * 0.09, 0x788141, 0.34, 6)
    }
  // A parallel slate cap meets the eastern gable above the service wing.
  const outer = street(b, [22.9, -432.3], [11.1, -438.4])
  outer.box(0, 0.083, 12.62, outer.w, 0.34, 0.26, ochre)
  const t = new Frame(b, -38.1, -437.62, 0.563)
  t.box(0, 0, 12.69, 5.34, 6.04, 7.2, red, BRICK)
  for (let i = 0; i < 4; i++) {
    const g = t.shift(0, 0, (i * Math.PI) / 2),
      z = i % 2 ? 2.69 : 3.04
    for (let s of sides) {
      g.box(s * 2.45, z, 12.72, 0.31, 0.21, 7.05, ochre)
      sash(g, s * 0.85, z + 0.09, 15.82, 1.23, 2.68, lead, ochre, 3, 4)
    }
  }
  for (let y of [15.13, 19.44]) t.box(0, 0, y, 5.84, 6.31, 0.42, ochre)
  t.box(0, 0, 19.86, 6.02, 6.54, 2.87, slate, SLATE, 3.22, 3.5)
  t.round(0, 0, 22.73, 1.53, 1.73, lead, 1.35, 8)
  t.round(0, 0, 24.46, 1.78, 2.82, slate, 0.14, 8)
  t.round(0, 0, 27.28, 0.13, 1.38, ochre, 0.04, 8)
  beam(t, [-0.47, 28.1, 0], [0.47, 28.1, 0], 0.082, ochre)
  travellers(new Frame(b, -27, -451.33, 0.54), 5, 3, 7, 332, 0.08, false)
}

// The new public garden north of the school replaces the bare former rectorat site.
export function lineRenaud(b) {
  const f = new Frame(b),
    random = rng(601)
  cap(
    b,
    [
      [
        [168, -369],
        [174, -352],
        [144, -338],
        [147, -331],
        [134, -321],
        [150, -292],
        [175, -297],
        [174, -299],
        [234, -323],
        [229, -357],
        [219, -375],
        [185, -370],
      ],
    ],
    0.058,
    0x7a8b44,
    SOIL,
  )
  for (let p of [
    [
      [183, -372],
      [187, -355],
      [182, -330],
      [169, -307],
      [153, -299],
      [150, -292],
    ],
    [
      [187, -355],
      [146, -338],
      [153, -319],
      [182, -330],
    ],
    [
      [169, -307],
      [228, -330],
      [233, -319],
    ],
    [
      [135, -314],
      [153, -319],
    ],
    [
      [187, -355],
      [218, -367],
    ],
  ])
    path(b, p).band(-1.34, 1.34, 0.094, 0xcdbfa9, FLAGS)
  const play = new Frame(b, 158, -314, -0.38)
  tile(play, 0, 0, 0.125, 26, 11, 0x526170, 0)
  play.round(6.68, 0, 0.127, 4.43, 0.021, 0xd49d47, 4.43, 28)
  for (let x of [-7, 0.64]) {
    play.box(x, 0, 1.71, 2.56, 2.41, 0.18, 0xc7a473)
    for (let s of sides)
      for (let t of sides) play.round(x + s * 1.13, t, 0.129, 0.091, 3.71, 0xab7c4b, 0.096, 7)
    for (let j = 0; j < 8; j++) play.box(x - 1.36, 0.04, 0.26 + j * 0.21, 0.134, 1.88, 0.079, 0xc6a46e)
    beam(play, [x, 1.88, 1.04], [x, 0.32, 4.69], 0.102, 0xa2a8a7, 1.23)
  }
  for (let i = 0; i < 13; i++)
    play.box(-5.6 + i * 0.4, 0, 1.34 + 0.01 * (i - 6) ** 2, 0.34, 1.36, 0.11, 0xc9a16f)
  for (let s of sides) beam(play, [-5.91, 2.67, s * 0.664], [-0.42, 2.67, s * 0.664], 0.074, lead)
  for (let j = 0; j < 4; j++) {
    bench(f.shift(157 + j * 5.9, -338 - j * 2.27, -0.38))
    for (let k = 0; k < 3; k++)
      tree(f, 192 + j * 6.3, -360 + k * 5.67 - j * 1.86, 4.3 + random() * 1.4, random)
  }
  for (let [x, z] of [
    [150, -302],
    [163, -328],
    [180, -347],
    [208, -331],
    [223, -341],
    [183, -316],
    [175, -360],
  ])
    tree(f, x, z, 8 + 2 * random(), random)
  f.round(164, -333, 0.106, 5.26, 0.027, 0xb5b9af, 5.26, 23, FLAGS)
  for (let j = 0; j < 8; j++)
    f.round(
      164 + 3.76 * Math.cos((j * Math.PI) / 4),
      -333 + 3.76 * Math.sin((j * Math.PI) / 4),
      0.13,
      0.062,
      1.28,
      lead,
      0.049,
      7,
    )
  travellers(play.shift(-0.32, -3), 10, 22, 2, 491, 0.151, false)
}
