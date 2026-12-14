import { axes } from './streetAxes.js'
import { ROAD, SETTS } from './geometry.js'
import { parkStreets } from './parkStreets.js'
import { oldStreets } from './oldStreets.js'
import { neighbourhood } from './southernStreets.js'
import { extension, south, lanes, boulevards, solferino } from './routes.js'
import { waterfront } from './waterfront.js'

// Centre lines traced from IGN BD TOPO, with intermediate points for the curves.
export const routes = {
  nationale: [
    [-50, 3],
    [-82, 24],
    [-110, 42.7],
    [-153, 71.6],
    [-186, 93.9],
    [-280, 157],
    [-370, 217],
    [-481, 291],
    [-542, 331],
    [-563, 345],
    [-617, 381],
    [-631, 391],
    [-722, 451],
    [-802, 504],
    [-899, 570],
  ],
  solferino: [
    [-888, 432],
    [-802, 504],
    [-708, 582],
  ],
  bethune: [
    [82, 219],
    [68, 228],
    [63, 236],
    [43, 274],
    [18, 318],
    [-62, 460],
    [-67, 470],
  ],
  esquermoise: [
    [-48, -8],
    [-58, -22],
    [-65.6, -32.7],
    [-77, -47.6],
    [-91, -60.6],
    [-105, -72],
    [-164, -108],
    [-204, -131],
    [-246, -153],
    [-281, -170],
    [-317, -186],
    [-339, -196],
    [-374, -190],
    [-403, -187],
  ],
  royale: [
    [-337, -196],
    [-337.5, -202],
    [-340, -210],
    [-360.7, -251],
    [-381, -292],
    [-398, -328],
    [-434, -403],
    [-497, -537],
  ],
  debris: [
    [-13.4, -27],
    [-18.3, -39.5],
    [-24, -52],
  ],
  rihour: [
    [1, 94],
    [-22, 114],
    [-49, 134],
    [-72, 150],
    [-113, 176],
  ],
  basse: [
    [-250, -157],
    [-235, -169],
    [-188, -183],
    [-153, -191],
    [-100, -195],
  ],
  thiers: [
    [-284, -168],
    [-296, -143],
    [-320, -90],
  ],
  station: [
    [-110, 42],
    [-86, 80],
    [-52, 134],
  ],
}

// A segment index serves road matching, street-facing details and low camera orbits.
const key = (x, z) => Math.floor(x / 48) * 256 + Math.floor(z / 48)
function insert(index, [[x, z], [u, v]], name, margin, radius) {
  const dx = u - x,
    dz = v - z,
    l = dx * dx + dz * dz
  if (!l) return
  const seg = { x, z, dx, dz, l, name, radius }
  for (
    let i = Math.floor((Math.min(x, u) - margin) / 48);
    i <= Math.floor((Math.max(x, u) + margin) / 48);
    i++
  )
    for (
      let j = Math.floor((Math.min(z, v) - margin) / 48);
      j <= Math.floor((Math.max(z, v) + margin) / 48);
      j++
    ) {
      const k = i * 256 + j
      if (!index.has(k)) index.set(k, [])
      index.get(k).push(seg)
    }
}
const known = new Map()
const manual = [
  ...Object.values({ ...extension, ...south, ...lanes, ...boulevards, ...waterfront }),
  ...solferino,
]
export const perimeterStreets = []
const streets = new Map()
export function distanceToAxis(x, z, line) {
  const { dx, dz, l } = line
  const t = Math.max(0, Math.min(1, ((x - line.x) * dx + (z - line.z) * dz) / l))
  return Math.hypot(x - line.x - t * dx, z - line.z - t * dz)
}
export const nearbyAxes = (x, z) => streets.get(key(x, z)) || []
// The two directions diverge around the Bateliers islands. Use the first
// survey segment of each branch to distinguish the slip lanes from the boulevard.
function bateliersWidth(name, [x, z, nextX], radius) {
  if (name === 'Boulevard Robert Schuman') return [436, 366, -54, -126, -139].includes(x) ? 2.09 : radius
  if (name === 'Rue des Bateliers') return x === 246 ? 3.1 : nextX === 353 ? 2.56 : 1.84
  if (x <= 290 || x >= 560 || z <= -1450 || z >= -1100) return
  if (name === 'Rue du Général de Gaulle') return 2.61
  if (name === 'Boulevard Pierre de Coubertin') return x === 471 && nextX === 461 ? 2.93 : radius
}

function addStreets() {
  for (const line of [
    ...manual,
    ...Object.values(routes),
    ...[...oldStreets, ...neighbourhood, ...parkStreets].map((o) => o.points),
  ])
    for (let i = 1; i < line.length; i++) insert(known, [line[i - 1], line[i]], '', 7)
  for (const [name, lines] of axes) {
    const port = /^(Port [fF]luvial|Voie .*Port de Lille)/.test(name)
    if (
      name !== 'Résidence Ramadier' &&
      !port &&
      !/^(Rue |Boulevard |Avenue |Allée |Place |Impasse |Cité |Cour |Passage |Cours |Quai |Chemin )/.test(
        name,
      )
    )
      continue
    for (const [rank, ...xy] of lines) {
      const major = rank >= 2 && !name.startsWith('Place ')
      const small = rank === 0 || /^(Cour |Passage |Allée |Cité )/.test(name)
      const r = port
        ? 3.58
        : small
          ? 1.34
          : rank === 3 && major
            ? 4.98
            : major || name === 'Rue Pierre Legrand'
              ? 3.23
              : 2.39
      const faubourg = name === 'Rue du Faubourg de Béthune'
      const oscar = name === 'Avenue Oscar Lambret'
      const width = faubourg ? 1.91 : oscar ? 3.33 : bateliersWidth(name, xy, r)
      const radii = width
        ? [width, width + (width >= 4 ? 1.18 : 2.37), ROAD]
        : [r, r + (small ? 1.01 : major ? 4.59 : 3.32), small ? SETTS : ROAD]
      let points = []
      const flush = () => {
        if (points.length > 1) perimeterStreets.push({ name, radii, points })
        points = []
      }
      for (let j = 2; j < xy.length; j += 2) {
        const a = xy.slice(j - 2, j),
          c = xy.slice(j, j + 2),
          x = (a[0] + c[0]) / 2,
          z = (a[1] + c[1]) / 2
        insert(streets, [a, c], name, 43, radii[0])
        const chaudeRiviere =
          x >= 1125 &&
          x <= 1420 &&
          z > -240 &&
          z < 413 &&
          /Chaude Riviere|Dumont d’Urville|Becquerel|Jacobins|Christophe Colomb|Girondins|de l’Alma|de l’Alcazar/.test(
            name,
          )
        const east =
          (chaudeRiviere || x > 1420 || (x > 1125 && z > 440 && z < 960 && name === 'Rue Pierre Legrand')) &&
          x < 4020 &&
          z > -440 &&
          z < 1990
        // Close the gap between Moulins and Fives on both sides of
        // the viaduct, including the two carriageways of Belfort.
        const saintSo = x >= 1060 && x <= 1420 && z > 915 && z < 1990
        const medical =
          x > -2950 &&
          x < -1140 &&
          z > 1954 &&
          z < 3940 &&
          (z > 2290 || x < -2140 || oscar || name === 'Place Chasseurs de Driant') &&
          !(faubourg && x > -2395) &&
          !(oscar && ((z > 2113 && z < 2300) || (z > 2419 && z < 2540)))
        const west = x < -510 && x > -2360 && z > -48 && z < 1955
        const center = x >= -510 && x < 1060 && z > -60 && z < 2050 && Math.hypot(x, z) > 495
        const north =
          name === 'Boulevard Robert Schuman' ||
          name === 'Avenue Winston Churchill' ||
          name === 'Boulevard Pierre de Coubertin' ||
          (name === 'Boulevard Périphérique' && x < 0 && x > -800 && z < -1435) ||
          (name === 'Rue du Général de Gaulle' && z < -1390 && x < 620 && z > -1505) ||
          (z <= -60 && z > -1440 && x > -946 && x < 620 && Math.hypot(x, z) > 470)
        const dx = c[0] - a[0],
          dz = c[1] - a[1]
        const duplicate = (known.get(key(x, z)) || []).some(
          (s) =>
            (dx * s.dx + dz * s.dz) ** 2 > 0.62 * (dx * dx + dz * dz) * s.l && distanceToAxis(x, z, s) < 5.25,
        )
        const square =
          name === 'Passage de l’Internationale' ||
          name === 'Place de la République' ||
          name === 'Place de la Gare' ||
          (name === 'Avenue Willy Brandt' && x < 810)
        if (
          square ||
          !(port || east || west || center || north || medical || saintSo) ||
          // The western slip lane starts less than 5 m from Avenue Churchill.
          (duplicate && name !== 'Boulevard Robert Schuman') ||
          (!dx && !dz) ||
          Math.hypot(x + 953.5, z - 2094) < 65 ||
          (!port && x < -1820 && z < 1100 && x < -1780 - z * 0.676)
        ) {
          flush()
          continue
        }
        if (!points.length) points.push(a)
        points.push(c)
      }
      flush()
    }
  }
  known.clear()
}

addStreets()
