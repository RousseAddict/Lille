import { Frame, FLAGS, ROAD, SETTS, SOIL, LIMESTONE, rng } from './geometry.js'
import { path, plaza, tile, lights } from './paving.js'
import { civicStreets } from './salengroMap.js'
import { bench, tree } from './promenades.js'
import { travellers, lamp } from './street.js'
import { parked } from './streetsWest.js'

const pale = 0xc6bbb0,
  lip = 0xe5daca,
  grey = 0x827972,
  red = 0x993e41,
  asphalt = 0x585859,
  iron = 0x393d42
const sides = [-1, 1]

// Keep the full width of each mouth free of edging, including the cycle
// track returns. Distances apply along the centre line, not the world axes.
function kerbs(b, road, breaks) {
  const {
    points,
    radii: [r],
  } = road
  let distance = 0
  const spans = breaks.map(([x, z, gap]) => {
    let offset = 0,
      min = Infinity,
      start = 0
    for (let i = 1; i < points.length; i++) {
      const [a, c] = points[i - 1],
        [u, v] = points[i],
        dx = u - a,
        dz = v - c,
        d = Math.hypot(dx, dz)
      const k = Math.max(0, Math.min(1, ((x - a) * dx + (z - c) * dz) / (d * d)))
      const err = Math.hypot(x - a - k * dx, z - c - k * dz)
      if (err < min) {
        start = offset + k * d
        min = err
      }
      offset += d
    }
    return [start - gap, start + gap]
  })
  path(b, points).along((f, d) => {
    let spansLeft = [[distance, distance + d]]
    for (const [a, c] of spans)
      spansLeft = spansLeft.flatMap(([u, v]) =>
        [
          [u, Math.min(v, a)],
          [Math.max(u, c), v],
        ].filter(([l, h]) => h > l),
      )
    for (const [a, c] of spansLeft) {
      const x = (a + c) / 2 - distance,
        len = c - a
      for (let s of sides) {
        tile(f, x, s * (r + 0.108), 0.265, len + 0.021, 0.216, lip, FLAGS)
        tile(f, x, s * (r - 0.131), 0.261, len + 0.021, 0.255, grey, SETTS)
        if (len > 12) {
          tile(f, x, s * (r - 0.16), 0.267, 0.686, 0.247, iron, SETTS)
          for (let i = -3; i <= 3; i++)
            tile(f, x + i * 0.09, s * (r - 0.16), 0.269, 0.036, 0.216, grey, SETTS)
        }
      }
    }
    distance += d
  })
}

function crossing(b, x, z, angle, r) {
  const f = new Frame(b, x, z, angle)
  const count = Math.floor((r - 0.12) / 0.77)
  for (let j = -count; j <= count; j++) tile(f, 0, j * 0.77, 0.282, 3.21, 0.399, 0xe7e1d4, FLAGS)
  for (let s of sides) {
    tile(f, 0, s * (r + 0.61), 0.169, 3.1, 0.55, lip, SETTS)
    for (let k = -1; k <= 1; k += 2) {
      f.round(k * 1.97, s * (r + 0.57), 0.155, 0.072, 0.791, iron, 0.054, 7)
      f.round(k * 1.97, s * (r + 0.57), 0.942, 0.058, 0.084, lip, 0.049, 7)
    }
  }
}

function streets(b) {
  const [mauroy, vollant, denain, reduit, moliere, rocroy] = civicStreets
  ;(b.roads.local ??= []).push(...civicStreets)
  const breaks = new Map([
    [
      mauroy,
      [
        [320, 397, 5.6],
        [322, 414, 5.3],
        [326, 500, 2.83],
        [337, 571, 8.15],
        [356, 685, 4.6],
        [367, 780, 4],
      ],
    ],
    [
      vollant,
      [
        [344, 840, 4.42],
        [377.5, 887, 2],
      ],
    ],
    [
      denain,
      [
        [284, 847, 5.4],
        [344, 840, 4.26],
      ],
    ],
    [
      reduit,
      [
        [450, 823, 4.49],
        [550, 794, 3],
        [639, 766, 6.5],
      ],
    ],
    [
      moliere,
      [
        [451, 982, 9],
        [450, 823, 4.66],
      ],
    ],
  ])
  for (let road of civicStreets) {
    const {
        points,
        radii: [r, w, mat],
      } = road,
      s = path(b, points)
    const main = road === mauroy || road === vollant
    const y =
      road === mauroy
        ? 0.235
        : road === vollant
          ? 0.238
          : road === denain
            ? 0.228
            : road === reduit
              ? 0.232
              : road === rocroy
                ? 0.202
                : 0.224
    s.band(-w, w, main ? 0.142 : 0.136, pale, FLAGS)
    if (main) {
      s.band(r + 0.36, r + 2.66, 0.192, red, ROAD)
      s.band(r + 2.66, r + 2.84, 0.194, lip, SETTS)
      s.band(r + 0.26, r + 0.38, 0.194, grey, SETTS)
    }
    s.band(-r, r, y, mat === ROAD ? asphalt : 0x897d70, mat)
    if (breaks.has(road)) kerbs(b, road, breaks.get(road))
  }
  // Raised tables at the Kennedy and Delory intersections carry through to
  // the retained street sections on both sides of Pierre-Mauroy.
  const world = new Frame(b)
  // A radiused granite apron, level with the traffic lane, flares into
  // Rue de Denain. The northern crossings sit on a single asphalt table.
  for (let [x, z, angle, extent, r] of [
    [320, 397, -0.12, 11, 2.42],
    [322, 414, -0.21, 10, 2.48],
    [337, 571, -0.336, 20, 3.43],
    [356, 685, -0.149, 13, 2.39],
    [344, 840, 0, 10, 2.26],
  ]) {
    const f = new Frame(b, x, z, angle)
    tile(f, -extent * 0.5, 0, 0.252, extent, 2 * r, asphalt, ROAD)
    if (z === 397 || z === 571) tile(f, extent * 0.5, 0, 0.253, extent, 2 * r, asphalt, ROAD)
    if (z !== 840) world.round(x, z, 0.221, 3.12, 0.036, asphalt, 3.12, 24, ROAD)
    else {
      for (let side of sides) {
        const curve = [
          [339.1, 840 + side * 2.22],
          [340, 840 + side * 2.52],
          [340.57, 840 + side * 3.004],
          [341.36, 840 + side * 4.3],
          [342.18, 840 + side * 4.29],
          [342.16, 840 + side * 1.85],
        ]
        plaza(b, curve, 0, 0.254, asphalt, ROAD)
      }
    }
  }
  world.round(450, 823, 0.212, 2.64, 0.032, asphalt, 2.64, 20, ROAD)
  for (let [x, z, a, r] of [
    [320.84, 406.88, 1.46, 3.08],
    [322.3, 421.7, 1.516, 3.08],
    [335.4, 560.9, 1.415, 3.08],
    [338.7, 581.4, 1.41, 3.08],
    [325.3, 575, -0.368, 3.21],
    [349.8, 567.2, -0.295, 3.12],
    [354.8, 677.4, 1.41, 3.08],
    [357.18, 692.5, 1.413, 3.08],
    [367.6, 759.6, 1.465, 3.08],
    [348.4, 820.02, 2.005, 3.08],
    [330.7, 840.25, -0.055, 2.26],
    [450, 831.1, 1.57, 2.46],
    [462, 819.9, -0.273, 2.63],
    [542, 796.42, -0.295, 2.63],
    [629.9, 768.86, -0.302, 2.63],
  ])
    crossing(b, x, z, a, r)
  // The red surface stops short of the side roads. Pairs of dashed
  // lines lead cyclists across the priority crossings.
  for (let [x, z, angle, length] of [
    [316.2, 397.5, 1.451, 5.21],
    [317.49, 415, 1.478, 5.34],
    [332.58, 572.47, 1.413, 7.29],
    [351.5, 685.67, 1.408, 5.1],
    [339.42, 840, 1.552, 4.81],
  ]) {
    const g = new Frame(b, x, z, angle)
    for (let j = 0; j < 6; j++)
      for (let s of sides) tile(g, ((j - 2.5) * length) / 6, s * 1.01, 0.274, 0.382, 0.181, lip, FLAGS)
  }
  // Contraflow cycle markings and the broad promenade to the residence.
  path(b, mauroy.points).along((f, d) => {
    if (d < 18) return
    for (let x = 9; x < d - 7; x += 18) {
      for (let s of sides) tile(f, x + s * 0.86, 4.57, 0.217, 0.49, 0.106, lip, FLAGS)
      const g = f.shift(x, 4.57)
      for (let s of sides) tile(g.shift(0, s * 0.186, s * 0.64), 0, 0, 0.218, 0.61, 0.094, lip, FLAGS)
    }
  })
  // Finish the forecourts between the edge of the footpath and the
  // actual building line, including the setbacks on Kennedy.
  for (let p of [
    [
      [278, 301],
      [323, 297],
      [337, 407],
      [298, 417],
    ],
    [
      [221, 437],
      [328, 407],
      [356, 568],
      [302, 588],
      [216, 602],
    ],
    [
      [310, 388],
      [365, 384],
      [374, 567],
      [322, 580],
    ],
    [
      [310, 545],
      [454, 495],
      [475, 550],
      [322, 599],
    ],
    [
      [297, 614],
      [343, 575],
      [374, 778],
      [338, 827],
      [288, 833],
    ],
    [
      [352, 868],
      [404, 868],
      [425, 872],
      [423, 988],
      [341, 988],
      [341, 874],
    ],
    [
      [474, 789],
      [642, 744],
      [654, 811],
      [483, 850],
    ],
  ])
    plaza(b, p, -0.21, 0.016, 0xafa597, FLAGS)
  const random = rng(2457)
  for (let [x, z, a, end] of [
    [341, 595, 1.41, 171],
    [322, 414, 1.532, 82],
    [326, 500, 1.405, 59],
  ]) {
    const f = new Frame(b, x, z, a)
    f.slab(end / 2, -9, 0.107, end, 13, pale, FLAGS)
    if (z === 595) {
      tile(f, 81, -12, 0.124, 162, 6.11, 0xa99a88, SETTS)
      for (let i = 0; i < 14; i++) {
        const t = 7 + i * 11.4
        for (let v of [-6.3, -14.7]) {
          tile(f, t, v, 0.15, 9.18, 2.78, grey, SETTS)
          tile(f, t, v, 0.16, 8.76, 2.44, 0x737548, SOIL)
          tree(f, t, v, 8.3 + random() * 5.27, random)
          if (v === -6.3 && i % 2 === 1) bench(f.shift(t + 2, -7.38, Math.PI))
        }
        if (i % 2 === 0) lamp(f, t + 5.6, -5.64, 0.161, 6.8)
      }
      travellers(f.shift(79, -10.34), 23, 141, 2.4, 305, 0.16, false)
    } else
      for (let t = 12; t < end - 9; t += 13.62) {
        tile(f, t, -4.87, 0.155, 4.23, 1.87, 0x697447, SOIL)
        tree(f, t, -4.87, 5 + random() * 2.7, random)
        lights(f, t + 3.42, -4.87)
      }
  }
  // Paved fan and planted strips in front of the two blocks on Kennedy.
  const kennedy = new Frame(b, 337, 571, -0.335)
  for (let s of sides) {
    const end = s > 0 ? 116 : 22
    tile(kennedy, s * (8 + end / 2), -10.61, 0.085, end, 13.8, 0xb6aca1, FLAGS)
    for (let j = 14; j < end + 5; j += 14.32) {
      const g = kennedy.shift(s * j, -10.25)
      tile(g, 0, 0, 0.132, 9.41, 3.74, lip, SETTS)
      tile(g, 0, 0, 0.155, 8.84, 3.22, 0x697a40, SOIL)
      tree(g, -1, 0, 6.91 + random() * 2.75, random)
      bench(g.shift(0, 2.266))
      lights(g, 4.96, 1.56)
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = 341.8 + i * 1.721,
      z = 608 + 10.21 * i
    const g = new Frame(b, x - 6.3, z, 1.41)
    if (i !== 7 && i !== 8) {
      tile(g, 0, 0, 0.148, 6.19, 1.46, grey, SETTS)
      tile(g, 0, 0, 0.156, 5.89, 1.173, 0x617439, SOIL)
      for (let k = -2; k <= 2; k++)
        g.round(k, 0, 0.17, 0.441, 0.27 + random() * 0.34, k % 2 ? 0x92964d : 0x5c6837, 0.231, 6)
      if (i % 2 === 0) lamp(g, 3.88, 0, 0.165, 6.83)
    }
  }
  // Retaining wall and stainless rail above the ramp to the modern block.
  const ramp = new Frame(b, 355.2, 778, 2.014)
  tile(ramp, -6, -0.31, 0.156, 18.46, 3.07, 0x9a9190, ROAD)
  ramp.box(-5.28, -1.62, 0.147, 18, 0.32, 0.76, grey, LIMESTONE)
  ramp.box(-5.28, -1.62, 0.906, 18, 0.431, 0.086, lip)
  for (let j = -14; j < 4; j++) ramp.box(j, -1.62, 0.988, 0.056, 0.057, 0.42, iron)
  ramp.box(-5.28, -1.62, 1.39, 18, 0.069, 0.057, iron)
  for (let j = 0; j < 15; j++) {
    const g = ramp.shift(9.4 + j * 1.69, -1.14)
    g.round(0, 0, 0.155, 0.088, 0.746, iron, 0.076, 8)
    g.round(0, 0, 0.889, 0.076, 0.074, pale, 0.082, 8)
  }
  travellers(kennedy.shift(47, -13.51), 12, 58, 1.75, 913, 0.144, false)
  const south = new Frame(b, 458, 821, -0.292)
  const colors = [0x303438, 0xa0a6a9, 0x84413e, 0x353f50, 0xd5d3cb]
  for (let i = 0; i < 29; i++) {
    if ([0, 1, 2, 13, 14, 15, 16, 24].includes(i)) continue
    const x = 3.7 + 5.83 * i
    tile(south, x, 3.86, 0.154, 5.74, 2.17, 0x8b8480, SETTS)
    if (i % 5 !== 0) parked(south.shift(x, 3.94), colors[(i * 3) % 5], 0.164)
    if (i % 4 === 1) lights(south, x, -4.1)
  }
  for (let i = 0; i < 8; i++) {
    const t = new Frame(b, 450.4, 846 + i * 10.91, Math.PI / 2)
    parked(t.shift(0, i % 2 === 0 ? 3.6 : -3.58), colors[i % 5], 0.155)
  }
}

// Borders follow the corners of the planted islands seen from the belfry.
function bed(b, points, colour, random, flowers = true) {
  plaza(b, points, -0.25, 0.12, colour, SOIL)
  const border = path(b, [...points, points[0]])
  border.band(-0.132, 0.132, 0.135, 0xd2c5ad, SETTS)
  if (!flowers) return
  const f = new Frame(b)
  let x = 0,
    z = 0
  for (let [u, v] of points) {
    x += u / points.length
    z += v / points.length
  }
  for (const [u, v] of points) {
    for (let i = 0; i < 10; i++) {
      const t = 0.24 + random() * 0.52
      f.round(
        x + (u - x) * t + random() * 2 - 1,
        z + (v - z) * t + random() * 2 - 1,
        0.118,
        0.41 + random() * 0.45,
        0.23 + random() * 0.51,
        [0x6d793e, 0x647435, 0x909755, 0x84904a, 0x976a55][i % 5],
        0.174 + random() * 0.21,
        6,
      )
    }
  }
}
function gardens(b) {
  const f = new Frame(b),
    random = rng(1893)
  plaza(
    b,
    [
      [349, 585],
      [449, 550],
      [483, 698],
      [586, 665],
      [605, 706],
      [512, 735],
      [465, 751],
      [489, 810],
      [414, 835],
      [391, 812],
      [357, 792],
      [356, 747],
      [346, 677],
    ],
    -0.25,
    0.058,
    0xb0a599,
    FLAGS,
  )
  // Recessed central lawn of the Résidence du Beffroi and its perimeter paths.
  plaza(
    b,
    [
      [370, 594],
      [438, 571],
      [464, 691],
      [393, 736],
    ],
    -0.174,
    0.076,
    0x9a9a79,
    SOIL,
  )
  for (let [outline, colour] of [
    [
      [
        [377, 598],
        [424, 582],
        [425, 595],
        [397, 606],
        [400, 616],
        [381, 620],
      ],
      0x6e834b,
    ],
    [
      [
        [382, 624],
        [400, 620],
        [402, 632],
        [432, 624],
        [437, 639],
        [415, 647],
        [389, 656],
      ],
      0x72824c,
    ],
    [
      [
        [390, 660],
        [416, 652],
        [421, 674],
        [394, 683],
      ],
      0x718a4d,
    ],
    [
      [
        [425, 652],
        [438, 646],
        [452, 682],
        [434, 688],
      ],
      0x667f41,
    ],
    [
      [
        [395, 689],
        [422, 680],
        [431, 708],
        [400, 717],
      ],
      0x627a42,
    ],
  ])
    bed(b, outline, colour, random, false)
  path(b, [
    [388, 596],
    [405, 645],
    [422, 702],
    [433, 735],
  ]).band(-1.62, 1.62, 0.141, pale, FLAGS)
  for (let i = 0; i < 7; i++) {
    const g = new Frame(b, 392 + i * 1.83, 650 + i * 10.73, 1.392)
    bench(g)
    if (i % 2) lights(g, 2, 0)
  }
  // Natural stone carpets continue right up to the threshold and belfry.
  plaza(
    b,
    [
      [374, 744],
      [426, 728],
      [444, 742],
      [466, 764],
      [482, 806],
      [447, 822],
      [400, 807],
      [374, 782],
    ],
    -0.28,
    0.088,
    0xbeb4a5,
    SETTS,
  )
  const parvis = new Frame(b, 474, 786, -0.3)
  tile(parvis, -19, 0, 0.107, 44, 14.72, 0xd0c7b5, FLAGS)
  for (let s of sides) {
    tile(parvis, -20, 7.62 * s, 0.114, 45, 0.401, 0x9d9486, SETTS)
    for (let i = 0; i < 5; i++) tile(parvis, -11 - i * 6.23, s * 3.68, 0.113, 0.132, 7.41, 0xb4a998, SETTS)
  }
  for (let [outline, colour, flowers] of [
    [
      [
        [373, 786],
        [387, 784],
        [403, 812],
        [395, 816],
        [385, 811],
        [373, 809],
        [365, 810],
      ],
      0x73904c,
      false,
    ],
    [
      [
        [393, 783],
        [412, 779],
        [426, 805],
        [421, 815],
        [409, 816],
      ],
      0x677949,
      true,
    ],
    [
      [
        [378, 750],
        [383, 746],
        [391, 745],
        [395, 771],
        [381, 774],
      ],
      0x8b8044,
      true,
    ],
    [
      [
        [398, 744],
        [410, 743],
        [417, 767],
        [403, 770],
      ],
      0x9b8c56,
      true,
    ],
    [
      [
        [421, 740],
        [433, 738],
        [441, 761],
        [428, 765],
      ],
      0x7e8646,
      true,
    ],
    [
      [
        [445, 751],
        [456, 761],
        [449, 783],
        [445, 784],
        [439, 768],
      ],
      0x817843,
      true,
    ],
    [
      [
        [448, 806],
        [467, 800],
        [468, 808],
        [454, 813],
        [443, 818],
      ],
      0x707e40,
      true,
    ],
    [
      [
        [405, 821],
        [416, 818],
        [417, 838],
        [414, 849],
        [405, 859],
        [395, 866],
        [391, 862],
        [398, 856],
        [403, 848],
        [405, 835],
      ],
      0x6c8745,
      false,
    ],
  ])
    bed(b, outline, colour, random, flowers)
  for (let [x, z, h] of [
    [386, 764, 9],
    [405, 759, 7],
    [428, 747, 7],
    [438, 754, 8],
    [450, 766, 8],
    [454, 808, 8],
    [460, 807, 10],
    [406, 793, 12],
    [418, 805, 8],
    [397, 787, 6],
    [409, 839, 7],
    [432, 687, 12],
    [409, 711, 10],
    [424, 696, 12],
    [397, 682, 8],
    [393, 665, 7],
  ])
    tree(f, x, z, h, random)
  for (let [x, z, a] of [
    [390, 791, 1.1],
    [394, 798, 1.1],
    [419, 788, 1],
    [414, 775, -0.2],
    [438, 776, 1.28],
    [393, 758, 1.29],
    [407, 825, 1.52],
    [368, 799, -1.12],
    [430, 817, -0.29],
  ]) {
    const g = f.shift(x, z, a)
    bench(g)
    lights(g, 2.86, 0.15)
  }
  // Two masonry cheeks and pedestrian rails along the underground access.
  const access = f.shift(414, 734, 1.321)
  tile(access, 15, 0, 0.131, 30, 4.6, 0x887e72, ROAD)
  for (let j = 0; j < 28; j++) tile(access, j + 0.5, 0, 0.141, 1, 4.6, 0x242424 + 0x030303 * j, ROAD)
  for (let s of sides) {
    access.box(15, 2.46 * s, 0.123, 30, 0.38, 0.569, 0x9e978a, LIMESTONE)
    access.box(15, 2.46 * s, 0.688, 30, 0.445, 0.124, lip)
    for (let j = 0; j <= 22; j++) access.box(j * 1.35, 2.46 * s, 0.787, 0.063, 0.063, 0.49, iron)
    access.box(15, 2.46 * s, 1.27, 30, 0.052, 0.059, iron)
  }
  access.box(1.52, 0, 0.14, 3.06, 5.28, 1.49, grey, LIMESTONE)
  access.shift(3.065, 0, -Math.PI / 2).face(0, 0.02, 0.134, 4.56, 1.236, 0x202327)
  for (let [x, z, a, d] of [
    [390, 779, -0.14, 32],
    [430, 796, -0.24, 24],
    [403, 734, -0.22, 29],
    [384, 812, -0.31, 12],
    [467, 718, -0.31, 33],
    [429, 826, -0.21, 21],
  ]) {
    travellers(f.shift(x, z, a), 6, d, 2.94, Math.round(x + z), 0.146, false)
  }
}
export function civicStreetscape(b) {
  gardens(b)
  streets(b)
}
