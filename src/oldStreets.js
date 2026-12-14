import { ROAD } from './geometry.js'
import { axes } from './streetAxes.js'

// The edge follows the Esplanade, Rue de la Barre, the inner boulevard and
// the northern housing between the old town and the ring road.
const boundary = [
  [-964, -1000],
  [-739, -684],
  [-690, -290],
  [-746, -127],
  [-542, -137],
  [-340, -182],
  [-172, -72],
  [34, -49],
  [253, -184],
  [415, -693],
  [346, -961],
  [270, -1096],
  [-122, -1407],
  [-800, -1294],
]
export function insideOldTown(x, z) {
  let result = false
  for (let i = 0, j = boundary.length - 1; i < boundary.length; j = i++) {
    const [u, v] = boundary[j],
      [a, b] = boundary[i]
    if (v > z != b > z && x < ((a - u) * (z - v)) / (b - v) + u) result = !result
  }
  return result
}
// Use the same centre lines for labels, mesh generation and orbit clearance.
const existing =
  /^(Rue (de Gand|de la Barre|de la Monnaie|d’Angleterre|Esquermoise|des Vieux Murs|du Cirque|de Weppes)|Place (aux Oignons|Louise de Bettignies|Gilleson)|Passage de Weppes|Façade de l’Esplanade|Quai du Wault)$/
export const oldStreets = []
for (let [name, lines] of axes)
  for (let line of lines) {
    if (!/^(Rue |Place |Avenue |Cour |Passage |Terrasse |Square |Impasse |Allée |Quai )/.test(name)) continue
    if (name === 'Rue des Poissonceaux' || name === 'Rue des Bouchers') continue
    let points = []
    function emit() {
      if (points.length > 1)
        oldStreets.push({
          name,
          points,
          radii:
            name === 'Avenue Adolphe Max'
              ? [3.2, 6.27, ROAD]
              : name === 'Rue des Bateliers' && points[0][0] >= 95
                ? [3.1, 6.55, ROAD]
                : undefined,
          existing:
            (existing.test(name) && (name !== 'Rue de Gand' || points.every((p) => p[1] >= -758))) ||
            (name === 'Rue Royale' && points.every((p) => p[1] >= -537)),
        })
      points = []
    }
    for (let j = 3; j < line.length; j += 2) {
      const a = line.slice(j - 2, j),
        b = line.slice(j, j + 2)
      if (a[0] === b[0] && a[1] === b[1]) continue
      if (name !== 'Avenue Adolphe Max' && !insideOldTown((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) {
        emit()
        continue
      }
      if (!points.length) points.push(a)
      points.push(b)
    }
    emit()
  }
