import { axes } from './streetAxes.js'
import { ROAD, SETTS } from './geometry.js'

// The railway bridge has its own deck. Only the surface streets pass through
// the ground-level junction graph, in particular Rue Javary underneath it.
export const palaisStreets = []
const streets =
  /^(Boulevard (de Leeds|des Cités Unies|Émile Dubuisson|du Président Hoover|du Maréchal Vaillant)|Rue (de Cologne|de Tournai|Javary|Moulins de Garance|Paul Duez|Gustave Delory|des Déportés|Saint-Sauveur|Alexandre Desrousseaux|Charles Debierre|du Croquet|Georges Lefebvre|Georges Lefevre)|Place Augustin Laurent|Square Augustin Laurent|Parvis des Droits de l’Enfant|Avenue (Charles Saint-Venant|du Président John Fitzgerald Kennedy|Eugène Varlin)|Pont de Fives|Liaison Pont de Fives- Javary|Passage de la Demi-Lune)$/
for (const [name, lines] of axes) {
  if (!streets.test(name)) continue
  for (const [rank, ...xy] of lines) {
    const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
    if (!points.some(([x, z]) => x > 365 && x < 1300 && z < 868)) continue
    const radii =
      name === 'Place Augustin Laurent'
        ? [2.87, 7.15, SETTS]
        : rank === 0
          ? [1.42, 2.42, SETTS]
          : name === 'Boulevard de Leeds'
            ? [4.27, 8.24, ROAD]
            : rank === 3
              ? [3.69, 7.15, ROAD]
              : rank === 2
                ? [3.13, 6.6, ROAD]
                : [2.38, 5.25, ROAD]
    palaisStreets.push({ name, points, radii })
  }
}
palaisStreets.push({
  name: 'Boulevard de Leeds',
  points: [
    [869, -272],
    [867, -266],
    [897, -226],
  ],
  radii: [4.27, 8.24, ROAD],
})
