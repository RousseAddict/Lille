import { Frame, beam, rng, tint, FLAGS, SETTS, SOIL, CLAY } from './geometry.js'
import { nearbyAxes, distanceToAxis } from './perimeterStreets.js'
import { street } from './downtown.js'
import { plaza, tile, path } from './paving.js'
import { tree, bench } from './promenades.js'
import { parked } from './streetsWest.js'
import { lamp, travellers } from './street.js'
import { crosswalk } from './junctions.js'
import { fascia } from './signs.js'

const green = 0x758446,
  shade = 0x48582f,
  grit = 0xc3ad8a,
  pale = 0xd2cabb,
  stone = 0xb6aca1,
  iron = 0x41494a,
  timber = 0xa17b51,
  pi = Math.PI
const bodywork = [0x8b3834, 0x35404b, 0x4a5c68, 0x96a0ac, 0xbebbb4, 0x343e47, 0xebe8e3]
function trail(b, points, r = 1.36, y = 0.111, col = grit, kind = SOIL) {
  const route = path(b, points)
  route.band(-r, r, y, col, kind)
  for (const s of [-1, 1]) route.band(s * r, s * (r + 0.127), y + 0.004, stone, SETTS)
}

// Low foliage is modelled separately. The ground-level tree sprites
// would otherwise put the trunks of the terrace planting inside the podium.
function shrub(f, x, z, y, d, r) {
  const h = d * (0.46 + 0.24 * r())
  f.round(x, z, y, d * 0.32, h * 0.57, tint(0x6c803c, 0.76 + r() * 0.42), d * 0.54, 8, SOIL)
  f.round(x, z, y + h * 0.56, d * 0.54, h * 0.44, tint(0x798846, 0.76 + r() * 0.42), d * 0.27, 8, SOIL)
}
function board(g, sign) {
  for (const s of [-1, 1]) g.box(1.14 * s, 0, 0.11, 0.08, 0.091, 2.09, iron)
  g.box(0, 0, 1.45, 2.69, 0.149, 0.72, 0x273f48)
  fascia(g, sign, 0, 0.084, 1.55, 2.53, 0.47)
}

function square(b, r) {
  const world = new Frame(b)
  // Paved forecourt connects the glass doors to the actual bend on the street.
  plaza(
    b,
    [
      [216, -1195],
      [259, -1188],
      [282, -1179],
      [310, -1206],
      [336, -1162],
      [312, -1143],
      [245, -1103],
      [233, -1137],
    ],
    -0.54,
    0.099,
    0xbeb2a2,
    FLAGS,
  )
  plaza(
    b,
    [
      [281, -1174],
      [303, -1193],
      [329, -1171],
      [328, -1166],
      [306, -1151],
    ],
    -0.74,
    0.118,
    0xd6d1c5,
    FLAGS,
  )
  const plazaAxis = street(b, [287, -1182], [313, -1158])
  for (let j = -3; j <= 3; j++) tile(plazaAxis, 1.71, j * 3.7, 0.121, 28.8, 0.104, 0x988e83, SETTS)
  travellers(plazaAxis, 23, 31, 15, 2018, 0.148, false)
  const verge = street(b, [225, -1190], [242, -1116])
  for (let i = 0; i < 5; i++) {
    const x = 0.5 + i * 7.81
    tile(verge, x, -2.73, 0.119, 6.68, 4.62, shade, SOIL)
    tree(verge, x, -2.73, 6.3 + 2.7 * r(), r)
    if (i % 2 === 0) bench(verge.shift(x, -5.59, pi))
  }
  // A sloping meadow meets the roof of the public base. The opening
  // between the banks preserves the sightline from the crossing.
  const bank = street(b, [221, -1191.3], [283.1, -1175.8])
  for (let i = 0; i < 32; i++) {
    const at = (j, t) => {
      const q = j / 32,
        x = bank.w * (q - 0.5),
        depth = 38 - 20 * q + 3 * Math.sin(q * 8)
      return bank.p(x - t * (3.3 + 10 * q), 5.72 - 5.587 * t, depth * t - 0.02)
    }
    for (let j = 0; j < 8; j++) {
      const a = j / 8,
        c = (j + 1) / 8
      b.quad(
        at(i, a),
        at(i + 1, a),
        at(i + 1, c),
        at(i, c),
        tint(green, 0.97 + 0.056 * r()),
        SOIL,
        i * 2,
        j * 3,
        2,
        3,
      )
    }
    if (i === 0 || i === 31) {
      const j = i === 0 ? 0 : 32,
        p = at(j, 0),
        q = at(j, 1)
      b.tri(p, q, [p[0], 0.118, p[2]], 0xab9180)
    }
  }
  for (let i = 0; i < 30; i++) shrub(bank, i * 2.06 - 30, -1.08, 5.69, 1.57 + r(), r)
  for (const [x, z, a] of [
    [275, -1167, -0.82],
    [281, -1161, -0.82],
    [291, -1154, -0.82],
    [298, -1148, -0.82],
    [304, -1142, -0.82],
  ]) {
    const g = world.shift(x, z, a)
    g.box(0, 0, 0.14, 3.6, 1.45, 0.44, stone)
    for (let j = -1; j <= 1; j++) shrub(g, j, 0, 0.56, 1.17, r)
    bench(g.shift(0, 1.15))
  }
  // Pleated flags on the right side of the main doors.
  for (const i of [0, 1]) {
    const flag = world.shift(300 + i * 3.73, -1191 - i * 3.27, 0.13)
    flag.round(0, 0, 0.15, 0.115, 10.47, ash, 0.072, 10)
    const cloth = (x, y, d = 0) =>
      flag.p(x, 10.46 + y - 0.086 * x + 0.063 * Math.sin(x * 3.2), 0.19 * Math.sin(3.4 * x) + d)
    for (let j = 0; j < 24; j++) {
      const a = j * 0.114,
        c = a + 0.114
      const color = i === 0 ? [0x163566, 0xf6eee1, 0xbe3337][Math.floor(j / 8)] : 0x173f85
      b.quad(cloth(a, 0), cloth(c, 0), cloth(c, -1.82), cloth(a, -1.82), color)
    }
    if (i === 1)
      for (let j = 0; j < 12; j++) {
        const x = 1.36 + 0.541 * Math.sin((j * pi) / 6),
          y = -0.91 + 0.541 * Math.cos((j * pi) / 6)
        for (const d of [-0.017, 0.017])
          for (let k = 0; k < 5; k++) {
            const tip = (n) =>
              cloth(x + 0.079 * Math.sin(n * 0.4 * pi), y + 0.079 * Math.cos(n * 0.4 * pi), d)
            b.tri(tip(k), tip(k + 2), tip(k + 3), 0xffdb43)
          }
      }
  }
  board(world.shift(283, -1145, -0.52), 'bateliers')
  for (let i = 0; i < 4; i++) lamp(world, 318 - i * 3.61, -1172 - 8 * i, 0.1, 6.63)
  for (let i = 0; i < 7; i++) {
    const rack = world.shift(298 + 1.12 * i, -1142 - 0.67 * i, -0.55)
    for (const s of [-1, 1]) rack.round(0, s * 0.5, 0.13, 0.034, 0.84, iron, 0.035, 7)
    rack.box(0, 0, 0.94, 0.069, 1.06, 0.069, iron)
  }
}
const ash = 0xbfc1c0

function parklands(b, r) {
  const world = new Frame(b)
  // The long field west of the Palais and the fork of the gravel paths
  // towards Résidence Ramadier and the Plaine Winston Churchill.
  plaza(
    b,
    [
      [83, -1289],
      [182, -1357],
      [244, -1290],
      [190, -1241],
      [134, -1226],
      [98, -1255],
    ],
    0.22,
    0.087,
    0x758043,
    SOIL,
  )
  plaza(
    b,
    [
      [141, -1209],
      [207, -1226],
      [233, -1110],
      [174, -1066],
    ],
    -0.25,
    0.088,
    green,
    SOIL,
  )
  plaza(
    b,
    [
      [205, -1288],
      [296, -1286],
      [349, -1179],
      [306, -1145],
      [175, -1063],
      [130, -1110],
      [138, -1198],
      [177, -1200],
    ],
    -0.28,
    0.077,
    0x75834a,
    SOIL,
  )
  plaza(
    b,
    [
      [135, -1214],
      [186, -1243],
      [211, -1228],
      [222, -1197],
      [157, -1181],
    ],
    -0.26,
    0.104,
    0x938a7f,
    FLAGS,
  )
  trail(
    b,
    [
      [50, -1291],
      [95, -1275],
      [154, -1256],
      [191, -1243],
      [210, -1227],
      [173, -1217],
      [138, -1208],
      [173, -1072],
    ],
    1.82,
  )
  trail(
    b,
    [
      [191, -1243],
      [184, -1277],
      [173, -1324],
      [165, -1354],
      [155, -1391],
    ],
    1.59,
  )
  trail(
    b,
    [
      [203, -1212],
      [204, -1199],
      [199, -1180],
      [196, -1159],
      [201, -1147],
      [219, -1131],
      [233, -1111],
    ],
    2.45,
    0.112,
    0x9f9b94,
    FLAGS,
  )
  trail(
    b,
    [
      [209, -1225],
      [211, -1247],
      [223, -1270],
      [241, -1279],
      [288, -1282],
      [303, -1264],
      [317, -1199],
    ],
    1.43,
  )
  for (let i = 0; i < 10; i++) {
    const f = world.shift(163 + 4.33 * i, -1214 - 1.36 * i, 1.26)
    if (i !== 5 && i !== 3) parked(f, bodywork[(i * 3) % 7], 0.144)
  }
  for (let i = 0; i < 10; i++) {
    const x = 147 + i * 3.49,
      z = -1187 + 13.4 * i
    if (i % 2 === 1) bench(world.shift(x + 1.76, z, 1.323 + pi))
    tree(world, x - 5, z, 7.3 + 4 * r(), r)
  }
  for (const [x, z] of [
    [192, -1183],
    [220, -1115],
    [204, -1105],
    [191, -1101],
    [182, -1177],
    [213, -1128],
    [300, -1258],
    [307, -1234],
    [300, -1271],
    [231, -1278],
    [265, -1277],
    [188, -1166],
  ])
    tree(world, x, z, 7 + 3.61 * r(), r)
  board(world.shift(177, -1084, -0.54), 'churchill')
  travellers(world.shift(162, -1128, 1.31), 14, 97, 2.18, 234, 0.13, false)

  // The former Gandhi road corridor becomes a soft path through the park.
  plaza(
    b,
    [
      [174, -1066],
      [255, -1116],
      [365, -1173],
      [394, -1154],
      [382, -1120],
      [355, -1083],
      [329, -1049],
      [310, -1032],
      [290, -1018],
      [263, -984],
      [246, -1024],
    ],
    -0.56,
    0.082,
    0x758345,
    SOIL,
  )
  trail(
    b,
    [
      [262, -997],
      [263, -1014],
      [279, -1031],
      [303, -1045],
      [319, -1061],
      [328, -1088],
      [341, -1116],
      [354, -1143],
      [364, -1165],
    ],
    2.13,
    0.116,
  )
  trail(
    b,
    [
      [215, -1086],
      [236, -1061],
      [252, -1050],
      [269, -1047],
      [279, -1031],
    ],
    1.49,
    0.115,
  )
  trail(
    b,
    [
      [303, -1045],
      [284, -1066],
      [275, -1087],
      [286, -1115],
      [292, -1126],
    ],
    1.38,
    0.113,
  )
  trail(
    b,
    [
      [275, -1087],
      [297, -1102],
      [323, -1115],
      [341, -1116],
    ],
    1.36,
    0.114,
  )
  for (const [x, z] of [
    [220, -1066],
    [234, -1069],
    [243, -1081],
    [260, -1091],
    [246, -1039],
    [256, -1030],
    [269, -1056],
    [260, -1073],
    [280, -1059],
    [267, -1019],
    [283, -1083],
    [290, -1092],
    [280, -1079],
    [293, -1111],
    [313, -1122],
    [325, -1127],
    [313, -1086],
    [329, -1104],
    [301, -1056],
    [322, -1047],
    [338, -1070],
    [345, -1096],
    [365, -1125],
    [359, -1141],
    [355, -1124],
    [364, -1134],
    [350, -1105],
    [324, -1076],
    [305, -1082],
  ]) {
    tree(world, x, z, 5.3 + r() * 5.9, r)
    for (let i = 0; i < 3; i++) shrub(world, x + 4 * r() - 2, z + 4 * r() - 2, 0.087, 1 + r() * 1.78, r)
  }
  for (let i = 0; i < 5; i++) {
    const g = world.shift(241 + i * 5.74, -1069 - i * 3.27, -0.578)
    g.box(0, 0, 0.839, 2.49, 0.94, 0.091, timber)
    for (const s of [-1, 1]) {
      for (const j of [-1, 1]) beam(g, [0.84 * s, 0.12, 0.69 * j], [0.84 * s, 0.84, -0.21 * j], 0.106, iron)
      bench(g.shift(0, 0.933 * s, s > 0 ? pi : 0))
    }
  }
  const play = world.shift(312, -1072, -0.51)
  tile(play, 0, 0, 0.108, 18.2, 10.5, 0xb9925d, SOIL)
  for (let i = 0; i < 11; i++)
    play.round(i * 1.41 - 7.2, 2 * Math.sin(i * 0.63), 0.11, 0.412, 0.34 + 0.07 * (i % 4), timber, 0.39, 10)
  for (const i of [-1, 1])
    for (const s of [-1, 1]) beam(play, [i * 2.58, 0.1, s * 1.41 - 2.1], [i * 2.58, 3.1, -2.1], 0.19, timber)
  play.box(0, -2.1, 3.06, 5.64, 0.24, 0.24, timber)
  for (const i of [-1, 1]) {
    for (const s of [-1, 1]) play.box(i * 1.2 + s * 0.31, -2.1, 0.68, 0.042, 0.042, 2.39, iron)
    play.box(i * 1.2, -2.1, 0.641, 0.8, 0.38, 0.071, timber)
  }
  travellers(world.shift(292, -1060, 0.83), 7, 28, 1.4, 191, 0.13, false)
  travellers(world.shift(333, -1099, -1.12), 6, 32, 1.8, 181, 0.13, false)
  for (const [x, z, a] of [
    [281, -1107, -0.97],
    [331, -1086, 2.03],
    [340, -1111, -1.09],
    [288, -1039, -0.52],
    [253, -1053, 3.3],
    [313, -1059, 2.27],
  ])
    bench(world.shift(x, z, a))
  board(world.shift(282, -1112, pi - 0.54), 'landGandhi')
}

function crossroads(b, r) {
  const world = new Frame(b)
  // Continuous turf underneath the split carriageways. The same shared road
  // mesh cuts out all the islands, including the short slip lanes.
  const lawns = [
    [
      [320, -1323],
      [371, -1293],
      [408, -1272],
      [368, -1195],
      [342, -1244],
    ],
    [
      [366, -1309],
      [436, -1343],
      [445, -1343],
      [408, -1272],
      [320, -1323],
    ],
    [
      [146, -1408],
      [159, -1418],
      [228, -1384],
      [283, -1340],
      [340, -1262],
      [353, -1193],
      [311, -1166],
      [291, -1267],
      [230, -1264],
      [214, -1231],
      [194, -1238],
      [178, -1315],
    ],
    [
      [362, -1167],
      [409, -1270],
      [461, -1236],
      [482, -1212],
      [478, -1197],
      [458, -1185],
      [442, -1189],
      [428, -1173],
      [442, -1146],
      [428, -1118],
    ],
    [
      [282, -1338],
      [272, -1359],
      [320, -1323],
      [371, -1293],
      [342, -1244],
      [320, -1291],
    ],
    [
      [407, -1270],
      [424, -1292],
      [442, -1267],
      [470, -1230],
      [438, -1251],
    ],
  ]
  lawns.forEach((points, i) => plaza(b, points, 0.16, 0.012 + i * 0.0012, i === 2 ? 0x626b39 : green, SOIL))
  trail(
    b,
    [
      [173, -1072],
      [205, -1092],
      [234, -1111],
      [269, -1131],
      [302, -1151],
      [331, -1169],
      [345, -1178],
      [350, -1186],
      [351, -1194],
      [350, -1202],
      [333, -1238],
      [332, -1245],
      [336, -1258],
    ],
    1.26,
    0.147,
    0xa17460,
    CLAY,
  )
  trail(
    b,
    [
      [247, -1103],
      [268, -1116],
      [284, -1121],
      [310, -1137],
      [332, -1152],
      [356, -1163],
      [371, -1165],
      [400, -1129],
    ],
    1.18,
    0.146,
    0x9a735e,
    CLAY,
  )

  for (const [u, v, n] of [
    [343, -1288, 19],
    [401, -1296, 19],
    [454, -1209, 14],
    [381, -1211, 8],
    [294, -1312, 12],
    [281, -1320, 18],
    [318, -1192, 7],
    [367, -1250, 22],
    [367, -1268, 15],
    [382, -1253, 12],
    [352, -1241, 5],
    [318, -1221, 18],
    [313, -1250, 15],
    [302, -1277, 19],
    [267, -1293, 12],
    [402, -1203, 12],
    [183, -1294, 10],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = u + 22 * r() - 11,
        z = v + 24 * r() - 12
      if (!nearbyAxes(x, z).every((line) => distanceToAxis(x, z, line) > line.radius + 3.4)) continue
      if (i % 3 === 0) shrub(world, x, z, 0.086, 2.7 + r() * 2.5, r)
      else tree(world, x, z, 5.8 + 7.3 * r(), r)
    }
  }

  // Short approaches use the shared crossing pass so stripes stop at the kerbs.
  for (const [a, c, width] of [
    [[349, -1177], [355, -1184], 1.84],
    [[354, -1174], [360, -1179], 1.84],
    [[425, -1308], [417, -1293], 2.61],
    [[402, -1261], [390, -1238], 2.61],
    [[415, -1269], [438, -1255], 4.98],
    [[436, -1343], [451, -1367], 2.61],
    [[265, -1122], [281, -1132], 3.1],
  ])
    crosswalk(street(b, a, c), 0, width, 0.217)
  // Cars are aligned to individual straight sections of the two boulevards.
  for (const [a, c, side] of [
    [[188, -1401], [229, -1377], 1],
    [[259, -1355], [286, -1333], -1],
    [[304, -1313], [320, -1291], 1],
    [[320, -1291], [332, -1267], -1],
    [[330, -1272], [324, -1283], -1],
    [[384, -1172], [412, -1139], 1],
    [[427, -1122], [445, -1099], -1],
    [[471, -1228], [457, -1241], -1],
    [[438, -1255], [424, -1264], 1],
    [[394, -1282], [382, -1288], -1],
    [[341, -1308], [320, -1323], 1],
    [[320, -1323], [272, -1359], -1],
    [[272, -1359], [229, -1388], 1],
    [[265, -1122], [316, -1153], 0.67],
    [[245, -1109], [187, -1074], 0.68],
    [[389, -1236], [401, -1258], 0],
  ]) {
    const g = street(b, a, c)
    parked(g.shift(0, side * 2.07), bodywork[Math.floor(r() * bodywork.length)], 0.191)
    if (g.w > 28)
      parked(g.shift(-g.w * 0.32, side * 2.07), bodywork[Math.floor(r() * bodywork.length)], 0.191)
  }
  for (const [x, z] of [
    [338, -1281],
    [326, -1295],
    [299, -1328],
    [278, -1346],
    [251, -1365],
    [355, -1234],
    [347, -1214],
    [377, -1193],
    [401, -1245],
    [416, -1279],
    [375, -1284],
    [330, -1176],
    [401, -1163],
    [423, -1140],
    [293, -1131],
    [259, -1111],
    [223, -1088],
  ])
    lamp(world, x, z, 0.12, 8.16)
  for (const [x, z, angle] of [
    [362, -1189, 2.55],
    [369, -1205, -0.54],
    [373, -1284, -2.59],
    [405, -1282, 0.52],
    [400, -1270, 2.05],
    [333, -1158, -2.12],
  ]) {
    const g = world.shift(x, z, angle)
    g.round(0, 0, 0.14, 0.094, 3.98, iron, 0.079, 9)
    g.box(0, 0, 3, 0.47, 0.28, 1.24, 0x242929)
    for (let j = 0; j < 3; j++) {
      g.face(0, 0.145, 3.12 + j * 0.355, 0.194, 0.191, [0x75bdb0, 0x5c4833, 0x76362c][j])
      g.box(0, 0.219, 3.33 + j * 0.355, 0.25, 0.21, 0.037, iron)
    }
  }
}

export function bateliers(b) {
  const r = rng(2026)
  crossroads(b, r)
  parklands(b, r)
  square(b, r)
}
