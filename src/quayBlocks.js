import { Frame, LIMESTONE, PANE, SIDINGS, BRICK, ROAD, FLAGS, rng, tint } from './geometry.js'
import { street } from './downtown.js'
import { sash } from './stonework.js'
import { plaza, tile, path } from './paving.js'
import { parking } from './northQuarter.js'
import { tree } from './promenades.js'
import { portPlots, dorezPlots } from './quayPlots.js'
import { surveyedBuilding } from './salengroBuildings.js'

const ivory = 0xe2ddcf,
  chalk = 0xcac5b6,
  iron = 0x40474d,
  slate = 0x515a60,
  lead = 0x848888
const panes = [0x394550, 0x485e68, 0x536c7a, 0x596368, 0x4a515c]
const sides = [-1, 1]

function loadingBay(f, x, w, h, i) {
  const shutter = i % 4 !== 2
  f.face(x, 0.091, 0.291, w + 0.55, h + 0.4, iron)
  f.face(x, 0.116, 0.41, w, h, shutter ? 0x9f9f99 : 0x292a2d)
  if (shutter) {
    for (let k = 1; k < h / 0.26; k++) f.face(x, 0.141, 0.4 + k * 0.26, w, 0.035, slate)
    for (let k = -1; k <= 1; k++) f.face(x + k * w * 0.258, 0.149, 2.11, w * 0.195, 0.353, iron, PANE)
  }
  for (const side of sides) {
    f.box(x + side * (w / 2 + 0.07), 0.18, 0.19, 0.206, 0.394, h + 0.35, slate)
    f.box(x + side * w * 0.373, 0.283, 0.342, 0.254, 0.308, 0.62, iron)
    const u = x + side * (w * 0.5 + 0.355)
    f.round(u, 0.711, 0.086, 0.075, 1.1, 0xdaa73a, 0.073, 6)
    f.round(u, 0.711, 0.851, 0.079, 0.156, iron, 0.079, 6)
  }
  f.box(x, 0.589, h + 0.446, w + 1.14, 1.33, 0.16, lead)
  f.box(x, 1.257, h + 0.407, w + 1.21, 0.119, 0.217, ivory)
}

function warehouse(f, id, h) {
  const workshop = h < 6,
    w = f.w
  const bays = Math.max(1, Math.round(w / (workshop ? 5 : 7.4))),
    dx = w / bays
  const pale = id === 34394667 || id === 40268087
  const metal = workshop ? 0x8f8272 : pale ? 0xacaeaa : 0x837f79
  f.face(0, 0.019, 0.12, w, h - 0.12, metal, SIDINGS, 0, 0, w / 4, h / 5)
  f.face(0, 0.043, 0.093, w, workshop ? 0.44 : 1.06, 0x777069, LIMESTONE, 0, 0, w / 4, 0.22)
  f.box(0, 0.068, h - 0.227, w, 0.194, 0.481, iron)
  f.box(0, 0.069, h + 0.254, w + 0.12, 0.298, 0.071, ivory)
  const docks = workshop || id === 40268087 || id === 34394667 || (id === 34395587 && f.z > 532)
  const band = h - (workshop ? 1.23 : h * 0.277)
  for (let i = 0; i < bays; i++) {
    const x = dx * (i + 0.5 - bays / 2)
    f.box(x - dx * 0.5, 0.062, 0.111, 0.169, 0.174, h - 0.302, pale ? lead : chalk)
    if (dx < 3) continue
    const opening = workshop ? 0.69 : 1.531
    f.face(x, 0.073, band - 0.134, dx - 0.41, opening + 0.276, iron)
    sash(f, x, 0.096, band, dx - 0.56, opening, panes[(i + id) % 5], lead, workshop ? 4 : 6, 2)
    f.box(x, 0.128, band - 0.147, dx - 0.235, 0.287, 0.108, ivory)
    if (docks && dx > 4.5 && i % 5 !== 4)
      loadingBay(f, x, Math.min(3.81, dx - 1.38), workshop ? 2.65 : 3.914, i)
    else if (!workshop) {
      const y = 2.34
      if (i % 6 === 1) {
        f.face(x, 0.078, 0.115, 1.635, 2.76, iron)
        f.face(x, 0.102, 0.145, 1.42, 2.59, 0x5c7173)
        f.box(x + 0.513, 0.138, 1.068, 0.187, 0.082, 0.058, ivory)
      } else if (id !== 34394667) {
        sash(f, x, 0.102, y, dx - 0.92, 1.561, panes[(i + 2) % 5], iron, 5, 2)
        f.box(x, 0.121, y - 0.106, dx - 0.79, 0.31, 0.102, chalk)
      }
    }
  }
}

// Glazed corner and the return along the quai, with deep white frames
// outside the dark infill. The recessed strips run around the stair cores.
function apartments(f, id, h) {
  const tower = h > 30,
    canal = id === 19712681,
    riser = id === 40267823
  const floors = tower ? 11 : 4,
    w = f.w
  const n = Math.max(1, Math.round(w / (tower ? 3.18 : 3.54))),
    dx = w / n,
    dy = (h - 0.41) / floors
  const col = tower ? (riser ? 0xaaa59a : 0xd2cfc2) : canal ? 0x8a5343 : 0xaea79b
  f.face(0, 0.016, 0.14, w, h - 0.17, col, canal ? BRICK : LIMESTONE, 0, 0, w / 4, h / 4)
  f.box(0, 0.061, h - 0.197, w + 0.033, 0.264, 0.427, ivory)
  f.box(0, 0.11, h + 0.216, w + 0.118, 0.342, 0.071, iron)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx
    const bay = dx > 2.61 && (canal ? j === 0 || j === n - 1 : !riser && n >= 4 && j % 4 === 1)
    const trim = canal ? iron : ivory
    const width = dx * (bay ? 0.895 : riser ? 0.48 : tower ? 0.654 : 0.69)
    if (bay || riser) f.face(x, 0.039, 0.217, dx - 0.162, h - 0.453, slate, SIDINGS, 0, 0, 1, h / 3)
    if (tower || canal) f.box(x - dx / 2 + 0.067, 0.104, 0.213, 0.141, 0.242, h - 0.36, ivory)
    for (let level = 0; level < floors; level++) {
      const lobby = !level && (j === Math.floor(n / 2) || (canal && j % 2 === 0))
      const y = 0.211 + level * dy
      const sill = lobby ? 0.086 : bay ? 0.243 : 0.785
      const top = dy - 0.41
      const glass = panes[(level * 7 + j + id) % 5]
      f.face(x, 0.082, y + sill - 0.049, width + 0.144, top - sill + 0.144, iron)
      sash(f, x, 0.124, y + sill, width, top - sill, glass, trim, dx > 2.67 ? 3 : 2, tower && !lobby ? 1 : 2)
      f.box(x, 0.146, y + sill - 0.103, width + 0.189, 0.252, 0.106, chalk)
      if (lobby) {
        f.box(x, 0.691, y + top + 0.04, width + 0.441, 1.483, 0.123, iron)
        for (const s of sides) f.box(x + s * 0.164, 0.215, y + 0.903, 0.038, 0.093, 0.638, ivory)
      } else if (bay && level) {
        const reach = canal ? 1.04 : 0.768
        f.box(x, reach * 0.53, y, dx - 0.071, reach + 0.213, 0.151, ivory)
        f.face(x, reach, y + 0.172, dx - 0.21, 0.687, tower ? 0x778588 : 0x535d61, canal ? PANE : SIDINGS)
        f.box(x, reach, y + 0.932, dx - 0.144, 0.083, 0.061, iron)
        for (const s of sides) {
          const a = x + s * (dx * 0.5 - 0.096)
          f.box(a, reach * 0.55, y + 0.916, 0.065, reach, 0.062, iron)
          f.box(a, reach, y + 0.15, 0.065, 0.069, 0.844, iron)
        }
      } else if (tower && level) f.face(x, 0.06, y - 0.13, dx - 0.21, 0.214, lead)
    }
  }
  if (!tower) for (let i = 1; i < floors; i++) f.box(0, 0.146, i * dy + 0.089, w + 0.02, 0.264, 0.135, chalk)
}

function office(f, id, h) {
  const shop = id === 34367214
  const w = f.w,
    n = Math.max(1, Math.round(w / 2.21)),
    dx = w / n
  const levels = shop ? 1 : Math.round(h / 3.82),
    dy = (h - 0.35) / levels
  f.face(0, 0.034, 0.079, w, h - 0.08, shop ? 0x994f3c : iron, shop ? BRICK : SIDINGS, 0, 0, w / 4, h / 4)
  for (let i = 0; i < levels; i++) {
    const y = 0.236 + dy * i
    f.box(0, 0.114, y, w, 0.276, 0.203, lead)
    f.box(0, 0.131, y + dy - 0.328, w + 0.095, 0.272, 0.304, ivory)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5 - n / 2) * dx
      const entrance = i === 0 && j === Math.floor(n / 2)
      const low = entrance ? 0.082 : shop ? 0.572 : 0.81
      const high = shop ? 3.686 : dy - 0.589
      sash(f, x, 0.097, y + low, dx - 0.124, high - low, panes[(j + id + i) % 5], iron, 2, shop ? 3 : 2)
      f.box(x - dx / 2, 0.194, y + 0.127, 0.094, 0.312, dy - 0.348, shop ? chalk : lead)
      if (shop) {
        f.box(x, 0.492, 4.028, dx, 1.046, 0.29, iron)
        f.face(x, 0.128, 4.57, dx - 0.12, 1.047, j % 5 ? 0x434846 : 0x8d4130)
      }
      if (entrance) f.box(x, 0.658, y + high + 0.046, dx + 0.551, 1.461, 0.138, slate)
    }
  }
  f.box(0, 0.08, h - 0.136, w + 0.06, 0.316, 0.328, slate)
}

export function quayFront(f, id, h, style) {
  if (style === 'entrepot' || id === 34394496) warehouse(f, id, h)
  else if ([34367209, 34367208, 40267823, 34367201, 19712681].includes(id)) apartments(f, id, h)
  else if ([34394665, 34394664, 34367214].includes(id)) office(f, id, h)
  else return false
  return true
}

// The principal hall has eleven transverse strips of roof lights.
// Leave the narrow service aisles and expansion joints between them.
function sheds(f, x, z, y, n, m, dx, dz, length) {
  for (let i = 0; i < n; i++) {
    const u = x + dx * i
    f.box(u - dx * 0.41, z + (dz * (m - 1)) / 2, y + 0.018, 0.116, dz * m, 0.12, iron)
    for (let j = 0; j < m; j++) {
      const v = z + dz * j
      f.box(u, v, y + 0.022, 1.462, length, 0.174, lead)
      f.box(u, v, y + 0.19, 1.307, length - 0.142, 0.244, 0xc9d2d1, 0, 1.076, length - 0.324)
      for (let side of sides) f.box(u + side * 0.651, v, y + 0.203, 0.069, length, 0.104, ivory)
      for (let k = -1; k <= 1; k++) f.box(u, v + length * k * 0.234, y + 0.427, 1.182, 0.078, 0.035, slate)
    }
  }
}

function plant(f, x, z, h) {
  f.box(x, z, h + 0.018, 2.35, 1.528, 0.158, iron)
  f.box(x, z, h + 0.163, 2.073, 1.317, 0.931, 0xb1b3ad)
  for (const side of sides) {
    f.round(x + side * 0.5, z, h + 1.096, 0.425, 0.075, iron, 0.421, 10)
    f.round(x + side * 0.5, z, h + 1.168, 0.122, 0.041, lead, 0.122, 8)
    for (let j = 0; j < 3; j++) f.box(x, z + side * 0.675, h + 0.364 + j * 0.178, 1.738, 0.061, 0.052, slate)
  }
}

function trailer(f, col) {
  f.box(0, 0, 0.846, 11.62, 2.15, 0.281, iron)
  f.box(0, 0, 1.125, 11.94, 2.491, 2.652, col)
  f.box(0, 0, 3.777, 12, 2.545, 0.115, ivory)
  for (const s of sides) {
    f.box(0, s * 1.237, 1.142, 11.893, 0.064, 0.145, slate)
    f.box(-3.94, s * 0.967, 0.087, 0.118, 0.116, 0.814, iron)
    for (const x of [3.31, 4.36]) f.box(x, s * 1.013, 0.082, 0.841, 0.45, 0.89, 0x322e2d)
    f.box(6, s * 0.619, 1.169, 0.061, 1.128, 2.496, chalk)
    f.box(6.051, s * 0.31, 1.214, 0.066, 0.041, 2.359, lead)
  }
}

function portYards(b) {
  const r = rng(744)
  // Cross-dock and apron against the north end of the hall.
  const apron = street(b, [-2041, 510], [-2008, 465])
  tile(apron, 0, 0, 0.056, 51, 25, 0x918982, ROAD)
  for (let i = -6; i <= 6; i++) {
    const x = i * 3.721
    tile(apron, x, 0, 0.069, 0.089, 18.42, ivory, FLAGS)
    if (i < 6 && r() < 0.71)
      trailer(
        apron.shift(x + 1.864, 1.05 + r() * 0.791, Math.PI / 2),
        i === 1 ? 0xa04a32 : i === -3 ? 0x45667e : chalk,
      )
  }
  const yard = [
    [-2143, 658],
    [-2086, 697],
    [-2059, 725],
    [-2077, 746],
    [-2158, 681],
  ]
  plaza(b, yard, 0.623, 0.052, 0x938477, ROAD)
  const fence = street(b, [-2152, 678], [-2080, 731])
  for (let x = -42; x <= 42; x += 3.5) fence.box(x, 0, 0.051, 0.128, 0.097, 1.741, iron)
  for (let y of [0.396, 1.716]) fence.box(0, 0, y, 84, 0.082, 0.081, slate)
  const pallets = street(b, [-2140, 670], [-2121, 683])
  for (let j = -2; j <= 2; j++)
    for (let i = 0; i < 7; i++) {
      if (r() > 0.74) continue
      const y = 0.31 + Math.floor(r() * 3) * 0.43
      const x = 3.211 * j,
        z = 1.432 * i
      pallets.box(x, z, 0.079, 2.958, 1.139, y, tint(0x977458, 0.841 + r() * 0.39))
      for (const s of sides) pallets.box(x + s, z, y + 0.072, 0.126, 1.137, 0.022, iron)
    }
  // Office entrance, access from 5e Rue and the landscaped strip
  // separating the lower quays from the rising bridge.
  plaza(
    b,
    [
      [-2112, 629],
      [-2032, 686],
      [-2015, 704],
      [-2034, 722],
      [-2083, 688],
      [-2121, 644],
    ],
    0.619,
    0.062,
    0x817870,
    ROAD,
  )
  parking(b, [-2103, 641], [-2080, 658], r)
  parking(b, [-2098, 650], [-2087, 658], r)
  parking(b, [-2018, 644], [-1975, 584], r)
  parking(b, [-2013, 647], [-1970, 587], r)
  for (const [x, z] of [
    [-2115, 641],
    [-2091, 666],
    [-2079, 680],
    [-2066, 689],
    [-2058, 698],
    [-2046, 704],
    [-2039, 705],
    [-2039, 694],
    [-2127, 667],
    [-2116, 679],
    [-2108, 685],
    [-2094, 697],
    [-2086, 706],
    [-2082, 719],
    [-2074, 716],
    [-2069, 727],
  ]) {
    tree(new Frame(b, x, z), 0, 0, 5.95 + 2.34 * r(), r)
  }
  path(b, [
    [-2101, 657],
    [-2090, 664],
    [-2082, 673],
    [-2072, 680],
    [-2050, 699],
    [-2036, 708],
  ]).band(-1.376, 1.376, 0.096, chalk, FLAGS)
}

export function portWarehouses(b) {
  for (const plot of portPlots) surveyedBuilding(b, plot, quayFront)
  const hall = new Frame(b, -2110.3, 616.2, -0.944)
  sheds(hall, 5.24, 6.74, 11.5, 11, 6, 10.48, 13.49, 7.99)
  sheds(hall, 5.24, -9.54, 13.1, 11, 2, 10.48, -5.81, 4.19)
  for (let i = -3; i <= 3; i++) plant(hall, 56 + i * 16, 86, 10.8)
  const south = new Frame(b, -2209.7, 762.4, 0.613)
  sheds(south, 6.74, 9, 7.7, 6, 5, 12.41, 12.57, 4.06)
  const outer = new Frame(b, -2002.8, 536.8, -0.944)
  for (const v of [4, 37]) for (let i = 0; i < 5; i++) plant(outer, 6.33 + i * 10, v, 16.1)
  const office = new Frame(b, -2085.2, 669.4, 0.624)
  for (let i = 0; i < 3; i++) plant(office, 6.56 + i * 3.35, -6.225, 11.4)
  office.box(27, -4.762, 11.42, 6.081, 3.299, 1.416, lead)
  office.box(27, -4.762, 12.823, 6.249, 3.4, 0.12, ivory)
  portYards(b)
}

export function dorezBlocks(b) {
  for (const plot of dorezPlots) surveyedBuilding(b, plot, quayFront)
  const tower = new Frame(b, -1054.4, 2097.5, 0.201)
  tower.box(5.3, 24.9, 35.735, 5.14, 8.273, 1.796, chalk)
  tower.box(5.3, 24.9, 37.53, 5.36, 8.49, 0.135, lead)
  for (let z of [5, 12, 17, 34, 41]) plant(tower, 5, z, 35.7)
  const low = new Frame(b, -1099.5, 2052.8, 0.201)
  for (const x of [8, 16, 23, 39, 46]) plant(low, x, -4.193, 12.8)
}

export function canalRoofs(b) {
  const canal = new Frame(b, -2437.3, 207, 0.371)
  canal.box(7, 6, 12.81, 3.927, 4.218, 1.987, lead)
  canal.box(7, 6, 14.78, 4.121, 4.374, 0.11, ivory)
  plant(canal, 5.76, 10.61, 12.8)
  const block = new Frame(b, -2464.3, 226.8, -0.629)
  plant(block, 12, 5.24, 12.8)
  plant(block, 21, 6.26, 12.8)
  const workshop = new Frame(b, -2376.6, 181.9, -0.595)
  sheds(workshop, 5, 5.32, 5.1, 3, 2, 7.66, 9.1, 5.8)
}
