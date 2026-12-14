import { beam, BRICK, LIMESTONE, SLATE } from './geometry.js'
import { street } from './downtown.js'
import { archHead, sash } from './stonework.js'
import { fascia } from './signs.js'

const cream = 0xe3d6b9,
  ochre = 0xb39672,
  base = 0x82796e,
  dark = 0x292f34,
  slate = 0x3e4751,
  red = 0x944633,
  glass = 0x465867,
  sides = [-1, 1]

function opening(f, x, y, w, h, z = 0.09, trim = cream) {
  f.face(x, z, y, w + 0.2, h + 0.15, dark)
  sash(f, x, z + 0.035, y + 0.07, w, h - 0.05, glass, trim, 2, 3)
  for (const s of sides) f.box(x + (s * (w + 0.14)) / 2, z + 0.054, y, 0.13, 0.157, h + 0.12, trim)
  f.box(x, z + 0.086, y - 0.085, w + 0.43, 0.32, 0.153, trim)
  f.box(x, z + 0.077, y + h + 0.05, w + 0.38, 0.206, 0.097, trim)
}

function crest(f, x, y, z, scale) {
  for (const [r, dy, h, t] of [
    [0.21, 0, 0.34, 0.18],
    [0.26, 0.34, 0.125, 0.23],
    [0.18, 0.465, 0.29, 0.053],
    [0.092, 0.755, 0.157, 0.01],
  ])
    f.round(x, z, y + dy * scale, r * scale, h * scale, cream, t * scale, 8)
}

// The wide house beside the passage has two different roof lines: its
// slate pavilion is on the left and a stepped brick gable on the right.
function maison191(f) {
  const w = f.w,
    g = w * 0.215,
    tower = -w * 0.36,
    centre = -w * 0.135,
    a = w * 0.277
  f.face(0, 0.016, 0.13, w, 11.87, 0x8d4433, BRICK, 0, 0, w / 5, 2.4)
  f.face(0, 0.045, 0.08, w, 0.81, base, LIMESTONE)
  for (const x of [-w * 0.486, -w * 0.235, -w * 0.058, w * 0.486]) {
    f.box(x, 0.105, 0.78, 0.32, 0.279, 11.32, cream)
    for (let j = 0; j < 16; j++) f.face(x, 0.255, 1 + j * 0.67, 0.49, 0.28, cream)
  }
  for (const y of [1.29, 4.12, 4.48, 7.79, 8.15, 11.52, 11.85])
    f.box(0, 0.137, y, w, 0.29, y === 4.12 ? 0.25 : 0.126, cream)
  for (const x of [tower, g - 1.42, g + 1.42]) {
    for (const y of [4.83, 8.5]) {
      opening(f, x, y, 1.48, 2.37, 0.17)
      for (const s of sides) {
        f.box(x + s * 0.963, 0.232, y - 0.14, 0.276, 0.307, 2.82, ochre)
        for (const dy of [0.04, 2.39]) f.box(x + s * 0.963, 0.274, y + dy, 0.392, 0.384, 0.273, cream)
      }
      f.box(x, 0.237, y + 2.54, 2.13, 0.482, 0.204, cream)
    }
  }
  f.box(g, 0.237, 4.59, 0.32, 0.259, 6.88, ochre)
  for (const x of [tower, g]) {
    const span = x === g ? 4.14 : 1.7
    f.face(x, 0.14, 0.9, span, 2.65, 0xd3cabb)
    for (let j = 0; j < 18; j++) f.face(x, 0.168, 0.95 + j * 0.137, span, 0.016, 0xada69b)
    archHead(f, x, 0.167, 3.29, span / 2, 0.38, 0.26, ochre, 0xd6caba, 0.188, 17)
    for (const s of sides) f.box(x + s * (span / 2 + 0.15), 0.169, 0.8, 0.3, 0.39, 2.5, ochre)
  }
  f.box(centre, 0.13, 0.22, 2.21, 0.25, 3.78, dark)
  for (const s of sides) {
    const u = centre + s * 0.439
    f.face(u, 0.27, 0.26, 0.851, 3.15, 0x573929)
    for (const y of [0.47, 1.55]) f.face(u, 0.294, y, 0.63, y < 1 ? 0.8 : 1.53, 0x39291e)
    f.box(centre + s * 1.005, 0.36, 3.34, 0.31, 0.7, 0.85, ochre, 0.34, 1.47)
  }
  f.box(centre, 0.56, 4.07, 2.97, 1.64, 0.27, cream)
  for (let j = -5; j <= 5; j++) f.round(centre + j * 0.253, 1.29, 4.32, 0.081, 0.654, cream, 0.05, 7)
  f.box(centre, 1.28, 4.94, 2.92, 0.27, 0.142, cream)
  opening(f, centre, 4.788, 1.125, 1.49, 0.299)
  archHead(f, centre, 0.325, 6.279, 0.64, 0.67, 0.236, cream, glass, 0.222, 17)
  opening(f, centre, 8.34, 1.12, 2.47)
  for (const s of sides)
    beam(f, [centre + s * 1.36, 7.19, 0.392], [centre, 8.487, 0.392], 0.203, cream, 0.337)
  // Parapet rises in paired steps around the attic window.
  for (let j = -3; j <= 3; j++) {
    const width = (2 * a) / 7,
      x = g + width * j,
      height = 15.5 - 0.88 * Math.abs(j)
    f.box(x, -0.074, 11.89, width + 0.014, 0.48, height - 11.89, red, BRICK)
    f.box(x, 0.017, height, width + 0.154, 0.72, 0.182, cream)
    for (const s of sides) f.face(x + s * (width / 2 - 0.076), 0.189, 11.91, 0.153, height - 11.91, cream)
    if (j) crest(f, x, height + 0.18, 0.014, 0.76)
  }
  opening(f, g, 12.38, 1.34, 2.08, 0.218)
  for (const j of [-1, 0, 1]) crest(f, g + j * 0.865, 15.68, 0, j ? 1.14 : 1.87)
  for (let j = -5; j <= 5; j++) f.box(tower + j * 0.297, 0.24, 11.45, 0.159, 0.45, 0.48, cream)
  f.box(tower, -1.49, 11.989, 3.49, 3.82, 1.686, red, BRICK)
  for (const j of [-1, 0, 1]) opening(f, tower + j * 0.905, 12.2, 0.562, 1.03, 0.465)
  f.box(tower, -1.49, 13.56, 3.98, 4.317, 0.242, cream)
  f.box(tower, -1.49, 13.802, 4.03, 4.39, 4.12, slate, SLATE, 2.016, 0.66)
  for (let j = -4; j <= 4; j++) {
    const x = tower + j * 0.244
    f.round(x, -1.5, 17.92, 0.027, j % 2 === 0 ? 0.681 : 0.514, dark, 0.016, 6)
  }
  for (const y of [18.04, 18.35]) f.box(tower, -1.5, y, 2.11, 0.043, 0.044, dark)
  opening(f, centre, 12.1, 1.04, 1.21, -0.01)
  for (const s of sides) beam(f, [centre + s * 0.9, 13.56, 0.231], [centre, 14.04, 0.231], 0.168, cream, 0.32)
}

function maison114(f) {
  const w = f.w
  f.face(0, 0.034, 0.13, w, 8.17, 0x90422f, BRICK, 0, 0, w / 5, 1.66)
  f.box(0, 0.094, 0.1, w, 0.278, 0.89, base, LIMESTONE)
  for (const y of [1, 3.46, 4.27, 4.48, 6.67, 7.94, 8.14])
    f.box(0, 0.133, y, w, y > 7 ? 0.48 : 0.222, 0.117, cream)
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * w * 0.196,
      door = j === 2 || j === 4,
      span = j === 3 ? 1.93 : 1.23
    const ink = 0x172d44
    if (door) {
      f.face(x, 0.175, 0.18, 1.24, 3.34, ink)
      for (const y of [0.354, 1.224]) f.face(x, 0.21, y, 0.91, y < 1 ? 0.674 : 1.59, 0x1f4057)
      f.box(x + 0.443, 0.24, 1.24, 0.052, 0.086, 0.394, ochre)
    } else {
      sash(f, x, 0.159, 1.19, span, 2.33, glass, ink, 2, 3)
      f.box(x, 0.21, 1.043, span + 0.25, 0.392, 0.164, cream)
      f.face(x, 0.241, 0.38, 0.55, 0.397, dark)
    }
    for (const s of sides)
      f.box(x + s * (span / 2 + 0.09), 0.153, door ? 0.18 : 1.18, 0.151, 0.293, door ? 3.29 : 2.34, cream)
    archHead(f, x, 0.146, 3.46, span / 2, 0.46, 0.21, cream, ink, 0.163, 13)
    for (let i = -4; i <= 4; i++) {
      const a = Math.PI * (0.5 + i * 0.084)
      beam(
        f,
        [x + Math.cos(a) * span * 0.5, 3.46 + Math.sin(a) * 0.471, 0.325],
        [x + Math.cos(a) * (span * 0.5 + 0.204), 3.46 + Math.sin(a) * 0.675, 0.325],
        0.078,
        red,
        0.041,
      )
    }
    opening(f, x, 4.88, span, 2.09, 0.204, ink)
    f.box(x, 0.236, 4.616, span + 0.377, 0.289, 0.183, cream)
    archHead(f, x, 0.172, 7.253, span * 0.537, 0.324, 0.189, red, null, 0.108, 13)
    f.box(x, 0.272, 7.42, 0.218, 0.206, 0.385, cream)
  }
  for (let i = 0; i < 33; i++) f.box(((i - 16) * w) / 33, 0.207, 7.76, 0.137, 0.409, 0.279, cream)
  for (const j of [-1, 0, 1]) {
    const x = j * w * 0.281
    f.box(x, -0.618, 8.301, 1.69, 1.538, j ? 1.672 : 1.07, slate, SLATE)
    sash(f, x, 0.172, 8.479, 1.255, j ? 1.215 : 0.617, glass, 0x303439, 2, 1)
    if (j)
      for (const s of sides) beam(f, [x + s * 0.996, 9.949, 0.185], [x, 10.342, 0.185], 0.121, slate, 0.344)
  }
}

function dorez(f, h) {
  const w = f.w,
    n = Math.round(w / 3.19)
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    f.face(x, 0.073, 0.29, w / n - 0.203, 3.461, 0x7e423a)
    sash(f, x, 0.114, 0.943, w / n - 0.44, 2.433, 0x5e6667, 0xb3b6a8, 2, 1)
    for (const y of [4.61, 8.06]) {
      opening(f, x, y, 1.337, 2.24, 0.112, 0xb1a58b)
      if (j % 3 === 1 || w < 9) {
        sash(f, x, 0.251, y + 0.074, 1.304, 2.18, 0x8899a2, 0xe1ddcb, 2, 2)
        f.face(x, 0.286, y + 1.897, 1.313, 0.393, 0xd6cdbc)
      } else {
        f.face(x, 0.267, y + 0.05, 1.36, 2.248, y > 8 ? 0x97533d : 0x834630, BRICK)
      }
      archHead(f, x, 0.14, y + 2.354, 0.789, 0.243, 0.14, 0x803c2b, null, 0.12, 11)
    }
  }
  for (const y of [0.219, 3.85, 4.049, 7.48, h - 0.43, h - 0.194])
    f.box(0, 0.106, y, w, 0.383, 0.153, y < 4 ? ochre : 0x7c422d)
  if (w > 8) {
    f.box(-w / 2 + 1.238, 0.216, 3.943, 2.087, 0.161, 0.453, 0x26426b)
    fascia(f, 'postes', -w / 2 + 1.238, 0.313, 3.986, 1.925, 0.355)
  }
}

function cour(f, id, h, white) {
  const n = Math.max(1, Math.round(f.w / 4.59)),
    dx = f.w / n
  const trim = white ? 0x526057 : cream
  const cite = f.x > -745 && f.x < -664 && Math.abs(f.z - 1731 + (f.x + 747) * 0.19) < 4.75
  const camille = f.z > 1664 && f.z < 1683 && f.x < -755 && f.x > -797
  const plinth = camille ? 0xe1d8c3 : base
  f.face(0, 0.031, 0.09, f.w, camille ? 0.814 : 0.525, plinth)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * dx,
      s = (i + id) % 2 ? 1 : -1
    const door = x + s * dx * 0.256
    f.face(door, 0.056, 0.176, 0.961, 2.229, [0x29473c, 0x37424a, 0x752f28][(id + i) % 3])
    sash(f, door, 0.087, 1.231, 0.705, 0.954, glass, trim, 2, 2)
    archHead(f, door, 0.11, 2.408, 0.502, 0.161, 0.13, trim, glass, 0.079, 7)
    opening(f, x - s * dx * 0.137, 0.861, Math.min(1.42, dx * 0.38), 1.521, 0.082, trim)
    const levels = h > 7.37 ? 2 : 1
    const step = (h - 2.91) / levels
    if (h > 4.8)
      for (let k = 0; k < levels; k++) {
        const bottom = (cite ? 3.666 : 3.22) + step * k
        const width = Math.min(cite ? 0.984 : 1.18, dx * 0.27),
          height = Math.min(step * 0.628, 1.926)
        for (const j of sides) {
          const u = x + j * dx * 0.226
          opening(f, u, bottom, width, height, 0.084, trim)
          if (cite)
            archHead(
              f,
              u,
              0.112,
              bottom + height + 0.079,
              width * 0.5 + 0.086,
              0.159,
              0.107,
              white ? 0xc2baac : 0x87452e,
              null,
              0.089,
              9,
            )
          if (cite && id % 5 === 0) f.face(u, 0.214, bottom + height * 0.52, width, height * 0.47, 0xb5af94)
        }
        if (!cite || id % 3 === 1) f.face(x, 0.079, bottom - 0.25, dx, 0.083, trim)
      }
    if (cite && h < 7.26 && id % 3 !== 1) {
      f.box(x, -0.773, h + 0.135, 1.287, 1.194, 1.357, slate, SLATE)
      sash(f, x, -0.161, h + 0.243, 0.963, 1.125, glass, cream, 2, 2)
      f.box(x, -0.741, h + 1.482, 1.445, 1.385, 0.121, slate)
    }
    f.box(door, 0.21, 0.15, 1.169, 0.417, 0.124, base)
    f.face(door, 0.117, 0.794, 0.351, 0.112, ochre)
    if ((cite || camille) && id % 3 !== 2) {
      const u = x - s * dx * 0.137
      f.box(u, 0.281, 0.799, 0.996, 0.237, 0.169, 0x754535)
      for (let j = -2; j <= 2; j++)
        f.round(u + j * 0.164, 0.29, 0.941, 0.127, 0.168, j === 1 ? 0xa75149 : 0x57613c, 0.186, 6)
    }
    f.box(x - dx * 0.473, 0.101, 0.162, 0.083, 0.105, h - 0.202, 0x625e56)
  }
  f.box(0, 0.123, h - 0.146, f.w, 0.388, 0.156, trim)
}

// Each pair specifies the entrance and exit of a lane under a house.
// Edges run in opposite directions. Wider houses have an off-centre arch
// with the width and centre offset in metres, measured along each wall.
const lanes = {
  34370014: [[1], [4, -0.18, 3.98]], // Cité des Postes
  34370602: [[0], [2]], // Villa Camille
  34370027: [[1], [3]], // Cité Pessé
  34370035: [[5], [2]], // Cour Pessé
  34368219: [[1], [3]], // Vantorhoudt
  19616499: [[0], [2]], // Cuvelle
  34368272: [[0], [2]],
  34368274: [[0], [2]],
  34368182: [[0, -2.39, 2.78], [6]], // Ambulance
  34370150: [[1], [3]], // Defever
  34370295: [
    [0, 0.18, 2.89],
    [4, 1.08, 2.89],
  ], // Descamps
  34371385: [
    [0, -0.57, 2.81],
    [2, 0.95, 2.81],
  ], // Gaudin
  34370129: [[1], [3]], // Lobeau
  34371379: [[1], [3]], // Mignot
  34371391: [[1], [3]],
  34371339: [
    [3, 0.65, 1.99],
    [1, -0.65, 1.99],
  ],
  34370121: [[1], [3]], // Miroux
  34368347: [
    [0, 1.96, 2.78],
    [2, -0.61, 2.78],
  ], // Prévost
  34371324: [[1], [3]], // Vincent
}

function portal(f, h, soffit, x, w) {
  const jamb = Math.min(0.18, w * 0.08)
  for (const s of sides) {
    const rest = (f.w - w) / 2 - s * x,
      centre = x + (s * (w + rest)) / 2
    if (rest > 0.005) {
      f.face(centre, 0, 0.04, rest, soffit - 0.04, red, BRICK, 0, 0, rest / 5, soffit / 5)
      f.box(centre, 0.035, 0.13, rest, 0.113, 0.48, base)
      if (rest > 1.78) opening(f, centre, 0.894, Math.min(1.57, rest - 0.74), 1.83)
    }
    f.box(x + (s * (w - jamb)) / 2, 0.088, 0.113, jamb, 0.223, soffit - 0.111, base)
  }
  f.box(0, 0.107, soffit - 0.023, f.w, 0.332, 0.164, cream)
  if (h < 5) return
  if (w > 1.64) archHead(f, x, 0.065, soffit - 0.483, w * 0.434, 0.505, 0.155, cream, null, 0.197, 17)
  f.box(0, 0.139, h - 0.274, f.w, 0.422, 0.239, cream)
  if (f.w < 1.12) return
  const rows = Math.max(1, Math.round((h - soffit) / 3.1)),
    dy = (h - soffit) / rows
  const count = Math.max(1, Math.round(f.w / 2.68)),
    dx = f.w / count
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < count; j++)
      opening(f, (j - (count - 1) / 2) * dx, soffit + (i + 0.206) * dy, Math.min(dx * 0.47, 1.18), 0.609 * dy)
}

export function coveredLane(b, [id, h, , , , [, ...ring]]) {
  const mouths = lanes[id]
  if (!mouths) return
  const soffit = Math.min(3.27, h - 0.18),
    clearances = new Map()
  const [[a, c], [d, e]] = mouths.map(([i, x = 0, width]) => {
    const f = street(b, ring[i], ring[(i + 1) % ring.length]),
      w = width ?? f.w
    clearances.set(i, soffit)
    portal(f, h, soffit, x, w)
    return sides.map((s) => f.p(x + (s * w) / 2, soffit, 0))
  })
  // Cour Pessé bends inside the house, one bay before its eastern exit.
  const turn = id === 34370035 ? [ring[1][0], soffit, ring[1][1]] : null
  b.quad(a, c, turn ?? d, e, 0x83756a, LIMESTONE)
  if (turn) b.tri(e, turn, d, 0x83756a, LIMESTONE)
  const lining = turn
    ? [
        [a, e],
        [d, turn],
        [turn, c],
      ]
    : [
        [a, e],
        [d, c],
      ]
  for (const [[x, , z], [u, , v]] of lining) {
    // Recess the lining just inside any shared boundary walls.
    const f = street(b, [x, z], [u, v])
    f.face(0, 0.012, 0.04, f.w, soffit - 0.04, 0x896658, BRICK, 0, 0, f.w / 5, soffit / 5)
    f.face(0, 0.029, 0.04, f.w, 0.5, base, LIMESTONE)
  }
  return clearances
}

function greyCorner(f, h) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 3.451)),
    dx = w / n
  f.face(0, 0.017, 0.15, w, h - 0.15, 0xb2a89c, LIMESTONE, 0, 0, w / 2.6, h / 2.9)
  for (let j = 0; j < n; j++) {
    const x = dx * (j + 0.5 - n / 2)
    f.face(x, 0.036, 0.17, dx - 0.14, 3.33, dark)
    sash(f, x, 0.058, 0.339, dx - 0.441, 2.93, glass, base, 2, 2)
    for (let k = 0; k < 4; k++) {
      const y = 4.144 + (k * (h - 3.6)) / 4,
        width = dx * 0.659
      f.face(x, 0.055, y, width + 0.193, 2.258, dark)
      sash(f, x, 0.092, y + 0.13, width, 1.99, glass, dark, 2, 1)
      if (j % 2 === 0) f.face(x - dx * 0.208, 0.119, y + 0.12, dx * 0.231, 2.02, k % 2 ? 0xa99768 : 0x716a5d)
      f.box(x, 0.125, y + 0.462, width + 0.15, 0.129, 0.064, dark)
      f.box(x, 0.134, y, width + 0.252, 0.313, 0.112, base)
    }
  }
  f.box(0, 0.149, 3.48, w, 0.34, 0.412, 0x746f63)
  f.box(0, 0.071, h - 0.098, w + 0.074, 0.293, 0.188, 0x887f71)
}

export function postesFront(f, id, h, style, flag) {
  if (id === 34370013 && f.z < 1746 && f.w > 12) maison191(f)
  else if (id === 34368725 && f.w > 10 && f.z > 1392) maison114(f)
  else if (id === 34367191 || (id === 34367192 && f.z > 2034)) dorez(f, h)
  else if (id === 12662122 || id === 34371370) greyCorner(f, h)
  else if ((style === 'blanche' || style === 'courée') && h >= 4.4 && f.w > 2.96 && flag !== '1')
    cour(f, id, h, style === 'blanche')
  else return false
  return true
}
