import { easternPlots } from './east.js'
// Eastern approach to Lille-Europe, along the ring road and Parc des Dondaines.
import {
  Frame,
  beam,
  tint,
  rng,
  PANEL,
  ROOFLIGHT,
  CURTAIN,
  FLAGS,
  SETTS,
  SOIL,
  ROAD,
  HOTEL_GLASS,
  ZINC,
  RETAIL,
} from './geometry.js'
import { street, carriage, print } from './downtown.js'
import { path, tile, plaza } from './paving.js'
import { travellers, lamp } from './street.js'
import { bench, terrace, tree } from './promenades.js'
import { fascia } from './signs.js'

const silver = 0xabb7bd,
  alloy = 0x707d84,
  steel = 0x485464,
  glass = 0x92bace,
  ice = 0xc0e6ef,
  iron = 0x292e33,
  stone = 0xc4b9ac
const pi = Math.PI,
  sides = [-1, 1]

// The edges are wound so each local frame faces out onto the street.
function shell(b, points, base, top, col, style, detail) {
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      c = points[(i + 1) % points.length],
      g = street(b, a, c)
    const n = Math.ceil(g.w / 1.71)
    g.face(0, 0, base, g.w, top - base, col, style, 0, 0, n, Math.round((top - base) / 3.42))
    detail(g, i, n)
  }
  plaza(b, points, 0.38, top, 0xa4a4a2, ZINC)
}
function plant(f, x, z, h, n) {
  for (let i = 0; i < n; i++) {
    const t = f.shift(x + 5.2 * i, z)
    t.box(0, 0, h, 4.64, 2.46, 1.08, alloy, PANEL)
    for (let k of sides) {
      t.round(k * 1.11, 0, h + 1.08, 1, 0.22, silver, 0.95, 12)
      t.round(k * 1.11, 0, h + 1.302, 0.82, 0.07, iron, 0.83, 12)
      for (let m = -2; m <= 2; m++) t.box(k * 1.11 + 0.27 * m, 0, h + 1.372, 0.066, 1.29, 0.055, silver)
    }
  }
}

export function barriere(b) {
  const world = new Frame(b)
  const prow = [972.6, 20.9],
    west = [942.9, 123.9],
    east = [1068.7, 180.2]
  const rim = [west, east, prow]
  plaza(
    b,
    [
      [929, 125],
      [1088, 189],
      [973, 1],
    ],
    0.393,
    0.149,
    0xb2a99e,
    FLAGS,
  )
  // The podium recedes under the entrance and restaurant terrace.
  const podium = [
    [947.4, 120.4],
    [1062.3, 174.2],
    [974.2, 31.64],
  ]
  shell(b, podium, 0, 10.82, glass, CURTAIN, (g, i, n) => {
    g.box(0, 0.1, 4.86, g.w, 0.44, 0.39, iron)
    for (let j = 0; j < n; j += 2) g.box((j / n - 0.5) * g.w, 0.116, 0.17, 0.136, 0.27, 10.6, alloy)
    for (let j = 4; j < g.w - 3; j += 8.46) g.round(j - g.w / 2, 1.1, 0.146, 0.188, 10.8, silver, 0.19, 8)
    if (i !== 1) return
    for (let j = -3; j <= 3; j++) {
      print(g, RETAIL, [6, 294, 623, 543], 0.28, 4.33, j * 8.17, 8.16, 0.03)
      g.box(j * 8.17 - 4.06, 0.26, 0.25, 0.147, 0.45, 4.56, iron)
    }
    terrace(g.shift(0, 6.24), 25, 0xbe2520)
    travellers(g.shift(3, 9.2), 17, 46, 2.14, 937, 0.173, false)
  })
  plaza(b, rim, 0.38, 10.83, 0x8f9596, PANEL)
  for (let j = 0; j < 3; j++) {
    const g = street(b, rim[j], rim[(j + 1) % 3])
    g.box(0, 0, 10.71, g.w, 0.39, 0.5, alloy)
    for (let x = 2; x < g.w; x += 4.23) {
      g.box(x - g.w * 0.5, -1.08, 10.668, 0.52, 0.39, 0.063, 0xfff4bd)
      g.box(x - g.w * 0.5, -1.31, 10.73, 0.056, 2.2, 0.132, steel)
    }
  }
  // White triangular theatre roof and faceted glazed point by the station.
  const roof = [
    [948, 106],
    [1046.6, 145.4],
    [992.1, 56.7],
    [962.6, 53.1],
  ]
  shell(b, roof, 11, 22.25, silver, PANEL, (g, i) => {
    g.box(0, 0.145, 21.91, g.w, 0.496, 0.481, stone)
    if (i === 1 || i === 3) g.face(0, 0.071, 11.27, g.w, 10.59, glass, CURTAIN, 0, 0, g.w / 1.81, 4)
  })
  for (let i = 0; i < 4; i++) {
    const g = street(b, roof[i], roof[(i + 1) % 4])
    g.box(0, -0.69, 22.28, g.w, 1.26, 0.23, 0xe6e3d8)
    for (let x = 1.5; x < g.w - 1; x += 2.47) g.box(x - g.w / 2, 0.223, 11.12, 0.13, 0.31, 10.94, alloy)
  }
  const deck = street(b, [948, 106], [1046.6, 145.4])
  for (let x = -46; x < 45; x += 3.65) tile(deck, x, -4.71, 22.31, 3.55, 6.45, 0xd0d1cd, PANEL)
  plant(deck, -44, -13.5, 22.27, 10)
  const crown = [prow, [958, 69], [993.7, 83.7]]
  const rise = (x, z) => 37.6 - (z - 21) * 0.229
  for (let i = 0; i < 3; i++) {
    const a = crown[i],
      c = crown[(i + 1) % 3],
      g = street(b, a, c)
    const y = rise(...a),
      h = rise(...c),
      n = Math.ceil(g.w / 1.59)
    const upper = (u) => y + (h - y) * u
    for (let k = 0; k < n; k++) {
      const l = k / n,
        r = (k + 1) / n
      const point = (u, t) => g.p(g.w * (u - 0.5), 11 + (upper(u) - 11) * t, 0)
      b.quad(point(l, 0), point(r, 0), point(r, 1), point(l, 1), ice, CURTAIN, k, 0, 1, 7)
      g.box(g.w * (l - 0.5), 0.065, 11, 0.095, 0.21, upper(l) - 11, silver)
    }
    for (let j = 0; j <= 7; j++)
      beam(
        g,
        [-g.w / 2, 11 + ((y - 11) * j) / 7, 0.123],
        [g.w / 2, 11 + ((h - 11) * j) / 7, 0.123],
        j === 7 ? 0.36 : 0.119,
        silver,
      )
  }
  const at = ([x, z]) => world.p(x, rise(x, z), z)
  b.tri(...crown.map(at), ice, ROOFLIGHT, [0, 0], [0, 15], [10, 15])
  for (let k = 1; k <= 12; k++) {
    const end = (t) => crown[1].map((e, j) => e + (crown[2][j] - e) * t)
    beam(world, at(prow), at(end(k / 13)), 0.165, silver)
  }
  // Narrow outer mullions cross the wider hotel room bays.
  const hotel = [west, east, [1038, 148], [949.23, 104.4]]
  shell(b, hotel, 11.01, 42.84, ice, HOTEL_GLASS, (g, i, n) => {
    for (let j = 0; j <= n; j++) {
      const x = (j / n - 0.5) * g.w
      g.box(x, 0.062, 11, 0.099, 0.22, 32.54, silver)
      if (j % 2 === 0) g.box(x, 0.126, 11, 0.079, 0.188, 31.99, alloy)
    }
    for (let j = 0; j <= 9; j++) {
      const y = 11 + j * 3.535
      g.box(0, 0.086, y, g.w, 0.446, 0.23, alloy)
      g.box(0, 0.318, y + 0.193, g.w, 0.073, 0.108, 0xe3eceb)
    }
    g.box(0, 0.03, 42.81, g.w, 0.321, 0.83, silver, PANEL)
    if (i === 0) fascia(g, 'hotelB', -g.w / 2 + 23, 0.512, 37.42, 37.3, 2.63)
    if (i === 2) fascia(g, 'barriere', g.w / 2 - 20, 0.516, 37.39, 33.18, 2.64)
  })
  const side = street(b, west, east)
  plant(side, -53, -8.23, 42.85, 13)
  side.box(-10, -3.76, 42.85, 98.19, 2.94, 1.26, steel, PANEL)
  for (let i = -5; i < 7; i++) side.box(i * 6, -3.78, 44.12, 5.91, 2.69, 0.125, glass, ROOFLIGHT)
  const entry = side.shift(-53.83, -2.71)
  entry.box(0, 0, 0.16, 15.64, 6.63, 9.02, iron, CURTAIN)
  entry.box(0, 3.45, 4.55, 20.64, 6.71, 0.565, silver, PANEL)
  entry.box(0, 6.84, 4.59, 20.65, 0.078, 0.32, iron)
  for (let s of sides) {
    entry.round(4.37 * s, 3.4, 0.16, 1.92, 3.9, ice, 1.94, 18, CURTAIN)
    entry.round(4.37 * s, 3.4, 4, 2.02, 0.48, iron, 2.02, 18)
    entry.box(7.17 * s, 6.02, 0.12, 0.289, 0.339, 4.48, steel)
  }
  fascia(entry, 'hotelB', 0, 3.37, 6.23, 12.51, 1.34)
  for (let i = 0; i < 3; i++) {
    const f = entry.shift(13 + i * 3, 6.22)
    f.round(0, 0, 0.12, 0.086, 12.61, silver, 0.061, 8)
    for (let j = 0; j < 6; j++)
      f.face(
        -0.23 - j * 0.418,
        0.27 * Math.sin(j * 1.47),
        10.22,
        0.454,
        1.68,
        i === 1 ? [0x15305e, 0xfffafa, 0xc43228][Math.floor(j / 2)] : i === 2 ? 0x253c8e : 0xe8e6db,
      )
  }
  travellers(entry.shift(-1, 7.69), 17, 21, 2.97, 317, 0.16, false)
}

// Offices and housing from the two sides of the tracks and the Chaude Rivière plots.
export function easternBlocks(b) {
  for (const [id, h, outline] of easternPlots) {
    const tall = id === 40284780,
      curve = id === 17604649,
      south = id === 40268231 || id === 40268257
    const fins = curve || id === 34837517 || id === 34837520
    const col = tall
      ? 0x8295a5
      : curve
        ? 0x58697c
        : south
          ? 0xabb8b8
          : [0xe6ddd0, 0x656368, 0xc2a591, 0x967959, 0xd0cfc6][id % 5]
    const floors = Math.max(2, Math.round((h - 4.2) / 3.33)),
      dy = (h - 4.2) / floors
    shell(b, outline, 0, h, glass, CURTAIN, (f, i, n) => {
      const w = f.w,
        offset = Math.min(w * 0.12, 0.16)
      f.box(0, offset, h - 0.18, w, 0.56, 0.87, col, PANEL)
      f.box(0, 0, 4.03, w, 0.66, 0.38, steel)
      if (w < 1.42) return
      for (let j = 0; j < floors; j++) {
        const y = 4.2 + j * dy
        f.box(0, 0.073, y, w, 0.41, dy * (tall ? 0.16 : south ? 0.44 : 0.318), col, PANEL)
        if (tall) f.box(0, 0.17, y + dy * 0.91, w, 0.6, 0.12, silver)
        if (!tall && !curve && w > 9 && j % 2 === i % 2) {
          const width = w * 0.26,
            x = Math.sin(id + j * 0.19) * w * 0.34
          f.box(x, 0.135, y, width, 0.42, dy, col, PANEL)
        }
      }
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        if (fins) f.box(x, 0.378, 4.19, 0.201, 0.827, h - 3.32, curve ? 0xa57d43 : silver, PANEL)
        else if (tall) {
          f.box(x, 0.15, 4.21, 0.173, 0.53, h - 4, alloy)
          if (j % 4 === 1) f.box(x, 0.32, 4.19, 0.386, 0.32, h - 3.7, 0xadb7be, PANEL)
        } else if (j % 2 === 0)
          f.box(x, 0.124, 4.22, Math.min(w * 0.3, (w / n) * (south ? 0.51 : 0.9)), 0.35, h - 4.21, col, PANEL)
        if (j % 3 === 0) f.box(x, 0.057, 0, 0.43, 0.61, 4.09, steel)
      }
      if (w > 16) {
        const z = curve ? 1.24 : 0.9
        f.box(0, z, 3.09, 6.81, 2 * z + 0.17, 0.23, silver)
        for (let s of sides) f.box(1.94 * s, z * 1.78, 0, 0.114, 0.13, 3.14, iron)
      }
      if (w > 23 && i % 2 === 0) plant(f, -w * 0.32, -4.53, h + 0.042, Math.min(7, Math.floor(w / 8)))
      if (south || tall || curve) {
        f.box(0, 0.258, h + 0.66, w, 0.52, 0.11, alloy)
        for (let j = 0; j < n; j++) f.box((j / n - 0.5) * w, 0.221, h + 0.66, 0.043, 0.046, 0.78, silver)
        f.box(0, 0.225, h + 1.42, w, 0.068, 0.064, alloy)
      }
    })
  }
}

function road(b, points, w, y, lanes, walk) {
  const r = path(b, points),
    random = rng(Math.floor(points[0][0]))
  // The dual carriageway below the park runs underneath the surface network.
  if (walk)
    b.roads?.push({
      name: 'turin' + points[0].join(','),
      points,
      radii: [w, w + walk, ROAD],
      kerb: y + 0.016,
    })
  r.band(-w, w, y, 0x545357, ROAD)
  for (let s of sides) {
    r.band(s * w, s * (w + 0.27), y + 0.016, stone, SETTS)
    if (walk) r.band(s * (w + 0.27), s * (w + walk), y + 0.009, 0xb5aca2, FLAGS)
  }
  r.along((f, d, i) => {
    for (let x = 4; x < d - 2; x += 5.7) {
      for (let j = 1; j < lanes; j++)
        tile(f, x, ((2 * j) / lanes - 1) * w, y + 0.023, 2.46, 0.126, 0xe7e2d6, FLAGS)
      if (x > 9 && x < d - 8 && random() < 0.24) {
        const s = random() < 0.5 ? 1 : -1
        const car = f.shift(x, s * w * (lanes > 2 ? 0.71 : 0.5), s === 1 ? 0 : pi)
        carriage(
          car,
          [0x384051, 0x79554e, 0x71262a, 0xc2bfb9, 0x616872, 0x343941][Math.floor(random() * 6)],
          y,
        )
      }
    }
    if (d > 54 && walk)
      for (let j = -Math.floor(w / 0.77); j <= Math.floor(w / 0.77); j++)
        tile(f, 8, 0.74 * j, y + 0.034, 3.69, 0.364, 0xd6d7d8, FLAGS)
    for (let s of sides) {
      for (let x = 14; x < d - 6; x += 24) lamp(f, x, (w + 0.46) * s, y, 8.7)
      if (walk >= 3.6 && d > 42)
        travellers(f.shift(d / 2, s * (w + 2.28)), Math.floor(d / 17), d * 0.74, 2.21, i + 55 * s, y + 0.022)
    }
  })
}

export function dondaines(b) {
  // Boulevard de Turin, the link above the underpass and Avenue Willy Brandt.
  road(
    b,
    [
      [819, 96],
      [872, 116],
      [921, 133],
      [953, 142],
      [1003, 163],
      [1059, 185],
      [1096, 205],
      [1133, 237],
    ],
    6.66,
    0.199,
    4,
    4.1,
  )
  road(
    b,
    [
      [887, 238],
      [908, 171],
      [919, 129],
      [931, 92],
      [955, 29],
      [964, 11],
      [980, -5],
      [1021, -32],
      [1091, -82],
      [1113, -91],
      [1160, -86],
    ],
    7.74,
    0.213,
    4,
    4.39,
  )
  road(
    b,
    [
      [1002, -320],
      [987, -259],
      [1023, -201],
      [1076, -111],
      [1091, -82],
    ],
    4.53,
    0.136,
    2,
    3.1,
  )
  road(
    b,
    [
      [867, -266],
      [928, -307],
      [955, -315],
      [998, -310],
      [1074, -296],
      [1134, -303],
    ],
    5.03,
    0.172,
    2,
    3.66,
  )
  road(
    b,
    [
      [890, -332],
      [951, -234],
      [986, -179],
      [1031, -109],
      [1051, -77],
    ],
    14.43,
    0.093,
    6,
    0,
  )
  road(
    b,
    [
      [919, -249],
      [960, -273],
      [989, -255],
    ],
    4.3,
    0.209,
    2,
    3.13,
  )
  const ring = new Frame(b, 977, -137, 1.021)
  for (let x of [-52, 7, 56]) {
    ring.box(x, 0, 36.37, 25.49, 2.77, 0.386, 0x8e9498, PANEL)
    plant(ring, x - 9.35, 1.47, 36.78, 4)
  }
  const station = new Frame(b, 887, -250, 1.021)
  tile(station, 98, 0, 0.04, 199, 51, 0xaca79e, FLAGS)
  road(
    b,
    [
      [897, -226],
      [948, -142],
      [970, -110],
      [989, -77],
      [1007, -42],
    ],
    4.01,
    0.139,
    2,
    4.24,
  )
  for (let i = 0; i < 5; i++) {
    const g = station.shift(71 + 13 * i, -3)
    g.box(0, 0, 0.137, 11.46, 3.22, 0.36, 0x968d7f)
    tile(g, 0, 0, 0.517, 11.11, 2.86, 0x5d6644, SOIL)
    for (let s of sides) tree(g, s * 3.17, 0, 6.53 + i * 0.6, rng(321 + i + s))
    bench(g.shift(0, 1.89))
  }
  // The covered section of the ring road supports the pedestrian paths to the park.
  const lawn = [
    [973, 13],
    [1047, -31],
    [1095, 47],
    [1121, 91],
    [1153, 147],
    [1091, 180],
    [1064, 141],
  ]
  plaza(b, lawn, 1.042, 0.138, 0x6a783f, SOIL)
  const tracks = [
    [
      [1002, -8],
      [1043, 57],
      [1099, 143],
      [1083, 179],
    ],
    [
      [1039, -28],
      [1081, 38],
      [1119, 95],
      [1140, 134],
      [1099, 143],
    ],
    [
      [987, 35],
      [1038, 26],
      [1052, 36],
      [1074, 62],
      [1106, 75],
    ],
    [
      [1071, 160],
      [1084, 136],
      [1098, 124],
      [1121, 114],
      [1128, 90],
    ],
  ]
  for (let [i, list] of tracks.entries()) {
    const track = path(b, list),
      w = i === 0 ? 2.52 : 1.38
    // The paved Allée du Fort Sainte-Agnes crosses the park paths at 0.179 m.
    track.band(-w, w, 0.158 + i * 0.004, 0xc7bba2, FLAGS)
    for (let s of sides) track.band(s * w, s * (w + 0.18), 0.208 + i * 0.004, 0x9c9381, SETTS)
    track.along((g, d, j) => {
      if (d > 27) travellers(g.shift(d / 2, 0), 3, d * 0.73, w, j * 17 + i, 0.2, false)
      if (i < 2)
        for (let x = 11; x < d - 3; x += 25) {
          bench(g.shift(x, w + 1.1, pi))
          lamp(g, x + 3.16, w + 0.64, 0.169, 4.4)
        }
    })
  }
  const rand = rng(798)
  for (let j = 0; j < 9; j++) {
    const g = new Frame(b, 1004 + j * 8, 44 + j * 12.96, 1.02)
    tile(g, 0, 0, 0.179, 8.11, 3.48, 0x626e32, SOIL)
    if (j % 3 === 0) tree(g, 0, 0, 4.7 + rand() * 2, rand)
    else
      for (let i = -3; i <= 3; i++)
        g.box(i, 0, 0.18, 1.19, 2.31, 0.426 + rand() * 0.4, 0x7a753d, 0, 1.06, 1.57)
  }
  for (let [x, z] of [
    [1046, 1],
    [1051, 9],
    [1063, 21],
    [1073, 44],
    [1088, 66],
    [1108, 97],
    [1115, 102],
    [1124, 125],
    [1077, 95],
    [1003, 11],
    [1034, 19],
    [1071, 47],
    [1134, 91],
    [1046, -29],
    [1031, -17],
  ]) {
    b.tree(x, z, 6.5 + rand() * 5, rand)
  }
  // Plant narrow bands and curved beds along the edge of the garden.
  const border = path(b, [
    [987, 30],
    [1022, 87],
    [1052, 139],
    [1072, 169],
  ])
  border.band(-2.26, 2.26, 0.176, 0x54622f, SOIL)
  border.along((g, d) => {
    for (let x = 2; x < d; x += 2.54)
      for (let s of sides)
        g.box(
          x,
          s * 1.51,
          0.18,
          2.51,
          0.756,
          0.39 + rand() * 0.31,
          tint(0x79803d, 0.72 + rand() * 0.36),
          0,
          2.46,
          0.49,
        )
  })
  const bed = new Frame(b, 1090, 96, 0.71)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 32; i++) {
      if (i % 8 === 0) continue
      const g = bed.shift(0, 0, (pi * i) / 16)
      g.box(0, 5.22 + j * 1.58, 0.187, 1.11 + j * 0.329, 0.456, 0.67, 0x555e32, 0, 1.03 + j * 0.31, 0.399)
    }
  }
}
