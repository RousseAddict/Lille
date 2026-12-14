import { Frame, beam, rng, ROAD, FLAGS, SETTS, BRICK, SLATE, LIMESTONE, SOIL } from './geometry.js'
import { parkStreets, parkCorridors } from './parkStreets.js'
import { neighbourhood } from './southernStreets.js'
import { south } from './routes.js'
import { graph, corners, paint } from './crossings.js'
import { path, tile } from './paving.js'
import { lamp, travellers } from './street.js'
import { carriage, balcony, dormer, street } from './downtown.js'
import { tree, bench } from './promenades.js'
import { parked, marker } from './streetsWest.js'
import { archHead, sash, segmentalCornice } from './stonework.js'
import { fascia } from './signs.js'

const stone = 0xd6c8af,
  cream = 0xebe1cd,
  lead = 0x42454a,
  iron = 0x353738,
  brick = 0x98553c,
  sides = [-1, 1],
  paintColor = 0xe3ddce,
  soil = 0x79634a

export function parkQuarter(b) {
  const links = neighbourhood.filter((s) => !s.existing)
  const victor = { name: 'victor', points: south.victor.slice(-2), radii: [6.961, 16.21, ROAD] }
  const { nodes, edges } = graph([...parkStreets, ...links, victor]),
    random = rng(701)
  // Fill the two pedestrian islands at the south gate.
  tile(new Frame(b, 333, 1422), 0, 0, 0.109, 62, 45, 0xb6aea3, FLAGS)
  tile(new Frame(b, 305, 1428), 0, 0, 0.108, 44, 37, 0xb6aea3, FLAGS)
  for (const {
    points,
    radii: [r, w],
    name,
  } of parkStreets) {
    const s = path(b, points),
      axis = name.startsWith('lebas')
    // On the park side the paving ends at the red railings.
    s.band(name === 'lebasWest' ? -7.41 : -w, name === 'lebasEast' ? 7.72 : w, 0.123, 0xb6aea3, FLAGS)
    s.band(-r, r, 0.248, 0x5e5c59, ROAD)
    if (name === 'papin') {
      // Continue the protected track from the Porte de Paris to Liberté.
      const cycle = path(b, [
        [378.01, 899],
        [381.36, 978.1],
      ])
      const start = new Frame(b, 377.5, 887, Math.atan2(3.1, 0.6))
      const end = new Frame(b, 378.01, 899, Math.atan2(106, 4.5))
      const strip = (a, c, d, e, h, colour, mat) =>
        b.quad(
          start.p(0, h, a),
          end.p(0, h, c),
          end.p(0, h, e),
          start.p(0, h, d),
          colour,
          mat,
          0,
          a,
          12,
          d - a,
        )
      strip(3.44, 4.31, 5.74, 6.61, 0.192, 0x993e41, ROAD)
      strip(5.74, 6.61, 5.92, 6.79, 0.194, stone, SETTS)
      strip(3.34, 4.19, 3.46, 4.31, 0.194, 0x827972, SETTS)
      for (const side of [-1, 1]) {
        strip(3.08 * side, 4.02 * side, 4.04 * side, 4.04 * side, 0.26, 0xb6aea3, SETTS)
        strip(3.08 * side, 4.02 * side, 3.29 * side, 4.23 * side, 0.263, stone, SETTS)
      }
      cycle.band(4.31, 6.61, 0.192, 0x993e41, ROAD)
      cycle.band(6.61, 6.79, 0.194, stone, SETTS)
      cycle.band(4.19, 4.31, 0.194, 0x827972, SETTS)
    }
    if (axis) {
      for (const z of [1049, 1098, 1147, 1196, 1245, 1294, 1343]) {
        if ((z === 1098 && name === 'lebasEast') || (z === 1294 && name === 'lebasEast')) continue
        const x = 391 + 0.022 * (z - 1190) + (name === 'lebasEast' ? 42.31 : -41.71)
        paint(b, { origin: { x, z }, r, angle: 1.55 }, 0, 0.281)
      }
    }
  }
  const colors = [0xbebdb6, 0x39475a, 0x752c29, 0x303235, 0xc8c7c3, 0x485a5e]
  for (const [a, c] of edges) {
    const { r, d, w, name, origin, angle } = a
    if (!(name in parkCorridors)) continue
    const f = new Frame(b, origin.x, origin.z, angle)
    const start = Math.min(a.cut, d / 2),
      stop = d - Math.min(c.cut, d / 2)
    const length = stop - start,
      xm = (start + stop) / 2
    const axis = name.startsWith('lebas')
    if (length < 0.28) continue
    for (const s of sides) {
      const parkSide = axis && (name === 'lebasWest' ? s < 0 : s > 0)
      const curb = s * r
      tile(f, xm, curb + s * 0.112, 0.257, length, 0.232, stone, FLAGS)
      tile(f, xm, curb - s * 0.17, 0.258, length, 0.304, 0x79746d, SETTS)
      for (let x = start + 6; x < stop - 1; x += 20.21) {
        f.box(x, curb - s * 0.26, 0.259, 0.688, 0.369, 0.02, iron)
        for (let i = -2; i <= 2; i++) tile(f, x + 0.111 * i, curb - s * 0.26, 0.284, 0.051, 0.354, 0x999385)
      }
      // There is no room for a second row of trees in the narrow median.
      if ((name === 'strasbourg' && s > 0) || (name === 'strasbourgSud' && s < 0)) continue
      if (parkSide || length < 14) continue
      const offset = name === 'papin' && s > 0 ? 2.73 : 0
      for (let x = start + 7.46; x < stop - 4; x += 25.16) {
        // Leave the steps and three entrances to Saint-Sauveur clear.
        const site = name === 'lebasEast' && origin.z === 1141 && x < 14 ? x + 14 : x
        lamp(f, site, s * (r + offset + 1.09), 0.144, 6.71)
        if (w > 7.92 && site + 6 < stop) {
          tile(f, site + 3, s * (r + offset + 1.69), 0.134, 1.92, 1.92, soil, SOIL)
          tree(f, site + 3, s * (r + offset + 1.69), 6.63 + random() * 4.26, random)
        }
      }
      if (w > 5.5 && length > 22) {
        travellers(
          f.shift(xm, s * (r + offset + 2.41)),
          Math.floor(length / 11),
          length - 15,
          0.677,
          Math.round(xm * 361),
          0.134,
          false,
        )
      }
      if ((axis || w >= 9 || name === 'guerin') && length > 23) {
        for (let x = start + 9.68; x < stop - 6.84; x += 6.38) {
          if (random() < 0.47) continue
          const k = axis ? x + r * 0.41 : x
          const g = f.shift(k, s * (r + offset + 1.32), s === 1 ? 0 : Math.PI)
          parked(g, colors[Math.floor(random() * colors.length)], 0.151)
        }
      }
    }
    if (!axis && length > 14)
      for (const arm of [a, c]) {
        if (arm.origin.arms.length > 2 && (name !== 'liberteEst' || arm === a))
          paint(b, arm, arm.cut + 2.28, 0.278)
      }
    if (r >= 3.09) {
      for (let x = start + 5.7; x < stop - 5; x += 6.32) tile(f, x, 0, 0.271, 2.3, 0.112, paintColor, FLAGS)
      if (length > 36 && random() < 0.57) carriage(f.shift(xm, 1.58), colors[Math.floor(random() * 6)], 0.249)
    }
    if (
      length > 34 &&
      [
        'arras',
        'douai',
        'strasbourg',
        'alsace',
        'belfort',
        'gosselet',
        'malus',
        'jeanBart',
        'maubeuge',
        'cambrai',
        'bichat',
        'lebasWest',
        'lebasEast',
        'bruxelles',
      ].includes(name)
    ) {
      marker(f, axis ? 'lebasBlvd' : name, stop - 4, name === 'lebasEast' ? -r - 0.68 : r + 0.68)
    }
  }
  for (const node of nodes.values()) {
    const { arms, x, z } = node
    if (arms.length < 2 || !arms.some((a) => a.name in parkCorridors)) continue
    const g = new Frame(b, x, z),
      r = Math.max(...arms.map((a) => a.r))
    g.round(0, 0, 0.189, r, 0.062, 0x605d59, r, 21, ROAD)
    for (const arm of arms)
      if (!(arm.name in parkCorridors)) {
        const reach = Math.min(arm.d, Math.max(...arms.map((a) => a.w)) + 1)
        const approach = new Frame(b, x, z, arm.angle)
        tile(approach, reach / 2, 0, 0.254, reach, 2 * arm.r, 0x605d59, arm.mat)
        if (arm.mat === ROAD && arm.d > 18 && arm.cut + 4 < reach) paint(b, arm, arm.cut + 2.1, 0.278)
      }
    corners(b, node, 0.263)
  }
  const entry = street(b, [214.5, 1213.1], [267.8, 1211.7])
  museumDoor(entry)
  for (const s of sides) {
    bench(entry.shift(s * 7, 3.09))
    for (let i = 0; i < 6; i++) {
      const x = s * (6.76 + 2.13 * i)
      entry.round(x, 4.31, 0.146, 0.061, 1.06, iron, 0.062, 7)
    }
  }
}

function museumDoor(f) {
  f.box(0, 0.51, 0.08, 8.62, 1.23, 15.26, brick, BRICK)
  f.box(0, 1.014, 0.13, 7.5, 0.669, 7.16, 0x8a8070, LIMESTONE)
  f.box(0, 1.349, 0.198, 3.31, 0.293, 5.56, 0x4a342c)
  for (const s of sides) {
    f.box(s * 2.62, 1.531, 0.137, 1.3, 0.833, 7, stone, LIMESTONE)
    f.box(s * 2.64, 1.451, 7.14, 0.977, 0.779, 7.99, cream, LIMESTONE)
    for (const y of [0.78, 5.95, 6.67, 14.19, 14.774]) f.box(s * 2.62, 1.45, y, 1.54, 1.194, 0.257, cream)
    for (let i = 0; i < 3; i++) {
      f.face(s * 0.801, 1.51, 0.696 + i * 1.38, 1.36, 1.23, 0x705346)
      f.face(s * 0.801, 1.531, 0.79 + i * 1.38, 1.13, 1.01, 0x513c32)
    }
  }
  for (let j = -1; j <= 1; j++) sash(f, j * 1.26, 1.19, 10.39, 1.04, 2.97, 0x39444c, cream, 2, 3)
  f.box(0, 1.384, 6.9, 7.79, 1.63, 0.412, cream)
  f.box(0, 1.312, 7.32, 7.51, 1.35, 2.07, stone, 0, 0.067, 1.35)
  for (const s of sides) beam(f, [s * 4.26, 7.26, 1.86], [0, 9.472, 1.86], 0.365, cream, 0.82)
  f.box(0, 1.24, 14.7, 9.76, 1.21, 0.49, cream)
  for (let i = -11; i <= 11; i++) f.box(i * 0.385, 1.79, 14.35, 0.189, 0.31, 0.358, stone)
  f.box(0, 1.58, 5.64, 4.58, 0.829, 0.681, 0x796b57)
  fascia(f, 'mhn', 0, 2.013, 5.752, 4.29, 0.434)
  for (let i = 0; i < 4; i++) f.box(0, 2.19 + i * 0.31, 0.085, 4.54, 0.713, 0.546 - 0.125 * i, stone)
}

export function parkElevation(f, id, h, top) {
  const w = f.w,
    museum = id === 34378826,
    monumental = museum || id === 3092795 || id === 34378814 || id === 34378829
  const width = monumental ? 4.08 : 3.14
  const n = Math.max(1, Math.round(w / width)),
    step = w / n,
    base = monumental ? h * 0.468 : Math.min(4.61, h * 0.423)
  const floors = monumental ? 1 : Math.max(1, Math.round((h - base) / 3.47)),
    dy = (h - base) / floors
  const c = museum ? 0xb3a48e : stone,
    ashlar = monumental || id % 5 === 1
  f.box(
    0,
    -0.14,
    0.06,
    w,
    0.79,
    h - 0.06,
    ashlar && !monumental ? cream : brick,
    ashlar && !monumental ? LIMESTONE : BRICK,
  )
  f.box(0, 0.234, 0.08, w, 0.257, monumental ? 1.21 : 0.7, c, LIMESTONE)
  for (const y of [base - 0.44, base - 0.07, h - 0.516, h - 0.19])
    f.box(0, 0.333, y, w, 0.484, 0.181, y < base ? c : cream)
  if (monumental) for (let y = 1.36; y < base - 0.45; y += 0.54) f.face(0, 0.31, y, w, 0.124, c)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * step,
      door = !monumental && j === id % n
    const span = Math.min(step * 0.633, door ? 1.51 : monumental ? 2.34 : 1.76)
    const y = door ? 0.239 : monumental ? 1.38 : 0.96,
      head = base - (monumental ? 1.94 : 1.31)
    const trim = monumental ? cream : c,
      glass = door ? 0x4a3933 : 0x47525a
    sash(f, x, 0.348, y, span, head - y, glass, door ? lead : trim, door ? 2 : 4, door ? 3 : 5)
    archHead(
      f,
      x,
      0.344,
      head,
      span / 2,
      monumental ? 1.07 : 0.431,
      0.21,
      c,
      glass,
      0.203,
      monumental ? 13 : 7,
    )
    for (const s of sides) f.box(x + s * (span / 2 + 0.116), 0.36, y, 0.221, 0.314, head - y, c)
    if (door) f.box(x, 0.476, 0.12, span + 0.394, 0.67, 0.163, stone)
    else f.box(x, 0.379, y - 0.168, span + 0.57, 0.471, 0.181, c)
    for (let i = 0; i < floors; i++) {
      const start = base + i * dy + 0.544,
        wh = dy - (monumental ? 1.871 : 1.214)
      f.face(x, 0.333, start - 0.135, span + 0.342, wh + 0.332, c)
      sash(
        f,
        x,
        0.367,
        start,
        span,
        wh,
        [0x3f4c56, 0x586267, 0x444951][(i + j + id) % 3],
        cream,
        monumental ? 4 : 3,
        monumental ? 7 : 4,
      )
      f.box(x, 0.415, start - 0.19, span + 0.54, 0.363, 0.163, cream)
      f.box(x, 0.41, start + wh, span + 0.37, 0.372, 0.183, c)
      if (!monumental && i === 0 && id % 3 === 0) balcony(f, x, start, span + 0.38, 0.874)
      if (i === floors - 1) f.box(x, 0.47, start + wh - 0.129, 0.21, 0.197, 0.396, cream, 0, 0.342, 0.232)
    }
    if (monumental) {
      f.box(x - step / 2 + 0.107, 0.365, base, 0.36, 0.449, h - base, stone, LIMESTONE)
      for (let k = 0; k < 3; k++)
        f.box(x - step / 2 + 0.111, 0.416, h - 0.752 - k * 0.13, 0.667 - 0.112 * k, 0.659, 0.124, cream)
    } else if (id % 5 === 2) segmentalCornice(f, x, 0.386, h - 0.898, 0.33, span + 0.523, 0.123, c, 0.28)
  }
  if (w > 3.31 && (top - h > 1.26 || monumental)) {
    const rise = Math.max(2.88, Math.min(top - h, 5.84)),
      d = monumental ? 11.73 : 8.6
    f.box(0, -d / 2 + 0.187, h, w + 0.16, d + 0.263, rise, 0xa3a6ad, SLATE, w - 0.37, 0.172)
    const count = Math.max(1, Math.round(w / 5.4))
    for (let i = 0; i < count; i++)
      dormer(f, ((i + 0.5 - count / 2) * w) / count, h + 0.118, 1.39, monumental)
    if (w > 6) f.box(w * 0.299, -d * 0.428, h + rise - 1.38, 0.867, 1.06, 2.48, brick, BRICK)
  }
}
