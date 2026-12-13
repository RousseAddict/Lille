import { axes } from './streetAxes.js'
import { ROAD, SETTS } from './geometry.js'

// Keep the shared coordinates of Rue Neuve, Place Saint-Nicolas and Rue de Béthune.
// Further south Jean Sans Peur continues through the junction at Ratisbonne.
const names = new Set([
  'Rue Neuve',
  'Place Saint-Nicolas',
  'Rue Saint-Nicolas',
  'Rue du Sec-Arembault',
  'Rue des Tanneurs',
  'Rue Détournée',
  'Rue Pierre Mauroy',
  'Rue du Molinel',
  'Rue Saint-Genois',
  'Rue Louis Niquet',
  'Rue Schepers',
  'Rue du Priez',
  'Rue des Ponts de Comines',
  'Rue Sainte-Anne',
  'Rue de la Rivierette',
  'Rue de la Vieille Comedie',
  'Rue des Augustins',
  'Parvis Saint-Maurice',
  'Rue Georges Maertens',
  'Rue Pierre Dupont',
  'Rue Jean Sans Peur',
  'Square Morisson',
  'Rue de l’Hôpital Militaire',
  'Rue de la Piquerie',
  'Rue Gombert',
  'Rue des Fosses',
  'Rue du Court Debout',
  'Rue du Palais Rihour',
  'Rue du Vert Bois',
  'Rue des 2 Epees',
])
export const centralLanes = []
for (const [name, lines] of axes) {
  if (!names.has(name)) continue
  const pedestrian =
    /Neuve|Nicolas|Sec-Arembault|Tanneurs|Détournée|Parvis|Vieille Comedie|Rivierette|Fosses|Rihour/.test(
      name,
    )
  for (const [, ...xy] of lines) {
    const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
    if (points.some(([x, z]) => x < -635 || x > 490 || z < -12 || z > 780)) continue
    if (name === 'Rue Pierre Mauroy' && points[0][1] > 390) continue
    centralLanes.push({
      name,
      points,
      group: 'retail',
      radii: pedestrian ? [2.26, 5.81, SETTS] : [name === 'Rue du Molinel' ? 3.62 : 2.54, 6.75, ROAD],
    })
  }
}
