import { Frame, FLAGS, SETTS, SOIL, ROAD, BRICK, PANE, ZINC, rng, beam } from './geometry.js'
import { tile, plaza } from './paving.js'
import { street } from './downtown.js'
import { parked } from './streetsWest.js'
import { travellers } from './street.js'
import { concertPlots, ruthPlots, nordPlots } from './surveyPlots.js'
import { surveyedBuilding } from './salengroBuildings.js'
import { northCourt } from './northCourt.js'

const stone = 0xbab09c,
  iron = 0x414344,
  gravel = 0x847872
const cars = [0x334151, 0x44494c, 0x939699, 0xe1ded2, 0x4b586a, 0x912d27, 0x35343a]
export function parking(b, a, c, r) {
  const f = street(b, a, c),
    n = Math.max(1, Math.floor(f.w / 2.58)),
    step = f.w / n
  tile(f, 0, 0, 0.079, f.w, 5.16, 0x746e69, ROAD)
  for (let j = 0; j <= n; j++) {
    const x = j * step - f.w / 2
    tile(f, x, 0, 0.092, 0.089, 4.87, 0xddd5c4, FLAGS)
    if (j !== n && r() < 0.63)
      parked(
        f.shift(x + step * 0.5, 0.17 - r() * 0.36, Math.PI * (r() > 0.5 ? 0.5 : -0.5) + (r() - 0.5) * 0.08),
        cars[Math.floor(r() * cars.length)],
        0.091,
      )
  }
  tile(f, 0, -2.44, 0.093, f.w, 0.079, 0xe8e1cd, FLAGS)
}
export function garden(b, points, colour, r, trees = [], trim = true) {
  plaza(b, points, -0.46, 0.112, colour, SOIL)
  for (let i = 0; i < points.length; i++) {
    const f = street(b, points[i], points[(i + 1) % points.length])
    f.box(0, 0, 0.061, f.w + 0.068, 0.182, 0.124, stone)
    if (trim && f.w > 7) f.box(0, 0, 0.18, f.w, 0.545, 0.411, 0x5f6b33, SOIL, f.w - 0.218, 0.387)
  }
  for (const [x, z] of trees) b.tree(x, z, 5.2 + r() * 4.7, r)
}
function gardenWall(b, points, h) {
  for (let i = 1; i < points.length; i++) {
    const f = street(b, points[i - 1], points[i]),
      n = Math.ceil(f.w / 5)
    f.box(0, 0, 0.03, f.w, 0.37, h, 0x9a5237, BRICK)
    f.box(0, 0, h, 0.51 + f.w, 0.54, 0.119, stone)
    for (let j = 0; j <= n; j++) {
      const x = (j * f.w) / n - f.w / 2
      f.box(x, 0, 0.07, 0.606, 0.612, h + 0.174, 0xaf6b4b, BRICK)
      f.box(x, 0, h + 0.219, 0.72, 0.711, 0.174, stone)
    }
  }
}
export function walk(b, points, width, colour, y, material) {
  for (let i = 1; i < points.length; i++) {
    const f = street(b, points[i - 1], points[i])
    tile(f, 0, 0, y + i * 0.001, f.w + 0.245 * width, width, colour, material)
  }
}

// The Rue du Nord axis ends against a clipped garden. The path crosses
// between two smaller planted rectangles before joining the upper court.
export function saintRuth(b) {
  const r = rng(1468)
  plaza(b, northCourt, -0.462, 0.047, 0x79716b, ROAD)
  const lawn = 0x728042
  garden(
    b,
    [
      [-653.1, -1185],
      [-646.9, -1191.3],
      [-615.6, -1205.6],
      [-610, -1197.5],
      [-623.1, -1188.1],
      [-641.9, -1164.4],
    ],
    0x647236,
    r,
    [
      [-645, -1184.4],
      [-636.3, -1188.8],
      [-627.5, -1192.5],
      [-620, -1197.5],
    ],
    false,
  )
  garden(
    b,
    [
      [-641.9, -1163.1],
      [-620, -1186.3],
      [-610.6, -1195.6],
      [-596.9, -1169.4],
      [-600, -1163.8],
      [-604.4, -1160.6],
      [-627.5, -1148.1],
      [-633.1, -1149.4],
    ],
    lawn,
    r,
    [],
    false,
  )
  walk(
    b,
    [
      [-635.6, -1176.9],
      [-614.4, -1186.3],
      [-603.8, -1165],
      [-625, -1155],
      [-635.6, -1176.9],
    ],
    1.32,
    0xbaac92,
    0.119,
    FLAGS,
  )
  walk(
    b,
    [
      [-646.9, -1178.1],
      [-630, -1145],
    ],
    2.15,
    0xb5a58b,
    0.127,
    SOIL,
  )
  walk(
    b,
    [
      [-642.5, -1155.6],
      [-595.6, -1178.1],
    ],
    1.86,
    stone,
    0.134,
    SETTS,
  )
  walk(
    b,
    [
      [-630, -1198.8],
      [-609.4, -1154.4],
    ],
    1.74,
    stone,
    0.131,
    FLAGS,
  )
  const patio = new Frame(b, -622.5, -1168.8, -0.455)
  tile(patio, 0, 0, 0.145, 14.7, 14.5, 0x968177, SETTS)
  for (let s of [-1, 1]) {
    for (let x of [-4.6, 4.6]) {
      for (let j = -2; j <= 2; j++) patio.box(x, s * 6.35 + j * 0.109, 0.51, 2.15, 0.096, 0.079, 0x80593a)
      for (let v of [-0.79, 0.79]) patio.box(x + v, s * 6.35, 0.17, 0.093, 0.42, 0.36, iron)
    }
  }
  garden(
    b,
    [
      [-671.3, -1164.4],
      [-665, -1170],
      [-657.5, -1162.5],
      [-641.9, -1131.3],
      [-646.9, -1125.6],
      [-653.8, -1126.9],
    ],
    0x63723c,
    r,
    [
      [-661.3, -1161.3],
      [-656.3, -1151.3],
      [-651.9, -1141.9],
      [-648.1, -1131.9],
    ],
  )
  garden(
    b,
    [
      [-607.5, -1201.9],
      [-576.3, -1219.4],
      [-550, -1165.6],
      [-560, -1156.9],
      [-578.8, -1155.6],
      [-583.8, -1158.8],
    ],
    0x65753e,
    r,
    [
      [-598.1, -1206.9],
      [-590.6, -1210.6],
      [-581.9, -1212.5],
      [-575.6, -1165],
      [-566.9, -1161.3],
    ],
  )
  garden(
    b,
    [
      [-566.3, -1221.9],
      [-555, -1231.3],
      [-543.8, -1231.3],
      [-528.1, -1197.5],
      [-528.1, -1163.1],
      [-539.4, -1164.4],
      [-540.6, -1177.5],
    ],
    0x61703b,
    r,
    [
      [-555, -1224.4],
      [-539.4, -1211.3],
      [-533.1, -1191.3],
      [-532.5, -1171.3],
    ],
    false,
  )
  garden(
    b,
    [
      [-705, -1276.3],
      [-655, -1298.8],
      [-623.1, -1230.6],
      [-655, -1213.8],
      [-680, -1245],
    ],
    lawn,
    r,
    [
      [-691.3, -1276.3],
      [-678.1, -1282.5],
      [-666.3, -1286.9],
      [-655.6, -1273.1],
      [-659.4, -1257.5],
      [-660, -1243.1],
      [-645.6, -1231.3],
      [-636.9, -1235],
    ],
  )
  walk(
    b,
    [
      [-695, -1266.9],
      [-649.4, -1292.5],
    ],
    1.7,
    0xc4b194,
    0.222,
    SOIL,
  )
  garden(
    b,
    [
      [-716.3, -1264.4],
      [-701.3, -1275],
      [-661.9, -1206.9],
      [-684.4, -1195],
    ],
    0x637541,
    r,
    [
      [-702.5, -1256.3],
      [-691.9, -1239.4],
      [-674.4, -1213.8],
    ],
    false,
  )
  garden(
    b,
    [
      [-739.4, -1278.1],
      [-723.8, -1282.5],
      [-696.9, -1234.4],
      [-698.8, -1217.5],
      [-716.9, -1236.9],
    ],
    0x6d763d,
    r,
    [
      [-729.4, -1273.8],
      [-722.5, -1261.3],
      [-713.1, -1245.6],
    ],
  )
  garden(
    b,
    [
      [-625.6, -1301.9],
      [-573.1, -1329.4],
      [-551.9, -1281.9],
      [-595.6, -1256.9],
    ],
    lawn,
    r,
    [
      [-615, -1298.1],
      [-606.9, -1284.4],
      [-595.6, -1273.1],
      [-576.9, -1278.8],
    ],
    false,
  )
  garden(
    b,
    [
      [-814.4, -1297.5],
      [-782.5, -1307.5],
      [-737.5, -1212.5],
      [-758.1, -1201.3],
      [-791.9, -1206.9],
      [-814.4, -1220.6],
    ],
    0x686f39,
    r,
    [
      [-808.8, -1286.9],
      [-804.4, -1272.5],
      [-783.8, -1228.1],
      [-774.4, -1215.6],
      [-765.6, -1208.8],
    ],
  )
  garden(
    b,
    [
      [-781.9, -1198.1],
      [-761.3, -1204.4],
      [-728.8, -1152.5],
      [-775, -1125],
      [-800, -1158.8],
    ],
    0x657239,
    r,
    [
      [-770, -1190],
      [-760.6, -1179.4],
      [-746.3, -1156.9],
      [-763.1, -1149.4],
      [-779.4, -1164.4],
      [-785.6, -1171.9],
    ],
    false,
  )
  walk(
    b,
    [
      [-725, -1158.8],
      [-668.8, -1185.6],
      [-608.1, -1216.3],
      [-558.8, -1241.3],
      [-538.1, -1237.5],
    ],
    7.5,
    0x665e59,
    0.063,
    ROAD,
  )
  walk(
    b,
    [
      [-666.3, -1174.4],
      [-641.9, -1123.8],
      [-623.1, -1120],
      [-591.9, -1138.8],
      [-549.4, -1151.3],
    ],
    5.5,
    0x706965,
    0.065,
    ROAD,
  )
  walk(
    b,
    [
      [-748.8, -1291.9],
      [-725, -1251.9],
      [-691.3, -1188.1],
    ],
    6.8,
    0x685f59,
    0.06,
    ROAD,
  )
  walk(
    b,
    [
      [-724.4, -1155.6],
      [-744.4, -1189.4],
      [-779.4, -1246.9],
      [-818.1, -1298.8],
    ],
    5.2,
    0x665f5b,
    0.069,
    ROAD,
  )
  walk(
    b,
    [
      [-763.1, -1321.9],
      [-752.5, -1294.4],
      [-731.9, -1288.8],
      [-651.9, -1324.4],
    ],
    5.25,
    0x675e58,
    0.062,
    ROAD,
  )
  walk(
    b,
    [
      [-638.8, -1320.6],
      [-613.1, -1271.3],
      [-595.6, -1235],
    ],
    5.9,
    0x605c5b,
    0.059,
    ROAD,
  )
  walk(
    b,
    [
      [-692.5, -1176.9],
      [-716.9, -1219.4],
      [-730.6, -1241.9],
    ],
    1.93,
    stone,
    0.076,
    FLAGS,
  )
  for (const [a, c] of [
    [
      [-701.3, -1158.1],
      [-678.8, -1169.4],
    ],
    [
      [-654.4, -1211.9],
      [-625.6, -1226.9],
    ],
    [
      [-530.6, -1177.5],
      [-535, -1205],
    ],
    [
      [-556.3, -1209.4],
      [-543.1, -1180.6],
    ],
    [
      [-737.5, -1288.8],
      [-700.6, -1303.8],
    ],
    [
      [-675, -1310.6],
      [-653.1, -1320],
    ],
    [
      [-676.9, -1216.3],
      [-660.6, -1223.8],
    ],
    [
      [-748.1, -1250],
      [-738.8, -1255],
    ],
    [
      [-810.6, -1288.8],
      [-799.4, -1271.3],
    ],
    [
      [-613.8, -1272.5],
      [-604.4, -1250],
    ],
  ])
    parking(b, a, c, r)
  gardenWall(
    b,
    [
      [-652, -1121.2],
      [-630.6, -1134.4],
      [-614.4, -1124.6],
    ],
    1.93,
  )
  gardenWall(
    b,
    [
      [-600.2, -1131.4],
      [-584.4, -1139.4],
    ],
    1.91,
  )
  // Flush cobbled apron around the three sides of the garage fan.
  plaza(
    b,
    [
      [-609.4, -1091.2],
      [-608.1, -1100.6],
      [-604.1, -1107.8],
      [-596.6, -1107.4],
      [-592.9, -1104.6],
      [-587, -1083.2],
    ],
    0.071,
    0.15,
    0x938678,
    SETTS,
  )
  gardenWall(
    b,
    [
      [-518.8, -1158.8],
      [-525.6, -1203.8],
      [-538.8, -1230.6],
      [-543.8, -1237.5],
      [-528.1, -1235.6],
    ],
    1.69,
  )
  for (const [x, z] of [
    [-657.5, -1183.1],
    [-597.5, -1221.3],
    [-623.8, -1140.6],
    [-586.3, -1151.9],
    [-601.3, -1216.9],
    [-673.1, -1180],
    [-744.4, -1285.6],
    [-715.6, -1178.8],
  ]) {
    const f = new Frame(b, x, z)
    f.round(0, 0, 0.124, 0.105, 4.65, iron, 0.066, 8)
    f.round(0, 0, 4.698, 0.219, 0.42, 0xe6d6ac, 0.187, 8)
    f.round(0, 0, 5.077, 0.286, 0.177, iron, 0.038, 8)
  }
  // Splay out the end of the cobbled access, continuing both pavements
  // past the end of the road network. A low raised sett band marks the turn.
  const end = street(b, [-611, -1143], [-615.93, -1151.6])
  tile(end, 0, 0, 0.116, end.w + 0.32, 9.74, 0xb3a28c, FLAGS)
  tile(end, 0, 0, 0.147, end.w + 0.34, 4.08, 0x817468, SETTS)
  for (let s of [-1, 1]) {
    end.box(0, s * 2.16, 0.11, end.w, 0.205, 0.105, stone)
    for (let j of [-4, 0, 4]) {
      end.round(j, s * 2.57, 0.13, 0.083, 0.88, iron, 0.069, 8)
      end.round(j, s * 2.57, 0.984, 0.087, 0.084, stone, 0.07, 8)
    }
  }
  for (let j = -1; j <= 1; j++) tile(end, j * 0.46 - 3.3, 0, 0.162, 0.32, 4.05, 0xcebe9d, SETTS)
  // Flagged aprons and a second belt of trees enclose the central paths.
  for (let [a, c, offset] of [
    [[-674.3, -1157.3], [-692.9, -1146.9], 1.91],
    [[-564, -1160], [-549, -1167], 1.71],
    [[-564.2, -1160.2], [-588, -1207], -1.54],
    [[-583.1, -1131.7], [-477.6, -1149.6], 1.21],
    [[-650, -1307.5], [-625.9, -1264.6], 1.4],
    [[-635, -1316], [-602, -1255.4], -1.5],
  ]) {
    const t = street(b, a, c)
    tile(t, 0, offset * 0.54, 0.083, t.w + 0.3, Math.abs(offset) * 1.36, stone, FLAGS)
    t.box(0, offset, 0.078, t.w, 0.16, 0.074, 0xd2c4aa)
  }
  for (let [x, z] of [
    [-643, -1142],
    [-630, -1142],
    [-597, -1140],
    [-586, -1148],
    [-555, -1153],
    [-538, -1152],
    [-654, -1162],
    [-670, -1168],
    [-684, -1160],
    [-709, -1177],
  ]) {
    const t = new Frame(b, x, z, -0.491)
    tile(t, 0, 0, 0.147, 3.15, 3.2, 0x717943, SOIL)
    for (let s of [-1, 1]) {
      t.box(s * 1.532, 0, 0.076, 0.131, 3.18, 0.153, stone)
      t.box(0, s * 1.532, 0.076, 3.18, 0.131, 0.153, stone)
    }
    b.tree(x, z, 5.6 + r() * 3.68, r)
  }
  // The narrow brick return rises above the lower connecting wing.
  const high = street(b, [-646.6, -1099.2], [-630.5, -1111.3])
  for (let i = -2; i <= 2; i++) {
    const x = i * 3.78
    high.face(x, 0.07, 9.03, 1.98, 2.55, stone)
    high.face(x, 0.105, 9.22, 1.59, 2.19, 0x465461, PANE)
    high.face(x, 0.14, 9.22, 0.081, 2.19, stone)
    high.face(x, 0.157, 10.73, 1.61, 0.081, stone)
    high.box(x, 0.214, 8.975, 2.16, 0.415, 0.184, stone)
  }
  high.box(0, 0.104, 11.84, high.w + 0.2, 0.469, 0.39, stone)
  for (let plot of ruthPlots) surveyedBuilding(b, plot)
}
export function rueDuNord(b) {
  for (const plot of nordPlots) surveyedBuilding(b, plot)
  const r = rng(149)
  // Back gardens between the long tenements and the rue du Nord.
  for (const points of [
    [
      [-572.5, -1121.9],
      [-553.8, -1127.5],
      [-544.4, -1063.8],
      [-561.9, -1058.1],
    ],
    [
      [-538.1, -1131.9],
      [-521.9, -1135],
      [-510, -1073.1],
      [-526.3, -1065],
    ],
    [
      [-503.8, -1133.8],
      [-486.3, -1139.4],
      [-461.3, -1082.5],
      [-485, -1071.3],
    ],
    [
      [-623.1, -1058.8],
      [-603.1, -1101.3],
      [-583.8, -1046.9],
      [-597.5, -1045],
    ],
  ]) {
    garden(b, points, 0x788049, r, [], false)
  }
  for (let [x, z] of [
    [-560.6, -1111.3],
    [-554.4, -1096.9],
    [-549.4, -1078.8],
    [-526.3, -1120],
    [-523.1, -1108.1],
    [-513.8, -1085],
    [-494.4, -1120],
    [-488.1, -1103.1],
    [-480, -1089.4],
    [-607.5, -1060.6],
    [-600, -1051.3],
  ])
    b.tree(x, z, 4.3 + r() * 3.7, r)
  gardenWall(
    b,
    [
      [-617, -1058],
      [-597, -1049.6],
      [-591, -1050.8],
    ],
    1.73,
  )
  gardenWall(
    b,
    [
      [-625.8, -1088.7],
      [-619.06, -1102.65],
      [-619.45, -1109.87],
    ],
    1.64,
  )
  travellers(new Frame(b, -621.8, -1073.6, 2.011), 4, 21, 1.15, 223, 0.19, false)
}

// Circular roof over the old hall, the smaller roof lanterns and the
// run of north lights between the historic hall and the classroom wing.
export function concert(b) {
  for (let plot of concertPlots) surveyedBuilding(b, plot)
  const f = new Frame(b, -113.7, -565.45, -0.539)
  const zinc = 0x818f93,
    seam = 0x586970
  f.round(0, 0, 10.6, 9.82, 2.562, zinc, 9.82, 48, ZINC)
  f.round(0, 0, 13.144, 10.1, 0.324, seam, 10.1, 48)
  f.round(0, 0, 13.461, 10.1, 0.72, 0x8a9a9c, 6.376, 48, ZINC)
  f.round(0, 0, 14.165, 6.4, 0.09, zinc, 6.4, 48, ZINC)
  for (let i = 0; i < 32; i++) {
    const a = f.shift(0, 0, (i * Math.PI) / 16)
    beam(a, [0, 13.493, 10.08], [0, 14.229, 6.37], 0.052, seam, 0.048)
    beam(a, [0, 14.237, 6.37], [0, 14.258, 1.03], 0.043, seam, 0.045)
  }
  f.round(0, 0, 14.212, 1.048, 0.241, seam, 0.95, 24)
  f.round(0, 0, 14.433, 0.829, 0.197, 0xb1c2c0, 0.49, 24)
  // The long zinc vault follows the street, rising above the teaching wing.
  const arch = street(b, [-95.9, -554.6], [-66.8, -571.9]).shift(0, -5.115)
  const section = (u, t, offset = 0) =>
    arch.p(u, 14.86 + offset + 3.82 * Math.sqrt(Math.max(0, 1 - t * t)), t * (4.73 + offset))
  for (let j = -14; j < 14; j++) {
    const l = j / 14,
      u = (j + 1) / 14
    b.quad(
      section(-16.85, l),
      section(16.85, l),
      section(16.85, u),
      section(-16.85, u),
      0x86949c,
      ZINC,
      0,
      0,
      6.9,
      0.166,
    )
    for (let s of [-1, 1])
      b.tri(section(s * 16.85, l), section(s * 16.85, u), arch.p(s * 16.85, 14.76, 0), 0x78858d)
    for (let i = -10; i <= 10; i++) {
      const x = i * 1.684
      b.quad(
        section(x - 0.038, l, 0.041),
        section(x + 0.038, l, 0.041),
        section(x + 0.038, u, 0.041),
        section(x - 0.038, u, 0.041),
        0x535c61,
      )
    }
  }
  for (let t of [-1, 1]) arch.box(0, t * 4.747, 14.54, 33.81, 0.281, 0.353, 0x485053)
  const g = new Frame(b, -100.4, -588.1, -0.128)
  for (let i = -2; i <= 2; i++) {
    const a = g.shift(i * 4.18, 0)
    a.box(0, 0, 9.29, 4.11, 11.69, 0.298, seam)
    a.b.quad(
      a.p(-1.98, 9.57, -5.81),
      a.p(1.398, 10.902, -5.81),
      a.p(1.398, 10.902, 5.81),
      a.p(-1.98, 9.57, 5.81),
      0x6c5a51,
      ZINC,
      0,
      0,
      1,
      2.3,
    )
    a.b.quad(
      a.p(1.398, 10.902, -5.81),
      a.p(1.969, 9.57, -5.81),
      a.p(1.969, 9.57, 5.81),
      a.p(1.398, 10.902, 5.81),
      0xb8cccf,
    )
    for (let s of [-1, 1])
      a.b.tri(a.p(-1.99, 9.57, s * 5.81), a.p(1.4, 10.908, s * 5.81), a.p(1.98, 9.57, s * 5.81), seam)
    for (let j = -2; j <= 2; j++)
      beam(a, [1.398, 10.92, j * 2.21], [1.983, 9.59, j * 2.21], 0.062, seam, 0.052)
  }
}
