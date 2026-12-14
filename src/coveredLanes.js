import { BRICK, LIMESTONE } from './geometry.js'
import { street } from './downtown.js'
import { archHead, sash } from './stonework.js'
const cream = 0xe3d6b9,
  base = 0x82796e,
  dark = 0x292f34,
  red = 0x944633,
  glass = 0x465867,
  sides = [-1, 1]
export function opening(f, x, y, w, h, z = 0.09, trim = cream) {
  f.face(x, z, y, w + 0.2, h + 0.15, dark)
  sash(f, x, z + 0.035, y + 0.07, w, h - 0.05, glass, trim, 2, 3)
  for (const s of sides) f.box(x + (s * (w + 0.14)) / 2, z + 0.054, y, 0.13, 0.157, h + 0.12, trim)
  f.box(x, z + 0.086, y - 0.085, w + 0.43, 0.32, 0.153, trim)
  f.box(x, z + 0.077, y + h + 0.05, w + 0.38, 0.206, 0.097, trim)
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

  // Bois-Blancs and Canteleu
  34390949: [[1], [3]], // Cour Wacrenier
  33985310: [[0], [4, 1.46, 1.52]], // Cour Pannerie
  33985782: [
    [0, 1.98, 1.54],
    [4, -3, 1.54],
  ], // Cité Saint-Sépulcre
  34389665: [
    [1, 1.66, 1.65],
    [3, -1.62, 1.64],
  ], // Cité Quai de l’Ouest
  34389672: [[1], [3]],
  11202966: [
    [4, 3.72, 2.94],
    [6, -4.06, 2.94],
  ], // Cour Carbonnet
  34394268: [
    [1, -1.37, 2.31],
    [3, 1.34, 2.31],
  ],
  34391147: [[2], [4]], // Placette Saint-Hubert
  33985756: [[0], [2]], // Cour Desruelle
  19669437: [
    [0, -0.96, 2.43],
    [2, 0.9, 2.43],
  ], // Cité Dupont
  40268170: [
    [1, 1.73, 3.24],
    [3, -1.71, 3.24],
  ], // Rue de Bordeaux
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
