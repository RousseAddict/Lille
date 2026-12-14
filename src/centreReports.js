import { rng, Frame, PANEL, CURTAIN, LIMESTONE, SLATE, ZINC, BRICK, FLAGS, SETTS, beam } from './geometry.js'
import { street, roof, rails, dormer } from './downtown.js'
import { credit } from './quarters.js'
import { fascia } from './signs.js'
import { archHead, sash } from './stonework.js'
import { FLATS, OFFICE, STRIP } from './frontage.js'
import { tile } from './paving.js'
import { bench, tree } from './promenades.js'
import { travellers, lamp } from './street.js'
import { buildings, trim, lead, slate, bays, lobby, vents, ridge } from './reportArchitecture.js'

const sides = [-1, 1],
  stone = 0xc9b99e,
  glass = 0x445864,
  copper = 0x508479

export function morisson(b) {
  buildings(
    b,
    ['morisson'],
    (f, h, kind, court, id, i) => {
      const w = f.w
      if ([0, 2, 6, 7, 8].includes(i)) {
        credit(f, h)
        const n = Math.round(w / 4.52),
          x = ((Math.floor(n / 2) + 0.5 - n / 2) * w) / n
        archHead(f, x, 0.53, 4.29, 1.54, 1.61, 0.37, trim, lead)
        f.box(x, 0.61, 4.27, 3.59, 0.48, 0.27, stone)
        for (let s of sides) f.round(x + s * 1.78, 0.51, 0.11, 0.23, 4.17, trim, 0.2, 10)
        // Second rank of lights above the stone pilasters.
        for (let j = 1; j < n; j++) dormer(f.shift(0, -0.65), w * (j / n - 0.5), h + 1.68, 0.94)
      } else if (w < 5) {
        f.face(0, 0, 0, w, h, stone, LIMESTONE, 0, 0, w / 5, h / 5)
        for (let y of [0.32, 5, 5.56, h - 1.01, h - 0.25]) f.box(0, 0.16, y, w + 0.13, 0.54, 0.32, trim)
      } else bays(f, h, OFFICE, 0xd1c5af, id)
    },
    slate,
  )
  const g = street(b, [-164.1, 270.5], [-133.8, 291.3])
  for (let j = -2; j <= 2; j++) g.box(j * 7, -6.4, 29.51, 0.22, 1.32, 1.61, stone)
}

export function amiens(b) {
  buildings(b, ['galerie', 'amiens'], (f, h, kind, court, id, i) => {
    if (kind === 'amiens') {
      lobby(f, 3.62)
      bays(f, h, FLATS, 0xb88a6b, id, 3.62, 3)
      if (f.w > 12) roof(f, h, 8, 4, 'mansard', 3.13)
      return
    }
    const w = f.w
    // Rue de Béthune retains the continuous retail arcade from quarters.js.
    if (i === 19) {
      f.face(0, 0, 0, w, h, stone, LIMESTONE)
      return
    }
    const front = i === 4
    lobby(f, 4.39)
    bays(f, h, STRIP, front ? 0x83888a : 0xc4b9a9, id, 4.39, 4)
    if (w < 3) return
    for (let j = 0; j < 4; j++) {
      const y = 4.39 + j * 3.55
      f.box(0, 0.13, y, w, 0.54, 0.58, j % 2 ? 0xbaa99b : 0xeee8dd, PANEL)
      f.box(0, 0.3, y + 0.57, w, 0.24, 0.094, lead)
    }
    const n = Math.round(w / 4)
    for (let j = 0; j <= n; j++) {
      const x = w * (j / n - 0.5)
      f.box(x, 0.24, 4.12, j % 3 === 0 ? 0.38 : 0.095, 0.65, h - 3.98, j % 3 === 0 ? 0xbe8560 : lead)
      if (front && (j % 4 === 1 || j % 4 === 2)) {
        const u = x + w / (2 * n)
        for (let k = 0; k < 9; k++) f.face(u + (k - 4) * 0.38, 0.52, 5.02, 0.079, 13.52, 0xc18c65)
      }
    }
    if (front) {
      for (let [x, name] of [
        [-17, 'okko'],
        [11, 'wojo'],
      ]) {
        f.box(x, 0.43, 3.76, 8.22, 0.36, 1.13, lead)
        fascia(f, name, x, 0.62, 3.91, name === 'okko' ? 6.63 : 3.35, 0.81)
        f.box(x, 0.84, 3.41, 8.53, 2.03, 0.21, 0x927052)
        f.face(x, 0.2, 0.12, 6.43, 3.24, glass, CURTAIN, 0, 0, 5, 1)
      }
      f.box(w / 2 - 1.8, 0.43, 5.04, 2.22, 0.19, 0.62, 0x193254)
      fascia(f, 'amiens', w / 2 - 1.8, 0.54, 5.13, 2.06, 0.41)
    }
  })
  const f = street(b, [29.1, 331.3], [59.3, 391.1])
  // Rooftop of Le 31, stepped around the hotel, with glazed lanterns and plant decks.
  for (let [x, z, w, d, h] of [
    [0, -9.6, 59, 16.5, 2.51],
    [-2, -32, 17, 19, 1.42],
    [19, -50, 12, 24, 1.77],
    [-38, -25, 18, 15, 1.17],
  ]) {
    f.box(x, z, 18.59, w, d, h, 0x8a8884, PANEL)
    f.box(x, z, 18.59 + h, w + 0.23, d + 0.24, 0.163, 0xbdb6ab, ZINC)
    vents(f, x === 0 ? 21 : x + 1, z, 18.75 + h, Math.min(6, Math.floor(w / 4)))
  }
  for (let j = -2; j <= 2; j++) {
    f.box(-4, -9.55 + j * 2.8, 21.28, 16, 2.34, 1.14, 0x678493, CURTAIN, 15.62, 0.2)
    f.box(-4, -9.55 + j * 2.8, 22.42, 16, 0.38, 0.078, trim)
  }
  for (let [x, z, n] of [
    [-15, -64, 4],
    [-55, -36, 3],
    [10, -34, 2],
    [19, -26, 3],
    [-24, -39, 3],
  ]) {
    f.box(x, z, 18.61, n * 3 + 1, 6, 0.25, 0xafa99d, ZINC)
    for (let i = 0; i < n; i++) {
      const u = x + 3 * (i + 0.5 - n / 2)
      f.box(u, z, 18.86, 2.61, 5.64, 0.68, 0x536c77, CURTAIN, 0.37, 5.42)
      for (let k of [-2, 0, 2]) beam(f, [u - 1.26, 18.89, z + k], [u, 19.56, z + k], 0.068, trim)
    }
  }
  for (let j = -2; j <= 2; j++) {
    const x = j * 11.9
    lamp(f, x, 3.78, 0.14, 5.26)
    if (!j) continue
    f.box(x + 1.64, 3.89, 0.14, 1.61, 1.13, 0.62, 0x827f76)
    tree(f, x + 1.64, 3.89, 4.72, rng(729 + j))
  }
  travellers(f.shift(1, 2.23), 21, 58, 2.7, 411, 0.14, false)
}

export function molinel(b) {
  buildings(b, ['molinel'], (f, h, kind, court, id, i) => {
    const w = f.w
    if (id === 34400696) {
      bays(f, h, FLATS, 0xb7866c, id)
      return
    }
    lobby(f, 4.46, 0x35564e)
    bays(f, h, FLATS, 0xbb6e51, id, 4.46, 5)
    if (w < 2) return
    const n = Math.max(1, Math.round(w / 4.9))
    for (let j = 0; j < 5; j++) {
      const y = 4.46 + j * 3.11
      f.box(0, 0.165, y, w + 0.15, 0.57, 0.27, trim)
      if (w < 9) continue
      for (let k = 0; k < n; k++) {
        if ((k + 1) % 3 !== 0 && j !== 4) continue
        const width = w / n - 0.23,
          x = ((k + 0.5 - n / 2) * w) / n
        f.box(x, 0.64, y, width, 1.46, 0.149, trim)
        rails(f, x, 1.31, y + 0.15, width, 0.87)
        for (let s of sides) f.box(x + (s * width) / 2, 0.72, y + 0.21, 0.058, 1.23, 0.71, 0x80827b)
      }
    }
    if (i === 0 || i === 1 || i === 9) {
      f.box(0, 0.29, 3.41, w + 0.11, 0.64, 1.02, 0x21503e)
      if (w > 15) fascia(f, 'cityMolinel', 0, 0.633, 3.53, 9.28, 0.76)
      f.box(0, 0.55, 3.13, w, 1.39, 0.16, trim)
    }
  })
  const f = street(b, [-48.4, 562.5], [-20.2, 589])
  f.box(1, -4.74, 20, 34, 7.5, 2.04, 0xae8772, PANEL)
  for (let j = -3; j <= 3; j++) f.face(1 + 4.38 * j, -0.957, 20.28, 3.75, 1.42, glass, CURTAIN, 0, 0, 3, 1)
  f.box(1, -4.74, 22.04, 34.35, 7.84, 0.23, trim)
  vents(f, 4, -5.3, 22.27, 4)
  vents(street(b, [-27.1, 539.5], [-48.4, 557.4]), 0, -6, 20, 3)
}

// Limestone rotunda of the Hôtel des Postes, Rue Inkermann.
function rotunda(b) {
  const t = new Frame(b, -202.25, 702.42)
  t.round(0, 0, 19.47, 8.18, 3.89, stone, 7.52, 32, LIMESTONE)
  for (let y of [19.61, 22.93, 23.32]) t.round(0, 0, y, 8.31, 0.26, trim, 8.31, 32)
  const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 16,
      c = ((j + 1) * Math.PI) / 16
    const r = 8.03 * Math.cos(a),
      q = 8.03 * Math.cos(c),
      y = 23.58 + 5.64 * Math.sin(a),
      top = 23.58 + 5.64 * Math.sin(c)
    t.round(0, 0, y, r, top - y, copper, Math.max(0.04, q), 32)
    for (let k = 0; k < 16; k++)
      beam(t, at((k * Math.PI) / 8, r + 0.067, y), at((k * Math.PI) / 8, q + 0.067, top), 0.091, 0x375951)
  }
  t.round(0, 0, 29.18, 0.61, 0.31, lead, 0.41, 12)
  t.round(0, 0, 29.49, 0.132, 1.37, copper, 0.04, 9)
  for (let j = 0; j < 10; j++) {
    const g = t.shift(0, 0, (j * Math.PI) / 5)
    g.box(0, 7.85, 19.56, 2.96, 0.74, 3.85, stone)
    sash(g, 0, 8.25, 19.91, 2.02, 2.66, glass, trim)
    archHead(g, 0, 8.28, 22.57, 1.11, 0.69, 0.34, trim, glass)
    for (let s of sides) g.round(s * 1.33, 8.21, 19.68, 0.17, 3.19, trim, 0.15, 8)
  }
}

export function postes(b) {
  buildings(
    b,
    ['republique'],
    (f, h, kind, court, id, i) => {
      const w = f.w
      if (court || (i > 2 && i < 16)) {
        bays(f, h, OFFICE, 0xc4bdb0, id)
        return
      }
      f.face(0, 0, 0, w, h, stone, LIMESTONE, 0, 0, w / 5, h / 5)
      for (let y of [0, 5.64, 6.15, 10.97, 15.26, 18.57, 19.11])
        f.box(0, 0.18, y, w + 0.24, 0.78, y ? 0.29 : 0.82, y ? trim : 0x817565)
      if (w < 1.87) return
      const n = Math.max(1, Math.round(w / 4.38)),
        dx = w / n
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5 - n / 2) * dx,
          span = Math.min(2.67, dx * 0.64),
          entry = i === 24
        for (let k = 0; k < 8; k++) f.box(x, 0.049, 0.53 + k * 0.62, dx - 0.06, 0.18, 0.556, 0xb8a68d)
        sash(f, x, 0.173, entry ? 0.14 : 0.92, span, entry ? 3.78 : 3.01, glass, lead, 5, 5)
        archHead(f, x, 0.22, 3.91, span / 2, 1.12, 0.24, trim, glass, 0.25, 11)
        for (let [y, hh] of [
          [6.89, 3.59],
          [11.64, 3.15],
          [15.94, 2.08],
        ]) {
          f.box(x, 0.14, y - 0.13, span + 0.34, 0.35, hh + 0.25, trim)
          sash(f, x, 0.339, y, span, hh, glass, trim, 4, 5)
          f.box(x, 0.31, y + hh + 0.13, span + 0.66, 0.51, 0.151, trim)
          f.box(x, 0.32, y - 0.21, span + 0.51, 0.59, 0.22, stone)
          if (y < 8) rails(f, x, 0.66, y, span + 0.32, 0.72)
        }
        for (let s of sides) {
          const u = x + s * (dx * 0.5 - 0.18)
          f.round(u, 0.315, 6.32, 0.238, 8.51, trim, 0.195, 8)
          for (let y of [6.28, 6.6, 14.64, 14.91]) f.box(u, 0.33, y, 0.58, 0.55, 0.23, trim)
        }
        for (let k = -2; k <= 2; k++) f.box(x + (k * dx) / 5, 0.42, 18.84, 0.17, 0.59, 0.26, stone)
      }
      if (w >= 6.4) roof(f, h, 11.7, n, 'mansard', 4.47)
      if (i === 24) {
        f.box(0, 0.41, 5.56, w + 0.76, 0.71, 0.77, trim)
        fascia(f, 'hotelPostes', 0, 0.787, 5.74, w + 0.35, 0.36)
      }
    },
    slate,
  )
  rotunda(b)
  ridge(b, [-226, 726], [-209, 742], 19.5, 11.1, 3.57, slate, SLATE)
  vents(new Frame(b), -211, 717, 19.51, 3)
}

export function fenelon(b) {
  buildings(
    b,
    ['leleux'],
    (f, h, kind, court) => {
      const w = f.w
      f.face(0, 0, 0, w, h, 0xd6c1a2, LIMESTONE, 0, 0, w / 5, h / 5)
      for (let y of [0.15, 4.44, 8.74, 13.04, 17.35]) {
        f.box(0, 0.105, y, w + 0.062, 0.47, 0.32, 0xac614b, BRICK)
        f.box(0, 0.16, y + 0.32, w + 0.09, 0.56, 0.11, trim)
      }
      if (w < 2.35) return
      const n = Math.max(1, Math.round(w / 3.4)),
        dx = w / n
      for (let j = 0; j < n; j++) {
        const x = dx * (j + 0.5 - n / 2)
        f.box(x - dx * 0.46, 0.121, 0.33, 0.39, 0.4, h - 0.45, 0xa35644, BRICK)
        for (let k = 0; k < 4; k++) {
          const y = 0.99 + 4.31 * k
          f.box(x, 0.127, y - 0.17, dx * 0.72, 0.29, 3.21, trim)
          sash(f, x, 0.288, y, dx * 0.62, 2.88, glass, 0xc6bbab, 3, 4)
          f.box(x, 0.238, y - 0.16, dx * 0.76, 0.42, 0.16, stone)
        }
      }
      if (!court && w > 45) {
        f.box(0, 0.32, 0.11, 4.27, 0.63, 4.7, stone)
        f.face(0, 0.66, 0.14, 3.02, 4.16, 0x32393b, CURTAIN, 0, 0, 4, 3)
        for (let s of sides) beam(f, [0, 5.77, 0.78], [2.42 * s, 4.69, 0.78], 0.29, trim)
        f.box(0, 0.52, 4.39, 4.99, 0.72, 0.23, trim)
        for (let s of sides) fascia(f, 'fenelon', s * 8, 0.36, 4.42, 9.27, 0.36)
      }
      if (!court && w > 14) roof(f, h, Math.min(12.82, w * 0.52), Math.round(w / 4.1), 'mansard', 4.15)
    },
    slate,
  )
  const f = street(b, [-414.6, 600.8], [-385.6, 628.4])
  tile(f, 0, 12, 0.094, 29, 17, 0x998977, SETTS)
  for (let x of [-11, 0, 11]) {
    f.box(x, 8, 0.11, 2.66, 2.66, 0.56, stone)
    tree(f, x, 8, 8.83, rng(535 + x))
    bench(f.shift(x, 10))
  }
  travellers(f.shift(0, 15), 19, 24, 6, 314, 0.116, false)
}
