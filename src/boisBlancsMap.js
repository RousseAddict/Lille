import { axes } from './streetAxes.js'
import { ROAD, SETTS } from './geometry.js'
import { bodies } from './portMap.js'

// Garden-facing corner of the Le Blan mill. Local Z points towards the canal.
export const millOrigin = [-3062.3, 522.8, -0.587]
function millCoordinates(x, z) {
  const [a, b, angle] = millOrigin
  const dx = x - a,
    dz = z - b
  return [dx * Math.cos(angle) + dz * Math.sin(angle), dz * Math.cos(angle) - dx * Math.sin(angle)]
}
export function inWaterGarden(x, z) {
  if (Math.abs(x - millOrigin[0]) > 220 || Math.abs(z - millOrigin[1]) > 220) return false
  const [u, v] = millCoordinates(x, z)
  return u > -11 && u < 106 && v > -133 && v < 194
}

// Follow the island and the west bank, including the two sides of the
// Dunkerque approach to Canteleu. The port and Citadelle have their own roads.
const district = [
  [-2230, 535],
  [-2120, 480],
  [-1970, 274],
  [-1938, 74],
  [-2105, -163],
  [-2270, -100],
  [-2500, 57],
  [-2710, -103],
  [-3050, -367],
  [-3202, -318],
  [-3182, -188],
  [-3085, 42],
  [-3180, 215],
  [-3400, 388],
  [-3405, 695],
  [-3213, 865],
  [-3094, 1003],
  [-3048, 1102],
  [-2728, 1088],
  [-2370, 821],
  [-2192, 597],
]
export function inBoisBlancs(x, z) {
  if (x < -3405 || x > -1938 || z < -367 || z > 1102) return false
  return insideRing(x, z, district)
}

function insideRing(x, z, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j]
    if ((b > z) !== (d > z) && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
  }
  return inside
}

// Open ground on either side of the mill and the old arm of the Deûle.
export function boisClearance(x, z) {
  if (x < -3401 || x > -2126 || z < -90 || z > 1198) return -8
  if (insideRing(x, z, bodies[3])) return 4
  const [u, v] = millCoordinates(x, z)
  return Math.max(Math.min(u + 10, 105 - u, v - 3, 180 - v), Math.min(u - 72, 107 - u, v + 128, -36 - v))
}

export const boisStreets = []
for (const [name, lines] of axes) {
  if (/^(Port |Voie .*Port |Jetée|Pont Léon Jouhaux)/.test(name)) continue
  for (const [rank, ...xy] of lines) {
    const lane = rank === 0 || /^(Cour |Cité |Allée |Impasse |Liaison |Place |Placette )/.test(name)
    const radii =
      name === 'Avenue de Dunkerque'
        ? [3.68, 8.1, ROAD]
        : name === 'Avenue de Bretagne'
          ? [3.24, 8.5, ROAD]
          : name === 'Rue des Bois Blancs'
            ? [2.84, 5.96, ROAD]
            : lane
              ? [1.36, 2.21, SETTS]
              : rank >= 2
                ? [3.32, 7.2, ROAD]
                : [2.46, 5.46, ROAD]
    let points = []
    const emit = () => {
      if (points.length > 1) boisStreets.push({ name, points, radii })
      points = []
    }
    for (let i = 2; i < xy.length; i += 2) {
      const a = xy.slice(i - 2, i),
        c = xy.slice(i, i + 2),
        x = (a[0] + c[0]) / 2,
        z = (a[1] + c[1]) / 2
      if (name === 'Avenue de Dunkerque' ? z > 530 || z < -314 : !inBoisBlancs(x, z)) {
        emit()
        continue
      }
      if (!points.length) points.push(a)
      points.push(c)
    }
    emit()
  }
}
